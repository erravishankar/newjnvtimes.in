/* ==========================================================================
   /resources — Smart PYQ & Study Vault (Firestore Queries + PDF Downloads)
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { getResources, incrementResourceDownload, getDataSourceMode } from '../services/firestore.js';
import { triggerPdfDownload } from '../services/pdf-gen.js';
import { toDirectDownloadUrl, toPreviewUrl, extractGoogleDriveId } from '../services/file-utils.js';
import { icons } from '../icons.js';
import { whatsappShareUrl, renderAdSlot, renderEmptyState } from '../components/share.js';

const CLASSES = ['All', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
const SUBJECTS = ['All', 'Mixed', 'Mental Ability', 'Mathematics', 'Science', 'Physics', 'Chemistry', 'Language', 'English'];
const EXAM_TYPES = ['All', 'JNVST', 'CBSE'];
const YEARS = ['All', '2026', '2025', '2024'];

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function skeletonCards() {
  return Array.from({ length: 6 })
    .map(
      () => `
      <div class="glass skeleton-card" aria-hidden="true">
        <div class="sk-row"><div class="skeleton sk-pill"></div><div class="skeleton sk-pill"></div></div>
        <div class="skeleton sk-title"></div>
        <div class="skeleton sk-line"></div>
        <div class="skeleton sk-foot"></div>
      </div>`
    )
    .join('');
}

export function renderResourcesPage(container, ctx) {
  setPageSEO({
    title: 'Smart PYQ & Study Vault (Classes 6th–12th)',
    description: 'Filterable JNVST & CBSE Previous Year Question Papers, Study Notes, and blueprints by Class, Subject, Exam Type, and Year with one-click PDF downloads.',
    path: '/resources'
  });

  const filters = {
    classLevel: 'All',
    subject: 'All',
    examType: 'All',
    year: 'All',
    query: '',
    sort: 'newest'
  };

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>Resource Vault</span>
        </nav>

        <header class="page-hero">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
            <span class="section-eyebrow" style="margin:0;">Firestore Collection: resources</span>
            <span class="badge ${getDataSourceMode() === 'firestore' ? 'badge-verified' : 'badge-amber'}">
              ${getDataSourceMode() === 'firestore' ? 'Live Firestore' : 'Mock DB · Ready for Firebase'}
            </span>
          </div>
          <h1 class="page-title">Smart PYQ &amp; <span class="text-gradient">Study Vault</span></h1>
          <p class="page-subtitle">
            Filter solved Previous Year Question Papers and revision sheets for Classes 6th–12th by Subject, Exam Type (JNVST / CBSE), and Year. Download genuine PDFs with live download tracking and offline bookmarking.
          </p>
        </header>

        <div class="vault-filters glass" role="region" aria-label="Filter resources">
          <div class="field">
            <label for="rv-search" class="field-label">Search Title or Topic</label>
            <input type="search" id="rv-search" class="control-input" placeholder="e.g. Mental Ability, Physics, LEST…" />
          </div>
          <div class="field">
            <label for="rv-class" class="field-label">Class</label>
            <select id="rv-class" class="control-select">
              ${CLASSES.map((c) => `<option value="${c}">${c === 'All' ? 'All Classes (6–12)' : c}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="rv-subject" class="field-label">Subject</label>
            <select id="rv-subject" class="control-select">
              ${SUBJECTS.map((s) => `<option value="${s}">${s === 'All' ? 'All Subjects' : s}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="rv-exam" class="field-label">Exam Type</label>
            <select id="rv-exam" class="control-select">
              ${EXAM_TYPES.map((t) => `<option value="${t}">${t === 'All' ? 'All Exams' : t}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="rv-year" class="field-label">Year</label>
            <select id="rv-year" class="control-select">
              ${YEARS.map((y) => `<option value="${y}">${y === 'All' ? 'All Years' : y}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="rv-sort" class="field-label">Sort By</label>
            <select id="rv-sort" class="control-select">
              <option value="newest">Newest</option>
              <option value="popular">Most Downloaded</option>
            </select>
          </div>
          <button type="button" class="btn btn-ghost" id="rv-reset" style="height:42px;">Reset</button>
        </div>

        <div class="explorer-toolbar">
          <span id="rv-count" aria-live="polite">Loading study vault…</span>
          <span style="font-size:0.8rem; color:var(--text-subtle);">Bookmarks sync with your navbar Reading List.</span>
        </div>

        <div class="resources-grid" id="rv-grid" aria-live="polite">${skeletonCards()}</div>
        ${renderAdSlot('resources-vault-bottom', 'banner')}
      </div>
    </div>
  `;

  const grid = container.querySelector('#rv-grid');
  const countEl = container.querySelector('#rv-count');

  const handleDownload = async (r, cardBtn) => {
    const directUrl = toDirectDownloadUrl(r.fileUrl);
    if (directUrl && /^https?:\/\//i.test(directUrl)) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
    } else {
      triggerPdfDownload(`${r.id}-${r.examType}-${r.classLevel}-${r.year}.pdf`, {
        title: r.title,
        subtitle: `Class ${r.classLevel} · ${r.subject} · ${r.examType} · Year ${r.year}`,
        lines: [
          'Smart Study Vault Resource Pack',
          '',
          'Included Sections:',
          `1. Exam Pattern Overview (${r.examType} ${r.classLevel})`,
          `2. High-Yield ${r.subject} Question Clusters (${r.year} blueprint)`,
          '3. Timed Self-Evaluation Sheet & OMR / Answer Writing Tips',
          '4. Common Mistake Checklist & Revision Tracker',
          '',
          'Pro Tip: Practice under exact exam clock timing inside JNV Times /tracker.'
        ]
      });
    }

    const newCount = await incrementResourceDownload(r.id);
    if (newCount !== null) {
      r.downloadsCount = newCount;
      const counterEl = container.querySelector(`[data-dl-count="${r.id}"]`);
      if (counterEl) counterEl.textContent = newCount.toLocaleString('en-IN');
      const modalCounter = document.querySelector(`[data-modal-dl-count="${r.id}"]`);
      if (modalCounter) modalCounter.textContent = newCount.toLocaleString('en-IN');
    }
    if (cardBtn) cardBtn.blur();
    ctx.showToast(`Downloaded PDF · Total downloads: ${(r.downloadsCount || 0).toLocaleString('en-IN')}`);
  };

  const openPreview = (r) => {
    const saved = ctx.isResourceBookmarked(r.id);
    ctx.openModal({
      badgesHtml: `<span class="badge ${r.examType === 'JNVST' ? 'badge-new' : 'badge-amber'}">${escapeHtml(r.examType)}</span><span class="badge badge-neutral">Class ${escapeHtml(r.classLevel)}</span><span class="badge badge-verified">${r.year}</span>`,
      title: r.title,
      bodyHtml: `
        <div class="modal-info-grid">
          <div class="modal-info-box"><span>Subject</span><strong>${escapeHtml(r.subject)}</strong></div>
          <div class="modal-info-box"><span>Downloads</span><strong class="tabular" data-modal-dl-count="${escapeHtml(r.id)}">${(r.downloadsCount || 0).toLocaleString('en-IN')}</strong></div>
        </div>
        <p>Compact mobile-optimized study blueprint prepared for quick revision on Indian mobile networks. Downloading this PDF increments the live <code>downloadsCount</code> counter in ${getDataSourceMode() === 'firestore' ? 'Cloud Firestore' : 'the mock Firestore store'}.</p>
        <ul class="modal-list">
          <li>Exam track: <strong>${escapeHtml(r.examType)}</strong> (${escapeHtml(r.classLevel)} level)</li>
          <li>Focus area: <strong>${escapeHtml(r.subject)}</strong> key concepts &amp; solved trends</li>
          <li>Archive edition: <strong>${r.year}</strong></li>
        </ul>
      `,
      actionsHtml: `
        <button type="button" class="btn btn-primary btn-sm" id="rv-modal-dl">${icons.download()} Download PDF</button>
        ${extractGoogleDriveId(r.fileUrl) ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(toPreviewUrl(r.fileUrl))}" target="_blank" rel="noopener noreferrer">Drive Preview</a>` : ''}
        <a href="${whatsappShareUrl(`${r.title} (${r.examType} ${r.classLevel})`, `${window.location.origin}/resources`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Share on WhatsApp</a>
        <button type="button" class="btn btn-ghost btn-sm" id="rv-modal-copy">Copy Link</button>
        <button type="button" class="btn btn-ghost btn-sm" id="rv-modal-bm">${icons.bookmark(saved)} ${saved ? 'Bookmarked' : 'Bookmark'}</button>
      `
    });

    document.querySelector('#rv-modal-dl')?.addEventListener('click', () => handleDownload(r));
    document.querySelector('#rv-modal-copy')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(`${window.location.origin}/resources`).catch(() => {});
      ctx.showToast('Resource vault link copied!');
    });
    document.querySelector('#rv-modal-bm')?.addEventListener('click', (e) => {
      const nowSaved = ctx.toggleResourceBookmark(r);
      e.currentTarget.innerHTML = `${icons.bookmark(nowSaved)} ${nowSaved ? 'Bookmarked' : 'Bookmark'}`;
      loadAndPaint(false);
    });
  };

  let reqId = 0;
  const loadAndPaint = async (withSkeleton = true) => {
    const myReq = ++reqId;
    if (withSkeleton) grid.innerHTML = skeletonCards();

    const rows = await getResources(filters);
    if (myReq !== reqId) return;

    if (withSkeleton) {
      await new Promise((res) => setTimeout(res, 180));
      if (myReq !== reqId) return;
    }

    countEl.textContent = `Showing ${rows.length} resource${rows.length === 1 ? '' : 's'} matching your filters.`;

    if (!rows.length) {
      grid.innerHTML = renderEmptyState({
        title: 'No study resources match',
        desc: 'Adjust Class, Subject, Exam Type, or Year filters to discover more PYQs and notes.',
        buttonId: 'rv-empty-reset',
        buttonLabel: 'Reset Vault Filters'
      });
      grid.querySelector('#rv-empty-reset')?.addEventListener('click', () => {
        container.querySelector('#rv-reset')?.click();
      });
      return;
    }

    grid.innerHTML = rows
      .map((r) => {
        const saved = ctx.isResourceBookmarked(r.id);
        return `
        <article class="resource-card glass glass-interactive">
          <div class="resource-head">
            <div class="resource-icon-wrap ${r.examType === 'CBSE' ? 'resource-icon-wrap--amber' : ''}">
              ${r.examType === 'JNVST' ? icons.fileText() : icons.bookOpen()}
            </div>
            <div style="flex:1; min-width:0;">
              <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
                <span class="badge ${r.examType === 'JNVST' ? 'badge-new' : 'badge-amber'}">${escapeHtml(r.examType)}</span>
                <span class="badge badge-neutral">${escapeHtml(r.classLevel)}</span>
                <span class="badge badge-neutral">${r.year}</span>
              </div>
              <h2 class="resource-title">${escapeHtml(r.title)}</h2>
            </div>
            <button type="button" class="bookmark-toggle ${saved ? 'saved' : ''}" data-rv-bm="${escapeHtml(r.id)}" aria-label="${saved ? 'Remove bookmark' : 'Bookmark resource'}" aria-pressed="${saved}">
              ${icons.bookmark(saved)}
            </button>
          </div>
          <div class="resource-meta">
            <span>${escapeHtml(r.subject)}</span>
            <span class="download-counter tabular">${icons.download()} <span data-dl-count="${escapeHtml(r.id)}">${(r.downloadsCount || 0).toLocaleString('en-IN')}</span></span>
          </div>
          <div class="resource-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-rv-preview="${escapeHtml(r.id)}">Preview</button>
            <button type="button" class="btn btn-primary btn-sm" data-rv-dl="${escapeHtml(r.id)}">${icons.download()} PDF</button>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-rv-preview]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = rows.find((x) => x.id === btn.dataset.rvPreview);
        if (r) openPreview(r);
      });
    });
    grid.querySelectorAll('[data-rv-dl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = rows.find((x) => x.id === btn.dataset.rvDl);
        if (r) handleDownload(r, btn);
      });
    });
    grid.querySelectorAll('[data-rv-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = rows.find((x) => x.id === btn.dataset.rvBm);
        if (!r) return;
        const nowSaved = ctx.toggleResourceBookmark(r);
        btn.classList.toggle('saved', nowSaved);
        btn.setAttribute('aria-pressed', String(nowSaved));
        btn.innerHTML = icons.bookmark(nowSaved);
      });
    });
  };

  container.querySelector('#rv-search').addEventListener('input', (e) => {
    filters.query = e.target.value;
    loadAndPaint(false);
  });
  container.querySelector('#rv-class').addEventListener('change', (e) => {
    filters.classLevel = e.target.value;
    loadAndPaint(true);
  });
  container.querySelector('#rv-subject').addEventListener('change', (e) => {
    filters.subject = e.target.value;
    loadAndPaint(true);
  });
  container.querySelector('#rv-exam').addEventListener('change', (e) => {
    filters.examType = e.target.value;
    loadAndPaint(true);
  });
  container.querySelector('#rv-year').addEventListener('change', (e) => {
    filters.year = e.target.value;
    loadAndPaint(true);
  });
  container.querySelector('#rv-sort').addEventListener('change', (e) => {
    filters.sort = e.target.value;
    loadAndPaint(true);
  });
  container.querySelector('#rv-reset').addEventListener('click', () => {
    Object.assign(filters, { classLevel: 'All', subject: 'All', examType: 'All', year: 'All', query: '', sort: 'newest' });
    container.querySelector('#rv-search').value = '';
    container.querySelector('#rv-class').value = 'All';
    container.querySelector('#rv-subject').value = 'All';
    container.querySelector('#rv-exam').value = 'All';
    container.querySelector('#rv-year').value = 'All';
    container.querySelector('#rv-sort').value = 'newest';
    loadAndPaint(true);
  });

  loadAndPaint(true);
}
