import type { DosListEntry, DosSitePayload } from './types';

export type CommandResult = {
  lines: string[];
  cwd: string;
  shouldExit?: boolean;
  viewContentId?: string;
};

function normalizePath(segments: string[]): string {
  return segments.join('/');
}

export function parsePathArg(
  arg: string,
  cwdSegments: string[],
): { segments: string[]; error?: string } {
  const cleaned = arg.replace(/\\/g, '/').replace(/\/$/, '');
  if (cleaned === '' || cleaned === '.') {
    return { segments: [...cwdSegments] };
  }
  if (cleaned === '..') {
    return { segments: cwdSegments.slice(0, -1) };
  }
  if (cleaned.startsWith('/')) {
    return { segments: cleaned.slice(1).split('/').filter(Boolean) };
  }
  return { segments: [...cwdSegments, ...cleaned.split('/').filter(Boolean)] };
}

export function pathToKey(segments: string[]): string {
  if (segments.length === 0) {
    return '';
  }
  return segments.join('/');
}

export function findEntryByName(
  payload: DosSitePayload,
  cwd: string,
  name: string,
): DosListEntry | undefined {
  const list = payload.entriesByPath[cwd] ?? [];
  const upper = name.toUpperCase();
  return list.find((e) => e.name.toUpperCase() === upper);
}

export function resolveContentIdForEntry(entry: DosListEntry): string {
  if (entry.kind === 'file' && entry.id.startsWith('file:')) {
    return entry.id;
  }
  return entry.id;
}

export function runDosCommand(
  input: string,
  cwdSegments: string[],
  payload: DosSitePayload,
): CommandResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { lines: [], cwd: normalizePath(cwdSegments) };
  }

  const [cmd, ...rest] = trimmed.split(/\s+/);
  const arg = rest.join(' ');
  const cwdKey = pathToKey(cwdSegments);
  const cwdLabel = `C:\\JACK${cwdSegments.length ? '\\' + cwdSegments.join('\\') : ''}`;

  switch (cmd.toLowerCase()) {
    case 'help':
      return {
        cwd: normalizePath(cwdSegments),
        lines: [
          'DOS commands:',
          '  DIR [path]   — list directory',
          '  CD <path>    — change directory',
          '  TYPE <file>  — display file',
          '  CLS          — clear screen',
          '  EXIT         — return to modern site',
          '  HELP         — this message',
        ],
      };
    case 'cls':
      return { cwd: normalizePath(cwdSegments), lines: ['__CLS__'] };
    case 'exit':
      return {
        cwd: normalizePath(cwdSegments),
        lines: ['Leaving DOS mode…'],
        shouldExit: true,
      };
    case 'dir': {
      const target = arg
        ? parsePathArg(arg, cwdSegments)
        : { segments: cwdSegments };
      if (target.error) {
        return { cwd: normalizePath(cwdSegments), lines: [target.error] };
      }
      const key = pathToKey(target.segments);
      const list = payload.entriesByPath[key];
      if (!list) {
        return { cwd: normalizePath(cwdSegments), lines: ['Path not found.'] };
      }
      const header = ` Directory of ${cwdLabel}`;
      const rows = list.map(
        (e) =>
          ` ${e.dateLabel}  ${e.sizeLabel.padEnd(8)} ${e.kind === 'dir' ? e.name : e.name}`,
      );
      return { cwd: normalizePath(cwdSegments), lines: [header, '', ...rows] };
    }
    case 'cd': {
      if (!arg) {
        return { cwd: '', lines: [`${cwdLabel}`] };
      }
      const target = parsePathArg(arg, cwdSegments);
      const key = pathToKey(target.segments);
      if (key && !payload.entriesByPath[key]) {
        return {
          cwd: normalizePath(cwdSegments),
          lines: ['Invalid directory.'],
        };
      }
      return { cwd: normalizePath(target.segments), lines: [`${cwdLabel}`] };
    }
    case 'type': {
      if (!arg) {
        return {
          cwd: normalizePath(cwdSegments),
          lines: ['Required parameter missing.'],
        };
      }
      const entry = findEntryByName(payload, cwdKey, arg);
      if (!entry) {
        return { cwd: normalizePath(cwdSegments), lines: ['File not found.'] };
      }
      if (entry.kind === 'dir') {
        return {
          cwd: normalizePath(cwdSegments),
          lines: ['Cannot TYPE a directory.'],
        };
      }
      return {
        cwd: normalizePath(cwdSegments),
        lines: [`Opening ${entry.name}…`],
        viewContentId: resolveContentIdForEntry(entry),
      };
    }
    default:
      return {
        cwd: normalizePath(cwdSegments),
        lines: [`Bad command or file name: ${cmd}`],
      };
  }
}
