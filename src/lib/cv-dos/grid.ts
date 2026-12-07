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

  put(x: number, y: number, text: string, cls = 'n', clip?: number): void {
    for (let i = 0; i < text.length; i++) {
      const xx = x + i;
      if (xx >= 0 && xx < this.cols && y >= 0 && y < this.rows) {
        if (clip === undefined || xx < clip) {
          this.c[y][xx] = [text[i], cls];
        }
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
      this.fill(x + 1, y + 1, w - 2, h - 2, ' ', fillcls ?? cls);
    }
    this.put(x, y, tl + hz.repeat(w - 2) + tr, cls);
    this.put(x, y + h - 1, bl + hz.repeat(w - 2) + br, cls);
    for (let yy = y + 1; yy < y + h - 1; yy++) {
      this.put(x, yy, vt, cls);
      this.put(x + w - 1, yy, vt, cls);
    }
    if (title) {
      const t = `${tl_} ${title} ${tr_}`;
      const tx = x + Math.floor((w - t.length) / 2);
      this.put(tx, y, tl_, cls);
      this.put(tx + 1, y, ` ${title} `, tcls ?? cls);
      this.put(tx + t.length - 1, y, tr_, cls);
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
    this.put(x, y, (left ?? l) + m.repeat(w - 2) + (right ?? r), cls);
  }

  html(): string {
    const out: string[] = [];
    for (const row of this.c) {
      const segs: Array<[string, string]> = [];
      let cur: string | null = null;
      let buf = '';
      for (const [ch, cl] of row) {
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
    if (g.c[yy][x][0] === '║' || g.c[yy][x][0] === '│') {
      g.put(x, yy, '║', cls);
    }
  }
}
