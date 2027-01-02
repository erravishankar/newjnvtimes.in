'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, ImageIcon, Upload } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const PRESETS = [
  { id: 'nta-photo', label: 'NTA / NEET / JEE Photo (200×230, ≤50 KB)', width: 200, height: 230, maxKb: 50 },
  { id: 'ssc-photo', label: 'SSC Photo (200×240, 20–50 KB)', width: 200, height: 240, maxKb: 50 },
  { id: 'jnv-photo', label: 'JNVST Photo (250×300, ≤50 KB)', width: 250, height: 300, maxKb: 50 },
  { id: 'signature', label: 'Exam Signature (280×120, ≤20 KB)', width: 280, height: 120, maxKb: 20 },
  { id: 'thumb', label: 'Left Thumb Impression (240×240, ≤30 KB)', width: 240, height: 240, maxKb: 30 }
];

async function compressImageToTarget(opts: {
  file: File;
  width: number;
  height: number;
  maxKb: number;
  fitMode: 'cover' | 'contain';
  stampName?: string;
  stampDate?: string;
}): Promise<{ url: string; sizeKb: number; qualityPct: number }> {
  const bitmap = await createImageBitmap(opts.file);
  const canvas = document.createElement('canvas');
  canvas.width = opts.width;
  canvas.height = opts.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, opts.width, opts.height);

  const hasStamp = Boolean((opts.stampName || '').trim() || (opts.stampDate || '').trim());
  const drawH = hasStamp ? Math.round(opts.height * 0.8) : opts.height;

  const srcRatio = bitmap.width / bitmap.height;
  const dstRatio = opts.width / drawH;
  let sx = 0;
  let sy = 0;
  let sw = bitmap.width;
  let sh = bitmap.height;
  let dx = 0;
  let dy = 0;
  let dw = opts.width;
  let dh = drawH;

  if (opts.fitMode === 'cover') {
    if (srcRatio > dstRatio) {
      sw = bitmap.height * dstRatio;
      sx = (bitmap.width - sw) / 2;
    } else {
      sh = bitmap.width / dstRatio;
      sy = (bitmap.height - sh) / 2;
    }
  } else {
    if (srcRatio > dstRatio) {
      dh = opts.width / srcRatio;
      dy = (drawH - dh) / 2;
    } else {
      dw = drawH * srcRatio;
      dx = (opts.width - dw) / 2;
    }
  }

  ctx.drawImage(bitmap, sx, sy, sw, sh, dx, dy, dw, dh);
  bitmap.close();

  if (hasStamp) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, drawH, opts.width, opts.height - drawH);
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    const fontSize = Math.max(10, Math.round((opts.height - drawH) * 0.3));
    ctx.font = `bold ${fontSize}px sans-serif`;
    const center = opts.width / 2;
    if ((opts.stampName || '').trim()) {
      ctx.fillText(opts.stampName!.trim().toUpperCase(), center, drawH + Math.round((opts.height - drawH) * 0.44));
    }
    if ((opts.stampDate || '').trim()) {
      ctx.font = `600 ${Math.max(9, fontSize - 1)}px sans-serif`;
      ctx.fillText(`DOP: ${opts.stampDate!.trim()}`, center, drawH + Math.round((opts.height - drawH) * 0.84));
    }
  }

  const targetBytes = opts.maxKb * 1024;
  let low = 0.08;
  let high = 0.96;
  let bestBlob: Blob | null = null;
  let bestQ = 0.7;

  for (let i = 0; i < 9; i += 1) {
    const mid = (low + high) / 2;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', mid)
    );
    if (!blob) break;
    if (blob.size <= targetBytes) {
      bestBlob = blob;
      bestQ = mid;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (!bestBlob) {
    bestBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.12)
    );
    bestQ = 0.12;
  }
  if (!bestBlob) throw new Error('Compression failed');

  return {
    url: URL.createObjectURL(bestBlob),
    sizeKb: Number((bestBlob.size / 1024).toFixed(1)),
    qualityPct: Math.round(bestQ * 100)
  };
}

