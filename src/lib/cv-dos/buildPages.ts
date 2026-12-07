import {
  contactKeyLabel,
  DosCvData,
  loadDosCvData,
  timelineEntries,
} from './content';
import { Grid, joinV } from './grid';
import { DosProject } from './parseExperience';
import { tokens, wrap } from './text';

export const COLS = 107;
export const ROWS = 75;
export const LW = 42;
const PANEL_TOP = 1;
const PANEL_HEIGHT = ROWS - 3 - PANEL_TOP;
const CONTENT_LIMIT = ROWS - 3;

const MENU = ['File', 'Profile', 'Experience', 'Skills', 'Contact', 'Help'];
const FBAR = [
  'Profile',
  'Contact',
  'Skills',
  'Career',
  'Awards',
  'AI',
  'Projects',
  'Hobby',
  'Print',
  'Quit',
];

class Cur {
  g: Grid;
  x: number;
  y: number;
  w: number;
  limit: number;

  constructor(g: Grid, x: number, y: number, w: number, limit: number) {
    this.g = g;
    this.x = x;
    this.y = y;
    this.w = w;
    this.limit = limit;
  }

  put(text: string, cls = 'n', dx = 0): void {
    if (this.y >= this.limit) {
      return;
    }
    this.g.put(this.x + dx, this.y, text, cls);
    this.y += 1;
  }

  para(text: string, cls = 'n', first = '', sub?: string): void {
    for (const line of wrap(text, this.w, first, sub)) {
      this.put(line, cls);
    }
  }

  gap(n = 1): void {
    this.y += n;
  }

  sep(style: 'd' | 'dd' | 's' = 'd'): void {
    if (this.y >= this.limit) {
      return;
    }
    this.g.hsep(this.x - 1, this.y, this.w + 2, style);
    this.y += 1;
  }
}

function menu(g: Grid, items: string[]): void {
  g.fill(0, 0, g.cols, 1, ' ', 'm');
  let x = 1;
  for (const item of items) {
    g.put(x, 0, item[0], 'h');
    g.put(x + 1, 0, item.slice(1), 'm');
    x += item.length + 3;
  }
  const label = 'CV.EXE v14.0';
  g.put(g.cols - label.length - 1, 0, label, 'm');
}

function fbar(g: Grid, keys: string[]): void {
  const y = g.rows - 1;
  g.fill(0, y, g.cols, 1, ' ', 'fn');
  const w = Math.floor(g.cols / keys.length);
  keys.forEach((key, i) => {
    const x = i * w;
    g.put(x, y, String(i + 1), 'fn');
    g.put(x + 1, y, key.padEnd(w - 1, ' '), 'fl');
  });
}

function cmd(g: Grid, text: string): void {
  const y = g.rows - 2;
  g.fill(0, y, g.cols, 1, ' ', 'n');
  g.put(0, y, 'C:\\JACK>', 'g');
  g.put(8, y, text, 'w');
  g.put(8 + text.length, y, '█', 'w');
}

function drawTimeline(c: Cur, jobs: DosCvData['jobs'], startYear = 2010): void {
  const span = 2026 - startYear;
  const barW = Math.min(28, c.w - 10);
  const entries = timelineEntries(jobs, startYear);
  c.put(`Career timeline  ${startYear} ─────── 2026`, 'c');
  c.gap();
  for (const entry of entries) {
    const row = Array.from({ length: barW }, () => '░');
    const from = Math.floor(((entry.start - startYear) * barW) / span);
    const to = Math.max(
      from + 1,
      Math.floor(((entry.end - startYear) * barW) / span),
    );
    for (let i = from; i < to; i++) {
      row[Math.min(i, barW - 1)] = '█';
    }
    c.put(entry.label, 'n');
    const rowY = c.y - 1;
    row.forEach((ch, i) => {
      c.g.put(c.x + 9 + i, rowY, ch, ch === '█' ? 'y' : 'g');
    });
  }
  c.put(
    `${' '.repeat(9)}${startYear}${' '.repeat(7)}${startYear + 6}${' '.repeat(8)}2026`,
    'g',
  );
}

