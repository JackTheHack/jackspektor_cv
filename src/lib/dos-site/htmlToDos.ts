import { sanitizeDosText } from 'src/lib/cv-dos/text';
import type { DosBlock, DosSpan, DosTone } from './types';

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseInlineHtml(fragment: string): DosSpan[] {
  const spans: DosSpan[] = [];
  const re =
    /<(a)\s+[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>|<(strong|b)>([\s\S]*?)<\/\4>|<(em|i)>([\s\S]*?)<\/\6>|([^<]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(fragment)) !== null) {
    if (match[1] === 'a') {
      const inner = decodeEntities(match[3].replace(/<[^>]+>/g, ''));
      const label = sanitizeDosText(inner) || match[2];
      spans.push({ text: label, tone: 'link', href: match[2] });
      continue;
    }
    if (match[4]) {
      const text = sanitizeDosText(
        decodeEntities(match[5].replace(/<[^>]+>/g, '')),
      );
      if (text) {
        spans.push({ text, tone: 'normal' });
      }
      continue;
    }
    if (match[6]) {
      const text = sanitizeDosText(
        decodeEntities(match[7].replace(/<[^>]+>/g, '')),
      );
      if (text) {
        spans.push({ text, tone: 'dim' });
      }
      continue;
    }
    const plain = decodeEntities(match[8] ?? '');
    if (plain.trim()) {
      spans.push({ text: sanitizeDosText(plain), tone: 'normal' });
    }
  }
  if (spans.length === 0 && fragment.trim()) {
    spans.push({
      text: sanitizeDosText(decodeEntities(fragment.replace(/<[^>]+>/g, ''))),
      tone: 'normal',
    });
  }
  return spans.filter((s) => s.text.length > 0);
}

function blockFromChunk(chunk: string): DosBlock | null {
  const trimmed = chunk.trim();
  if (!trimmed) {
    return null;
  }

  const heading = trimmed.match(/^<h([1-6])[^>]*>([\s\S]*)$/i);
  if (heading) {
    return {
      type: 'heading',
      level: parseInt(heading[1], 10),
      spans: parseInlineHtml(heading[2]),
    };
  }

  const li = trimmed.match(/^<li[^>]*>([\s\S]*)$/i);
  if (li) {
    const spans = parseInlineHtml(li[1]);
    const bulletPrefix: DosSpan = { text: '► ', tone: 'bullet' };
    return { type: 'bullet', spans: [bulletPrefix, ...spans] };
  }

  const p = trimmed.match(/^<p[^>]*>([\s\S]*)$/i);
  const body = p ? p[1] : trimmed;
  const spans = parseInlineHtml(body);
  if (spans.length === 0) {
    return null;
  }
  return { type: 'paragraph', spans };
}

export function htmlToDosBlocks(html: string): DosBlock[] {
  const normalized = html
    .replace(/\r\n/g, '\n')
    .replace(/<br\s*\/?>/gi, '<br/>')
    .replace(/<img\s+[^>]*src=["']([^"']+)["'][^>]*>/gi, (_, src) => {
      return `<dos-img data-src="${src}"/>`;
    });

  const blocks: DosBlock[] = [];
  const parts = normalized.split(/<\/(?:p|h[1-6]|li|div|figure|figcaption)>/i);

  for (const part of parts) {
    const imgTag = part.match(/<dos-img\s+data-src=["']([^"']+)["']\s*\/?>/i);
    if (imgTag) {
      blocks.push({
        type: 'image',
        src: imgTag[1],
        alt: 'Case study image',
      });
    }

    const withoutImg = part.replace(/<dos-img[^>]*\/?>/gi, '');
    const block = blockFromChunk(withoutImg);
    if (block) {
      blocks.push(block);
    }
  }

  if (blocks.length === 0) {
    const text = sanitizeDosText(decodeEntities(html.replace(/<[^>]+>/g, ' ')));
    if (text) {
      blocks.push({ type: 'paragraph', spans: [{ text, tone: 'normal' }] });
    }
  }

  return blocks;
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
