import { DOS_PALETTE } from './palette';

export type DosPdfCellStyle = {
  color: string;
  backgroundColor: string;
  fontWeight?: 700;
};

function parseCssStyle(css: string): DosPdfCellStyle {
  const color = css.match(/color:(#[0-9a-fA-F]{3,8})/)?.[1] ?? '#ffffff';
  const backgroundColor =
    css.match(/background:(#[0-9a-fA-F]{3,8})/)?.[1] ?? '#0000aa';
  const fontWeight = css.includes('font-weight:700') ? 700 : undefined;
  return { color, backgroundColor, fontWeight };
}

const parsed: Record<string, DosPdfCellStyle> = {};
for (const [key, css] of Object.entries(DOS_PALETTE)) {
  parsed[key] = parseCssStyle(css);
}

export const DOS_PDF_CELL_STYLES: Record<string, DosPdfCellStyle> = parsed;

export function dosPdfStyle(cls: string): DosPdfCellStyle {
  return DOS_PDF_CELL_STYLES[cls] ?? DOS_PDF_CELL_STYLES.n;
}