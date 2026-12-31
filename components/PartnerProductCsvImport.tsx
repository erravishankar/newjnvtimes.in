'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import {
  bulkImportPartnerProductsAction,
  type BulkPartnerProductRowInput
} from '../app/admin/store/actions';

interface ParsedPreviewRow {
  rowNum: number;
  raw: BulkPartnerProductRowInput;
  valid: boolean;
  reason?: string;
}

const VALID_CATEGORIES = new Set(['t-shirts', 'hoodies', 'gifts', 'accessories', 'books']);
const VALID_PLATFORMS = new Set(['Amazon', 'Flipkart', 'Meesho', 'Other']);
const ALLOWED_HOSTS = new Set([
  'amazon.in',
  'www.amazon.in',
  'amzn.to',
  'flipkart.com',
  'www.flipkart.com',
  'fkrt.it',
  'meesho.com',
  'www.meesho.com'
]);

const SAMPLE_CSV = [
  'id,title,category,designTag,imageUrl,priceInr,mrpInr,platform,affiliateUrl,featured,active',
  'jnv-proud-tee-navy,Navodayan Forever Cotton T-Shirt,t-shirts,Navodayan Forever,https://jnvtimes.in/assets/og-image.svg,499,999,Amazon,https://www.amazon.in/s?k=navodaya+tshirt,true,true',
  'jnv-reunion-mug,JNV Batch Reunion Ceramic Mug,gifts,Batch Reunion,https://jnvtimes.in/assets/og-image.svg,299,599,Flipkart,https://www.flipkart.com/search?q=ceramic+mug,false,true'
].join('\n');

