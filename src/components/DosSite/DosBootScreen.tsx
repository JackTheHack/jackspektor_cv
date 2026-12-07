'use client';

import { useEffect, useState } from 'react';

type DosBootScreenProps = {
  onDone: () => void;
  owner: string;
};

const LINES = [
  'Award BIOS v4.51PG, An Energy Star Ally',
  'Copyright (C) 1984-1998, Award Software, Inc.',
  '',
  'JACK SPEKTOR PORTFOLIO BIOS v1.0',
  'Checking RAM... 640K OK',
  'Loading COMMAND.COM ... OK',
  'Starting Norton Commander UI...',
];

export default function DosBootScreen({ onDone, owner }: DosBootScreenProps) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [skipped, setSkipped] = useState(false);

  useEffect(() => {
    if (skipped) {
      onDone();
      return;
    }
    if (visibleLines >= LINES.length) {
      const t = window.setTimeout(onDone, 350);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setVisibleLines((n) => n + 1), 120);
    return () => window.clearTimeout(t);
  }, [visibleLines, skipped, onDone]);

  useEffect(() => {
    const max = window.setTimeout(() => {
      setSkipped(true);
    }, 1500);
    return () => window.clearTimeout(max);
  }, []);

  const skip = () => {
    setSkipped(true);
  };

  return (
    <button
      type="button"
      className="dos-boot"
      onClick={skip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          skip();
        }
      }}
      aria-label="Boot sequence, press any key to skip"
    >
      <div className="dos-boot-inner">
        {LINES.slice(0, visibleLines).map((line, i) => (
          <div key={i} className="dos-boot-line">
            {line || '\u00A0'}
          </div>
        ))}
        {visibleLines < LINES.length ? (
          <span className="dos-boot-cursor" aria-hidden="true">
            █
          </span>
        ) : null}
        <div className="dos-boot-hint dos-tone-g">Press any key… — {owner}</div>
      </div>
    </button>
  );
}
