import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

// Storage directories (confined with path.resolve + sep boundary checks)
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'trainme-store.json');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Session secret from env or ephemeral CSPRNG fallback (never hardcoded)
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_COOKIE_NAME = 'trainme_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const RESET_TTL_MS = 1000 * 60 * 15; // 15 minutes

// Shared server-side Gemini client
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// ---------------- Types ----------------
interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
  qualification: string;
  targetExam: string;
  learningLevel: 'beginner' | 'intermediate' | 'advanced';
  selectedSubjects: string[];
  dailyGoalMinutes: number;
  createdAt: string;
}

interface StoredFileMeta {
  id: string;
  ownerId: string | null;
  originalName: string;
  storedFilename: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

interface ResetTokenEntry {
  email: string;
  codeHash: string;
  expiresAt: number;
}

interface StoreShape {
  users: StoredUser[];
  files: StoredFileMeta[];
  workspaces: Record<string, Record<string, unknown>>;
  resetTokens: ResetTokenEntry[];
}

interface PublicUser {
  id: string;
  name: string;
  email: string;
  qualification: string;
  targetExam: string;
  learningLevel: 'beginner' | 'intermediate' | 'advanced';
  selectedSubjects: string[];
  dailyGoalMinutes: number;
  createdAt: string;
}

// ---------------- Persistence helpers ----------------
const defaultStore = (): StoreShape => ({
  users: [],
  files: [],
  workspaces: {},
  resetTokens: [],
});

function readStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_PATH)) return defaultStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      files: Array.isArray(parsed.files) ? parsed.files : [],
      workspaces: parsed.workspaces && typeof parsed.workspaces === 'object' ? parsed.workspaces : {},
      resetTokens: Array.isArray(parsed.resetTokens) ? parsed.resetTokens : [],
    };
  } catch {
    return defaultStore();
  }
}

function writeStore(store: StoreShape): void {
  const tempPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempPath, STORE_PATH);
}

// ---------------- Auth / Crypto helpers ----------------
const revokedTokens = new Set<string>();

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash: derived, salt: actualSalt };
}

function verifyPassword(password: string, hash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function hashResetCode(code: string): string {
  return crypto.createHmac('sha256', SESSION_SECRET).update(code.toUpperCase()).digest('hex');
}

function signSessionToken(userId: string): string {
  const payload = {
    uid: userId,
    jti: crypto.randomBytes(12).toString('hex'),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): { uid: string; jti: string } | null {
  if (!token || revokedTokens.has(token)) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      uid?: string;
      jti?: string;
      exp?: number;
    };
    if (!payload.uid || !payload.jti || !payload.exp || Date.now() > payload.exp) return null;
    return { uid: payload.uid, jti: payload.jti };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function extractToken(req: Request): { token: string | null; viaCookie: boolean } {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return { token: auth.slice(7).trim(), viaCookie: false };
  }
  const cookies = parseCookies(req.headers.cookie);
  if (cookies[SESSION_COOKIE_NAME]) {
    return { token: cookies[SESSION_COOKIE_NAME], viaCookie: true };
  }
  return { token: null, viaCookie: false };
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [`${SESSION_COOKIE_NAME}=`, 'Path=/', 'Max-Age=0', 'HttpOnly'];
  if (isHttps) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function toPublicUser(u: StoredUser): PublicUser {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    qualification: u.qualification,
    targetExam: u.targetExam,
    learningLevel: u.learningLevel,
    selectedSubjects: u.selectedSubjects,
    dailyGoalMinutes: u.dailyGoalMinutes,
    createdAt: u.createdAt,
  };
}

function getAuthenticatedUser(req: Request): StoredUser | null {
  const { token } = extractToken(req);
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  const store = readStore();
  return store.users.find((u) => u.id === verified.uid) || null;
}

// CSRF protection for cookie-authenticated mutations
function verifyCsrf(req: Request, res: Response, next: NextFunction): void {
  const { viaCookie } = extractToken(req);
  if (!viaCookie || ['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'TRAIN-ME') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) {
        next();
        return;
      }
    } catch {
      // fall through
    }
  }
  res.status(403).json({ error: 'Cross-site request blocked. Please reload and try again.' });
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function verifyMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 4) return false;
  if (mimeType === 'application/pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (mimeType === 'image/png') {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/webp') {
    return buf.length >= 12 && buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
  }
  return false;
}

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/webp': '.webp',
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Retry helper for transient Gemini API failures
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      const retryable = status === 503 || status === 500 || status === 429;
      if (!retryable || attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const anyErr = err as { status?: number; message?: string };
  const msg = anyErr?.message || 'Unable to generate an AI response right now.';
  if (msg.includes('API_KEY_INVALID') || anyErr?.status === 403) {
    return {
      status: 403,
      message: 'Please verify your Gemini API key in Settings > Secrets and try again.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || anyErr?.status === 429) {
    return {
      status: 429,
      message: 'AI usage limit reached temporarily. Please wait a moment and try again.',
    };
  }
  return { status: 502, message: 'The AI service encountered an issue. Please try again in a moment.' };
}

// ---------------- Express Setup ----------------
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '22mb' }));
app.use('/api', verifyCsrf);