function parseCsvMatrix(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && clean[i + 1] === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function validatePreviewRow(rowNum: number, r: BulkPartnerProductRowInput): ParsedPreviewRow {
  const title = String(r.title || '').trim();
  if (title.length < 3) {
    return { rowNum, raw: r, valid: false, reason: 'Missing or short title (<3 chars)' };
  }
  const cat = String(r.category || '').trim().toLowerCase();
  if (!VALID_CATEGORIES.has(cat)) {
    return { rowNum, raw: r, valid: false, reason: `Invalid category "${cat}"` };
  }
  const plat = String(r.platform || '').trim();
  if (!VALID_PLATFORMS.has(plat)) {
    return { rowNum, raw: r, valid: false, reason: `Invalid platform "${plat}"` };
  }
  const img = String(r.imageUrl || 'https://jnvtimes.in/assets/og-image.svg').trim();
  if (!img.startsWith('https://')) {
    return { rowNum, raw: r, valid: false, reason: 'imageUrl must start with https://' };
  }
  const aff = String(r.affiliateUrl || '').trim();
  try {
    const u = new URL(aff);
    if (u.protocol !== 'https:' || !ALLOWED_HOSTS.has(u.hostname.toLowerCase())) {
      return { rowNum, raw: r, valid: false, reason: 'Non-allowlisted affiliateUrl host' };
    }
  } catch {
    return { rowNum, raw: r, valid: false, reason: 'Invalid affiliateUrl' };
  }
  const price = Number(r.priceInr);
  const mrp = Number(r.mrpInr || price);
  if (!Number.isFinite(price) || price <= 0) {
    return { rowNum, raw: r, valid: false, reason: 'priceInr must be > 0' };
  }
  if (Number.isFinite(mrp) && mrp < price) {
    return { rowNum, raw: r, valid: false, reason: 'priceInr > mrpInr' };
  }
  return { rowNum, raw: r, valid: true };
}

export function PartnerProductCsvImport() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [previewRows, setPreviewRows] = useState<ParsedPreviewRow[]>([]);
  const [upsert, setUpsert] = useState(true);
  const [fileError, setFileError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jnvtimes-partner-products-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const processFile = async (file: File) => {
    setFileError(null);
    setSummary(null);
    if (file.size > 500 * 1024) {
      setFileError('CSV file must be 500 KB or smaller.');
      return;
    }

    const text = await file.text();
    const matrix = parseCsvMatrix(text);
    if (matrix.length < 2) {
      setFileError('CSV must contain a header row and at least one product row.');
      return;
    }

    const headers = matrix[0].map((h) => h.trim());
    const dataRows = matrix.slice(1);
    if (dataRows.length > 100) {
      setFileError(`CSV has ${dataRows.length} rows; maximum 100 rows allowed per upload.`);
      return;
    }

    const parsed: ParsedPreviewRow[] = dataRows.map((cols, idx) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, cIdx) => {
        obj[h] = (cols[cIdx] ?? '').trim();
      });
      return validatePreviewRow(idx + 1, obj as BulkPartnerProductRowInput);
    });
    setPreviewRows(parsed);
  };

  const validRows = previewRows.filter((r) => r.valid).map((r) => r.raw);

  const handleImport = () => {
    if (validRows.length === 0) return;
    setSummary(null);
    startTransition(async () => {
      const res = await bulkImportPartnerProductsAction(validRows, { upsert });
      if (!res.ok) {
        setFileError(res.error || 'Import failed.');
        return;
      }
      setSummary(
        `Created: ${res.created ?? 0} · Updated: ${res.updated ?? 0} · Skipped: ${res.skipped ?? 0} · Errors: ${res.errors?.length ?? 0}`
      );
      router.refresh();
    });
  };

  return (
    <section className="panel-card glass flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="inline-flex items-center gap-2 text-base font-bold">
            <FileSpreadsheet size={16} style={{ color: 'var(--cyan-text)' }} />
            Bulk CSV Import (Max 100 Rows / 500 KB)
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Upload Amazon, Flipkart, or Meesho affiliate products in one batch.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadTemplate}
          className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
        >
          <Download size={14} />
          <span>Download Sample CSV</span>
        </button>
      </div>

      <label
        className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-5 text-center transition hover:brightness-110"
        style={{ borderColor: 'var(--border-glow)', background: 'var(--bg-chip)' }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) void processFile(f);
        }}
      >
        <Upload size={20} style={{ color: 'var(--cyan-text)' }} />
        <span className="text-xs font-semibold">
          Drag &amp; drop a <code>.csv</code> file here, or click to select
        </span>
        <input
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void processFile(f);
          }}
        />
      </label>

      {fileError ? (
        <div
          className="rounded-xl border px-3 py-2 text-xs font-semibold"
          style={{ borderColor: '#f87171', background: 'rgba(248,113,113,0.1)', color: '#f87171' }}
        >
          {fileError}
        </div>
      ) : null}

      {summary ? (
        <div
          className="rounded-xl border px-3 py-2 text-xs font-semibold"
          style={{
            borderColor: 'var(--verified-border)',
            background: 'rgba(16,185,129,0.1)',
            color: 'var(--verified)'
          }}
        >
          {summary}
        </div>
      ) : null}

      {previewRows.length > 0 ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={upsert}
                onChange={(e) => setUpsert(e.target.checked)}
                className="h-4 w-4"
              />
              <span>Upsert existing IDs (unchecked = skip duplicates)</span>
            </label>

            <button
              type="button"
              disabled={isPending || validRows.length === 0}
              onClick={handleImport}
              className="btn btn-primary btn-sm"
            >
              {isPending ? 'Importing...' : `Import ${validRows.length} Valid Rows`}
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
            <table className="w-full text-left text-xs">
              <thead>
                <tr style={{ background: 'var(--bg-chip)' }}>
                  <th className="p-2">#</th>
                  <th className="p-2">Title</th>
                  <th className="p-2">Category</th>
                  <th className="p-2">Platform</th>
                  <th className="p-2">Price / MRP</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {previewRows.map((r) => (
                  <tr
                    key={r.rowNum}
                    style={{
                      background: r.valid ? 'rgba(16,185,129,0.06)' : 'rgba(248,113,113,0.08)'
                    }}
                  >
                    <td className="p-2">{r.rowNum}</td>
                    <td className="p-2 font-semibold">{r.raw.title || '—'}</td>
                    <td className="p-2">{r.raw.category || '—'}</td>
                    <td className="p-2">{r.raw.platform || '—'}</td>
                    <td className="p-2">
                      ₹{r.raw.priceInr || 0} / ₹{r.raw.mrpInr || r.raw.priceInr || 0}
                    </td>
                    <td className="p-2" style={{ color: r.valid ? 'var(--verified)' : '#f87171' }}>
                      {r.valid ? 'Valid' : r.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </section>
  );
}
