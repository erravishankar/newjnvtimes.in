'use client';

import { useEffect, useState } from 'react';
import { Download, FileJson, FileText, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  exportDraftsAsMarkdown,
  MAX_MOD_DRAFTS,
  readModerationDrafts,
  saveModerationDrafts,
  validateModerationJson,
  type ModerationDraft
} from '../lib/moderationPack';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ModerationPackCard() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [drafts, setDrafts] = useState<ModerationDraft[]>([]);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    setDrafts(readModerationDrafts());
  }, []);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const { valid, errors } = validateModerationJson(text);
    if (errors.length && !valid.length) {
      setStatus({ ok: false, text: errors[0] });
      return;
    }
    const merged = saveModerationDrafts([...valid, ...drafts]);
    setDrafts(merged);
    setStatus({
      ok: true,
      text: isHi
        ? `${valid.length} ड्राफ्ट सत्यापित व सहेजे गए (${errors.length} त्रुटि)।`
        : `Validated & imported ${valid.length} draft(s) (${errors.length} rejected).`
    });
    e.target.value = '';
  };

  const handleSeedSample = () => {
    const sample: ModerationDraft = {
      id: `sample-${Date.now().toString(36)}`,
      kind: 'jnv-famous-for',
      targetSlug: 'jnv-pune',
      titleEn: 'Medical / NEET Centre of Excellence',
      titleHi: 'मेडिकल / NEET सेंटर ऑफ एक्सीलेंस',
      bodyEn: 'Verified COE residential cohort supporting NCERT and NEET UG preparation.',
      bodyHi: 'NCERT और NEET UG तैयारी के लिए सत्यापित आवासीय COE कोहोर्ट।',
      sourceType: 'official-verified',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setDrafts(saveModerationDrafts([sample, ...drafts]));
    setStatus({ ok: true, text: isHi ? 'नमूना ड्राफ्ट जोड़ा गया।' : 'Added 1 sample validated draft.' });
  };

  return (
    <section className="panel-card glass">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="panel-title">
            {isHi ? 'मॉडरेशन पैक (JSON / Markdown एक्सपोर्ट-इम्पोर्ट)' : 'Moderation Pack (JSON / Markdown)'}
          </h2>
          <p className="panel-desc">
            {isHi
              ? `पूर्व छात्र नोट्स, JNV विशेषता अपडेट व करियर ड्राफ्ट हेतु स्कीमा-सत्यापित लोकल टूल (अधिकतम ${MAX_MOD_DRAFTS}, 0 Firestore राइट)।`
              : `Schema-validated client-side tool for alumni notes, JNV famousFor updates & /careers#contribute drafts (max ${MAX_MOD_DRAFTS}, 0 Firestore writes).`}
          </p>
        </div>
        <span className="badge badge-new">
          {drafts.length}/{MAX_MOD_DRAFTS}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleSeedSample} className="btn btn-ghost btn-sm">
          <FileJson size={13} /> {isHi ? 'नमूना ड्राफ्ट' : 'Add Sample Draft'}
        </button>
        <label className="btn btn-ghost btn-sm cursor-pointer">
          <Upload size={13} /> {isHi ? 'JSON इम्पोर्ट' : 'Import JSON'}
          <input type="file" accept="application/json,.json" className="hidden" onChange={handleImport} />
        </label>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() =>
            triggerDownload(
              `jnvtimes-moderation-pack-${new Date().toISOString().slice(0, 10)}.json`,
              JSON.stringify(drafts, null, 2),
              'application/json'
            )
          }
        >
          <Download size={13} /> JSON
        </button>
        <button
          type="button"
          className="btn btn-amber btn-sm"
          onClick={() =>
            triggerDownload(
              `jnvtimes-moderation-pack-${new Date().toISOString().slice(0, 10)}.md`,
              exportDraftsAsMarkdown(drafts),
              'text/markdown'
            )
          }
        >
          <FileText size={13} /> Markdown
        </button>
        {drafts.length > 0 ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDrafts(saveModerationDrafts([]));
              setStatus(null);
            }}
          >
            <Trash2 size={13} /> {isHi ? 'साफ़ करें' : 'Clear'}
          </button>
        ) : null}
      </div>

      {status ? (
        <p className={`form-status ${status.ok ? 'ok' : 'err'}`}>{status.text}</p>
      ) : null}
    </section>
  );
}
