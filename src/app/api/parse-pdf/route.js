import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const maxDuration = 60;

/**
 * PDF text often comes out with NULs, soft hyphens, zero-width characters and
 * uneven spacing. Strip those so the extraction box shows readable prose.
 */
function cleanText(raw) {
  return String(raw || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00ad\u200b-\u200d\ufeff]/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    // pdf.js adds "-- 1 of 3 --" page separators; they are not resume content.
    .filter((line) => !/^--\s*\d+\s*of\s*\d+\s*--$/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Real PDF text extraction via pdf.js (through pdf-parse).
 * No byte-level regex fallback: scraping the raw PDF stream returns the
 * font/encoding tables, which is what produced the garbage symbols.
 */
async function extractWithPdfParse(buffer) {
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return result?.text || '';
  } finally {
    try {
      await parser.destroy();
    } catch {
      /* ignore teardown errors */
    }
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file.arrayBuffer !== 'function') {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.length === 0) {
      return NextResponse.json({ error: 'The uploaded file is empty.' }, { status: 400 });
    }
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
      return NextResponse.json({ error: 'That file is not a valid PDF.' }, { status: 400 });
    }

    let parsedText = '';
    try {
      parsedText = cleanText(await extractWithPdfParse(buffer));
    } catch (pdfErr) {
      console.error('PDF text extraction failed:', pdfErr);
      return NextResponse.json(
        {
          error:
            'Could not read this PDF. If it was exported from a scanner or an image, save it as a text-based PDF and try again.',
        },
        { status: 422 }
      );
    }

    // pdf.js leaves form-feed page separators behind; treat them as newlines.
    parsedText = cleanText(parsedText.replace(/\f/g, '\n'));

    if (parsedText.replace(/\s/g, '').length < 20) {
      return NextResponse.json(
        {
          error:
            'This PDF has no selectable text (it looks scanned or image-only). Please upload a text-based PDF or paste the resume text manually.',
        },
        { status: 422 }
      );
    }

    return NextResponse.json({ text: parsedText });
  } catch (error) {
    console.error('PDF Parse Route Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to parse PDF' }, { status: 500 });
  }
}