function renderJobHeader(
  c: Cur,
  company: string,
  title: string,
  dates: string,
): void {
  c.put(`${company} — ${title}   [${dates}]`, 'y');
  c.gap();
}

function renderJobBullets(c: Cur, bullets: string[]): void {
  if (bullets.length === 0) {
    return;
  }
  if (bullets.length === 1) {
    c.para(`${bullets[0]}.`, 'n', '■ ', '  ');
    return;
  }
  for (const bullet of bullets) {
    c.para(bullet, 'n', '■ ', '  ');
  }
}

function renderProject(c: Cur, project: DosProject): void {
  c.gap();
  c.put(`▸ ${project.name}`, 'c');
  if (project.goal) {
    c.para(project.goal, 'n');
  }
  if (project.result) {
    c.para(`→ ${project.result}`, 'cl');
  }
  if (project.tech) {
    c.para(`[${project.tech}]`, 'g');
  }
}

function drawLeftIdentity(g: Grid, data: DosCvData, startY: number): number {
  let y = startY;
  for (const line of wrap(data.bannerName, LW - 4)) {
    g.put(2, y, line, 'y');
    y += 1;
  }
  y += 1;
  for (const row of data.contacts) {
    const line = `${contactKeyLabel(row).padEnd(6)}${row.value}`;
    g.put(2, y, line.slice(0, LW - 4), 'n');
    y += 1;
  }
  g.put(2, y, '6× Sitecore MVP since 2018', 'g');
  y += 1;
  g.put(2, y, data.subtitle.slice(0, LW - 4), 'c');
  y += 2;
  return y;
}

function buildPage1(data: DosCvData): string {
  const g = new Grid(COLS, ROWS);
  menu(g, MENU);

  g.box(0, PANEL_TOP, LW, PANEL_HEIGHT, 'd', 'b', {
    title: 'PROFILE',
    tcls: 'y',
  });
  const rx = LW - 1;
  const rw = COLS - rx;
  g.box(rx, PANEL_TOP, rw, PANEL_HEIGHT, 'd', 'b', {
    title: 'EXPERIENCE',
    tcls: 'y',
  });
  joinV(g, rx, PANEL_TOP, PANEL_HEIGHT);

  const leftStartY = drawLeftIdentity(g, data, PANEL_TOP + 1);
  const left = new Cur(g, 2, leftStartY, LW - 4, CONTENT_LIMIT);

  left.put('Summary', 'c');
  left.para(data.summary);
  left.gap();
  left.sep();
  left.put('Skills', 'c');
  for (const group of data.skills) {
    left.gap();
    left.put(group.category, 'y');
    for (const line of tokens(group.items, left.w)) {
      left.put(line);
    }
  }
  left.gap();
  left.sep();
  drawTimeline(left, data.jobs);

  const right = new Cur(g, rx + 2, PANEL_TOP + 1, rw - 4, CONTENT_LIMIT);
  right.put(' Role'.padEnd(26) + 'Company'.padEnd(16) + 'Dates', 'g');
  data.jobs.forEach((job, index) => {
    const line =
      ` ${job.title}`.padEnd(26) + job.company.padEnd(16) + job.dates;
    g.put(right.x, right.y, line.slice(0, right.w), index === 0 ? 'sel' : 'n');
    right.y += 1;
  });
  right.gap();
  right.sep();

  const job0 = data.jobs[0];
  if (job0) {
    renderJobHeader(right, job0.company, job0.title, job0.dates);
    renderJobBullets(right, job0.bullets);
    for (const project of job0.projects) {
      renderProject(right, project);
    }
    right.gap();
    right.sep();
  }

  const job1 = data.jobs[1];
  if (job1) {
    renderJobHeader(right, job1.company, job1.title, job1.dates);
    right.para(`${job1.bullets.join('; ')}.`, 'n', '■ ', '  ');
    for (const project of job1.projects.slice(0, 2)) {
      const short = [project.goal, project.result].filter(Boolean).join(' ');
      right.para(short, 'n', '▸ ', '  ');
    }
  }

  cmd(g, 'type jack_spektor.txt | more');
  fbar(g, FBAR);
  return g.html();
}

