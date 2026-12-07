'use client';

import type { RefObject } from 'react';
import type { DosBlock, DosSpan, DosViewContent } from 'src/lib/dos-site/types';

type DosContentViewProps = {
  content: DosViewContent | null;
  onOpenImage: (src: string, alt: string) => void;
  scrollRef?: RefObject<HTMLDivElement>;
};

function spanClass(tone: DosSpan['tone']): string {
  switch (tone) {
    case 'heading':
      return 'dos-tone-y';
    case 'link':
      return 'dos-tone-c dos-link';
    case 'bullet':
      return 'dos-tone-cl';
    case 'label':
      return 'dos-tone-y';
    case 'dim':
      return 'dos-tone-g';
    default:
      return 'dos-tone-n';
  }
}

function renderSpans(spans: DosSpan[]) {
  return spans.map((span, index) => {
    if (span.tone === 'link' && span.href) {
      const external = span.href.startsWith('http');
      return (
        <a
          key={index}
          href={span.href}
          className={spanClass(span.tone)}
          {...(external
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : {})}
        >
          {span.text}
        </a>
      );
    }
    return (
      <span key={index} className={spanClass(span.tone)}>
        {span.text}
      </span>
    );
  });
}

function renderBlock(
  block: DosBlock,
  index: number,
  onOpenImage: (src: string, alt: string) => void,
) {
  switch (block.type) {
    case 'blank':
      return (
        <div key={index} className="dos-content-line" aria-hidden="true">
          {'\u00A0'}
        </div>
      );
    case 'image':
      return (
        <div key={index} className="dos-content-line dos-image-row">
          <button
            type="button"
            className="dos-img-btn"
            onClick={() => onOpenImage(block.src, block.alt)}
            aria-label={`View image: ${block.alt}`}
          >
            [IMG] view — {block.alt}
          </button>
          {block.caption ? (
            <div className="dos-tone-g dos-caption">{block.caption}</div>
          ) : null}
        </div>
      );
    case 'heading':
      return (
        <div
          key={index}
          className={`dos-content-line dos-heading dos-h${Math.min(block.level, 3)}`}
          role="heading"
          aria-level={Math.min(block.level, 6)}
        >
          {renderSpans(block.spans)}
        </div>
      );
    case 'bullet':
    case 'paragraph':
      return (
        <div key={index} className="dos-content-line">
          {renderSpans(block.spans)}
        </div>
      );
    default:
      return null;
  }
}

export default function DosContentView({
  content,
  onOpenImage,
  scrollRef,
}: DosContentViewProps) {
  if (!content) {
    return (
      <div className="dos-content-empty dos-tone-g" ref={scrollRef}>
        Select a file and press Enter — F1 Help
      </div>
    );
  }

  return (
    <article
      className="dos-content-view"
      ref={scrollRef}
      aria-label={content.title}
    >
      <header className="dos-content-header">
        <div className="dos-tone-y">{content.pathLabel}</div>
      </header>
      <div className="dos-sr-text">
        {content.blocks
          .map((b) => {
            if (
              b.type === 'paragraph' ||
              b.type === 'heading' ||
              b.type === 'bullet'
            ) {
              return b.spans.map((s) => s.text).join('');
            }
            if (b.type === 'image') {
              return `[Image ${b.alt}]`;
            }
            return '';
          })
          .join('\n')}
      </div>
      {content.blocks.map((block, index) =>
        renderBlock(block, index, onOpenImage),
      )}
    </article>
  );
}