// Basic security headers (no X-Frame-Options so AI Studio preview iframe works)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// ---------------- Auth Endpoints ----------------
app.post('/api/auth/register', (req: Request, res: Response) => {
  const name = sanitizeString(req.body?.name, 80);
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const qualification = sanitizeString(req.body?.qualification, 100) || 'Undergraduate Student';
  const targetExam = sanitizeString(req.body?.targetExam, 100) || 'General Competitive Exams';
  const learningLevelRaw = sanitizeString(req.body?.learningLevel, 20);
  const learningLevel: 'beginner' | 'intermediate' | 'advanced' =
    learningLevelRaw === 'advanced' || learningLevelRaw === 'intermediate' ? learningLevelRaw : 'beginner';
  const selectedSubjects = Array.isArray(req.body?.selectedSubjects)
    ? req.body.selectedSubjects
        .filter((s: unknown): s is string => typeof s === 'string')
        .map((s: string) => sanitizeString(s, 60))
        .filter(Boolean)
        .slice(0, 12)
    : ['Quantitative Aptitude', 'Logical Reasoning', 'English Language', 'General Science'];

  if (name.length < 2) {
    res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
    return;
  }
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    return;
  }

  const store = readStore();
  if (store.users.some((u) => u.email === email)) {
    res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hash,
    passwordSalt: salt,
    qualification,
    targetExam,
    learningLevel,
    selectedSubjects,
    dailyGoalMinutes: 120,
    createdAt: new Date().toISOString(),
  };

  store.users.push(newUser);
  writeStore(store);

  const token = signSessionToken(newUser.id);
  setSessionCookie(req, res, token);
  res.status(201).json({ user: toPublicUser(newUser), token });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Please enter both your email and password.' });
    return;
  }

  const store = readStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
    res.status(401).json({ error: 'Invalid email or password. Please try again.' });
    return;
  }

  const token = signSessionToken(user.id);
  setSessionCookie(req, res, token);
  res.json({ user: toPublicUser(user), token });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const { token } = extractToken(req);
  if (token) revokedTokens.add(token);
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  res.json({ user: toPublicUser(user) });
});

app.post('/api/auth/forgot-password', (req: Request, res: Response) => {
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const store = readStore();
  const user = store.users.find((u) => u.email === email);
  // Purge expired tokens
  store.resetTokens = store.resetTokens.filter((t) => t.expiresAt > Date.now() && t.email !== email);

  if (!user) {
    res.status(404).json({ error: 'No account found with that email address.' });
    return;
  }

  const resetCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  store.resetTokens.push({
    email,
    codeHash: hashResetCode(resetCode),
    expiresAt: Date.now() + RESET_TTL_MS,
  });
  writeStore(store);

  res.json({
    ok: true,
    message: 'Reset code generated (valid for 15 minutes). Because no email server is connected in this environment, your verification code is shown below.',
    previewResetCode: resetCode,
  });
});

app.post('/api/auth/reset-password', (req: Request, res: Response) => {
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const code = sanitizeString(req.body?.code, 16).toUpperCase();
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!isValidEmail(email) || !code || newPassword.length < 8) {
    res.status(400).json({ error: 'Enter your email, 6-character code, and a new password (at least 8 characters).' });
    return;
  }

  const store = readStore();
  const entryIdx = store.resetTokens.findIndex((t) => t.email === email && t.expiresAt > Date.now());
  if (entryIdx === -1) {
    res.status(400).json({ error: 'Reset code is missing or expired. Please request a new code.' });
    return;
  }

  const providedHash = Buffer.from(hashResetCode(code), 'hex');
  const expectedHash = Buffer.from(store.resetTokens[entryIdx].codeHash, 'hex');
  if (providedHash.length !== expectedHash.length || !crypto.timingSafeEqual(providedHash, expectedHash)) {
    res.status(400).json({ error: 'The verification code does not match. Please check and try again.' });
    return;
  }

  const user = store.users.find((u) => u.email === email);
  if (!user) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const { hash, salt } = hashPassword(newPassword);
  user.passwordHash = hash;
  user.passwordSalt = salt;
  store.resetTokens.splice(entryIdx, 1);
  writeStore(store);

  res.json({ ok: true, message: 'Password updated successfully. You can now sign in.' });
});

