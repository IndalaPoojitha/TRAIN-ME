import React from 'react';

interface MarkdownViewProps {
  content: string;
  className?: string;
}

function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let keyIdx = 0;

  while (remaining.length > 0) {
    // Bold **...**
    const boldMatch = remaining.match(/\*\*([^*]+)\*\*/);
    // Inline code `...`
    const codeMatch = remaining.match(/`([^`]+)`/);
    // Italic *...*
    const italicMatch = remaining.match(/(?<!\*)\*([^*]+)\*(?!\*)/);

    const candidates = [
      boldMatch ? { type: 'bold', index: boldMatch.index ?? 0, len: boldMatch[0].length, val: boldMatch[1] } : null,
      codeMatch ? { type: 'code', index: codeMatch.index ?? 0, len: codeMatch[0].length, val: codeMatch[1] } : null,
      italicMatch ? { type: 'italic', index: italicMatch.index ?? 0, len: italicMatch[0].length, val: italicMatch[1] } : null,
    ].filter((c): c is NonNullable<typeof c> => c !== null);

    if (candidates.length === 0) {
      nodes.push(<React.Fragment key={keyIdx++}>{remaining}</React.Fragment>);
      break;
    }

    candidates.sort((a, b) => a.index - b.index);
    const earliest = candidates[0];

    if (earliest.index > 0) {
      nodes.push(<React.Fragment key={keyIdx++}>{remaining.slice(0, earliest.index)}</React.Fragment>);
    }

    if (earliest.type === 'bold') {
      nodes.push(
        <strong key={keyIdx++} className="font-semibold text-[#11182E] dark:text-white">
          {earliest.val}
        </strong>
      );
    } else if (earliest.type === 'code') {
      nodes.push(
        <code
          key={keyIdx++}
          className="rounded bg-[#EFF2FA] px-1.5 py-0.5 font-mono text-[0.88em] text-[#1D4ED8] dark:bg-[#1E2942] dark:text-[#93C5FD]"
        >
          {earliest.val}
        </code>
      );
    } else {
      nodes.push(
        <em key={keyIdx++} className="italic">
          {earliest.val}
        </em>
      );
    }

    remaining = remaining.slice(earliest.index + earliest.len);
  }

  return nodes;
}

export const MarkdownView: React.FC<MarkdownViewProps> = ({ content, className = '' }) => {
  const lines = content.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block (diagrams / formulas)
    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1; // skip closing fence
      blocks.push(
        <pre
          key={`code-${i}`}
          className="my-3 overflow-x-auto rounded-lg border border-[#E4E7F1] bg-[#F7F8FC] p-3.5 font-mono text-xs leading-relaxed text-[#1E293B] dark:border-[#232D48] dark:bg-[#0D1326] dark:text-[#E2E8F0]"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1].trim())) {
      const parseRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim());

      const headers = parseRow(line);
      i += 2; // skip header & divider
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        bodyRows.push(parseRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="my-3 overflow-x-auto rounded-lg border border-[#E4E7F1] dark:border-[#232D48]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F3F5FB] text-xs font-semibold text-[#334155] dark:bg-[#19223B] dark:text-[#CBD5E1]">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-3 py-2">
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E7F1] dark:divide-[#232D48]">
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-[#334155] dark:text-[#CBD5E1]">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls =
        level === 1
          ? 'mt-4 mb-2 text-lg font-bold text-[#11182E] dark:text-white'
          : level === 2
          ? 'mt-4 mb-1.5 text-base font-semibold text-[#1D4ED8] dark:text-[#93C5FD]'
          : 'mt-3 mb-1 text-sm font-semibold text-[#11182E] dark:text-[#E2E8F0]';
      blocks.push(
        <h4 key={`h-${i}`} className={cls}>
          {renderInline(text)}
        </h4>
      );
      i += 1;
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="my-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="my-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-1.5 text-sm leading-relaxed text-[#334155] dark:text-[#CBD5E1]">
        {renderInline(line)}
      </p>
    );
    i += 1;
  }

  return <div className={`space-y-0.5 ${className}`}>{blocks}</div>;
};
