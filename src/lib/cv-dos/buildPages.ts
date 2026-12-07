import {
  contactKeyLabel,
  DosCvData,
  loadDosCvData,
  timelineEntries,
} from './content';
import { DOS_COLS, DOS_LW, DOS_ROWS } from './dimensions';
import { Grid, joinV } from './grid';
import {
  computeJobTableColumns,
  formatJobTableHeader,
  formatJobTableLine,
} from './jobTable';
import { DosProject } from './parseExperience';
import { sanitizeDosText, tokens, wrap } from './text';

export const COLS = DOS_COLS;
export const ROWS = DOS_ROWS;
export const LW = DOS_LW;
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

export type ExperienceFlowState = {
  jobIdx: number;
  projectIdx: number;
  headerDone: boolean;
  bulletsDone: boolean;
  done: boolean;
};

class Cur {
  g: Grid;
  x: number;
  y: number;
  w: number;
  limit: number;
  panelX: number;
  panelW: number;
  truncated = false;

  constructor(
    g: Grid,
    x: number,
    y: number,
    w: number,
    limit: number,
    panelX: number,
    panelW: number,
  ) {
    this.g = g;
    this.x = x;
    this.y = y;
    this.w = w;
    this.limit = limit;
    this.panelX = panelX;
    this.panelW = panelW;
  }

  hasRoom(lines = 1): boolean {
    return this.y + lines <= this.limit;
  }

  put(text: string, cls = 'n', dx = 0): boolean {
    if (!this.hasRoom()) {
      this.truncated = true;
      return false;
    }
    const clipped = text.slice(0, this.w - dx);
    this.g.put(this.x + dx, this.y, clipped, cls, clipped.length);
    this.y += 1;
    return true;
  }

  para(text: string, cls = 'n', first = '', sub?: string): boolean {
    let ok = true;
    for (const line of wrap(text, this.w, first, sub)) {
      if (!this.put(line, cls)) {
        ok = false;
        break;
      }
    }
    return ok;
  }

  gap(n = 1): void {
    this.y += n;
  }

  sep(style: 'd' | 'dd' | 's' = 'd'): boolean {
    if (!this.hasRoom()) {
      this.truncated = true;
      return false;
    }
    this.g.hsep(this.panelX + 1, this.y, this.panelW - 2, style);
    this.y += 1;
    return true;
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
    g.put(x, y, String(i + 1), 'fn', 1);
    g.put(x + 1, y, key.padEnd(w - 1, ' '), 'fl', w - 1);
  });
}

function cmd(g: Grid, text: string): void {
  const y = g.rows - 2;
  g.fill(0, y, g.cols, 1, ' ', 'n');
  g.put(0, y, 'C:\\JACK>', 'g', 8);
  const clipped = text.slice(0, g.cols - 9);
  g.put(8, y, clipped, 'w', clipped.length);
  if (8 + clipped.length < g.cols) {
    g.put(8 + clipped.length, y, '█', 'w', 1);
  }
}

