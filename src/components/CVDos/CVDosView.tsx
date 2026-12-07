import { DOS_COLS, DOS_ROWS } from 'src/lib/cv-dos/dimensions';
import { DOS_PALETTE_CSS } from 'src/lib/cv-dos/palette';
import { buildDosCvPages } from 'src/lib/cv-dos/buildPages';
import CVDosPrintBar from './CVDosPrintBar';
import DosTerm from './DosTerm';

export default function CVDosView() {
  const { pageHtml } = buildDosCvPages();

  return (
    <>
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
      <CVDosPrintBar />
    </>
  );
}