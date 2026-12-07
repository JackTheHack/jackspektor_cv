import { renderToBuffer } from '@react-pdf/renderer';
import { NextResponse } from 'next/server';
import DosPDF from 'src/components/CVDos/DosPDF';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const pdfBuffer = await renderToBuffer(<DosPDF />);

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