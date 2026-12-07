'use client';

import { useLayoutEffect, useRef } from 'react';
import { DOS_COLS, DOS_ROWS } from 'src/lib/cv-dos/dimensions';

type DosTermProps = {
  html: string;
};

export default function DosTerm({ html }: DosTermProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const term = ref.current;
    const page = term?.parentElement;
    if (!term || !page) {
      return;
    }

    const pageW = page.clientWidth;
    const pageH = page.clientHeight;
    const family = getComputedStyle(term).fontFamily;

    const probe = document.createElement('span');
    probe.style.cssText =
      'position:absolute;left:-9999px;visibility:hidden;white-space:pre;font-size:100px';
    probe.style.fontFamily = family;
    probe.textContent = '0'.repeat(DOS_COLS);
    document.body.appendChild(probe);
    const lineW = probe.getBoundingClientRect().width;
    document.body.removeChild(probe);

    const fontSize = (100 * pageW) / lineW;
    const lineHeight = pageH / DOS_ROWS;

    term.style.fontSize = `${fontSize}px`;
    term.style.lineHeight = `${lineHeight}px`;

    term.querySelectorAll<HTMLElement>('.r').forEach((row) => {
      row.style.height = `${lineHeight}px`;
      row.style.lineHeight = `${lineHeight}px`;
    });

    term.dataset.dosCalibrated = 'true';
  }, [html]);

  return <div ref={ref} className="term" dangerouslySetInnerHTML={{ __html: html }} />;
}