export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const EMOJI_REPLACEMENTS: Array<[RegExp, string]> = [
  [/⚽/g, '*'],
  [/🌊/g, '~'],
  [/✈️/g, '>'],
  [/✈/g, '>'],
  [/👧/g, '*'],
  [/🚗/g, '#'],
  [/🎤/g, '*'],
  [/🥇/g, '[1]'],
  [/🏅/g, '[*]'],
];

export function sanitizeDosText(text: string): string {
  let out = text.replace(/\uFE0F/g, '');
  for (const [re, replacement] of EMOJI_REPLACEMENTS) {
    out = out.replace(re, replacement);
  }
  out = out.replace(/\p{Extended_Pictographic}/gu, '');
  out = out.replace(/\\/g, '');
  out = out.replace(/\s{2,}/g, ' ');
  return out.trim();
}

export function wrap(
  text: string,
  width: number,
  first = '',
  sub?: string,
): string[] {
  const clean = sanitizeDosText(text);
  const subsequent = sub ?? ' '.repeat(first.length);
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return first ? [first.trimEnd()] : [''];
  }

  const lines: string[] = [];
  let current = first;

  for (const word of words) {
    const sep = current.length > 0 && !current.endsWith(' ') ? ' ' : '';
    const attempt = `${current}${sep}${word}`;
    if (attempt.length <= width) {
      current = attempt;
      continue;
    }

    if (current.trim().length > 0) {
      lines.push(current.trimEnd());
    }

    let remainder = word;
    while (remainder.length > width - subsequent.length) {
      const chunk = remainder.slice(0, width - subsequent.length);
      lines.push(`${subsequent}${chunk}`.trimEnd());
      remainder = remainder.slice(chunk.length);
    }
    current = `${subsequent}${remainder}`;
  }

  if (current.trim().length > 0 || lines.length === 0) {
    lines.push(current.trimEnd());
  }
  return lines;
}

export function stripMarkdownToText(raw: string): string {
  return sanitizeDosText(
    raw
      .replace(/\r\n/g, '\n')
      .replace(/^---[\s\S]*?---\n?/, '')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/\*([^*]+)\*/g, '$1')
      .replace(/^[-•]\s+/gm, '')
      .replace(/\\\s*$/gm, '')
      .replace(/\n+/g, ' ')
      .replace(/\s+/g, ' '),
  );
}

export function stripHtmlToText(html: string, multiline = false): string {
  const withBreaks = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, multiline ? '\n' : ' ')
    .replace(/<\/li>/gi, multiline ? '\n' : ' ');
  const text = withBreaks
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
  return sanitizeDosText(multiline ? text : text.replace(/\s+/g, ' '));
}

const MONTHS: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

export function monthNumberFromDate(value: string): number {
  const parts = value.trim().split(/\s+/);
  if (parts.length < 2) {
    return 1;
  }
  return MONTHS[parts[0].toLowerCase()] ?? 1;
}

export function yearFromDate(value: string): number {
  const parts = value.trim().split(/\s+/);
  return parseInt(parts[parts.length - 1], 10);
}

export function parseMonthYear(value: string): number {
  const parts = value.trim().split(/\s+/);
  if (parts.length < 2) {
    const year = parseInt(parts[0], 10);
    return Number.isFinite(year) ? year : 2010;
  }
  const month = MONTHS[parts[0].toLowerCase()] ?? 1;
  const year = parseInt(parts[parts.length - 1], 10);
  return year + (month - 1) / 12;
}

export function formatShortMonth(value: string): string {
  const parts = value.trim().split(/\s+/);
  if (parts.length < 2) {
    return value;
  }
  const abbr = parts[0].slice(0, 3);
  const cap = abbr.charAt(0).toUpperCase() + abbr.slice(1).toLowerCase();
  return `${cap} ${parts[parts.length - 1]}`;
}

export function formatJobDates(
  startDate: string,
  endDate?: string | null,
): string {
  const start = formatShortMonth(startDate);
  const end = endDate ? formatShortMonth(endDate) : 'Current';
  return `${start} — ${end}`;
}

/** Compact dates for the page-1 experience table (e.g. 10/18-now). */
export function formatCompactJobDates(
  startDate: string,
  endDate?: string | null,
): string {
  const sm = monthNumberFromDate(startDate);
  const sy = yearFromDate(startDate) % 100;
  const start = `${sm}/${sy.toString().padStart(2, '0')}`;
  if (!endDate) {
    return `${start}-now`;
  }
  const em = monthNumberFromDate(endDate);
  const ey = yearFromDate(endDate) % 100;
  return `${start}-${em}/${ey.toString().padStart(2, '0')}`;
}

export function tokens(
  items: string[],
  width: number,
  prefix = '[x] ',
): string[] {
  const lines: string[] = [];
  let current = '';

  for (const item of items) {
    const token = `${prefix}${sanitizeDosText(item)}`;
    if (token.length > width) {
      if (current) {
        lines.push(current);
        current = '';
      }
      const wrapped = wrap(token, width, '', '      ');
      if (wrapped.length === 1) {
        lines.push(wrapped[0]);
      } else {
        lines.push(...wrapped.slice(0, -1));
        current = wrapped[wrapped.length - 1] ?? '';
      }
      continue;
    }
    if (current && current.length + 2 + token.length > width) {
      lines.push(current);
      current = token;
    } else {
      current = current ? `${current}  ${token}` : token;
    }
  }
  if (current) {
    lines.push(current);
  }
  return lines;
}

export function itemsFromSkillBody(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => sanitizeDosText(item.trim().replace(/\*+$/, '')))
    .filter(Boolean);
}