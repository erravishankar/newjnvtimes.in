'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowUp, Download, FileText, RotateCw, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

interface PageImage {
  id: string;
  name: string;
  previewUrl: string;
  file: File;
  rotation: number;
}

async function buildPdfFromImages(pages: PageImage[], quality: number, pageMode: 'a4' | 'fit'): Promise<Blob> {
  const pageObjects: Array<{ width: number; height: number; jpegBytes: Uint8Array }> = [];

  for (const page of pages) {
    const bitmap = await createImageBitmap(page.file);
    const maxW = 1240;
    const scale = bitmap.width > maxW ? maxW / bitmap.width : 1;
    const baseW = Math.round(bitmap.width * scale);
    const baseH = Math.round(bitmap.height * scale);
    const swapped = page.rotation % 180 !== 0;
    const w = swapped ? baseH : baseW;
    const h = swapped ? baseW : baseH;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.translate(w / 2, h / 2);
    ctx.rotate((page.rotation * Math.PI) / 180);
    ctx.drawImage(bitmap, -baseW / 2, -baseH / 2, baseW, baseH);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
    );
    if (!blob) continue;
    pageObjects.push({ width: w, height: h, jpegBytes: new Uint8Array(await blob.arrayBuffer()) });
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
    const boxW = pageMode === 'a4' ? 595 : 595;
    const boxH = pageMode === 'a4' ? 842 : Math.round((p.height / p.width) * 595);
    let drawW = boxW;
    let drawH = Math.round((p.height / p.width) * boxW);
    let offsetX = 0;
    let offsetY = 0;
    if (pageMode === 'a4' && drawH > boxH) {
      drawH = boxH;
      drawW = Math.round((p.width / p.height) * boxH);
      offsetX = Math.round((boxW - drawW) / 2);
    } else if (pageMode === 'a4') {
      offsetY = Math.round((boxH - drawH) / 2);
    }

    offsets[p.imgId] = byteLen;
    pushStr(`${p.imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpegBytes.length} >>\nstream\n`);
    pushBytes(p.jpegBytes);
    pushStr('\nendstream\nendobj\n');

    const contentStream = `q\n${drawW} 0 0 ${drawH} ${offsetX} ${offsetY} cm\n/Im0 Do\nQ\n`;
    offsets[p.contentId] = byteLen;
    pushStr(`${p.contentId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`);

    offsets[p.pageId] = byteLen;
    pushStr(`${p.pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${boxW} ${boxH}] /Resources << /XObject << /Im0 ${p.imgId} 0 R >> >> /Contents ${p.contentId} 0 R >>\nendobj\n`);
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
  const [quality, setQuality] = useState(0.82);
  const [pageMode, setPageMode] = useState<'a4' | 'fit'>('a4');
  const [fileName, setFileName] = useState('jnvtimes-study-notes');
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
        file,
        rotation: 0
      });
    }
    setPages((prev) => [...prev, ...next].slice(0, 50));
  };

  const move = (idx: number, dir: -1 | 1) => {
    setPages((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const rotate = (id: string) => {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p)));
  };

  const handleDownloadPdf = async () => {
    if (pages.length === 0) return;
    setBusy(true);
    try {
      const pdfBlob = await buildPdfFromImages(pages, quality, pageMode);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      const cleanName = (fileName || 'jnvtimes-notes').replace(/[^a-zA-Z0-9_-]/g, '-');
      a.download = `${cleanName}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <FileText size={12} /> Enterprise Image-to-PDF Studio
          </span>
          <h1 className="page-title">
            {isHi ? 'इमेज-टू-PDF व नोट्स कंबाइनर' : 'Image-to-PDF & Notes Combiner'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'पेज क्रम बदलें, रोटेट करें, A4/Fit चुनें और कंप्रेस्ड PDF तुरंत डाउनलोड करें।'
              : 'Reorder, rotate, choose A4 or Fit layout, set compression quality, and export a clean PDF in-browser.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>PDF Filename</span>
              <input type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Page Size</span>
              <select value={pageMode} onChange={(e) => setPageMode(e.target.value as 'a4' | 'fit')} className="control-input text-sm">
                <option value="a4">A4 Portrait (Print Ready)</option>
                <option value="fit">Fit to Image Size</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Compression ({Math.round(quality * 100)}%)</span>
              <select value={String(quality)} onChange={(e) => setQuality(Number(e.target.value))} className="control-input text-sm">
                <option value="0.6">Compact (Small KB)</option>
                <option value="0.82">Balanced (Recommended)</option>
                <option value="0.94">High Quality</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 cursor-pointer text-center" style={{ borderColor: 'var(--border-glow)' }}>
            <Upload size={22} style={{ color: 'var(--cyan-text)' }} />
            <span className="text-sm font-bold">
              {isHi ? 'नोट्स की तस्वीरें जोड़ें (JPG/PNG, अधिकतम 50)' : 'Add Note Pages / Images (JPG/PNG, up to 50)'}
            </span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
          </label>

          {pages.length > 0 ? (
            <>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {pages.map((p, idx) => (
                  <div key={p.id} className="rounded-xl border p-2 flex flex-col gap-2" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
                    <div className="h-32 w-full overflow-hidden rounded-lg flex items-center justify-center bg-black/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.previewUrl}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain transition-transform"
                        style={{ transform: `rotate(${p.rotation}deg)` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-bold">P.{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => move(idx, -1)} className="p-1 opacity-70 hover:opacity-100" aria-label="Move up"><ArrowUp size={12} /></button>
                        <button type="button" onClick={() => move(idx, 1)} className="p-1 opacity-70 hover:opacity-100" aria-label="Move down"><ArrowDown size={12} /></button>
                        <button type="button" onClick={() => rotate(p.id)} className="p-1 opacity-70 hover:opacity-100" aria-label="Rotate"><RotateCw size={12} /></button>
                        <button type="button" onClick={() => setPages((prev) => prev.filter((item) => item.id !== p.id))} className="p-1 text-red-400" aria-label="Remove"><Trash2 size={12} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button type="button" disabled={busy} onClick={() => void handleDownloadPdf()} className="btn btn-primary w-fit inline-flex items-center gap-2">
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
