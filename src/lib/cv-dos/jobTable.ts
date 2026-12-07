import { DosJob } from './content';

export type JobTableColumns = {
  roleW: number;
  coW: number;
  dateW: number;
};

function padCell(value: string, width: number): string {
  return value.length >= width ? value.slice(0, width) : value.padEnd(width, ' ');
}

export function computeJobTableColumns(
  jobs: DosJob[],
  lineWidth: number,
): JobTableColumns {
  const roleWidths = jobs.map((j) => j.title.length);
  const coWidths = jobs.map((j) => j.company.length);
  const dateWidths = jobs.map((j) => j.tableDates.length);

  let roleW = Math.max('Role'.length, ...roleWidths, 4);
  let coW = Math.max('Company'.length, ...coWidths, 7);
  let dateW = Math.max('Dates'.length, ...dateWidths, 8);
  const gaps = 2;

  const shrink = () => {
    while (roleW + coW + dateW + gaps > lineWidth && dateW > 8) {
      dateW -= 1;
    }
    while (roleW + coW + dateW + gaps > lineWidth && roleW > 10) {
      roleW -= 1;
    }
    while (roleW + coW + dateW + gaps > lineWidth && coW > 8) {
      coW -= 1;
    }
  };
  shrink();

  return { roleW, coW, dateW };
}

export function formatJobTableLine(
  job: DosJob,
  cols: JobTableColumns,
  lineWidth: number,
): string {
  const line = `${padCell(job.title, cols.roleW)} ${padCell(job.company, cols.coW)} ${padCell(job.tableDates, cols.dateW)}`;
  return line.slice(0, lineWidth);
}

export function formatJobTableHeader(
  cols: JobTableColumns,
  lineWidth: number,
): string {
  const line = `${padCell('Role', cols.roleW)} ${padCell('Company', cols.coW)} ${padCell('Dates', cols.dateW)}`;
  return line.slice(0, lineWidth);
}