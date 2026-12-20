import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Bookmark, BookmarkCheck, Download } from 'lucide-react';
import { BookBookmark, ReferenceBook } from '../types';
import { downloadBookSummaryAsPdf } from '../utils/pdfGenerator';
import { isSafeUrl } from '../utils/api';

interface PdfViewerModalProps {
  book: ReferenceBook | null;
  pageBookmarks: BookBookmark[];
  onClose: () => void;
  onTogglePageBookmark: (bookId: string, pageNumber: number, note: string) => void;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  book,
  pageBookmarks,
  onClose,
  onTogglePageBookmark,
}) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [bookmarkNote, setBookmarkNote] = useState('');

  useEffect(() => {
    setPageIndex(0);
    setBookmarkNote('');
  }, [book?.id]);

  if (!book) return null;

  const isUploadedPdf = Boolean(book.uploadedFileUrl && isSafeUrl(book.uploadedFileUrl));
  const pages = book.previewPages || [];
  const currentPage = pages[pageIndex];
  const activePageNumber = currentPage?.pageNumber ?? pageIndex + 1;
  const isCurrentBookmarked = pageBookmarks.some(
    (b) => b.bookId === book.id && b.pageNumber === activePageNumber
  );

  const handleDownload = () => {
    if (isUploadedPdf && book.uploadedFileUrl) {
      const a = document.createElement('a');
      a.href = `${book.uploadedFileUrl}?download=1`;
      a.download = `${book.title}.pdf`;
      a.click();
    } else {
      downloadBookSummaryAsPdf(book);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1020]/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Reader: ${book.title}`}
    >
      <div className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4E7F1] bg-white shadow-2xl dark:border-[#232D48] dark:bg-[#131A2E]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E7F1] px-5 py-3.5 dark:border-[#232D48]">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-[#11182E] dark:text-white">
              {book.title}
            </h3>
            <p className="text-xs text-[#525B75] dark:text-[#94A3B8]">
              {book.author} · {book.subject}
              {book.isSample ? ' · Sample Excerpt' : ' · Uploaded PDF'}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8DEEC] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F7F8FC] dark:border-[#2B3754] dark:bg-[#1B243D] dark:text-white dark:hover:bg-[#243052]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reader"
              className="rounded-lg p-1.5 text-[#525B75] hover:bg-[#F3F5FB] dark:text-[#94A3B8] dark:hover:bg-[#1E2942]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {isUploadedPdf ? (
          <div className="relative flex-1 bg-[#F3F5FB] dark:bg-[#0D1326]">
            <iframe
              src={book.uploadedFileUrl}
              title={book.title}
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-y-auto bg-[#F7F8FC] p-5 sm:p-8 dark:bg-[#0B1020]">
            {currentPage ? (
              <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col rounded-xl border border-[#E4E7F1] bg-white p-6 shadow-sm sm:p-8 dark:border-[#232D48] dark:bg-[#131A2E]">
                <div className="mb-4 flex items-center justify-between text-xs text-[#525B75] dark:text-[#94A3B8]">
                  <span className="font-mono tabular-nums">
                    Page {currentPage.pageNumber} of {pages.length}
                  </span>
                  <span>{book.topic}</span>
                </div>
                <h4 className="mb-4 text-xl font-bold text-[#11182E] dark:text-white">
                  {currentPage.heading}
                </h4>
                <div className="space-y-4 whitespace-pre-line text-[15px] leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
                  {currentPage.content}
                </div>
                {currentPage.formula && (
                  <div className="mt-6 rounded-xl border border-[#DDD6FE] bg-[#F3F0FF] px-4 py-3.5 font-mono text-sm font-medium text-[#5B21B6] dark:border-[#4C1D95] dark:bg-[#2E1065]/40 dark:text-[#DDD6FE]">
                    {currentPage.formula}
                  </div>
                )}

                <div className="mt-auto pt-8">
                  <div className="flex flex-col gap-2 border-t border-[#E4E7F1] pt-4 sm:flex-row sm:items-center dark:border-[#232D48]">
                    <input
                      type="text"
                      value={bookmarkNote}
                      onChange={(e) => setBookmarkNote(e.target.value)}
                      placeholder="Optional note for this page bookmark..."
                      className="flex-1 rounded-lg border border-[#D8DEEC] bg-[#F7F8FC] px-3 py-1.5 text-xs text-[#11182E] focus:border-[#2563EB] focus:outline-none dark:border-[#2B3754] dark:bg-[#0D1326] dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onTogglePageBookmark(
                          book.id,
                          currentPage.pageNumber,
                          bookmarkNote.trim() || currentPage.heading
                        );
                        setBookmarkNote('');
                      }}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                        isCurrentBookmarked
                          ? 'bg-[#F3F0FF] text-[#6D28D9] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isCurrentBookmarked ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" /> Page Bookmarked
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-3.5 w-3.5" /> Bookmark Page
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="m-auto text-center text-sm text-[#525B75] dark:text-[#94A3B8]">
                No readable pages are attached to this item.
              </div>
            )}
          </div>
        )}

        {/* Footer Pagination (for sample guides) */}
        {!isUploadedPdf && pages.length > 1 && (
          <div className="flex items-center justify-between border-t border-[#E4E7F1] px-5 py-3 dark:border-[#232D48]">
            <button
              type="button"
              disabled={pageIndex === 0}
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-[#F3F5FB] disabled:opacity-40 dark:text-white dark:hover:bg-[#1E2942]"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <div className="flex items-center gap-1.5">
              {pages.map((p, idx) => {
                const marked = pageBookmarks.some(
                  (b) => b.bookId === book.id && b.pageNumber === p.pageNumber
                );
                return (
                  <button
                    key={p.pageNumber}
                    type="button"
                    onClick={() => setPageIndex(idx)}
                    className={`h-8 w-8 rounded-md font-mono text-xs font-medium tabular-nums transition-colors ${
                      idx === pageIndex
                        ? 'bg-[#2563EB] text-white'
                        : marked
                        ? 'bg-[#F3F0FF] text-[#6D28D9] dark:bg-[#2E1065]/60 dark:text-[#DDD6FE]'
                        : 'text-[#525B75] hover:bg-[#F3F5FB] dark:text-[#94A3B8] dark:hover:bg-[#1E2942]'
                    }`}
                  >
                    {p.pageNumber}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={pageIndex === pages.length - 1}
              onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium text-[#1E293B] hover:bg-[#F3F5FB] disabled:opacity-40 dark:text-white dark:hover:bg-[#1E2942]"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
