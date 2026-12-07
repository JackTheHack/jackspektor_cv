export const DOS_PALETTE: Record<string, string> = {
  n: 'color:#fff;background:#0000aa',
  c: 'color:#55ffff;background:#0000aa',
  y: 'color:#ffff55;background:#0000aa',
  g: 'color:#aaaaaa;background:#0000aa',
  b: 'color:#fff;background:#0000aa;font-weight:700',
  m: 'color:#000;background:#00aaaa',
  h: 'color:#aa0000;background:#00aaaa;font-weight:700',
  sel: 'color:#000;background:#00aaaa',
  fn: 'color:#aaa;background:#000',
  fl: 'color:#000;background:#00aaaa',
  sh: 'color:#0000aa;background:#000',
  d: 'color:#000;background:#aaaaaa',
  dt: 'color:#fff;background:#aa0000;font-weight:700',
  db: 'color:#fff;background:#aaaaaa;font-weight:700',
  ok: 'color:#000;background:#00aa00',
  bk: 'color:#000;background:#000',
  ban: 'color:#ffff55;background:#0000aa',
  bsh: 'color:#0000ff;background:#0000aa',
  w: 'color:#fff;background:#0000aa;font-weight:700',
  k: 'color:#000;background:#000',
  cl: 'color:#55ff55;background:#0000aa',
};

export const DOS_PALETTE_CSS = Object.entries(DOS_PALETTE)
  .map(([k, v]) => `.term .${k}{${v}}`)
  .join('');
