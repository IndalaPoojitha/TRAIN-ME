import React, { useState } from 'react';
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  Download,
  Upload,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_SUBJECTS } from '../data/sampleData';
import { BookBookmark, ReferenceBook } from '../types';
import { apiRequest, isSafeUrl, readFileAsDataUrl } from '../utils/api';
import { downloadBookSummaryAsPdf } from '../utils/pdfGenerator';

interface ReferenceBooksViewProps {
  books: ReferenceBook[];
  searchQuery: string;
  bookmarkedBookIds: string[];
  bookPageBookmarks: BookBookmark[];
  onToggleBookmark: (bookId: string) => void;
  onAddBook: (book: ReferenceBook) => void;
  onDeleteCustomBook: (bookId: string) => void;
  onOpenReader: (book: ReferenceBook) => void;
}

export const ReferenceBooksView: React.FC<ReferenceBooksViewProps> = ({
  books,
  searchQuery,
  bookmarkedBookIds,
  bookPageBookmarks,
  onToggleBookmark,
  onAddBook,
  onDeleteCustomBook,
  onOpenReader,
}) => {
  const [localSearch, setLocalSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState(ALL_SUBJECTS[0]);
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const combinedSearch = (localSearch || searchQuery).trim().toLowerCase();

  const filteredBooks = books.filter((b) => {
    if (subjectFilter !== 'All' && b.subject !== subjectFilter) return false;
    if (onlyBookmarked && !bookmarkedBookIds.includes(b.id)) return false;
    if (!combinedSearch) return true;
    return (
      b.title.toLowerCase().includes(combinedSearch) ||
      b.author.toLowerCase().includes(combinedSearch) ||
      b.subject.toLowerCase().includes(combinedSearch) ||
      b.topic.toLowerCase().includes(combinedSearch)
    );
  });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (!title.trim() || !selectedFile) {
      setUploadError('Please enter a book title and select a PDF file.');
      return;
    }
    if (selectedFile.type !== 'application/pdf') {
      setUploadError('Only PDF files are supported for reference books.');
      return;
    }
    if (selectedFile.size > 15 * 1024 * 1024) {
      setUploadError('Please choose a PDF file smaller than 15 MB.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(selectedFile);
      const res = await apiRequest<{
        file: { id: string; originalName: string; mimeType: string; sizeBytes: number; url: string };
      }>('/api/files/upload', {
        method: 'POST',
        body: JSON.stringify({
          name: selectedFile.name,
          mimeType: selectedFile.type,
          data: dataUrl,
        }),
      });

      const newBook: ReferenceBook = {
        id: `book-custom-${Date.now()}`,
        title: title.trim(),
        author: author.trim() || 'Uploaded by student',
        subject,
        topic: topic.trim() || 'General',
        description: description.trim() || `Uploaded PDF (${(res.file.sizeBytes / (1024 * 1024)).toFixed(2)} MB).`,
        pagesCount: 1,
        isSample: false,
        uploadedFileUrl: res.file.url,
        uploadedMimeType: res.file.mimeType,
        addedAt: new Date().toISOString().slice(0, 10),
      };

      onAddBook(newBook);
      setShowUpload(false);
      setTitle('');
      setAuthor('');
      setTopic('');
      setDescription('');
      setSelectedFile(null);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = (book: ReferenceBook) => {
    if (book.uploadedFileUrl && isSafeUrl(book.uploadedFileUrl)) {
      const a = document.createElement('a');
      a.href = `${book.uploadedFileUrl}?download=1`;
      a.download = `${book.title}.pdf`;
      a.click();
    } else {
      downloadBookSummaryAsPdf(book);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#11182E] dark:text-white">
            Reference Books & Study Guides
          </h2>
          <p className="mt-1 text-sm text-[#525B75] dark:text-[#94A3B8]">
            Read sample multi-page guides, download real PDF excerpts, or upload your own PDF textbooks (up to 15 MB).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowUpload((v) => !v)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1D4ED8]"
        >
          <Upload className="h-4 w-4" />
          Upload PDF Book
        </button>
      </div>

      {/* Upload Drawer */}
      {showUpload && (
        <form
          onSubmit={handleUploadSubmit}
          className="rounded-xl border border-[#C7D2FE] bg-white p-5 dark:border-[#312E81] dark:bg-[#131A2E]"
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#11182E] dark:text-white">
              Add a PDF Reference Book
            </h3>
            <button
              type="button"
              onClick={() => setShowUpload(false)}
              className="rounded-md p-1 text-[#64748B] hover:bg-[#F3F5FB] dark:hover:bg-[#1E2942]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {uploadError && (
            <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {uploadError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Book title"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            >
              {ALL_SUBJECTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (e.g., Algebra, Networks)"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary (optional)"
              className="rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-2 text-sm text-[#11182E] sm:col-span-2 focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
            />
            <div className="sm:col-span-2">
              <label className="flex cursor-pointer items-center justify-center rounded-lg border border-dashed border-[#93C5FD] bg-[#EFF6FF]/60 px-4 py-4 text-sm text-[#1D4ED8] hover:bg-[#EFF6FF] dark:border-[#3B82F6]/40 dark:bg-[#1D3566]/20 dark:text-[#93C5FD]">
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                />
                {selectedFile ? selectedFile.name : 'Choose a PDF file from your device (max 15 MB)'}
              </label>
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUpload(false)}
              className="rounded-lg border border-[#D8DEEC] px-4 py-2 text-sm font-medium text-[#475569] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:text-[#CBD5E1] dark:hover:bg-[#1E2942]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60"
            >
              {uploading ? 'Uploading...' : 'Save Book'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
          <input
            type="search"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by book title, author, subject, or topic..."
            className="w-full rounded-lg border border-[#E4E7F1] bg-white py-2 pl-9 pr-3 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
          />
        </label>
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="rounded-lg border border-[#E4E7F1] bg-white px-3 py-2 text-sm text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-white"
        >
          <option value="All">All Subjects</option>
          {ALL_SUBJECTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOnlyBookmarked((b) => !b)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors ${
            onlyBookmarked
              ? 'border-[#7C3AED] bg-[#F3F0FF] text-[#6D28D9] dark:border-[#A78BFA] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
              : 'border-[#E4E7F1] bg-white text-[#475569] hover:bg-[#F3F5FB] dark:border-[#1E2942] dark:bg-[#131A2E] dark:text-[#CBD5E1]'
          }`}
        >
          <Bookmark className="h-4 w-4" /> Saved Only
        </button>
      </div>

      {/* Book Grid */}
      {filteredBooks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-[#2B3754] dark:bg-[#131A2E]">
          <BookOpen className="mx-auto h-8 w-8 text-[#94A3B8]" />
          <p className="mt-3 text-sm font-medium text-[#11182E] dark:text-white">
            No matching reference books found
          </p>
          <p className="mt-1 text-xs text-[#525B75] dark:text-[#94A3B8]">
            Try clearing your filters or upload your own PDF textbook.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredBooks.map((book) => {
            const isSaved = bookmarkedBookIds.includes(book.id);
            const savedPages = bookPageBookmarks.filter((pb) => pb.bookId === book.id).length;
            return (
              <article
                key={book.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[#E4E7F1] bg-white dark:border-[#1E2942] dark:bg-[#131A2E]"
              >
                <div className="flex flex-1 gap-4 p-5">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={`Cover for ${book.title}`}
                      referrerPolicy="no-referrer"
                      className="hidden h-28 w-20 shrink-0 rounded-lg border border-[#E4E7F1] object-cover sm:block dark:border-[#232D48]"
                    />
                  ) : (
                    <div className="hidden h-28 w-20 shrink-0 flex-col items-center justify-center rounded-lg bg-[#EFF6FF] text-[#2563EB] sm:flex dark:bg-[#1D3566]/40 dark:text-[#93C5FD]">
                      <BookOpen className="h-7 w-7" />
                      <span className="mt-1 font-mono text-[10px] font-semibold">PDF</span>
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
                        {book.subject} · {book.isSample ? 'Sample Guide' : 'Uploaded PDF'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(book.id)}
                        aria-label={isSaved ? 'Remove bookmark' : 'Bookmark book'}
                        className={`rounded-md p-1 transition-colors ${
                          isSaved
                            ? 'text-[#7C3AED] dark:text-[#C4B5FD]'
                            : 'text-[#94A3B8] hover:text-[#2563EB]'
                        }`}
                      >
                        {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                      </button>
                    </div>
                    <h3 className="mt-1 text-base font-bold leading-snug text-[#11182E] dark:text-white">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#525B75] dark:text-[#94A3B8]">
                      By {book.author} · {book.topic}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[#475569] dark:text-[#CBD5E1]">
                      {book.description}
                    </p>
                    {savedPages > 0 && (
                      <p className="mt-2 text-xs font-medium text-[#7C3AED] dark:text-[#C4B5FD]">
                        {savedPages} page bookmark{savedPages > 1 ? 's' : ''} saved
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4E7F1] bg-[#F9FAFD] px-5 py-3 dark:border-[#1E2942] dark:bg-[#0F1629]">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenReader(book)}
                      className="rounded-lg bg-[#2563EB] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                    >
                      Read Now
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(book)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D8DEEC] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F3F5FB] dark:border-[#2B3754] dark:bg-[#151F38] dark:text-[#E2E8F0]"
                    >
                      <Download className="h-3.5 w-3.5" /> PDF
                    </button>
                  </div>
                  {!book.isSample && (
                    <button
                      type="button"
                      onClick={() => onDeleteCustomBook(book.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
