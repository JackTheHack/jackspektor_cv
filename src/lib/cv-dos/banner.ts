import { Grid } from './grid';

const FONT: Record<string, string[]> = {
  A: [' ███ ', '█   █', '█████', '█   █', '█   █'],
  C: [' ████', '█    ', '█    ', '█    ', ' ████'],
  J: ['   ██', '    █', '    █', '█   █', ' ███ '],
  K: ['█   █', '█  █ ', '███  ', '█  █ ', '█   █'],
  S: [' ████', '█    ', ' ███ ', '    █', '████ '],
  P: ['████ ', '█   █', '████ ', '█    ', '█    '],
  E: ['█████', '█    ', '████ ', '█    ', '█████'],
  T: ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
  O: [' ███ ', '█   █', '█   █', '█   █', ' ███ '],
  R: ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
  ' ': ['   ', '   ', '   ', '   ', '   '],
};

export function bannerRows(text: string): string[] {
  const rows = ['', '', '', '', ''];
  for (const ch of text.toUpperCase()) {
    const glyph = FONT[ch] ?? FONT[' '];
    for (let i = 0; i < 5; i++) {
      rows[i] += `${glyph[i]} `;
    }
  }
  return rows;
}

export function bannerDraw(g: Grid, x: number, y: number, text: string): void {
  const rows = bannerRows(text);
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < rows[i].length; j++) {
      if (rows[i][j] === '█') {
        g.put(x + j + 1, y + i + 1, '▓', 'bsh');
      }
    }
  }
  for (let i = 0; i < rows.length; i++) {
    for (let j = 0; j < rows[i].length; j++) {
      if (rows[i][j] === '█') {
        g.put(x + j, y + i, '█', 'ban');
      }
    }
  }
}
