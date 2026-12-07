import {
  Document,
  Font,
  Page,
  StyleSheet,
  Text,
  View,
} from '@react-pdf/renderer';
import path from 'path';
import { buildDosCvGrids } from 'src/lib/cv-dos/buildPages';
import {
  DOS_PDF_FONT_SIZE,
  DOS_PDF_LINE_HEIGHT,
  DOS_PDF_PAGE_HEIGHT,
  DOS_PDF_PAGE_WIDTH,
} from 'src/lib/cv-dos/dosPdfMetrics';
import { Grid } from 'src/lib/cv-dos/grid';
import { dosPdfStyle } from 'src/lib/cv-dos/palettePdf';

const fontsDir = path.join(process.cwd(), 'public/fonts');

Font.register({
  family: 'DosMono',
  fonts: [
    {
      src: path.join(fontsDir, 'IBMPlexMono-Regular.ttf'),
      fontWeight: 400,
    },
    {
      src: path.join(fontsDir, 'IBMPlexMono-Bold.ttf'),
      fontWeight: 700,
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 0,
    width: DOS_PDF_PAGE_WIDTH,
    height: DOS_PDF_PAGE_HEIGHT,
    backgroundColor: '#0000aa',
  },
  screen: {
    position: 'relative',
    width: DOS_PDF_PAGE_WIDTH,
    height: DOS_PDF_PAGE_HEIGHT,
    backgroundColor: '#0000aa',
  },
  row: {
    position: 'absolute',
    left: 0,
    width: DOS_PDF_PAGE_WIDTH,
    height: DOS_PDF_LINE_HEIGHT,
    overflow: 'hidden',
  },
  rowText: {
    fontFamily: 'DosMono',
    fontSize: DOS_PDF_FONT_SIZE,
    lineHeight: DOS_PDF_LINE_HEIGHT,
    letterSpacing: 0,
  },
});

function DosRow({
  rowIndex,
  segments,
}: {
  rowIndex: number;
  segments: Array<{ text: string; cls: string }>;
}) {
  return (
    <View
      style={[
        styles.row,
        {
          top: rowIndex * DOS_PDF_LINE_HEIGHT,
        },
      ]}
    >
      <Text style={styles.rowText} wrap={false}>
        {segments.map((segment, segIndex) => {
          const cell = dosPdfStyle(segment.cls);
          return (
            <Text
              key={segIndex}
              style={{
                color: cell.color,
                backgroundColor: cell.backgroundColor,
                fontWeight: cell.fontWeight ?? 400,
              }}
            >
              {segment.text}
            </Text>
          );
        })}
      </Text>
    </View>
  );
}

function DosPage({ grid }: { grid: Grid }) {
  const rows = grid.rowSegments();

  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.screen}>
        {rows.map((segments, rowIndex) => (
          <DosRow key={rowIndex} rowIndex={rowIndex} segments={segments} />
        ))}
      </View>
    </Page>
  );
}

export default function DosPDF() {
  const grids = buildDosCvGrids();

  return (
    <Document
      title="Jack Spektor — DOS CV"
      author="Jack Spektor"
      producer="jackspektor.com"
    >
      {grids.map((grid, index) => (
        <DosPage key={index} grid={grid} />
      ))}
    </Document>
  );
}