app.put('/api/profile', (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in to update your profile.' });
    return;
  }

  const store = readStore();
  const stored = store.users.find((u) => u.id === user.id);
  if (!stored) {
    res.status(404).json({ error: 'Account not found.' });
    return;
  }

  const name = sanitizeString(req.body?.name, 80);
  if (name.length >= 2) stored.name = name;
  if (typeof req.body?.qualification === 'string') stored.qualification = sanitizeString(req.body.qualification, 100);
  if (typeof req.body?.targetExam === 'string') stored.targetExam = sanitizeString(req.body.targetExam, 100);
  if (req.body?.learningLevel === 'beginner' || req.body?.learningLevel === 'intermediate' || req.body?.learningLevel === 'advanced') {
    stored.learningLevel = req.body.learningLevel;
  }
  if (Array.isArray(req.body?.selectedSubjects)) {
    stored.selectedSubjects = req.body.selectedSubjects
      .filter((s: unknown): s is string => typeof s === 'string')
      .map((s: string) => sanitizeString(s, 60))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (typeof req.body?.dailyGoalMinutes === 'number' && Number.isFinite(req.body.dailyGoalMinutes)) {
    stored.dailyGoalMinutes = Math.max(15, Math.min(720, Math.round(req.body.dailyGoalMinutes)));
  }

  writeStore(store);
  res.json({ user: toPublicUser(stored) });
});

// ---------------- Workspace Sync Endpoints ----------------
app.get('/api/workspace', (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in to access your synced study workspace.' });
    return;
  }
  const store = readStore();
  res.json({ data: store.workspaces[user.id] || null });
});

app.put('/api/workspace', (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    res.status(401).json({ error: 'Please sign in to save your study workspace.' });
    return;
  }
  const payload = req.body?.data;
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    res.status(400).json({ error: 'Invalid workspace payload.' });
    return;
  }
  const encoded = JSON.stringify(payload);
  if (encoded.length > 2 * 1024 * 1024) {
    res.status(413).json({ error: 'Workspace data exceeds the 2 MB sync limit.' });
    return;
  }
  const store = readStore();
  store.workspaces[user.id] = payload as Record<string, unknown>;
  writeStore(store);
  res.json({ ok: true });
});

// ---------------- File Upload & Safe Serving ----------------
app.post('/api/files/upload', (req: Request, res: Response) => {
  const user = getAuthenticatedUser(req);
  const originalName = sanitizeString(req.body?.name, 120).replace(/[^a-zA-Z0-9._\- ()]/g, '_') || 'document';
  const mimeType = sanitizeString(req.body?.mimeType, 80).toLowerCase();
  const base64Data = typeof req.body?.data === 'string' ? req.body.data : '';

  if (!(mimeType in MIME_TO_EXT)) {
    res.status(400).json({ error: 'Only PDF, PNG, JPEG, and WebP files are supported.' });
    return;
  }
  if (!base64Data) {
    res.status(400).json({ error: 'No file data was provided.' });
    return;
  }

  const cleaned = base64Data.includes(',') ? base64Data.slice(base64Data.indexOf(',') + 1) : base64Data;
  const buffer = Buffer.from(cleaned, 'base64');

  const maxBytes = 15 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    res.status(413).json({ error: 'File must be between 1 byte and 15 MB.' });
    return;
  }
  if (!verifyMagicBytes(buffer, mimeType)) {
    res.status(400).json({ error: 'File content does not match the declared file type.' });
    return;
  }

  const id = crypto.randomUUID();
  const ext = MIME_TO_EXT[mimeType];
  const storedFilename = `${id}${ext}`;
  const targetPath = path.resolve(UPLOAD_DIR, storedFilename);
  if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }

  fs.writeFileSync(targetPath, buffer);

  const meta: StoredFileMeta = {
    id,
    ownerId: user?.id || null,
    originalName,
    storedFilename,
    mimeType,
    sizeBytes: buffer.length,
    createdAt: new Date().toISOString(),
  };

  const store = readStore();
  store.files.push(meta);
  writeStore(store);

  res.status(201).json({
    file: {
      id: meta.id,
      originalName: meta.originalName,
      mimeType: meta.mimeType,
      sizeBytes: meta.sizeBytes,
      url: `/api/files/${meta.id}`,
      createdAt: meta.createdAt,
    },
  });
});

