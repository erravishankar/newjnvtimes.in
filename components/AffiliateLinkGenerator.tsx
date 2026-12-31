'use client';

import { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Check, Copy, ExternalLink, Link2, Trash2 } from 'lucide-react';

interface SavedPreset {
  id: string;
  label: string;
  url: string;
  path: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

export interface AffiliateLinkGeneratorProps {
  refCode: string;
  courses: { slug: string; title: string }[];
  roadmaps: { slug: string; name: string }[];
}

const MEDIUM_PRESETS = ['youtube', 'telegram', 'whatsapp', 'instagram', 'blog'] as const;

function sanitizeUtm(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 40);
}

export function AffiliateLinkGenerator({
  refCode,
  courses,
  roadmaps
}: AffiliateLinkGeneratorProps) {
  const storageKey = `jnv_aff_links_${refCode}`;

  const [destCategory, setDestCategory] = useState<'home' | 'courses' | 'roadmap' | 'community'>('courses');
  const [selectedPath, setSelectedPath] = useState<string>('/courses');
  const [utmSource, setUtmSource] = useState<string>('affiliate');
  const [utmMedium, setUtmMedium] = useState<string>('youtube');
  const [utmCampaign, setUtmCampaign] = useState<string>('jnvst-2026-batch');
  const [copied, setCopied] = useState(false);
  const [presets, setPresets] = useState<SavedPreset[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setPresets(parsed.slice(0, 10));
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const destinationOptions = useMemo(() => {
    if (destCategory === 'home') {
      return [{ path: '/', label: 'Homepage (/)' }];
    }
    if (destCategory === 'courses') {
      return [
        { path: '/courses', label: 'All Courses (/courses)' },
        ...courses.slice(0, 25).flatMap((c) => [
          { path: `/courses/${c.slug}`, label: `Course: ${c.title}` },
          { path: `/checkout/${c.slug}`, label: `Direct Checkout: ${c.title}` }
        ])
      ];
    }
    if (destCategory === 'roadmap') {
      return [
        { path: '/roadmap', label: 'All Exam Roadmaps (/roadmap)' },
        ...roadmaps.slice(0, 30).map((r) => ({
          path: `/roadmap/${r.slug}`,
          label: `Roadmap: ${r.name}`
        }))
      ];
    }
    return [
      { path: '/student', label: 'Student Hub (/student)' },
      { path: '/teacher', label: 'Teacher Hub (/teacher)' },
      { path: '/alumni', label: 'Alumni Network (/alumni)' }
    ];
  }, [destCategory, courses, roadmaps]);

  const handleCategoryChange = (cat: 'home' | 'courses' | 'roadmap' | 'community') => {
    setDestCategory(cat);
    if (cat === 'home') setSelectedPath('/');
    else if (cat === 'courses') setSelectedPath('/courses');
    else if (cat === 'roadmap') setSelectedPath('/roadmap');
    else setSelectedPath('/student');
  };

  const generatedUrl = useMemo(() => {
    const safePath = selectedPath.startsWith('/') ? selectedPath : '/';
    const url = new URL(safePath, 'https://jnvtimes.in');
    const params = new URLSearchParams();
    params.set('ref', refCode);

    const src = sanitizeUtm(utmSource);
    const med = sanitizeUtm(utmMedium);
    const cmp = sanitizeUtm(utmCampaign);
    if (src) params.set('utm_source', src);
    if (med) params.set('utm_medium', med);
    if (cmp) params.set('utm_campaign', cmp);

    url.search = params.toString();
    return url.toString();
  }, [selectedPath, refCode, utmSource, utmMedium, utmCampaign]);

  const persistPresets = (next: SavedPreset[]) => {
    const bounded = next.slice(0, 10);
    setPresets(bounded);
    try {
      localStorage.setItem(storageKey, JSON.stringify(bounded));
    } catch {
      // ignore storage errors
    }
  };

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(generatedUrl).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSavePreset = () => {
    const newPreset: SavedPreset = {
      id: `${Date.now()}`,
      label: `${selectedPath} (${sanitizeUtm(utmMedium) || 'direct'})`,
      url: generatedUrl,
      path: selectedPath,
      utmSource: sanitizeUtm(utmSource),
      utmMedium: sanitizeUtm(utmMedium),
      utmCampaign: sanitizeUtm(utmCampaign)
    };
    const filtered = presets.filter((p) => p.url !== generatedUrl);
    persistPresets([newPreset, ...filtered]);
  };

  const handleDeletePreset = (id: string) => {
    persistPresets(presets.filter((p) => p.id !== id));
  };

  return (
    <section className="panel-card glass flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold inline-flex items-center gap-2">
            <Link2 size={18} style={{ color: 'var(--cyan-text)' }} />
            Campaign UTM &amp; Deep-Link Generator
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Generate canonical <code>https://jnvtimes.in</code> referral links for courses, exam roadmaps, and community portals.
          </p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'home', label: 'Homepage' },
            { id: 'courses', label: 'Courses & Checkout' },
            { id: 'roadmap', label: 'Exam Roadmaps' },
            { id: 'community', label: 'Community Hubs' }
          ] as const
        ).map((tab) => {
          const active = destCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleCategoryChange(tab.id)}
              className="rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Destination & UTM Controls */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-semibold sm:col-span-2">
          <span>Target Destination</span>
          <select
            value={selectedPath}
            onChange={(e) => setSelectedPath(e.target.value)}
            className="rounded-xl border px-3 py-2 text-sm"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          >
            {destinationOptions.map((opt) => (
              <option key={opt.path} value={opt.path}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>utm_source</span>
          <input
            type="text"
            value={utmSource}
            onChange={(e) => setUtmSource(sanitizeUtm(e.target.value))}
            maxLength={40}
            placeholder="affiliate"
            className="rounded-xl border px-3 py-2 font-mono text-xs"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          />
        </label>

        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>utm_campaign</span>
          <input
            type="text"
            value={utmCampaign}
            onChange={(e) => setUtmCampaign(sanitizeUtm(e.target.value))}
            maxLength={40}
            placeholder="jnvst-2026-batch"
            className="rounded-xl border px-3 py-2 font-mono text-xs"
            style={{
              borderColor: 'var(--border-subtle)',
              background: 'var(--bg-chip)',
              color: 'var(--text-main)'
            }}
          />
        </label>
      </div>

      {/* utm_medium preset chips + input */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          utm_medium:
        </span>
        {MEDIUM_PRESETS.map((m) => {
          const active = utmMedium === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setUtmMedium(m)}
              className="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition"
              style={{
                borderColor: active ? 'var(--border-glow)' : 'var(--border-subtle)',
                background: active ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
              }}
            >
              {m}
            </button>
          );
        })}
        <input
          type="text"
          value={utmMedium}
          onChange={(e) => setUtmMedium(sanitizeUtm(e.target.value))}
          maxLength={40}
          placeholder="custom medium"
          className="w-32 rounded-lg border px-2.5 py-1 font-mono text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'var(--bg-chip)',
            color: 'var(--text-main)'
          }}
        />
      </div>

      {/* Generated URL Preview */}
      <div
        className="flex flex-col gap-2 rounded-xl border p-3"
        style={{ borderColor: 'var(--border-glow)', background: 'var(--bg-chip)' }}
      >
        <div className="break-all font-mono text-xs" style={{ color: 'var(--cyan-text)' }}>
          {generatedUrl}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="btn btn-primary btn-sm inline-flex items-center gap-1.5"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
          <a
            href={generatedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
          >
            <ExternalLink size={14} />
            <span>Test Link</span>
          </a>
          <button
            type="button"
            onClick={handleSavePreset}
            className="btn btn-ghost btn-sm inline-flex items-center gap-1.5"
          >
            <BookmarkPlus size={14} />
            <span>Save Preset</span>
          </button>
        </div>
      </div>

      {/* Saved Campaign Presets */}
      {presets.length > 0 ? (
        <div className="flex flex-col gap-2">
          <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Saved Campaign Presets ({presets.length}/10)
          </div>
          <div className="grid gap-2">
            {presets.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs"
                style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{p.label}</div>
                  <div className="truncate font-mono text-[11px]" style={{ color: 'var(--cyan-text)' }}>
                    {p.url}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPath(p.path);
                      setUtmSource(p.utmSource);
                      setUtmMedium(p.utmMedium);
                      setUtmCampaign(p.utmCampaign);
                    }}
                    className="btn btn-ghost btn-sm text-[11px]"
                  >
                    Reuse
                  </button>
                  <button
                    type="button"
                    aria-label="Delete preset"
                    onClick={() => handleDeletePreset(p.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border"
                    style={{ borderColor: 'var(--border-subtle)', color: '#f87171' }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
