'use client';

import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Download, ExternalLink } from 'lucide-react';
import { fetchResources, trackResourceDownload, type ResourceDoc } from '../../lib/firestore';
import { extractGoogleDriveId, toDirectDownloadUrl, toPreviewUrl } from '../../lib/fileUtils';
import { useBookmarks } from '../../components/SiteShell';
import { AdUnit } from '../../components/AdUnit';

export default function ResourcesPage() {
  const { isSaved, toggle } = useBookmarks();
  const [rows, setRows] = useState<ResourceDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('All');
  const [exam, setExam] = useState('All');
  const [preview, setPreview] = useState<ResourceDoc | null>(null);

  useEffect(() => {
    fetchResources()
      .then(setRows)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (cls !== 'All' && r.classLevel !== cls) return false;
      if (exam !== 'All' && r.examType !== exam) return false;
      if (query && !`${r.title} ${r.subject} ${r.classLevel} ${r.examType}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [rows, q, cls, exam]);

  const handleDownload = async (r: ResourceDoc) => {
    const url = toDirectDownloadUrl(r.fileUrl);
    if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer');
    await trackResourceDownload(r.id);
    setRows((prev) =>
      prev.map((x) => (x.id === r.id ? { ...x, downloadsCount: (x.downloadsCount || 0) + 1 } : x))
    );
  };

  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-hero">
          <span className="badge badge-new w-fit">Smart PYQ &amp; Study Vault</span>
          <h1 className="page-title">Resources &amp; <span className="text-gradient">PYQ Vault</span></h1>
          <p className="page-subtitle">Filter JNVST and CBSE papers with direct Google Drive previews, downloads, and local bookmarks.</p>
        </header>

        <div className="glass mb-6 grid gap-3 p-4 sm:grid-cols-4">
          <input className="control-input sm:col-span-2" placeholder="Search PYQ, Maths, Science…" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="control-select" value={cls} onChange={(e) => setCls(e.target.value)}>
            {['All', '6th', '9th', '10th', '11th', '12th'].map((c) => <option key={c} value={c}>{c === 'All' ? 'All Classes' : c}</option>)}
          </select>
          <select className="control-select" value={exam} onChange={(e) => setExam(e.target.value)}>
            {['All', 'JNVST', 'CBSE'].map((t) => <option key={t} value={t}>{t === 'All' ? 'All Exams' : t}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="updates-grid">
            {[1, 2, 3].map((i) => <div key={i} className="glass h-40 animate-pulse p-5" />)}
          </div>
        ) : (
          <div className="updates-grid">
            {filtered.length ? (
              filtered.map((r) => (
                <article key={r.id} className="update-card glass glass-interactive">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={`badge ${r.examType === 'JNVST' ? 'badge-new' : 'badge-amber'}`}>{r.examType}</span>
                      <span className="badge badge-neutral">{r.classLevel}</span>
                      <span className="badge badge-neutral">{r.year}</span>
                    </div>
                    <button
                      type="button"
                      aria-label="Bookmark resource"
                      className="rounded-full p-2"
                      style={{ color: isSaved(r.id) ? 'var(--amber-text)' : 'var(--text-muted)' }}
                      onClick={() => toggle({ id: r.id, title: r.title, meta: `${r.examType} · ${r.classLevel}`, href: '/resources' })}
                    >
                      <Bookmark size={16} fill={isSaved(r.id) ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h2 className="update-title">{r.title}</h2>
                  <p className="update-summary">{r.subject} · {(r.downloadsCount || 0).toLocaleString('en-IN')} downloads</p>
                  <div className="mt-auto flex gap-2">
                    <button type="button" className="btn btn-ghost btn-sm flex-1" onClick={() => setPreview(r)}>Preview</button>
                    <button type="button" className="btn btn-primary btn-sm flex-1" onClick={() => handleDownload(r)}>
                      <Download size={14} /> PDF
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">No resources match your filters.</div>
            )}
          </div>
        )}

        <AdUnit slot="resources-vault-bottom" variant="banner" />

        {preview ? (
          <div className="cmd-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setPreview(null); }}>
            <div className="cmd-panel glass p-6">
              <h2 className="panel-title">{preview.title}</h2>
              <p className="panel-desc mt-1">{preview.examType} · {preview.classLevel} · {preview.subject} · {preview.year}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => handleDownload(preview)}>Download PDF</button>
                {extractGoogleDriveId(preview.fileUrl) ? (
                  <a href={toPreviewUrl(preview.fileUrl)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    Drive Preview <ExternalLink size={14} />
                  </a>
                ) : null}
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreview(null)}>Close</button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