app.get('/api/files/:id', (req: Request, res: Response) => {
  const id = String(req.params.id || '');
  if (!UUID_REGEX.test(id)) {
    res.status(400).json({ error: 'Invalid file identifier.' });
    return;
  }
  const store = readStore();
  const meta = store.files.find((f) => f.id === id);
  if (!meta) {
    res.status(404).json({ error: 'File not found.' });
    return;
  }

  const resolvedPath = path.resolve(UPLOAD_DIR, meta.storedFilename);
  if (!resolvedPath.startsWith(UPLOAD_DIR + path.sep) || !fs.existsSync(resolvedPath)) {
    res.status(404).json({ error: 'File is no longer available.' });
    return;
  }

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  const safeName = meta.originalName.replace(/["\r\n]/g, '');
  res.setHeader('Content-Type', meta.mimeType);
  res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.sendFile(resolvedPath);
});

// ---------------- Gemini AI Doubt Clarification ----------------
app.post('/api/ai/clarify', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({ error: 'AI service is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }

  const question = sanitizeString(req.body?.question, 4000);
  const language = req.body?.language === 'telugu' || req.body?.language === 'both' ? req.body.language : 'english';
  const level = req.body?.level === 'intermediate' || req.body?.level === 'advanced' ? req.body.level : 'beginner';
  const subject = sanitizeString(req.body?.subject, 80) || 'General Studies';
  const history = Array.isArray(req.body?.history)
    ? req.body.history
        .slice(-8)
        .filter((m: unknown): m is { role: string; text: string } => !!m && typeof m === 'object')
        .map((m: { role: string; text: string }) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          text: sanitizeString(m.text, 2000),
        }))
        .filter((m: { text: string }) => m.text.length > 0)
    : [];

  const attachmentRaw = req.body?.attachment;
  let attachmentBlock: { type: 'image' | 'document'; mime_type: string; data: string } | null = null;
  if (attachmentRaw && typeof attachmentRaw === 'object') {
    const mime = sanitizeString(attachmentRaw.mimeType, 80).toLowerCase();
    const rawData = typeof attachmentRaw.data === 'string' ? attachmentRaw.data : '';
    const cleaned = rawData.includes(',') ? rawData.slice(rawData.indexOf(',') + 1) : rawData;
    const allowedMime = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
    if (!allowedMime.includes(mime)) {
      res.status(400).json({ error: 'Unsupported attachment format. Upload a PNG, JPEG, WebP image, or PDF.' });
      return;
    }
    const buf = Buffer.from(cleaned, 'base64');
    if (buf.length === 0 || buf.length > 10 * 1024 * 1024) {
      res.status(413).json({ error: 'Attachment must be under 10 MB for AI clarification.' });
      return;
    }
    if (!verifyMagicBytes(buf, mime)) {
      res.status(400).json({ error: 'The uploaded file content could not be verified.' });
      return;
    }
    attachmentBlock = {
      type: mime === 'application/pdf' ? 'document' : 'image',
      mime_type: mime,
      data: cleaned,
    };
  }

  if (!question && !attachmentBlock) {
    res.status(400).json({ error: 'Please type a question or attach an image/PDF.' });
    return;
  }

  const languageDirective =
    language === 'telugu'
      ? 'Respond clearly in natural Telugu (తెలుగు) script. Keep mathematical symbols, equations, formulas, and standard technical terms clear and recognizable (English terms in parentheses when helpful).'
      : language === 'both'
      ? 'Provide the complete explanation in clear English first, followed immediately by a clean, accurate Telugu (తెలుగు) explanation summarizing every step and the final answer.'
      : 'Respond in clear, simple English.';

  const levelDirective =
    level === 'beginner'
      ? 'Assume the student is a beginner. Define basic terms, avoid skipping algebraic or logical steps, and include an intuitive analogy or worked example.'
      : level === 'advanced'
      ? 'The student is preparing at an advanced competitive exam level. Include rigorous reasoning, edge cases, and fast time-saving exam shortcuts alongside the full derivation.'
      : 'Explain clearly at an intermediate college / competitive exam level with a balanced mix of conceptual clarity and speed tips.';

  const systemInstruction = `You are the TRAIN ME AI Doubt Clarification Tutor helping college students and competitive examination aspirants.
Subject context: ${subject}.
${languageDirective}
${levelDirective}

Format rules:
- Use clean Markdown headings (##), bullet points, numbered steps, and bold key terms.
- Break solutions into: 1. Concept / Formula Used, 2. Step-by-Step Solution, 3. Final Answer, 4. Worked Example or Shortcut Tip.
- Whenever a visual diagram helps understanding (geometry, circuits, cycles, Venn diagrams, flowcharts, number lines), include a clean text/ASCII diagram inside a fenced code block.
- If an image of handwritten notes or a PDF question paper is attached, carefully transcribe the relevant problem(s) first before solving. If handwriting is ambiguous, state the reading clearly.
- Stay accurate and double-check all arithmetic carefully. Never invent facts.`;

  const historyText =
    history.length > 0
      ? `Previous conversation context:\n${history
          .map((m: { role: string; text: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
          .join('\n\n')}\n\n---\nCurrent student request:\n`
      : '';

  const textPrompt = `${historyText}${
    question ||
    'Please read the attached handwritten question or PDF carefully, transcribe the question(s), and solve them step by step with clear explanations.'
  }`;

  const inputBlocks: Array<
    | { type: 'image'; mime_type: string; data: string }
    | { type: 'document'; mime_type: string; data: string }
    | { type: 'text'; text: string }
  > = [];

  if (attachmentBlock) {
    inputBlocks.push(attachmentBlock);
  }
  inputBlocks.push({ type: 'text', text: textPrompt });

  try {
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: inputBlocks,
        system_instruction: systemInstruction,
        store: false,
      })
    );

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({ error: 'The AI did not return a text response. Please rephrase your question and try again.' });
      return;
    }

    res.json({ answer });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------- Gemini AI Mentor Guidance ----------------
