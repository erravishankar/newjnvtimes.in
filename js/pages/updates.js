/* ==========================================================================
   /updates & /updates/[slug] — Notice Alert Hub & Dynamic Detail Pages
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { getNotices, getNoticeBySlug, getDataSourceMode } from '../services/firestore.js';
import { triggerPdfDownload } from '../services/pdf-gen.js';
import { toDirectDownloadUrl } from '../services/file-utils.js';
import { icons } from '../icons.js';
import { whatsappShareUrl, renderAdSlot, renderEmptyState } from '../components/share.js';

const NOTICE_TABS = ['All', 'Admissions', 'Results', 'Vacancies/Jobs', 'Campus News'];

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function priBadge(priority) {
  const p = String(priority).toLowerCase();
  if (p === 'urgent') return 'badge-urgent';
  if (p === 'verified') return 'badge-verified';
  return 'badge-new';
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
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

export function renderUpdatesPage(container, ctx) {
  setPageSEO({
    title: 'Notice Alert Hub — Admissions, Results, Vacancies & Campus News',
    description: 'Latest JNVST admissions alerts, CBSE results, NVS teacher/staff vacancies, and campus news notices with instant search and downloadable PDF briefs.',
    path: '/updates'
  });

  const filters = { category: 'All', priority: 'All', query: '' };

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>Notice Alert Hub</span>
        </nav>

        <header class="page-hero">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
            <span class="section-eyebrow" style="margin:0;">Firestore Collection: notices</span>
            <span class="badge ${getDataSourceMode() === 'firestore' ? 'badge-verified' : 'badge-amber'}">
              ${getDataSourceMode() === 'firestore' ? 'Live Firestore' : 'Mock DB · Ready for Firebase'}
            </span>
          </div>
          <h1 class="page-title">Notice <span class="text-gradient">Alert Hub</span></h1>
          <p class="page-subtitle">
            Pinned alerts and searchable bulletins spanning Admissions, Results, Vacancies/Jobs, and Campus News. Click any notice for its dedicated reader page and PDF brief.
          </p>
        </header>

        <div class="controls-row">
          <div class="tabs-scroll" role="tablist" aria-label="Notice categories" id="upd-tabs">
            ${NOTICE_TABS.map(
              (tab, i) => `<button type="button" class="tab-btn ${i === 0 ? 'active' : ''}" role="tab" aria-selected="${i === 0}" data-upd-cat="${escapeHtml(tab)}">${escapeHtml(tab)}</button>`
            ).join('')}
          </div>
          <div class="priority-filters" role="group" aria-label="Filter by priority">
            <button type="button" class="chip active" data-upd-pri="All">All</button>
            <button type="button" class="chip" data-upd-pri="Urgent">Urgent</button>
            <button type="button" class="chip" data-upd-pri="New">New</button>
            <button type="button" class="chip" data-upd-pri="Verified">Verified</button>
          </div>
        </div>

        <div class="updates-search-bar glass">
          <div class="field">
            <label for="upd-search" class="field-label">Instant Keyword Search</label>
            <input type="search" id="upd-search" class="control-input" placeholder="Search admit card, LEST, recruitment, migration, CBSE…" />
          </div>
          <a href="/contribute" data-link class="btn btn-amber" style="height:42px;">+ Submit News</a>
        </div>

        <div class="updates-grid" id="upd-grid" aria-live="polite">${skeletonCards()}</div>
        ${renderAdSlot('updates-feed-bottom', 'banner')}
      </div>
    </div>
  `;

  const grid = container.querySelector('#upd-grid');

  let reqId = 0;
  const load = async (withSkeleton = false) => {
    const myReq = ++reqId;
    if (withSkeleton) grid.innerHTML = skeletonCards();
    const rows = await getNotices(filters);
    if (myReq !== reqId) return;

    if (!rows.length) {
      grid.innerHTML = renderEmptyState({
        title: 'No matching notices found',
        desc: 'Try clearing your search keyword or switching category back to All.',
        buttonId: 'upd-empty-reset',
        buttonLabel: 'Clear Filters'
      });
      grid.querySelector('#upd-empty-reset')?.addEventListener('click', () => {
        filters.category = 'All';
        filters.priority = 'All';
        filters.query = '';
        container.querySelector('#upd-search').value = '';
        container.querySelectorAll('[data-upd-cat]').forEach((b, i) => {
          b.classList.toggle('active', i === 0);
          b.setAttribute('aria-selected', String(i === 0));
        });
        container.querySelectorAll('[data-upd-pri]').forEach((c, i) => c.classList.toggle('active', i === 0));
        load(true);
      });
      return;
    }

    grid.innerHTML = rows
      .map((n) => {
        const saved = ctx.isNoticeBookmarked(n.slug);
        return `
        <article class="update-card glass glass-interactive ${n.isPinned ? 'notice-card--pinned' : ''} ${n.priority === 'Urgent' ? 'update-card--urgent' : ''}">
          <div class="update-top">
            <div class="update-badges">
              ${n.isPinned ? `<span class="badge badge-amber">Pinned</span>` : ''}
              <span class="badge ${priBadge(n.priority)}">
                ${n.priority === 'Urgent' ? '<span class="pulse-dot" aria-hidden="true"></span>' : ''}
                ${escapeHtml(n.priority)}
              </span>
              <span class="badge badge-neutral">${escapeHtml(n.category)}</span>
            </div>
            <button type="button" class="bookmark-toggle ${saved ? 'saved' : ''}" data-upd-bm="${escapeHtml(n.slug)}" aria-label="${saved ? 'Remove bookmark' : 'Bookmark notice'}" aria-pressed="${saved}">
              ${icons.bookmark(saved)}
            </button>
          </div>
          <h2 class="update-title"><a href="/updates/${encodeURIComponent(n.slug)}" data-link>${escapeHtml(n.title)}</a></h2>
          <p class="update-summary">${escapeHtml(n.summary)}</p>
          <div class="update-footer">
            <span>${formatDate(n.publishedAt)}</span>
            <a href="/updates/${encodeURIComponent(n.slug)}" data-link class="update-action">Open Notice →</a>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-upd-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const n = rows.find((x) => x.slug === btn.dataset.updBm);
        if (!n) return;
        const nowSaved = ctx.toggleNoticeBookmark(n);
        btn.classList.toggle('saved', nowSaved);
        btn.setAttribute('aria-pressed', String(nowSaved));
        btn.innerHTML = icons.bookmark(nowSaved);
      });
    });
  };

  container.querySelectorAll('[data-upd-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-upd-cat]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      filters.category = btn.dataset.updCat;
      load(true);
    });
  });

  container.querySelectorAll('[data-upd-pri]').forEach((chip) => {
    chip.addEventListener('click', () => {
      container.querySelectorAll('[data-upd-pri]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      filters.priority = chip.dataset.updPri;
      load(true);
    });
  });

  container.querySelector('#upd-search').addEventListener('input', (e) => {
    filters.query = e.target.value;
    load(false);
  });

  load(false);
}

export async function renderUpdateDetailPage(container, slug, ctx) {
  container.innerHTML = `<div class="page-shell"><div class="container">${skeletonCards()}</div></div>`;

  const notice = await getNoticeBySlug(slug);
  if (!notice) {
    setPageSEO({ title: 'Notice Not Found', path: `/updates/${slug}` });
    container.innerHTML = `
      <div class="page-shell">
        <div class="container">
          <div class="empty-state glass">
            <h1 class="section-title">Notice Not Found</h1>
            <p style="margin:12px 0 20px;">No notice matched slug <code>${escapeHtml(slug)}</code>.</p>
            <a href="/updates" data-link class="btn btn-primary">Back to Notice Hub</a>
          </div>
        </div>
      </div>`;
    return;
  }

  setPageSEO({
    title: notice.title,
    description: notice.summary,
    path: `/updates/${notice.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: notice.title,
      description: notice.summary,
      datePublished: notice.publishedAt,
      articleSection: notice.category,
      mainEntityOfPage: `https://jnvtimes.in/updates/${notice.slug}`,
      publisher: {
        '@type': 'Organization',
        name: 'JNV Times',
        url: 'https://jnvtimes.in/'
      }
    }
  });

  const saved = ctx.isNoticeBookmarked(notice.slug);
  const related = (await getNotices({ category: notice.category }))
    .filter((n) => n.slug !== notice.slug)
    .slice(0, 3);

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <a href="/updates" data-link>Updates</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(notice.category)}</span>
        </nav>

        <div class="detail-layout">
          <article class="article-body glass">
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${notice.isPinned ? `<span class="badge badge-amber">Pinned Notice</span>` : ''}
              <span class="badge ${priBadge(notice.priority)}">${escapeHtml(notice.priority)}</span>
              <span class="badge badge-neutral">${escapeHtml(notice.category)}</span>
            </div>
            <h1 class="page-title" style="font-size:clamp(1.6rem,3.4vw,2.4rem);">${escapeHtml(notice.title)}</h1>
            <div style="font-size:0.84rem; color:var(--text-subtle);">
              Published ${formatDate(notice.publishedAt)} · Slug: <code>${escapeHtml(notice.slug)}</code>
            </div>
            <p style="font-weight:500; color:var(--text-primary); border-left:3px solid var(--cyan); padding-left:14px;">
              ${escapeHtml(notice.summary)}
            </p>
            ${notice.content
              .split(/\n\n+/)
              .map((para) => `<p>${escapeHtml(para)}</p>`)
              .join('')}
            <div style="display:flex; flex-wrap:wrap; gap:10px; padding-top:12px; border-top:1px solid var(--border-subtle);">
              <button type="button" class="btn btn-primary btn-sm" id="upd-dl-pdf">${icons.download()} Download Notice PDF</button>
              <button type="button" class="btn btn-ghost btn-sm no-print" id="upd-print-btn">Print / Save PDF</button>
              <a href="${whatsappShareUrl(notice.title, `${window.location.origin}/updates/${notice.slug}`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Share on WhatsApp</a>
              <button type="button" class="btn btn-ghost btn-sm" id="upd-detail-share">Copy Link</button>
              <button type="button" class="btn btn-ghost btn-sm" id="upd-detail-bm">${icons.bookmark(saved)} ${saved ? 'Bookmarked' : 'Save'}</button>
            </div>
            ${renderAdSlot('notice-detail-below', 'in-feed')}
          </article>

          <aside class="sidebar-stack">
            <div class="panel-card glass">
              <h2 class="panel-title">Notice Verification</h2>
              <div class="info-kv-list">
                <div class="info-kv"><span>Category</span><strong>${escapeHtml(notice.category)}</strong></div>
                <div class="info-kv"><span>Priority</span><strong>${escapeHtml(notice.priority)}</strong></div>
                <div class="info-kv"><span>Published</span><strong>${formatDate(notice.publishedAt)}</strong></div>
              </div>
              <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Verify on navodaya.gov.in ${icons.external()}</a>
            </div>

            <div class="panel-card glass">
              <h2 class="panel-title">Related Notices</h2>
              <div style="display:flex; flex-direction:column; gap:10px;">
                ${related.length
                  ? related
                      .map(
                        (r) => `
                      <a href="/updates/${encodeURIComponent(r.slug)}" data-link class="submission-item" style="text-decoration:none;">
                        <span class="badge ${priBadge(r.priority)}" style="width:fit-content;">${escapeHtml(r.priority)}</span>
                        <h4>${escapeHtml(r.title)}</h4>
                        <span style="font-size:0.75rem; color:var(--text-subtle);">${formatDate(r.publishedAt)}</span>
                      </a>`
                      )
                      .join('')
                  : `<p style="font-size:0.86rem; color:var(--text-muted);">No other notices in this category yet.</p>`}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#upd-dl-pdf')?.addEventListener('click', () => {
    const directUrl = toDirectDownloadUrl(notice.pdfUrl);
    if (directUrl && /^https?:\/\//i.test(directUrl)) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    triggerPdfDownload(`${notice.slug}.pdf`, {
      title: notice.title,
      subtitle: `${notice.category} · ${notice.priority} · Published ${formatDate(notice.publishedAt)}`,
      lines: [notice.summary, '', ...notice.content.split(/\n\n+/)]
    });
    ctx.showToast('Notice PDF downloaded');
  });

  container.querySelector('#upd-print-btn')?.addEventListener('click', () => window.print());

  container.querySelector('#upd-detail-bm')?.addEventListener('click', (e) => {
    const nowSaved = ctx.toggleNoticeBookmark(notice);
    e.currentTarget.innerHTML = `${icons.bookmark(nowSaved)} ${nowSaved ? 'Bookmarked' : 'Save Notice'}`;
  });

  container.querySelector('#upd-detail-share')?.addEventListener('click', () => {
    navigator.clipboard?.writeText(`${window.location.origin}/updates/${notice.slug}`).catch(() => {});
    ctx.showToast('Notice URL copied!');
  });
}
