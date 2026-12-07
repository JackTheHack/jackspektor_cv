import { DOS_COLS, DOS_ROWS } from 'src/lib/cv-dos/dimensions';
import { DOS_PALETTE_CSS } from 'src/lib/cv-dos/palette';
import { buildDosCvPages } from 'src/lib/cv-dos/buildPages';
import CVDosPrintBar from './CVDosPrintBar';
import DosTerm from './DosTerm';

type CVDosViewProps = {
  printMode?: boolean;
};

export default function CVDosView({ printMode = false }: CVDosViewProps) {
  const { pageHtml } = buildDosCvPages();

  const wrapperClass = printMode
    ? 'cv-dos-wrapper cv-dos-print-mode'
    : 'cv-dos-wrapper';

  return (
    <div className={wrapperClass}>
      <style dangerouslySetInnerHTML={{ __html: DOS_PALETTE_CSS }} />
      {pageHtml.map((html, index) => (
        <div
          className="cv-dos-page"
          key={index}
          style={
            {
              '--dos-cols': DOS_COLS,
              '--dos-rows': DOS_ROWS,
            } as React.CSSProperties
          }
        >
          <DosTerm html={html} />
        </div>
      ))}
      {!printMode ? <CVDosPrintBar /> : null}
    </div>
  );
}