app.post('/api/ai/mentor', async (req: Request, res: Response) => {
  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({ error: 'Mentor AI service is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.' });
    return;
  }

  const message = sanitizeString(req.body?.message, 3000);
  const mentorSubject = sanitizeString(req.body?.subject, 80) || 'Overall Preparation';
  const topicType = sanitizeString(req.body?.topicType, 40) || 'guidance';
  const targetExam = sanitizeString(req.body?.targetExam, 100) || 'Competitive Examinations';
  const learningLevel =
    req.body?.learningLevel === 'intermediate' || req.body?.learningLevel === 'advanced'
      ? req.body.learningLevel
      : 'beginner';
  const progressSummary = sanitizeString(req.body?.progressSummary, 1000);
  const language = req.body?.language === 'telugu' ? 'telugu' : 'english';

  if (!message) {
    res.status(400).json({ error: 'Please enter your question or goal for your mentor.' });
    return;
  }

  const systemInstruction = `You are a supportive, experienced academic mentor inside TRAIN ME ("Learn Smart. Practice Better. Achieve More.").
Student Profile:
- Target Examination: ${targetExam}
- Learning Level: ${learningLevel}
- Focus Subject: ${mentorSubject}
- Request Category: ${topicType}
- Recorded Progress Snapshot: ${progressSummary || 'Student is just getting started.'}
- Language: ${language === 'telugu' ? 'Respond in clear Telugu (తెలుగు) with helpful English exam terms in parentheses where appropriate.' : 'Respond in clear, encouraging English.'}

Provide actionable, realistic mentorship:
- If asked for a study plan, produce a structured day-by-day or week-by-week table/list with realistic time blocks and revision slots.
- If asked for a performance review, honestly analyze the provided progress snapshot (without inventing scores) and recommend 3 concrete next actions.
- Give practical exam-day strategies, time-management rules, and active recall techniques suited to a ${learningLevel}-level student.
- Keep prose concise, warm, structured with Markdown headings, and easy to scan.`;

  try {
    const interaction = await callWithRetry(() =>
      ai.interactions.create({
        model: 'gemini-helium',
        input: message,
        system_instruction: systemInstruction,
        store: false,
      })
    );

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'Unable to generate mentorship guidance right now. Please try again.' });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const formatted = formatGeminiError(err);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---------------- Vite Dev / Static Prod ----------------
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TRAIN ME server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
