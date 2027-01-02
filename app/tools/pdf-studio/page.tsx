'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, FileText, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface PageImage {
  id: string;
  name: string;
  previewUrl: string;
  file: File;
}

/**
 * Pure-browser PDF 1.4 builder from JPEG canvas pages (zero external npm deps).
 */
async function buildPdfFromImages(files: File[]): Promise<Blob> {
  const pageObjects: Array<{ width: number; height: number; jpegBytes: Uint8Array }> = [];

  for (const file of files) {
    const bitmap = await createImageBitmap(file);
    const maxW = 1240;
    const scale = bitmap.width > maxW ? maxW / bitmap.width : 1;
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.85)
    );
    if (!blob) continue;
    const buf = new Uint8Array(await blob.arrayBuffer());
    pageObjects.push({ width: w, height: h, jpegBytes: buf });
  }

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLen = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    byteLen += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    byteLen += b.length;
  };

  pushStr('%PDF-1.4\n');

  // Object 1: Catalog, Object 2: Pages
  const pageIds: number[] = [];
  let nextObjId = 3;
  const pageDefs = pageObjects.map((p) => {
    const imgId = nextObjId++;
    const contentId = nextObjId++;
    const pageId = nextObjId++;
    pageIds.push(pageId);
    return { ...p, imgId, contentId, pageId };
  });

  offsets[1] = byteLen;
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  offsets[2] = byteLen;
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>\nendobj\n`);

  for (const p of pageDefs) {
    // Fit onto A4-like points (595 x proportional)
    const ptW = 595;
    const ptH = Math.round((p.height / p.width) * ptW);

    offsets[p.imgId] = byteLen;
    pushStr(
      `${p.imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`
    );
    pushBytes(p.jpegBytes);
    pushStr('\nendstream\nendobj\n');

    const contentStream = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets[p.contentId] = byteLen;
    pushStr(
      `${p.contentId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );

    offsets[p.pageId] = byteLen;
    pushStr(
      `${p.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 ${p.imgId} 0 R >> >> /Contents ${p.contentId} 0 R >>\nendobj\n`
    );
  }

  const xrefOffset = byteLen;
  pushStr(`xref\n0 ${nextObjId}\n0000000000 65535 f \n`);
  for (let i = 1; i < nextObjId; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${nextObjId} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return new Blob(chunks as unknown as BlobPart[], { type: 'application/pdf' });
}

export default function PdfStudioPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [pages, setPages] = useState<PageImage[]>([]);
  const [busy, setBusy] = useState(false);

  const onFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    const next: PageImage[] = [];
    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('image/')) continue;
      next.push({
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        file
      });
    }
    setPages((prev) => [...prev, ...next].slice(0, 40));
  };

  const handleDownloadPdf = async () => {
    if (pages.length === 0) return;
    setBusy(true);
    try {
      const pdfBlob = await buildPdfFromImages(pages.map((p) => p.file));
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jnvtimes-notes-${Date.now()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-3xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <FileText size={12} /> 100% Browser-Side · Privacy First
          </span>
          <h1 className="page-title">
            {isHi ? 'इमेज-टू-PDF व नोट्स कंबाइनर' : 'Image-to-PDF & Notes Combiner'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'नोट्स या असाइनमेंट की कई तस्वीरों को मिलाकर तुरंत एक साफ PDF बनाएं।'
              : 'Combine multiple handwritten notes or exam pages into one clean PDF right in your browser.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 cursor-pointer text-center" style={{ borderColor: 'var(--border-glow)' }}>
            <Upload size={22} style={{ color: 'var(--cyan-text)' }} />
            <span className="text-sm font-bold">
              {isHi ? 'नोट्स की तस्वीरें जोड़ें (JPG/PNG, अधिकतम 40)' : 'Add Note Pages / Images (JPG/PNG, up to 40)'}
            </span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          </label>

          {pages.length > 0 ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {pages.map((p, idx) => (
                  <div key={p.id} className="rounded-xl border p-2 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.previewUrl} alt={p.name} className="h-32 w-full object-cover rounded-lg" />
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold">Page {idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setPages((prev) => prev.filter((item) => item.id !== p.id))}
                        className="text-red-400 hover:text-red-300"
                        aria-label="Remove page"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDownloadPdf()}
                className="btn btn-primary w-fit inline-flex items-center gap-2"
              >
                <Download size={15} />
                {busy ? 'Building PDF...' : isHi ? `PDF डाउनलोड करें (${pages.length} पेज)` : `Download Combined PDF (${pages.length} pages)`}
              </button>
            </>
          ) : null}
        </section>
      </div>
    </main>
  );
}
