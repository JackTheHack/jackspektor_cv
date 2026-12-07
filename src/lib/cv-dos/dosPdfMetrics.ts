import { DOS_COLS, DOS_ROWS } from './dimensions';

/** A4 width in PDF points (72 pt/in, 210 mm). */
export const DOS_PDF_PAGE_WIDTH = 595.28;

/** A4 height in PDF points (297 mm). */
export const DOS_PDF_PAGE_HEIGHT = 841.89;

export const DOS_PDF_LINE_HEIGHT = DOS_PDF_PAGE_HEIGHT / DOS_ROWS;

/**
 * Width of `0`.repeat(DOS_COLS) at 100px IBM Plex Mono Regular (font units → px).
 * Used with DosTerm / HTML: fontSize_pt = (100 * pageWidth) / this value.
 */
export const DOS_PDF_GLYPH_RUN_WIDTH_AT_100PX = 5760;

export const DOS_PDF_FONT_SIZE =
  (100 * DOS_PDF_PAGE_WIDTH) / DOS_PDF_GLYPH_RUN_WIDTH_AT_100PX;

/** 96 monospace cells span the full page width at DOS_PDF_FONT_SIZE. */
export const DOS_PDF_CHAR_WIDTH = DOS_PDF_PAGE_WIDTH / DOS_COLS;