function buildPage2(data: DosCvData, hasLeftColumn: boolean): string {
  const g = new Grid(COLS, ROWS);
  menu(g, MENU);

  const rightX = hasLeftColumn ? LW - 1 : 0;
  const rightW = hasLeftColumn ? COLS - (LW - 1) : COLS;

  if (hasLeftColumn) {
    g.box(0, PANEL_TOP, LW, PANEL_HEIGHT, 'd', 'b', {
      title: 'RECOGNITION',
      tcls: 'y',
    });
    g.box(rightX, PANEL_TOP, rightW, PANEL_HEIGHT, 'd', 'b', {
      title: 'EXPERIENCE (cont.)',
      tcls: 'y',
    });
    joinV(g, LW - 1, PANEL_TOP, PANEL_HEIGHT);

    const left = new Cur(g, 2, PANEL_TOP + 1, LW - 4, CONTENT_LIMIT);
    for (const ach of data.achievements) {
      const title = ach.year ? `${ach.title} (${ach.year})` : ach.title;
      left.put(title, 'y');
      left.para(`${ach.organization}.`);
      for (const line of ach.lines) {
        left.para(line, 'c', '★ ', '  ');
      }
      left.gap();
    }
    left.sep();
    left.put('Interests', 'c');
    left.para(data.hobbies);

    const dy = g.rows - 14;
    g.box(3, dy, 32, 9, 's', 'db', {
      title: 'CONNECT',
      tcls: 'dt',
      fillcls: 'd',
    });
    g.shadow(3, dy, 32, 9);
    g.put(5, dy + 2, 'Get in touch:', 'd');
    if (data.contacts.find((c) => c.key === 'Email')) {
      g.put(
        5,
        dy + 3,
        data.contacts.find((c) => c.key === 'Email')!.value,
        'd',
      );
    }
    if (data.contacts.find((c) => c.key === 'Website')) {
      g.put(
        5,
        dy + 4,
        data.contacts.find((c) => c.key === 'Website')!.value,
        'd',
      );
    }
    g.put(8, dy + 6, '[ Contact ]', 'ok');
    g.put(22, dy + 6, '[ Close ]', 'd');
  } else {
    g.box(0, PANEL_TOP, COLS, PANEL_HEIGHT, 'd', 'b', {
      title: 'EXPERIENCE (cont.)',
      tcls: 'y',
    });
  }

  const right = new Cur(
    g,
    hasLeftColumn ? LW + 1 : 2,
    PANEL_TOP + 1,
    (hasLeftColumn ? rightW : COLS) - 4,
    CONTENT_LIMIT,
  );

  const job1 = data.jobs[1];
  if (job1) {
    right.put(`${job1.company} — ${job1.title}   (cont.)`, 'y');
    for (const project of job1.projects.slice(2)) {
      const short = [project.goal, project.result].filter(Boolean).join(' ');
      right.para(short, 'n', '▸ ', '  ');
    }
    right.gap();
    right.sep();
  }

  for (let k = 2; k < data.jobs.length; k++) {
    const job = data.jobs[k];
    renderJobHeader(right, job.company, job.title, job.dates);
    right.para(`${job.bullets.join('; ')}.`, 'n', '■ ', '  ');
    for (const project of job.projects) {
      renderProject(right, project);
      right.gap();
    }
    right.gap();
    if (k < data.jobs.length - 1) {
      right.sep();
    }
  }

  cmd(g, 'dir /w');
  fbar(g, FBAR);
  return g.html();
}

export function buildDosCvPages(): {
  pageHtml: string[];
  hasLeftOnPage2: boolean;
} {
  const data = loadDosCvData();
  const hasLeftOnPage2 =
    data.achievements.length > 0 || data.hobbies.trim().length > 0;

  return {
    pageHtml: [buildPage1(data), buildPage2(data, hasLeftOnPage2)],
    hasLeftOnPage2,
  };
}
