import { escapeHtml } from './text';

type Cell = [string, string];

export class Grid {
  cols: number;
  rows: number;
  c: Cell[][];

  constructor(cols: number, rows: number, bg = 'n') {
    this.cols = cols;
    this.rows = rows;
    this.c = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => [' ', bg] as Cell),
    );
  }

  put(x: number, y: number, text: string, cls = 'n', maxLen?: number): void {
    const limit = maxLen ?? text.length;
    for (let i = 0; i < text.length && i < limit; i++) {
      const xx = x + i;
      if (xx >= 0 && xx < this.cols && y >= 0 && y < this.rows) {
        this.c[y][xx] = [text[i], cls];
      }
    }
  }

  fill(x: number, y: number, w: number, h: number, ch = ' ', cls = 'n'): void {
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        if (xx >= 0 && xx < this.cols && yy >= 0 && yy < this.rows) {
          this.c[yy][xx] = [ch, cls];
        }
      }
    }
  }

  shadow(x: number, y: number, w: number, h: number, cls = 'sh'): void {
    for (let yy = y + 1; yy < y + h + 1; yy++) {
      for (let xx = x + w; xx < x + w + 2; xx++) {
        if (xx >= 0 && xx < this.cols && yy >= 0 && yy < this.rows) {
          this.c[yy][xx] = [this.c[yy][xx][0], cls];
        }
      }
    }
    for (let xx = x + 2; xx < x + w + 2; xx++) {
      const yy = y + h;
      if (xx >= 0 && xx < this.cols && yy >= 0 && yy < this.rows) {
        this.c[yy][xx] = [this.c[yy][xx][0], cls];
      }
    }
  }

  box(
    x: number,
    y: number,
    w: number,
    h: number,
    style: 'd' | 's' = 'd',
    cls = 'b',
    options?: {
      title?: string;
      tcls?: string;
      fillcls?: string;
      fillit?: boolean;
    },
  ): void {
    const title = options?.title;
    const tcls = options?.tcls;
    const fillcls = options?.fillcls;
    const fillit = options?.fillit ?? true;

    let tl: string;
    let tr: string;
    let bl: string;
    let br: string;
    let hz: string;
    let vt: string;
    let tl_: string;
    let tr_: string;

    if (style === 'd') {
      [tl, tr, bl, br, hz, vt, tl_, tr_] = [
        '╔',
        '╗',
        '╚',
        '╝',
        '═',
        '║',
        '╡',
        '╞',
      ];
    } else {
      [tl, tr, bl, br, hz, vt, tl_, tr_] = [
        '┌',
        '┐',
        '└',
        '┘',
        '─',
        '│',
        '┤',
        '├',
      ];
    }

    if (fillit) {
      this.fill(x + 1, y + 1, w - 2, h - 2, ' ', fillcls ?? 'n');
    }

    const topLine = tl + hz.repeat(w - 2) + tr;
    this.put(x, y, topLine, cls);
    this.put(x, y + h - 1, bl + hz.repeat(w - 2) + br, cls);
    for (let yy = y + 1; yy < y + h - 1; yy++) {
      this.put(x, yy, vt, cls);
      this.put(x + w - 1, yy, vt, cls);
    }

    if (title) {
      const label = ` ${title} `;
      const segmentLen = 1 + label.length + 1;
      const tx = x + Math.max(1, Math.floor((w - segmentLen) / 2));
      this.put(tx, y, tl_, cls);
      this.put(tx + 1, y, label, tcls ?? cls, label.length);
      this.put(tx + 1 + label.length, y, tr_, cls);
    }
  }

  hsep(
    x: number,
    y: number,
    w: number,
    style: 'd' | 'dd' | 's' = 'd',
    cls = 'b',
    left?: string,
    right?: string,
  ): void {
    if (w < 2) {
      return;
    }
    let l: string;
    let r: string;
    let m: string;
    if (style === 'd') {
      [l, r, m] = ['╟', '╢', '─'];
    } else if (style === 'dd') {
      [l, r, m] = ['╠', '╣', '═'];
    } else {
      [l, r, m] = ['├', '┤', '─'];
    }
    const clipX = Math.max(0, x);
    const clipW = Math.min(w, this.cols - clipX);
    if (clipW < 2) {
      return;
    }
    this.put(clipX, y, (left ?? l) + m.repeat(clipW - 2) + (right ?? r), cls, clipW);
  }

  html(): string {
    const out: string[] = [];
    for (const row of this.c) {
      const padded: Cell[] = row.map((cell) => cell);
      if (padded.length < this.cols) {
        const fill = padded.at(-1)?.[1] ?? 'n';
        while (padded.length < this.cols) {
          padded.push([' ', fill]);
        }
      }
      const segs: Array<[string, string]> = [];
      let cur: string | null = null;
      let buf = '';
      for (const [ch, cl] of padded.slice(0, this.cols)) {
        if (cl !== cur) {
          if (buf) {
            segs.push([cur ?? 'n', buf]);
          }
          cur = cl;
          buf = '';
        }
        buf += ch;
      }
      if (buf) {
        segs.push([cur ?? 'n', buf]);
      }

      let charCount = 0;
      for (const [, t] of segs) {
        charCount += t.length;
      }
      if (charCount < this.cols && segs.length > 0) {
        const last = segs[segs.length - 1];
        last[1] = last[1] + ' '.repeat(this.cols - charCount);
      }

      out.push(
        '<div class="r">' +
          segs
            .map(([cl, t]) => `<span class="${cl}">${escapeHtml(t)}</span>`)
            .join('') +
          '</div>',
      );
    }
    return out.join('');
  }

  rowSegments(): Array<Array<{ text: string; cls: string }>> {
    const rows: Array<Array<{ text: string; cls: string }>> = [];
    for (const row of this.c) {
      const padded: Cell[] = row.map((cell) => cell);
      if (padded.length < this.cols) {
        const fill = padded.at(-1)?.[1] ?? 'n';
        while (padded.length < this.cols) {
          padded.push([' ', fill]);
        }
      }
      const segs: Array<{ text: string; cls: string }> = [];
      let cur: string | null = null;
      let buf = '';
      for (const [ch, cl] of padded.slice(0, this.cols)) {
        if (cl !== cur) {
          if (buf) {
            segs.push({ text: buf, cls: cur ?? 'n' });
          }
          cur = cl;
          buf = '';
        }
        buf += ch;
      }
      if (buf) {
        segs.push({ text: buf, cls: cur ?? 'n' });
      }
      let charCount = 0;
      for (const s of segs) {
        charCount += s.text.length;
      }
      if (charCount < this.cols && segs.length > 0) {
        const last = segs[segs.length - 1];
        last.text = last.text + ' '.repeat(this.cols - charCount);
      }
      rows.push(segs);
    }
    return rows;
  }
}

export function joinV(
  g: Grid,
  x: number,
  y: number,
  h: number,
  cls = 'b',
): void {
  g.put(x, y, '╦', cls);
  g.put(x, y + h - 1, '╩', cls);
  for (let yy = y + 1; yy < y + h - 1; yy++) {
    const ch = g.c[yy][x][0];
    if (ch === '║' || ch === '│' || ch === ' ') {
      g.put(x, yy, '║', cls);
    }
  }
}