function drawTimeline(c: Cur, jobs: DosCvData['jobs'], startYear = 2010): void {
  const span = 2026 - startYear;
  const barW = Math.min(28, c.w - 10);
  const entries = timelineEntries(jobs, startYear);
  c.put(`Career timeline  ${startYear} ─────── 2026`, 'c');
  c.gap();
  for (const entry of entries) {
    if (!c.hasRoom()) {
      c.truncated = true;
      return;
    }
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
      c.g.put(c.x + 9 + i, rowY, ch, ch === '█' ? 'y' : 'g', 1);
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
): boolean {
  return c.para(`${company} — ${title}   [${dates}]`, 'y');
}

function renderJobBullets(c: Cur, bullets: string[]): boolean {
  if (bullets.length === 0) {
    return true;
  }
  if (bullets.length === 1) {
    return c.para(`${bullets[0]}.`, 'n', '■ ', '  ');
  }
  for (const bullet of bullets) {
    if (!c.para(bullet, 'n', '■ ', '  ')) {
      return false;
    }
  }
  return true;
}

function renderProject(c: Cur, project: DosProject): boolean {
  if (!c.hasRoom(3)) {
    c.truncated = true;
    return false;
  }
  c.gap();
  if (!c.put(`▸ ${sanitizeDosText(project.name)}`, 'c')) {
    return false;
  }
  if (project.goal && !c.para(project.goal, 'n')) {
    return false;
  }
  if (project.result && !c.para(`→ ${project.result}`, 'cl')) {
    return false;
  }
  if (project.tech && !c.para(`[${project.tech}]`, 'g')) {
    return false;
  }
  return true;
}

function renderProjectShort(c: Cur, project: DosProject): boolean {
  const short = [project.goal, project.result].filter(Boolean).join(' ');
  if (!short) {
    return true;
  }
  return c.para(short, 'n', '▸ ', '  ');
}

function drawLeftIdentity(g: Grid, data: DosCvData, startY: number): number {
  const innerW = LW - 4;
  let y = startY;
  for (const line of wrap(data.bannerName, innerW)) {
    g.put(2, y, line.padEnd(innerW).slice(0, innerW), 'y', innerW);
    y += 1;
  }
  y += 1;
  for (const row of data.contacts) {
    const line = `${contactKeyLabel(row).padEnd(6)}${row.value}`;
    for (const wrapped of wrap(line, innerW)) {
      g.put(2, y, wrapped.padEnd(innerW).slice(0, innerW), 'n', innerW);
      y += 1;
    }
  }
  g.put(2, y, '6× Sitecore MVP since 2018'.slice(0, innerW), 'g', innerW);
  y += 1;
  for (const line of wrap(data.subtitle, innerW)) {
    g.put(2, y, line.padEnd(innerW).slice(0, innerW), 'c', innerW);
    y += 1;
  }
  y += 1;
  return y;
}

function drawRecognitionColumn(
  g: Grid,
  data: DosCvData,
): { leftEndY: number; roomForConnect: boolean } {
  const left = new Cur(g, 2, PANEL_TOP + 1, LW - 4, CONTENT_LIMIT, 0, LW);
    for (const ach of data.achievements) {
      const title = ach.year ? `${ach.title} (${ach.year})` : ach.title;
      if (!left.put(title, 'y')) {
        break;
      }
      if (ach.lines.length > 0) {
        if (!left.para(ach.lines.join(' '), 'c', '★ ', '  ')) {
          break;
        }
      }
      left.gap();
    }
  if (left.hasRoom(2)) {
    left.sep();
    left.put('Interests', 'c');
    left.para(data.hobbies);
  }
  const connectTop = g.rows - 14;
  const roomForConnect = left.y + 2 < connectTop;
  if (roomForConnect) {
    g.box(3, connectTop, 32, 9, 's', 'db', {
      title: 'CONNECT',
      tcls: 'dt',
      fillcls: 'd',
    });
    g.shadow(3, connectTop, 32, 9);
    g.put(5, connectTop + 2, 'Say hi anytime', 'd');
    g.put(8, connectTop + 6, '[ OK ]', 'ok');
    g.put(22, connectTop + 6, '[ Close ]', 'd');
  }
  return { leftEndY: left.y, roomForConnect };
}

function advanceExperience(
  c: Cur,
  data: DosCvData,
  state: ExperienceFlowState,
): ExperienceFlowState {
  const next = { ...state };

  while (next.jobIdx < data.jobs.length && c.hasRoom() && !c.truncated) {
    const job = data.jobs[next.jobIdx];
    if (!job) {
      break;
    }

    if (!next.headerDone) {
      if (next.jobIdx === 1 && next.projectIdx > 0) {
        if (!c.put(`${job.company} — ${job.title}   (cont.)`, 'y')) {
          break;
        }
      } else if (!renderJobHeader(c, job.company, job.title, job.dates)) {
        break;
      }
      c.gap();
      next.headerDone = true;
      continue;
    }

    if (!next.bulletsDone) {
      if (next.jobIdx === 0) {
        if (!renderJobBullets(c, job.bullets)) {
          break;
        }
      } else if (!c.para(`${job.bullets.join('; ')}.`, 'n', '■ ', '  ')) {
        break;
      }
      next.bulletsDone = true;
      continue;
    }

    if (next.projectIdx < job.projects.length) {
      const project = job.projects[next.projectIdx];
      const ok =
        next.jobIdx === 1
          ? renderProjectShort(c, project)
          : renderProject(c, project);
      if (!ok) {
        break;
      }
      next.projectIdx += 1;
      if (next.jobIdx !== 1) {
        c.gap();
      }
      continue;
    }

    next.jobIdx += 1;
    next.projectIdx = 0;
    next.headerDone = false;
    next.bulletsDone = false;
    if (next.jobIdx < data.jobs.length) {
      if (!c.sep()) {
        break;
      }
    }
  }

  if (next.jobIdx >= data.jobs.length) {
    next.done = true;
  }
  return next;
}

function buildPageShell(
  data: DosCvData,
  hasLeft: boolean,
  leftTitle: string,
  rightTitle: string,
  cmdText: string,
): { g: Grid; right: Cur } {
  const g = new Grid(COLS, ROWS);
  menu(g, MENU);

  let rightX = 0;
  let rightW = COLS;

  if (hasLeft) {
    g.box(0, PANEL_TOP, LW, PANEL_HEIGHT, 'd', 'b', {
      title: leftTitle,
      tcls: 'y',
    });
    rightX = LW - 1;
    rightW = COLS - rightX;
    g.box(rightX, PANEL_TOP, rightW, PANEL_HEIGHT, 'd', 'b', {
      title: rightTitle,
      tcls: 'y',
    });
    joinV(g, rightX, PANEL_TOP, PANEL_HEIGHT);
  } else {
    g.box(0, PANEL_TOP, COLS, PANEL_HEIGHT, 'd', 'b', {
      title: rightTitle,
      tcls: 'y',
    });
  }

  const contentX = hasLeft ? rightX + 2 : 2;
  const contentW = rightW - 4;
  const panelX = hasLeft ? rightX : 0;
  const right = new Cur(
    g,
    contentX,
    PANEL_TOP + 1,
    contentW,
    CONTENT_LIMIT,
    panelX,
    hasLeft ? rightW : COLS,
  );

  cmd(g, cmdText);
  fbar(g, FBAR);

  return { g, right };
}

function buildPage1(data: DosCvData): Grid {
  const g = new Grid(COLS, ROWS);
  menu(g, MENU);

  g.box(0, PANEL_TOP, LW, PANEL_HEIGHT, 'd', 'b', {
    title: 'PROFILE',
    tcls: 'y',
  });
  const rightX = LW - 1;
  const rightW = COLS - rightX;
  g.box(rightX, PANEL_TOP, rightW, PANEL_HEIGHT, 'd', 'b', {
    title: 'EXPERIENCE',
    tcls: 'y',
  });
  joinV(g, rightX, PANEL_TOP, PANEL_HEIGHT);

  const leftStartY = drawLeftIdentity(g, data, PANEL_TOP + 1);
  const left = new Cur(g, 2, leftStartY, LW - 4, CONTENT_LIMIT, 0, LW);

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

  const right = new Cur(
    g,
    rightX + 2,
    PANEL_TOP + 1,
    rightW - 4,
    CONTENT_LIMIT,
    rightX,
    rightW,
  );
  const tableCols = computeJobTableColumns(data.jobs, right.w);
  right.put(formatJobTableHeader(tableCols, right.w), 'g');
  data.jobs.forEach((job, index) => {
    const line = formatJobTableLine(job, tableCols, right.w);
    g.put(right.x, right.y, line, index === 0 ? 'sel' : 'n', line.length);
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
      renderProjectShort(right, project);
    }
  }

  cmd(g, 'type jack_spektor.txt | more');
  fbar(g, FBAR);
  return g;
}

function buildPage2(data: DosCvData): {
  grid: Grid;
  state: ExperienceFlowState;
} {
  const hasLeft =
    data.achievements.length > 0 || data.hobbies.trim().length > 0;
  const { g, right } = buildPageShell(
    data,
    hasLeft,
    'RECOGNITION',
    'EXPERIENCE (cont.)',
    'dir /w',
  );

  if (hasLeft) {
    drawRecognitionColumn(g, data);
  }

  let state: ExperienceFlowState = {
    jobIdx: 1,
    projectIdx: 2,
    headerDone: false,
    bulletsDone: true,
    done: false,
  };

  while (!state.done && right.hasRoom() && !right.truncated) {
    const beforeIdx = state.jobIdx;
    const beforeProj = state.projectIdx;
    state = advanceExperience(right, data, state);
    if (
      state.jobIdx === beforeIdx &&
      state.projectIdx === beforeProj &&
      right.truncated
    ) {
      break;
    }
  }

  return { grid: g, state };
}

function buildExperienceContinuationPage(
  data: DosCvData,
  state: ExperienceFlowState,
): { grid: Grid; state: ExperienceFlowState } {
  const { g, right } = buildPageShell(
    data,
    false,
    '',
    'EXPERIENCE (cont.)',
    'dir /w',
  );

  let next = { ...state };
  if (next.jobIdx === 1 && next.projectIdx > 0) {
    next.headerDone = false;
  }

  while (!next.done && right.hasRoom() && !right.truncated) {
    const beforeIdx = next.jobIdx;
    const beforeProj = next.projectIdx;
    next = advanceExperience(right, data, next);
    if (
      next.jobIdx === beforeIdx &&
      next.projectIdx === beforeProj &&
      right.truncated
    ) {
      break;
    }
  }

  return { grid: g, state: next };
}

export function buildDosCvGrids(): Grid[] {
  const data = loadDosCvData();
  const grids: Grid[] = [buildPage1(data)];

  let { grid: page2, state } = buildPage2(data);
  grids.push(page2);

  let guard = 0;
  while (!state.done && guard < 5) {
    const result = buildExperienceContinuationPage(data, state);
    grids.push(result.grid);
    if (
      result.state.jobIdx === state.jobIdx &&
      result.state.projectIdx === state.projectIdx &&
      result.state.headerDone === state.headerDone
    ) {
      break;
    }
    state = result.state;
    guard += 1;
  }

  return grids;
}

export function buildDosCvPages(): {
  pageHtml: string[];
  hasLeftOnPage2: boolean;
} {
  const data = loadDosCvData();
  const grids = buildDosCvGrids();

  return {
    pageHtml: grids.map((g) => g.html()),
    hasLeftOnPage2:
      data.achievements.length > 0 || data.hobbies.trim().length > 0,
  };
}