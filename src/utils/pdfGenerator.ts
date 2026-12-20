import { jsPDF } from 'jspdf';
import { QuestionPaper, ReferenceBook, ShortNote } from '../types';

function safeFilename(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'trainme-document';
}

function addHeader(doc: jsPDF, title: string, subtitle: string) {
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('TRAIN ME', 14, 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Learn Smart. Practice Better. Achieve More.', 14, 18);

  doc.setTextColor(17, 24, 46);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  const titleLines = doc.splitTextToSize(title, 182);
  doc.text(titleLines, 14, 40);

  doc.setTextColor(82, 91, 117);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(subtitle, 14, 40 + titleLines.length * 7);

  return 48 + titleLines.length * 7;
}

function ensurePage(doc: jsPDF, y: number, needed = 18): number {
  if (y + needed > 280) {
    doc.addPage();
    return 20;
  }
  return y;
}

export function downloadNoteAsPdf(note: ShortNote): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = addHeader(
    doc,
    note.topic,
    `${note.subject}  |  ${note.chapter}${note.isSample ? '  |  Sample Content' : ''}`
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  const summaryLines = doc.splitTextToSize(note.summary, 182);
  doc.text(summaryLines, 14, y);
  y += summaryLines.length * 5.5 + 8;

  if (note.definitions.length > 0) {
    y = ensurePage(doc, y, 22);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text('Key Definitions', 14, y);
    y += 7;
    doc.setFontSize(10);
    for (const def of note.definitions) {
      y = ensurePage(doc, y, 16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(17, 24, 46);
      doc.text(`${def.term}:`, 14, y);
      y += 5;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(def.meaning, 178);
      doc.text(lines, 18, y);
      y += lines.length * 5 + 4;
    }
    y += 4;
  }

  if (note.formulas.length > 0) {
    y = ensurePage(doc, y, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(124, 58, 237);
    doc.text('Important Formulas', 14, y);
    y += 7;
    doc.setFont('courier', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    for (const f of note.formulas) {
      y = ensurePage(doc, y, 10);
      const fLines = doc.splitTextToSize(`• ${f}`, 176);
      doc.text(fLines, 16, y);
      y += fLines.length * 5.5 + 2;
    }
    y += 5;
  }

  if (note.keyPoints.length > 0) {
    y = ensurePage(doc, y, 20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text('Quick Revision Points', 14, y);
    y += 7;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    for (const kp of note.keyPoints) {
      y = ensurePage(doc, y, 12);
      const kpLines = doc.splitTextToSize(`- ${kp}`, 178);
      doc.text(kpLines, 16, y);
      y += kpLines.length * 5 + 3;
    }
  }

  doc.save(`${safeFilename(note.topic)}-notes.pdf`);
}

export function downloadPaperAsPdf(paper: QuestionPaper, includeSolutions = true): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = addHeader(
    doc,
    paper.title,
    `${paper.exam}  |  ${paper.subject}  |  Year ${paper.year}  |  ${paper.durationMinutes} mins${paper.isSample ? '  |  Sample Paper' : ''}`
  );

  for (const q of paper.questions) {
    y = ensurePage(doc, y, 36);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(17, 24, 46);
    const qLines = doc.splitTextToSize(`Q${q.number}. ${q.question} (${q.marks} mark${q.marks > 1 ? 's' : ''})`, 182);
    doc.text(qLines, 14, y);
    y += qLines.length * 5.2 + 3;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85);
    q.options.forEach((opt, idx) => {
      y = ensurePage(doc, y, 8);
      const label = String.fromCharCode(65 + idx);
      const optLines = doc.splitTextToSize(`${label}) ${opt}`, 176);
      doc.text(optLines, 18, y);
      y += optLines.length * 4.8 + 1.5;
    });

    if (includeSolutions) {
      y = ensurePage(doc, y, 16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(37, 99, 235);
      doc.setFontSize(9.5);
      doc.text(`Answer: ${String.fromCharCode(65 + q.correctIndex)}) ${q.options[q.correctIndex] || ''}`, 18, y + 1);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(82, 91, 117);
      const expLines = doc.splitTextToSize(`Explanation: ${q.explanation}`, 174);
      doc.text(expLines, 18, y);
      y += expLines.length * 4.6 + 6;
    } else {
      y += 5;
    }
  }

  doc.save(`${safeFilename(paper.title)}.pdf`);
}

export function downloadBookSummaryAsPdf(book: ReferenceBook): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = addHeader(
    doc,
    book.title,
    `By ${book.author}  |  ${book.subject}  |  ${book.topic}${book.isSample ? '  |  Sample Study Excerpt' : ''}`
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  const descLines = doc.splitTextToSize(book.description, 182);
  doc.text(descLines, 14, y);
  y += descLines.length * 5.5 + 8;

  for (const page of book.previewPages || []) {
    y = ensurePage(doc, y, 30);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(37, 99, 235);
    doc.text(`Page ${page.pageNumber}: ${page.heading}`, 14, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const lines = doc.splitTextToSize(page.content, 180);
    doc.text(lines, 14, y);
    y += lines.length * 5.2 + 4;

    if (page.formula) {
      y = ensurePage(doc, y, 14);
      doc.setFillColor(243, 240, 255);
      doc.rect(14, y - 3, 182, 10, 'F');
      doc.setFont('courier', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(91, 33, 182);
      doc.text(page.formula, 18, y + 3.5);
      y += 13;
    }
    y += 4;
  }

  doc.save(`${safeFilename(book.title)}-excerpt.pdf`);
}
