import { sanitizeDosText } from 'src/lib/cv-dos/text';
import type { DosBlock, DosSpan, DosTone } from './types';

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

/** Normalize <br>, <br/>, <br />, and entity-escaped variants to newlines. */
function normalizeBreaks(html: string): string {
  return html
    .replace(/&lt;br\s*\/?\s*&gt;/gi, '\n')
    .replace(/&lt;br&gt;/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/(?:^|[^<])br\s*\/?>(?=[^>]|$)/gi, (m) => `${m[0] === 'b' ? '' : m[0]}\n`)
    .replace(/\/?br\s*\/?>(?=\s|$)/gi, '\n');
}

function stripResidualMarkup(text: string): string {
  return text
    .replace(/<[^>]*>/g, '')
    .replace(/<\/?[a-z0-9]+/gi, '')
    .replace(/\/?br\s*\/?>/gi, '')
    .replace(/br\/+>/gi, '')
    .replace(/br\/+/gi, ' ')
  ;
}

function parseInlineHtml(fragment: string): DosSpan[] {
  const cleaned = stripResidualMarkup(decodeEntities(fragment));
  if (!cleaned.trim()) {
    return [];
  }

  const spans: DosSpan[] = [];
  const re =
    /<(a)\s+[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>|<(strong|b)>([\s\S]*?)<\/\4>|<(em|i)>([\s\S]*?)<\/\6>|([^<]+)/gi;
  let match: RegExpExecArray | null;
  const source = cleaned.includes('<a ')
    ? decodeEntities(fragment.replace(/\n/g, ' '))
    : cleaned;

  while ((match = re.exec(source)) !== null) {
    if (match[1] === 'a') {
      const inner = stripResidualMarkup(decodeEntities(match[3]));
      const label = sanitizeDosText(inner) || match[2];
      spans.push({ text: label, tone: 'link', href: match[2] });
      continue;
    }
    if (match[4]) {
      const text = sanitizeDosText(
        stripResidualMarkup(decodeEntities(match[5])),
      );
      if (text) {
        spans.push({ text, tone: 'normal' });
      }
      continue;
    }
    if (match[6]) {
      const text = sanitizeDosText(
        stripResidualMarkup(decodeEntities(match[7])),
      );
      if (text) {
        spans.push({ text, tone: 'dim' });
      }
      continue;
    }
    const plain = stripResidualMarkup(decodeEntities(match[8] ?? ''));
    if (plain.trim()) {
      spans.push({ text: sanitizeDosText(plain), tone: 'normal' });
    }
  }

  if (spans.length === 0 && cleaned.trim()) {
    spans.push({ text: sanitizeDosText(stripResidualMarkup(cleaned)), tone: 'normal' });
  }

  return spans.filter((s) => s.text.length > 0);
}

function blockFromChunk(chunk: string): DosBlock[] {
  const trimmed = chunk.trim();
  if (!trimmed) {
    return [];
  }

  const heading = trimmed.match(/^<h([1-6])[^>]*>([\s\S]*)$/i);
  if (heading) {
    const lines = normalizeBreaks(heading[2])
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (lines.length === 0) {
      return [];
    }
    const level = parseInt(heading[1], 10);
    const blocks: DosBlock[] = [
      {
        type: 'heading',
        level,
        spans: parseInlineHtml(lines[0]),
      },
    ];
    for (let i = 1; i < lines.length; i++) {
      const spans = parseInlineHtml(lines[i]);
      if (spans.length) {
        blocks.push({ type: 'paragraph', spans });
      }
    }
    return blocks;
  }

  const li = trimmed.match(/^<li[^>]*>([\s\S]*)$/i);
  if (li) {
    const lines = normalizeBreaks(li[1]).split(/\n+/).filter((l) => l.trim());
    return lines.map((line) => {
      const spans = parseInlineHtml(line);
      const bulletPrefix: DosSpan = { text: '► ', tone: 'bullet' };
      return { type: 'bullet' as const, spans: [bulletPrefix, ...spans] };
    });
  }

  const p = trimmed.match(/^<p[^>]*>([\s\S]*)$/i);
  const rawBody = p ? p[1] : trimmed.replace(/^<p[^>]*>/i, '');
  const body = normalizeBreaks(rawBody);
  const lines = body.split(/\n+/).map((l) => l.trim()).filter(Boolean);

  if (lines.length === 0) {
    const spans = parseInlineHtml(rawBody);
    if (spans.length === 0) {
      return [];
    }
    return [{ type: 'paragraph', spans }];
  }

  return lines.map((line) => {
    const spans = parseInlineHtml(line);
    return spans.length ? { type: 'paragraph' as const, spans } : null;
  }).filter((b): b is DosBlock & { type: 'paragraph' } => b !== null);
}

export function htmlToDosBlocks(html: string): DosBlock[] {
  let normalized = html.replace(/\r\n/g, '\n');
  normalized = decodeEntities(normalized);
  normalized = normalizeBreaks(normalized);

  const imgPlaceholders: Array<{ token: string; src: string }> = [];
  normalized = normalized.replace(
    /<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi,
    (_, src) => {
      const token = `__DOS_IMG_${imgPlaceholders.length}__`;
      imgPlaceholders.push({ token, src });
      return token;
    },
  );

  const blocks: DosBlock[] = [];
  const parts = normalized.split(/<\/(?:p|h[1-6]|li|div|figure|figcaption)>/i);

  for (const part of parts) {
    for (const { token, src } of imgPlaceholders) {
      if (part.includes(token)) {
        blocks.push({
          type: 'image',
          src,
          alt: 'Case study image',
        });
      }
    }

    const withoutImg = imgPlaceholders.reduce(
      (s, { token }) => s.replace(token, ''),
      part,
    );
    const chunkBlocks = blockFromChunk(withoutImg);
    blocks.push(...chunkBlocks);
  }

  if (blocks.length === 0) {
    const text = sanitizeDosText(
      stripResidualMarkup(normalized).replace(/\s+/g, ' '),
    );
    if (text) {
      blocks.push({ type: 'paragraph', spans: [{ text, tone: 'normal' }] });
    }
  }

  const deduped: DosBlock[] = [];
  for (const block of blocks) {
    if (block.type === 'blank') {
      deduped.push(block);
      continue;
    }
    if (
      block.type === 'paragraph' ||
      block.type === 'bullet' ||
      block.type === 'heading'
    ) {
      const text = block.spans.map((s) => s.text).join('');
      if (/^(br\/?|br>)+$/i.test(text.trim())) {
        continue;
      }
    }
    deduped.push(block);
  }

  return deduped;
}

export function linesFromPlain(
  text: string,
  tone: DosTone = 'normal',
): DosBlock[] {
  return text
    .split(/\n{2,}/)
    .map((para) => para.trim())
    .filter(Boolean)
    .map((para) => ({
      type: 'paragraph' as const,
      spans: [{ text: sanitizeDosText(para), tone }],
    }));
}

export function labelLine(label: string, value: string): DosBlock {
  return {
    type: 'paragraph',
    spans: [
      { text: `${label}: `, tone: 'label' },
      { text: value, tone: 'normal' },
    ],
  };
}