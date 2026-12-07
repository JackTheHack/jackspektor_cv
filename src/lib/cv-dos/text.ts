export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function wrap(
  text: string,
  width: number,
  first = '',
  sub?: string,
): string[] {
  const subsequent = sub ?? ' '.repeat(first.length);
  const words = text.split(/\s+/).filter(Boolean);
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
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/^---[\s\S]*?---\n?/, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^[-•]\s+/gm, '')
    .replace(/\\\s*$/gm, '')
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripHtmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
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

export function tokens(
  items: string[],
  width: number,
  prefix = '[x] ',
): string[] {
  const lines: string[] = [];
  let current = '';

  for (const item of items) {
    const token = `${prefix}${item}`;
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
    .map((item) => item.trim().replace(/\*+$/, '').trim())
    .filter(Boolean);
}
