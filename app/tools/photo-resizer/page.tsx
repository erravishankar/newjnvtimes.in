'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, ImageIcon, Upload } from 'lucide-react';
import { useLanguage } from '../../../app/components/LanguageProvider';

const PRESETS = [
  { id: 'nta-photo', label: 'NTA / NEET / JEE Photo (200x230, <=50 KB)', width: 200, height: 230, maxKb: 50 },
  { id: 'ssc-photo', label: 'SSC Photo (200x240, <=50 KB)', width: 200, height: 240, maxKb: 50 },
  { id: 'jnv-photo', label: 'JNVST Photo (250x300, <=50 KB)', width: 250, height: 300, maxKb: 50 },
  { id: 'signature', label: 'Exam Signature (280x120, <=20 KB)', width: 280, height: 120, maxKb: 20 }
];

async function compressImageToTarget(
  file: File,
  width: number,
  height: number,
  maxKb: number
): Promise<{ url: string; sizeKb: number }> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unsupported');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const targetBytes = maxKb * 1024;
  let low = 0.1;
  let high = 0.95;
  let bestBlob: Blob | null = null;

  for (let i = 0; i < 8; i += 1) {
    const mid = (low + high) / 2;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', mid)
    );
    if (!blob) break;
    if (blob.size <= targetBytes) {
      bestBlob = blob;
      low = mid;
    } else {
      high = mid;
    }
  }

  if (!bestBlob) {
    bestBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.15)
    );
  }
  if (!bestBlob) throw new Error('Compression failed');

  return {
    url: URL.createObjectURL(bestBlob),
    sizeKb: Number((bestBlob.size / 1024).toFixed(1))
  };
}

export default function PhotoResizerPage() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [presetId, setPresetId] = useState('nta-photo');
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(230);
  const [maxKb, setMaxKb] = useState(50);
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [output, setOutput] = useState<{ url: string; sizeKb: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const applyPreset = (id: string) => {
    setPresetId(id);
    const found = PRESETS.find((p) => p.id === id);
    if (found) {
      setWidth(found.width);
      setHeight(found.height);
      setMaxKb(found.maxKb);
    }
  };

  const handleProcess = async (fileToUse?: File) => {
    const f = fileToUse || sourceFile;
    if (!f) return;
    setBusy(true);
    setError('');
    try {
      const res = await compressImageToTarget(f, Math.max(50, width), Math.max(50, height), Math.max(5, maxKb));
      setOutput(res);
    } catch {
      setError('Could not process image. Please upload a valid JPG/PNG/WebP file.');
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
            <ImageIcon size={12} /> 100% Browser-Side · Zero Server Upload
          </span>
          <h1 className="page-title">
            {isHi ? 'परीक्षा फोटो व हस्ताक्षर रिसाइज़र' : 'Exam Photo & Signature Resizer'}
          </h1>
          <p className="page-subtitle">
            {isHi
              ? 'NTA, SSC व JNVST फॉर्म के अनुसार फोटो व हस्ताक्षर को सटीक KB और पिक्सल में बदलें।'
              : 'Resize and compress photos or signatures to exact KB limits & dimensions for NTA, SSC & JNV forms.'}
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

          <div className="grid gap-3 sm:grid-cols-3">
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
          </div>

          <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-6 cursor-pointer text-center" style={{ borderColor: 'var(--border-glow)' }}>
            <Upload size={22} style={{ color: 'var(--cyan-text)' }} />
            <span className="text-sm font-bold">
              {sourceFile ? sourceFile.name : isHi ? 'फोटो या हस्ताक्षर चुनें (JPG/PNG)' : 'Select Photo or Signature (JPG/PNG)'}
            </span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setSourceFile(file);
                if (file) void handleProcess(file);
              }}
            />
          </label>

          {sourceFile ? (
            <button type="button" onClick={() => void handleProcess()} disabled={busy} className="btn btn-primary btn-sm w-fit">
              {busy ? 'Compressing...' : isHi ? 'पुनः कंप्रेस करें' : 'Re-Compress with Current Settings'}
            </button>
          ) : null}

          {error ? <p className="text-xs text-red-400">{error}</p> : null}

          {output ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4" style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={output.url} alt="Resized preview" className="rounded-lg border max-h-28" style={{ borderColor: 'var(--border-subtle)' }} />
                <div className="text-xs">
                  <div className="font-bold" style={{ color: 'var(--verified)' }}>Ready! {output.sizeKb} KB</div>
                  <div style={{ color: 'var(--text-muted)' }}>{width} × {height} px · JPEG</div>
                </div>
              </div>
              <a
                href={output.url}
                download={`jnvtimes-${presetId}-${width}x${height}.jpg`}
                className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
              >
                <Download size={14} /> {isHi ? 'डाउनलोड JPEG' : 'Download JPEG'}
              </a>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
