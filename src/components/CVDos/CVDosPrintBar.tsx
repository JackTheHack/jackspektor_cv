'use client';

import Link from 'next/link';

export default function CVDosPrintBar() {
  return (
    <div className="cv-dos-print-bar">
      <button type="button" onClick={() => window.print()}>
        Print / Save as PDF
      </button>
      <Link href="/">← Back to site</Link>
    </div>
  );
}