export default function PhotoResizerPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [presetId, setPresetId] = useState('nta-photo');
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(230);
  const [maxKb, setMaxKb] = useState(50);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [stampName, setStampName] = useState('');
  const [stampDate, setStampDate] = useState('');
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [origPreview, setOrigPreview] = useState<string>('');
  const [output, setOutput] = useState<{ url: string; sizeKb: number; qualityPct: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const applyPreset = (id: string) => {
    setPresetId(id);
    const found = PRESETS.find((p) => p.id === id);
    if (found) {
      setWidth(found.width);
      setHeight(found.height);
      setMaxKb(found.maxKb);
      setFitMode(id === 'signature' ? 'contain' : 'cover');
    }
  };

  const handleProcess = async (fileToUse?: File) => {
    const f = fileToUse || sourceFile;
    if (!f) return;
    setBusy(true);
    setError('');
    try {
      const res = await compressImageToTarget({
        file: f,
        width: Math.max(50, width),
        height: Math.max(50, height),
        maxKb: Math.max(5, maxKb),
        fitMode,
        stampName,
        stampDate
      });
      setOutput(res);
    } catch {
      setError('Could not process image. Please upload a valid JPG/PNG/WebP file.');
    } finally {
      setBusy(false);
    }
  };

  const origKb = sourceFile ? Number((sourceFile.size / 1024).toFixed(1)) : 0;
  const savedPct = origKb > 0 && output ? Math.max(0, Math.round(((origKb - output.sizeKb) / origKb) * 100)) : 0;

  return (
    <main className="page-shell">
      <div className="container max-w-4xl flex flex-col gap-5">
        <Link href="/tools" className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
          <ArrowLeft size={14} /> {isHi ? 'सभी टूल्स पर वापस जाएं' : 'Back to Tools Hub'}
        </Link>

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit inline-flex items-center gap-1">
            <ImageIcon size={12} /> Enterprise Exam Photo &amp; Signature Studio
          </span>
          <h1 className="page-title">
            {isHi ? 'परीक्षा फोटो व हस्ताक्षर रिसाइज़र' : 'Exam Photo & Signature Resizer'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'नाम व दिनांक स्टैम्प (SSC/NTA), कवर/कंटेन क्रॉप और सटीक KB कंप्रेसर — 100% ब्राउज़र में।'
              : 'Smart aspect crop, optional Name + Date of Photo stamp, and exact KB binary-search compression.'}
          </p>
        </header>

        <section className="panel-card glass flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.id)}
                className={`btn btn-sm text-xs ${presetId === p.id ? 'btn-primary' : 'btn-ghost'}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Width (px)</span>
              <input type="number" min={50} max={2000} value={width} onChange={(e) => setWidth(Number(e.target.value))} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Height (px)</span>
              <input type="number" min={50} max={2000} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Max Size (KB)</span>
              <input type="number" min={5} max={1000} value={maxKb} onChange={(e) => setMaxKb(Number(e.target.value))} className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Fit Mode</span>
              <select value={fitMode} onChange={(e) => setFitMode(e.target.value as 'cover' | 'contain')} className="control-input text-sm">
                <option value="cover">Cover Crop (Photos)</option>
                <option value="contain">Fit Whole (Signatures)</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'फोटो पर नाम स्टैम्प (वैकल्पिक)' : 'Name Stamp on Photo (Optional)'}</span>
              <input type="text" value={stampName} onChange={(e) => setStampName(e.target.value)} placeholder="e.g. RAVI SHANKAR" className="control-input text-sm" />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>{isHi ? 'फोटो तिथि / DOP स्टैम्प (वैकल्पिक)' : 'Date of Photo Stamp (Optional)'}</span>
              <input type="text" value={stampDate} onChange={(e) => setStampDate(e.target.value)} placeholder="e.g. 02-01-2027" className="control-input text-sm" />
            </label>
          </div>

          <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 cursor-pointer text-center" style={{ borderColor: 'var(--border-glow)' }}>
            <Upload size={22} style={{ color: 'var(--cyan-text)' }} />
            <span className="text-sm font-bold">
              {sourceFile ? sourceFile.name : isHi ? 'फोटो या हस्ताक्षर चुनें (JPG/PNG/WebP)' : 'Select Photo or Signature (JPG/PNG/WebP)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setSourceFile(file);
                if (file) {
                  setOrigPreview(URL.createObjectURL(file));
                  void handleProcess(file);
                }
              }}
            />
          </label>

          {sourceFile ? (
            <button type="button" onClick={() => void handleProcess()} disabled={busy} className="btn btn-primary btn-sm w-fit">
              {busy ? 'Compressing...' : isHi ? 'सेटिंग्स लागू कर कंप्रेस करें' : 'Apply Settings & Re-Compress'}
            </button>
          ) : null}

          {error ? <p className="text-xs text-red-400">{error}</p> : null}

          {output ? (
            <div className="grid gap-3 sm:grid-cols-2 rounded-xl border p-4" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {origPreview ? <img src={origPreview} alt="Original" className="rounded-lg border max-h-24" style={{ borderColor: 'var(--border-subtle)' }} /> : null}
                <div className="text-xs">
                  <div className="font-bold opacity-70">Original</div>
                  <div>{origKb} KB</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={output.url} alt="Resized preview" className="rounded-lg border max-h-24" style={{ borderColor: 'var(--border-subtle)' }} />
                  <div className="text-xs">
                    <div className="font-bold" style={{ color: 'var(--verified)' }}>Output: {output.sizeKb} KB ({savedPct}% smaller)</div>
                    <div style={{ color: 'var(--text-muted)' }}>{width}×{height}px · Q:{output.qualityPct}%</div>
                  </div>
                </div>
                <a href={output.url} download={`jnvtimes-${presetId}-${width}x${height}.jpg`} className="btn btn-primary btn-sm inline-flex items-center gap-1.5">
                  <Download size={14} /> Download
                </a>
              </div>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
