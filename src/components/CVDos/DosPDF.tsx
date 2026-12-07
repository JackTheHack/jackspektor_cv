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
import { DOS_COLS, DOS_ROWS } from 'src/lib/cv-dos/dimensions';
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

const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;
const LINE_HEIGHT = A4_HEIGHT / DOS_ROWS;
const FONT_SIZE = LINE_HEIGHT * 0.9;
const CHAR_WIDTH = A4_WIDTH / DOS_COLS;

const styles = StyleSheet.create({
  page: {
    padding: 0,
    width: A4_WIDTH,
    height: A4_HEIGHT,
    backgroundColor: '#0000aa',
  },
  screen: {
    position: 'relative',
    width: A4_WIDTH,
    height: A4_HEIGHT,
    backgroundColor: '#0000aa',
  },
  row: {
    position: 'relative',
    width: A4_WIDTH,
    height: LINE_HEIGHT,
  },
  glyph: {
    fontFamily: 'DosMono',
    fontSize: FONT_SIZE,
    lineHeight: LINE_HEIGHT,
  },
});

function DosPage({ grid }: { grid: Grid }) {
  const rows = grid.rowSegments();

  return (
    <Page size="A4" style={styles.page}>
      <View style={styles.screen}>
        {rows.map((segments, rowIndex) => {
          let x = 0;
          return (
            <View key={rowIndex} style={styles.row}>
              {segments.map((segment, segIndex) => {
                const width = segment.text.length * CHAR_WIDTH;
                const cell = dosPdfStyle(segment.cls);
                const node = (
                  <Text
                    key={segIndex}
                    hyphenationCallback={(word) => [word]}
                    style={[
                      styles.glyph,
                      {
                        position: 'absolute',
                        left: x,
                        top: 0,
                        width,
                        color: cell.color,
                        backgroundColor: cell.backgroundColor,
                        fontWeight: cell.fontWeight ?? 400,
                      },
                    ]}
                  >
                    {segment.text}
                  </Text>
                );
                x += width;
                return node;
              })}
            </View>
          );
        })}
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