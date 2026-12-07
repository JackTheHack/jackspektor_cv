import { NextResponse } from 'next/server';
import { renderDosCvPdf } from 'src/lib/cv-dos/renderDosCvPdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  const pdfBuffer = await renderDosCvPdf();

  return new NextResponse(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="JackSpektorCV-DOS.pdf"',
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=120',
      'Netlify-CDN-Cache-Control':
        'public, durable, max-age=60, stale-while-revalidate=120',
    },
  });
}