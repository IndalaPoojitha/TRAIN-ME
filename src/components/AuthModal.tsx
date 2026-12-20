import React, { useState } from 'react';
import { X, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { LearningLevel, UserProfile } from '../types';
import { apiRequest, setAuthToken } from '../utils/api';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'register' | 'forgot';
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'login',
  onClose,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [qualification, setQualification] = useState('B.Tech / Undergraduate');
  const [targetExam, setTargetExam] = useState('SSC / Banking / State PSC');
  const [learningLevel, setLearningLevel] = useState<LearningLevel>('beginner');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([
    'Quantitative Aptitude',
    'Logical Reasoning',
    'English Language',
  ]);
  const [resetCode, setResetCode] = useState('');
  const [previewResetCode, setPreviewResetCode] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (!open) return null;

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  const resetMessages = () => {
    setError(null);
    setInfo(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await apiRequest<{ user: UserProfile; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          password,
          qualification,
          targetExam,
          learningLevel,
          selectedSubjects: selectedSubjects.length ? selectedSubjects : ['Quantitative Aptitude'],
        }),
      });
      setAuthToken(res.token);
      onAuthenticated(res.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string; previewResetCode?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          body: JSON.stringify({ email }),
        }
      );
      setInfo(res.message);
      setPreviewResetCode(res.previewResetCode || null);
      if (res.previewResetCode) setResetCode(res.previewResetCode);
      setMode('reset');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not request reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    setLoading(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email, code: resetCode, newPassword }),
      });
      setInfo(res.message);
      setMode('login');
      setPassword('');
      setPreviewResetCode(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1020]/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Account Access"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E4E7F1] bg-white p-6 shadow-xl dark:border-[#232D48] dark:bg-[#131A2E]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {(mode === 'forgot' || mode === 'reset') && (
              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('login');
                }}
                className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
              </button>
            )}
            <h2 className="text-xl font-bold text-[#11182E] dark:text-white">
              {mode === 'login' && 'Sign in to TRAIN ME'}
              {mode === 'register' && 'Create your student account'}
              {mode === 'forgot' && 'Reset your password'}
              {mode === 'reset' && 'Enter verification code'}
            </h2>
            <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
              {mode === 'login' && 'Sync your bookmarks, notes, papers, and daily goals.'}
              {mode === 'register' && 'Personalize study plans, exams, and saved progress.'}
              {mode === 'forgot' && 'Enter your registered email to generate a reset code.'}
              {mode === 'reset' && 'Choose a new password with at least 8 characters.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-[#525B75] transition-colors hover:bg-[#F3F5FB] dark:text-[#94A3B8] dark:hover:bg-[#1E2942]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {(mode === 'login' || mode === 'register') && (
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-[#F3F5FB] p-1 dark:bg-[#0D1326]">
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode('login');
              }}
              className={`rounded-md py-2 text-sm font-medium transition-colors ${
                mode === 'login'
                  ? 'bg-white text-[#11182E] shadow-sm dark:bg-[#1D2842] dark:text-white'
                  : 'text-[#525B75] hover:text-[#11182E] dark:text-[#94A3B8]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                resetMessages();
                setMode('register');
              }}
              className={`rounded-md py-2 text-sm font-medium transition-colors ${
                mode === 'register'
                  ? 'bg-white text-[#11182E] shadow-sm dark:bg-[#1D2842] dark:text-white'
                  : 'text-[#525B75] hover:text-[#11182E] dark:text-[#94A3B8]'
              }`}
            >
              Register
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-sm text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
            <p>{info}</p>
            {previewResetCode && (
              <p className="mt-2 font-mono text-base font-semibold tracking-wider text-[#1D4ED8] dark:text-[#93C5FD]">
                {previewResetCode}
              </p>
            )}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2.5 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('forgot');
                  }}
                  className="text-xs font-medium text-[#2563EB] hover:underline dark:text-[#60A5FA]"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Password (min. 8 characters)
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">
                  Qualification
                </label>
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">
                  Target Exam
                </label>
                <input
                  type="text"
                  value={targetExam}
                  onChange={(e) => setTargetExam(e.target.value)}
                  className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">
                Learning Level
              </label>
              <select
                value={learningLevel}
                onChange={(e) => setLearningLevel(e.target.value as LearningLevel)}
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              >
                <option value="beginner">Beginner — build fundamentals step by step</option>
                <option value="intermediate">Intermediate — balance concept & speed</option>
                <option value="advanced">Advanced — exam shortcuts & accuracy</option>
              </select>
            </div>
            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#525B75] dark:text-[#94A3B8]">
                Select focus subjects
              </span>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SUBJECTS.map((sub) => {
                  const active = selectedSubjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => toggleSubject(sub)}
                      className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8] dark:border-[#60A5FA] dark:bg-[#1E3A8A]/40 dark:text-[#BFDBFE]'
                          : 'border-[#E4E7F1] bg-white text-[#525B75] hover:bg-[#F7F8FC] dark:border-[#232D48] dark:bg-[#0D1326] dark:text-[#94A3B8]'
                      }`}
                    >
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-2 w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Registered email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2.5 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {loading ? 'Generating code...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                Verification code
              </label>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value.toUpperCase())}
                placeholder="6-character code"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2.5 font-mono text-sm uppercase tracking-widest text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1E293B] dark:text-[#E2E8F0]">
                New password (min. 8 characters)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full rounded-lg border border-[#D8DEEC] bg-white px-3.5 py-2.5 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#2563EB] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {loading ? 'Updating password...' : 'Update Password'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
