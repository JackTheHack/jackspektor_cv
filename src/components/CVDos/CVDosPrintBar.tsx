'use client';

import Link from 'next/link';
import DosPdfDownloadButton from './DosPdfDownloadButton';

export default function CVDosPrintBar() {
  return (
    <div className="cv-dos-print-bar">
      <DosPdfDownloadButton size="md">Download DOS PDF</DosPdfDownloadButton>
      <Link href="/">← Back to site</Link>
    </div>
  );
}