'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Eye,
  FileText,
  Printer,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import {
  HANDWRITTEN_NOTES_CATALOG,
  type HandwrittenNoteItem,
  type NoteType
} from '../data/handwritten-notes-catalog';
import { INDIAN_EXAM_GROUPS, type ExamCategoryId } from '../data/indian-exams-index';
import { IndianExamsIndex } from './IndianExamsIndex';

const CART_KEY = 'jnvtimes-notes-cart-v1';
const INQ_KEY = 'jnvtimes-notes-inquiries-v1';
const MAX_LOCAL = 20;

export function NotesClient() {
  const { lang } = useLanguage();
  const isHi = lang === 'hi';

  const [typeFilter, setTypeFilter] = useState<'all' | NoteType>('all');
  const [catFilter, setCatFilter] = useState<'all' | ExamCategoryId>('all');
  const [query, setQuery] = useState('');
  const [previewId, setPreviewId] = useState<string>('');
  const [cart, setCart] = useState<string[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerNote, setBuyerNote] = useState('');
  const [savedOrder, setSavedOrder] = useState(false);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const qExam = sp.get('exam');
      const qCat = sp.get('category');
      if (qExam) setQuery(qExam);
      if (qCat && INDIAN_EXAM_GROUPS.some((g) => g.id === qCat)) {
        setCatFilter(qCat as ExamCategoryId);
      }
      const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      if (Array.isArray(savedCart)) setCart(savedCart.slice(0, MAX_LOCAL));
    } catch {
      // ignore
    }
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return HANDWRITTEN_NOTES_CATALOG.filter((n) => {
      if (typeFilter !== 'all' && n.type !== typeFilter) return false;
      if (catFilter !== 'all' && n.examCategory !== catFilter) return false;
      if (!q) return true;
      return `${n.titleEn} ${n.titleHi} ${n.subjectEn} ${n.subjectHi} ${n.examTags.join(' ')}`
        .toLowerCase()
        .includes(q);
    });
  }, [typeFilter, catFilter, query]);

  const toggleCart = (id: string) => {
    setCart((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [id, ...prev].slice(0, MAX_LOCAL);
      try {
        localStorage.setItem(CART_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const cartItems: HandwrittenNoteItem[] = HANDWRITTEN_NOTES_CATALOG.filter((n) =>
    cart.includes(n.id)
  );
  const cartTotal = cartItems.reduce((sum, n) => sum + n.priceInr, 0);

  const handleCheckoutInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || cartItems.length === 0) return;
    try {
      const prev = JSON.parse(localStorage.getItem(INQ_KEY) || '[]');
      const next = [
        {
          items: cartItems.map((x) => x.slug),
          totalInr: cartTotal,
          name: buyerName.trim().slice(0, 80),
          note: buyerNote.trim().slice(0, 200),
          savedAt: new Date().toISOString()
        },
        ...(Array.isArray(prev) ? prev : [])
      ].slice(0, MAX_LOCAL);
      localStorage.setItem(INQ_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedOrder(true);
    setTimeout(() => setSavedOrder(false), 2500);
    setBuyerName('');
    setBuyerNote('');
  };

  const typeLabel = (t: NoteType) => {
    if (t === 'complete') return isHi ? 'संपूर्ण नोट्स' : 'Complete Notes';
    if (t === 'short-notes') return isHi ? 'शॉर्ट नोट्स' : 'Short Notes';
    return isHi ? 'बंडल पैक' : 'Bundle Pass';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <header className="page-hero" style={{ marginBottom: 0 }}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge badge-new">
            <FileText size={12} />
            {isHi ? 'हस्तलिखित संपूर्ण व शॉर्ट नोट्स' : 'Handwritten Complete & Short Notes'}
          </span>
          <span className="badge badge-amber">
            {isHi ? 'प्रिंट-तैयार PDF मेटाडेटा' : 'Printable PDF Storefront'}
          </span>
        </div>
        <h1 className="page-title">
          {isHi ? (
            <>
              हस्तलिखित <span className="text-gradient">संपूर्ण नोट्स</span> व शॉर्ट नोट्स
            </>
          ) : (
            <>
              Handwritten <span className="text-gradient">Complete &amp; Short Notes</span>
            </>
          )}
        </h1>
        <p className="page-subtitle">
          {isHi
            ? 'JNVST, JEE, NEET, CAT, CLAT, UPSC/PCS, SSC, बैंकिंग, रेलवे, CTET/GATE और रक्षा परीक्षाओं के लिए वॉटरमार्कयुक्त अध्ययन नोट्स व बंडल पैक।'
            : 'Structured printable-ready handwritten notes and short-note revision packs across 11 Indian competitive exam categories.'}
        </p>
      </header>

      {/* Toolbar */}
      <div className="no-print glass flex flex-wrap items-center justify-between gap-3 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'complete', 'short-notes', 'bundle'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`btn btn-sm ${typeFilter === t ? 'btn-primary' : 'btn-ghost'}`}
            >
              {t === 'all' ? (isHi ? 'सभी' : 'All') : typeLabel(t)}
            </button>
          ))}
          <select
            className="control-select"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as 'all' | ExamCategoryId)}
            aria-label={isHi ? 'परीक्षा श्रेणी' : 'Exam category'}
          >
            <option value="all">{isHi ? 'सभी 11 श्रेणियाँ' : 'All 11 Categories'}</option>
            {INDIAN_EXAM_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {isHi ? g.titleHi : g.titleEn}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="relative flex items-center">
            <Search size={14} className="pointer-events-none absolute left-3" style={{ color: 'var(--text-subtle)' }} />
            <input
              type="search"
              className="control-input"
              style={{ paddingLeft: 32, minWidth: 200 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isHi ? 'नोट्स या परीक्षा खोजें…' : 'Search notes or exam…'}
            />
          </label>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="btn btn-amber btn-sm"
          >
            <ShoppingBag size={14} />
            {isHi ? `कार्ट (${cart.length})` : `Cart (${cart.length})`}
          </button>
          <button type="button" onClick={() => window.print()} className="btn btn-ghost btn-sm">
            <Printer size={13} />
          </button>
        </div>
      </div>

      {/* Note Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.length === 0 ? (
          <div className="empty-state">
            {isHi ? 'कोई नोट्स पैक नहीं मिला। फ़िल्टर रीसेट करें।' : 'No notes matched your filter.'}
          </div>
        ) : (
          filtered.map((n) => {
            const inCart = cart.includes(n.id);
            const showPreview = previewId === n.id;
            const discount = n.mrpInr > n.priceInr ? Math.round(((n.mrpInr - n.priceInr) / n.mrpInr) * 100) : 0;
            const navoHref = `/e-jnv?q=${encodeURIComponent(
              isHi ? `${n.titleHi} के मुख्य बिंदु समझाएँ` : `Explain key topics covered in ${n.titleEn}`
            )}`;

            return (
              <article key={n.id} className="panel-card glass flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className={`badge ${n.type === 'bundle' ? 'badge-amber' : 'badge-new'}`}>
                      {typeLabel(n.type)}
                    </span>
                    <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                      {isHi ? n.editionHi : n.editionEn} · ~{n.pages} {isHi ? 'पृष्ठ' : 'pages'}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold leading-snug">
                    {isHi ? n.titleHi : n.titleEn}
                  </h2>
                  <p className="text-xs font-semibold" style={{ color: 'var(--cyan-text)' }}>
                    {isHi ? n.subjectHi : n.subjectEn}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {n.examTags.slice(0, 4).map((tag) => (
                      <span key={tag} className="badge badge-neutral" style={{ textTransform: 'none' }}>
                        {tag}
                      </span>
                    ))}
                  </div>

                  {showPreview ? (
                    <div
                      className="rounded-xl border p-3 text-xs leading-relaxed"
                      style={{
                        borderColor: 'var(--border-glass)',
                        background: 'var(--bg-input)',
                        color: 'var(--text-secondary)'
                      }}
                    >
                      <strong className="mb-1 block" style={{ color: 'var(--amber-text)' }}>
                        {isHi ? 'नमूना झलक (Sample Preview)' : 'Sample Preview'}
                      </strong>
                      {isHi ? n.samplePreviewHi : n.samplePreviewEn}
                    </div>
                  ) : null}

                  <p className="text-[10px] leading-snug" style={{ color: 'var(--text-subtle)' }}>
                    {isHi ? n.licenseNoteHi : n.licenseNoteEn}
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div className="flex items-baseline gap-2">
                    <strong className="text-lg" style={{ color: 'var(--cyan-text)' }}>
                      ₹{n.priceInr.toLocaleString('en-IN')}
                    </strong>
                    <span className="text-xs line-through" style={{ color: 'var(--text-subtle)' }}>
                      ₹{n.mrpInr.toLocaleString('en-IN')}
                    </span>
                    {discount > 0 ? <span className="badge badge-amber">{discount}% off</span> : null}
                  </div>

                  <div className="no-print flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCart(n.id)}
                      className={`btn btn-sm ${inCart ? 'btn-amber' : 'btn-primary'}`}
                    >
                      {inCart ? <Check size={13} /> : <ShoppingBag size={13} />}
                      {inCart ? (isHi ? 'कार्ट में है' : 'In Cart') : isHi ? 'कार्ट में जोड़ें' : 'Add to Cart'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewId(showPreview ? '' : n.id)}
                      className="btn btn-ghost btn-sm"
                    >
                      <Eye size={13} />
                      {showPreview ? (isHi ? 'बंद करें' : 'Hide') : isHi ? 'प्रीव्यू' : 'Preview'}
                    </button>
                    <Link href={navoHref} className="btn btn-ghost btn-sm">
                      <Sparkles size={13} />
                      {isHi ? 'नवो से पूछें' : 'Ask Navo'}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Full 11-Category Competitive Exams Index */}
      <IndianExamsIndex compact onSelectCategory={(id) => setCatFilter(id)} />

      {/* Cart / Inquiry Handoff Drawer */}
      {drawerOpen ? (
        <div
          className="no-print fixed inset-0 z-[140] flex items-end justify-end p-3 sm:p-5"
          style={{ background: 'rgba(3,6,12,0.55)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setDrawerOpen(false); }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isHi ? 'नोट्स कार्ट व पूछताछ' : 'Notes Cart and Inquiry'}
            className="glass flex max-h-[85vh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl border p-5 shadow-2xl"
            style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-glow)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold">
                {isHi ? `आपका कार्ट (${cartItems.length})` : `Your Cart (${cartItems.length})`}
              </h2>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <X size={15} />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="empty-state">
                {isHi ? 'कार्ट खाली है। कोई भी नोट्स पैक जोड़ें।' : 'Cart is empty. Add any notes pack to inquire.'}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  {cartItems.map((it) => (
                    <div key={it.id} className="modal-info-box flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <strong className="block truncate">{isHi ? it.titleHi : it.titleEn}</strong>
                        <span>₹{it.priceInr} · ~{it.pages}p</span>
                      </div>
                      <button
                        type="button"
                        aria-label="Remove item"
                        onClick={() => toggleCart(it.id)}
                        style={{ color: 'var(--urgent)' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t pt-2 text-sm font-bold" style={{ borderColor: 'var(--border-subtle)' }}>
                  <span>{isHi ? 'सांकेतिक कुल' : 'Indicative Total'}</span>
                  <span style={{ color: 'var(--cyan-text)' }}>₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>

                <div className="eligibility-result verify text-[11px] leading-relaxed">
                  {isHi
                    ? 'डेमो कार्ट: क्लाइंट पर कोई भुगतान कुंजी नहीं है। वास्तविक PDF डिलीवरी वॉटरमार्क लाइसेंस के साथ होगी।'
                    : 'Demo checkout handoff — zero payment secrets on the client and zero live charge. Inquiry saves locally (max 20 entries).'}
                </div>

                <form onSubmit={handleCheckoutInquiry} className="flex flex-col gap-2">
                  <input
                    type="text"
                    required
                    className="control-input"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder={isHi ? 'छात्र का नाम' : 'Student Name'}
                  />
                  <textarea
                    rows={2}
                    className="control-input"
                    value={buyerNote}
                    onChange={(e) => setBuyerNote(e.target.value)}
                    placeholder={isHi ? 'परीक्षा व माध्यम (वैकल्पिक)' : 'Target exam & language (optional)'}
                  />
                  <button type="submit" className="btn btn-primary w-full">
                    {savedOrder ? <Check size={14} /> : null}
                    {savedOrder
                      ? isHi ? 'पूछताछ सहेजी गई!' : 'Inquiry Saved Locally!'
                      : isHi ? 'नोट्स पूछताछ सहेजें' : 'Save Notes Inquiry'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
