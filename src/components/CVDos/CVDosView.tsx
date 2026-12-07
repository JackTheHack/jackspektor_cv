import { DOS_PALETTE_CSS } from 'src/lib/cv-dos/palette';
import { buildDosCvPages } from 'src/lib/cv-dos/buildPages';
import CVDosPrintBar from './CVDosPrintBar';

export default function CVDosView() {
  const { pageHtml } = buildDosCvPages();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: DOS_PALETTE_CSS }} />
      {pageHtml.map((html, index) => (
        <div className="cv-dos-page" key={index}>
          <div className="term" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      ))}
      <CVDosPrintBar />
    </>
  );
}
