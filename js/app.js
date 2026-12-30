/* ==========================================================================
   JNV Times Application Entry — Zero-dependency ES Module
   ========================================================================== */

import { UPDATE_CATEGORIES, TICKER_ITEMS, LIVE_UPDATES } from './data/updates.js';
import {
  NVS_REGIONS,
  STATE_TOTALS,
  FEATURED_JNVS,
  ALL_STATES,
  TOTAL_OPERATIONAL_JNVS
} from './data/jnvs.js';
import { SPOTLIGHT_STORIES, NAVODAYAN_VOICES } from './data/spotlight.js';
import { EXAM_COUNTDOWNS, RESOURCE_CATEGORIES, RESOURCES } from './data/resources.js';
import { icons } from './icons.js';
import { createRouter } from './router.js';
import { setPageSEO } from './seo.js';
import { getDataSourceMode, getLocalCounts, seedDatabase, getSeedPayloadJson } from './services/firestore.js';
import { slugify } from './services/seed-data.js';
import { renderTracker, unmountTracker } from './pages/tracker.js';
import { renderResourcesPage } from './pages/resources.js';
import { renderDirectoryPage, renderSchoolDetailPage } from './pages/directory.js';
import { renderUpdatesPage, renderUpdateDetailPage } from './pages/updates.js';
import { renderContributePage } from './pages/contribute.js';
import { renderAdminLoginPage, renderAdminDashboardPage, renderAdminSeedPage, renderAdminBackupPage, renderAdminStatusPage } from './pages/admin.js';
import { renderTrustPage } from './pages/trust.js';
import { renderQuizPage } from './pages/quiz.js';
import { renderAlumniPage } from './pages/alumni.js';
import { getSavedLang, applyLanguage } from './i18n.js';
import { initCommandPalette } from './components/command-palette.js';

const STORAGE = {
  theme: 'jnvtimes-theme',
  bookmarks: 'jnvtimes-bookmarks',
  resourceBookmarks: 'jnvtimes-resource-bookmarks',
  noticeBookmarks: 'jnvtimes-notice-bookmarks',
  newsletter: 'jnvtimes-newsletter'
};

const state = {
  updateCategory: 'all',
  updatePriority: 'all',
  showAllUpdates: false,
  region: 'all',
  selectedState: 'all',
  district: 'all',
  explorerQuery: '',
  explorerView: 'grid',
  showAllSchools: false,
  resourceCategory: 'all',
  voiceIndex: 0,
  selectedRole: 'Aspirant',
  bookmarks: loadBookmarks(STORAGE.bookmarks),
  resourceBookmarks: loadBookmarks(STORAGE.resourceBookmarks),
  noticeBookmarks: loadBookmarks(STORAGE.noticeBookmarks)
};

let router = null;
let palette = null;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function loadBookmarks(key = STORAGE.bookmarks) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookmarks() {
  try {
    localStorage.setItem(STORAGE.bookmarks, JSON.stringify(state.bookmarks));
    localStorage.setItem(STORAGE.resourceBookmarks, JSON.stringify(state.resourceBookmarks));
    localStorage.setItem(STORAGE.noticeBookmarks, JSON.stringify(state.noticeBookmarks));
  } catch {}
  updateBookmarkBadge();
}

function updateBookmarkBadge() {
  const badge = $('#bookmark-count');
  if (!badge) return;
  const count = state.bookmarks.length + state.resourceBookmarks.length + state.noticeBookmarks.length;
  badge.textContent = String(count);
  badge.hidden = count === 0;
}

function isResourceBookmarked(id) {
  return state.resourceBookmarks.some((x) => x.id === id);
}

function toggleResourceBookmark(res) {
  const idx = state.resourceBookmarks.findIndex((x) => x.id === res.id);
  const adding = idx === -1;
  if (adding) {
    state.resourceBookmarks.unshift({ id: res.id, title: res.title, meta: `${res.examType} · ${res.classLevel} · ${res.year}` });
    showToast('Resource bookmarked');
  } else {
    state.resourceBookmarks.splice(idx, 1);
    showToast('Resource removed from bookmarks');
  }
  saveBookmarks();
  return adding;
}

function isNoticeBookmarked(slug) {
  return state.noticeBookmarks.some((x) => x.slug === slug);
}

function toggleNoticeBookmark(notice) {
  const idx = state.noticeBookmarks.findIndex((x) => x.slug === notice.slug);
  const adding = idx === -1;
  if (adding) {
    state.noticeBookmarks.unshift({ slug: notice.slug, title: notice.title, meta: `${notice.category} · ${notice.priority}` });
    showToast('Notice saved to bookmarks');
  } else {
    state.noticeBookmarks.splice(idx, 1);
    showToast('Notice removed from bookmarks');
  }
  saveBookmarks();
  return adding;
}

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* ---------- Theme Toggle ---------- */
function initTheme() {
  const toggle = $('#theme-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = $('#meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', next === 'light' ? '#F3F6FB' : '#090D16');
    try {
      localStorage.setItem(STORAGE.theme, next);
    } catch {}
    showToast(`Switched to ${next === 'dark' ? 'Midnight Dark' : 'Clean Light'} mode`);
  });
}

/* ---------- Mobile Navigation Drawer ---------- */
function initMobileNav() {
  const btn = $('#mobile-menu-btn');
  const drawer = $('#mobile-drawer');
  if (!btn || !drawer) return;

  const setOpen = (open) => {
    drawer.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  btn.addEventListener('click', () => setOpen(!drawer.classList.contains('open')));
  $$('a', drawer).forEach((link) => link.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
  });
}

/* ---------- Live Ticker ---------- */
function renderTicker() {
  const track = $('#ticker-track');
  if (!track) return;
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  track.innerHTML = doubled
    .map(
      (item) => `
      <button type="button" class="ticker-item" data-update-id="${escapeHtml(item.id)}">
        <span class="ticker-item-tag">${escapeHtml(item.tag)}</span>
        <span>${escapeHtml(item.text)}</span>
      </button>`
    )
    .join('');

  $$('.ticker-item', track).forEach((btn) => {
    btn.addEventListener('click', () => {
      const found = LIVE_UPDATES.find((u) => u.id === btn.dataset.updateId);
      if (found) openUpdateModal(found);
    });
  });
}

/* ---------- Global Quick-Action Search ---------- */
function initGlobalSearch() {
  const input = $('#global-search');
  const dropdown = $('#search-dropdown');
  const clearBtn = $('#search-clear');
  const submitBtn = $('#search-submit');
  const navTrigger = $('#nav-search-trigger');
  if (!input || !dropdown) return;

  const runSearch = (rawQuery) => {
    const q = rawQuery.trim().toLowerCase();
    clearBtn.hidden = q.length === 0;

    if (q.length < 2) {
      dropdown.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      return;
    }

    const schoolMatches = FEATURED_JNVS.filter((s) =>
      `${s.name} ${s.district} ${s.state} ${s.region}`.toLowerCase().includes(q)
    ).slice(0, 4);

    const updateMatches = LIVE_UPDATES.filter((u) =>
      `${u.title} ${u.summary} ${u.categoryLabel} ${u.priorityLabel}`.toLowerCase().includes(q)
    ).slice(0, 4);

    const resourceMatches = RESOURCES.filter((r) =>
      `${r.title} ${r.description} ${r.classTag} ${r.typeLabel}`.toLowerCase().includes(q)
    ).slice(0, 3);

    const sections = [];
    if (updateMatches.length) {
      sections.push(`<div class="search-group-title">Updates &amp; Notices</div>`);
      updateMatches.forEach((u) => {
        sections.push(`
          <button type="button" class="search-result-item" role="option" data-kind="update" data-id="${escapeHtml(u.id)}">
            <div class="search-result-main">
              <div class="search-result-title">${escapeHtml(u.title)}</div>
              <div class="search-result-meta">${escapeHtml(u.categoryLabel)} · ${escapeHtml(u.date)}</div>
            </div>
            <span class="badge ${priorityBadgeClass(u.priority)}">${escapeHtml(u.priorityLabel)}</span>
          </button>`);
      });
    }

    if (schoolMatches.length) {
      sections.push(`<div class="search-group-title">JNV Campuses</div>`);
      schoolMatches.forEach((s) => {
        sections.push(`
          <button type="button" class="search-result-item" role="option" data-kind="school" data-id="${escapeHtml(s.name)}">
            <div class="search-result-main">
              <div class="search-result-title">${escapeHtml(s.name)}</div>
              <div class="search-result-meta">${escapeHtml(s.district)}, ${escapeHtml(s.state)} · ${escapeHtml(s.region)} Region</div>
            </div>
            <span class="badge badge-neutral">Est. ${s.est}</span>
          </button>`);
      });
    }

    if (resourceMatches.length) {
      sections.push(`<div class="search-group-title">Resources &amp; PYQs</div>`);
      resourceMatches.forEach((r) => {
        sections.push(`
          <button type="button" class="search-result-item" role="option" data-kind="resource" data-id="${escapeHtml(r.id)}">
            <div class="search-result-main">
              <div class="search-result-title">${escapeHtml(r.title)}</div>
              <div class="search-result-meta">${escapeHtml(r.classTag)} · ${escapeHtml(r.format)}</div>
            </div>
            <span class="badge badge-amber">${escapeHtml(r.size)}</span>
          </button>`);
      });
    }

    dropdown.innerHTML = sections.length
      ? sections.join('')
      : `<div class="search-empty">No direct match for “${escapeHtml(rawQuery)}”. Try “Jaipur”, “LEST”, “CBSE”, or “PYQ”.</div>`;

    dropdown.hidden = false;
    input.setAttribute('aria-expanded', 'true');

    $$('.search-result-item', dropdown).forEach((btn) => {
      btn.addEventListener('click', () => {
        const { kind, id } = btn.dataset;
        dropdown.hidden = true;
        input.setAttribute('aria-expanded', 'false');
        if (kind === 'update') {
          const item = LIVE_UPDATES.find((u) => u.id === id);
          if (item) openUpdateModal(item);
        } else if (kind === 'school') {
          const school = FEATURED_JNVS.find((s) => s.name === id);
          if (school) openSchoolModal(school);
        } else if (kind === 'resource') {
          const res = RESOURCES.find((r) => r.id === id);
          if (res) openResourceModal(res);
        }
      });
    });
  };

  input.addEventListener('input', (e) => runSearch(e.target.value));
  input.addEventListener('focus', () => {
    if (input.value.trim().length >= 2) runSearch(input.value);
  });

  clearBtn.addEventListener('click', () => {
    input.value = '';
    runSearch('');
    input.focus();
  });

  const executeExplore = () => {
    const q = input.value.trim();
    if (!q) {
      $('#explorer')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const hitsSchool = FEATURED_JNVS.some((s) =>
      `${s.name} ${s.district} ${s.state} ${s.region}`.toLowerCase().includes(q.toLowerCase())
    );
    dropdown.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    if (hitsSchool) {
      state.explorerQuery = q;
      const expInput = $('#explorer-search');
      if (expInput) expInput.value = q;
      renderExplorer(true);
      $('#explorer')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      runSearch(q);
    }
  };

  submitBtn?.addEventListener('click', executeExplore);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      executeExplore();
    } else if (e.key === 'Escape') {
      dropdown.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.blur();
    }
  });

  $$('[data-quick-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const q = chip.dataset.quickQuery;
      input.value = q;
      input.focus();
      runSearch(q);
    });
  });

  navTrigger?.addEventListener('click', () => {
    if (palette) {
      palette.open();
      return;
    }
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => input.focus(), 250);
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.hero-search-wrap')) {
      dropdown.hidden = true;
      input.setAttribute('aria-expanded', 'false');
    }
  });
}

/* ---------- Live Updates Feed + Skeleton Loaders ---------- */
function priorityBadgeClass(priority) {
  if (priority === 'urgent') return 'badge-urgent';
  if (priority === 'verified') return 'badge-verified';
  return 'badge-new';
}

function renderUpdateSkeletons(count = 6) {
  return Array.from({ length: count })
    .map(
      () => `
      <div class="glass skeleton-card" aria-hidden="true">
        <div class="sk-row">
          <div class="skeleton sk-pill"></div>
          <div class="skeleton sk-pill" style="width:110px"></div>
        </div>
        <div class="skeleton sk-title"></div>
        <div class="skeleton sk-title-2"></div>
        <div class="skeleton sk-line"></div>
        <div class="skeleton sk-line-short"></div>
        <div class="skeleton sk-foot"></div>
      </div>`
    )
    .join('');
}

function initUpdateTabs() {
  const tabsWrap = $('#update-category-tabs');
  if (tabsWrap) {
    tabsWrap.innerHTML = UPDATE_CATEGORIES.map(
      (cat, idx) => `
      <button type="button" class="tab-btn ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${idx === 0}" data-cat="${cat.id}">
        ${escapeHtml(cat.label)}
      </button>`
    ).join('');

    $$('.tab-btn', tabsWrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.tab-btn', tabsWrap).forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        state.updateCategory = btn.dataset.cat;
        state.showAllUpdates = false;
        renderUpdates(true);
      });
    });
  }

  $$('#update-priority-chips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('#update-priority-chips .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.updatePriority = chip.dataset.priority;
      renderUpdates(true);
    });
  });

  $('#refresh-feed-btn')?.addEventListener('click', () => {
    renderUpdates(true, 460);
    showToast('Live bulletin synced');
  });

  $('#toggle-more-updates')?.addEventListener('click', () => {
    state.showAllUpdates = !state.showAllUpdates;
    renderUpdates(false);
  });
}

let updateRenderTimer;
function renderUpdates(withSkeleton = false, delay = 260) {
  const grid = $('#updates-grid');
  const moreBtn = $('#toggle-more-updates');
  if (!grid) return;

  const paint = () => {
    const filtered = LIVE_UPDATES.filter((u) => {
      const catOk = state.updateCategory === 'all' || u.category === state.updateCategory;
      const priOk = state.updatePriority === 'all' || u.priority === state.updatePriority;
      return catOk && priOk;
    });

    const visibleLimit = state.showAllUpdates ? filtered.length : 6;
    const items = filtered.slice(0, visibleLimit);

    grid.setAttribute('aria-busy', 'false');
    if (moreBtn) {
      moreBtn.hidden = filtered.length <= 6;
      moreBtn.textContent = state.showAllUpdates ? 'Show fewer updates' : `Show all ${filtered.length} updates`;
    }

    if (!items.length) {
      grid.innerHTML = `<div class="empty-state">No updates match this category and priority filter. Try switching priority back to <strong>All</strong>.</div>`;
      return;
    }

    grid.innerHTML = items
      .map((u) => {
        const saved = state.bookmarks.includes(u.id);
        return `
        <article class="update-card glass glass-interactive ${u.priority === 'urgent' ? 'update-card--urgent' : ''}">
          <div class="update-top">
            <div class="update-badges">
              <span class="badge ${priorityBadgeClass(u.priority)}">
                ${u.priority === 'urgent' ? '<span class="pulse-dot" aria-hidden="true"></span>' : ''}
                ${escapeHtml(u.priorityLabel)}
              </span>
              <span class="badge badge-neutral">${escapeHtml(u.categoryLabel)}</span>
            </div>
            <button type="button" class="bookmark-toggle ${saved ? 'saved' : ''}" data-bookmark-id="${escapeHtml(u.id)}" aria-label="${saved ? 'Remove bookmark' : 'Save update'}" aria-pressed="${saved}">
              ${icons.bookmark(saved)}
            </button>
          </div>
          <h3 class="update-title">${escapeHtml(u.title)}</h3>
          <p class="update-summary">${escapeHtml(u.summary)}</p>
          <div class="update-footer">
            <span>${escapeHtml(u.date)} · ${escapeHtml(u.readTime)}</span>
            <button type="button" class="update-action" data-open-update="${escapeHtml(u.id)}">Read brief →</button>
          </div>
        </article>`;
      })
      .join('');

    $$('[data-open-update]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = LIVE_UPDATES.find((u) => u.id === btn.dataset.openUpdate);
        if (item) openUpdateModal(item);
      });
    });

    $$('[data-bookmark-id]', grid).forEach((btn) => {
      btn.addEventListener('click', () => toggleBookmark(btn.dataset.bookmarkId, btn));
    });
  };

  clearTimeout(updateRenderTimer);
  if (withSkeleton) {
    grid.setAttribute('aria-busy', 'true');
    grid.innerHTML = renderUpdateSkeletons(6);
    updateRenderTimer = setTimeout(paint, delay);
  } else {
    paint();
  }
}

function toggleBookmark(id, buttonEl) {
  const idx = state.bookmarks.indexOf(id);
  const adding = idx === -1;
  if (adding) {
    state.bookmarks.push(id);
    showToast('Saved to your bookmarks');
  } else {
    state.bookmarks.splice(idx, 1);
    showToast('Removed from bookmarks');
  }
  saveBookmarks();
  if (buttonEl) {
    buttonEl.classList.toggle('saved', adding);
    buttonEl.setAttribute('aria-pressed', String(adding));
    buttonEl.setAttribute('aria-label', adding ? 'Remove bookmark' : 'Save update');
    buttonEl.innerHTML = icons.bookmark(adding);
  }
}

/* ---------- Interactive India JNV Explorer ---------- */
function renderRegionMap() {
  const wrap = $('#region-map-wrap');
  if (!wrap) return;

  const linksSvg = NVS_REGIONS.map(
    (r) =>
      `<line x1="210" y1="192" x2="${r.mapX}" y2="${r.mapY}" stroke="rgba(0,240,255,0.16)" stroke-dasharray="3 4" />`
  ).join('');

  const nodesSvg = NVS_REGIONS.map(
    (r) => `
    <g class="map-node ${state.region === r.id ? 'active' : ''}" tabindex="0" role="button" aria-label="Filter by ${escapeHtml(r.label)} region (${r.count} JNVs)" data-map-region="${escapeHtml(r.id)}">
      <circle class="node-circle" cx="${r.mapX}" cy="${r.mapY}" r="14" />
      <circle class="node-inner-dot" cx="${r.mapX}" cy="${r.mapY}" r="3.5" fill="#00F0FF" />
      <text class="node-label" x="${r.mapX}" y="${r.mapY - 19}" text-anchor="middle">${escapeHtml(r.label)}</text>
      <text class="node-count" x="${r.mapX}" y="${r.mapY + 26}" text-anchor="middle">${r.count}</text>
    </g>`
  ).join('');

  wrap.innerHTML = `
    <svg class="india-region-svg" viewBox="0 0 430 340" fill="none" aria-label="Schematic cluster map of 8 NVS regions across India">
      <!-- Stylized futuristic India silhouette -->
      <path d="M168 38 L195 54 L204 86 L248 112 L292 126 L328 116 L362 110 L402 120 L406 150 L382 178 L354 166 L316 174 L288 214 L250 248 L228 292 L208 320 L186 294 L162 256 L130 222 L106 184 L96 152 L120 120 L132 82 Z"
            fill="rgba(0,240,255,0.055)" stroke="rgba(0,240,255,0.34)" stroke-width="1.6" stroke-linejoin="round" />
      ${linksSvg}
      ${nodesSvg}
    </svg>`;

  $$('.map-node', wrap).forEach((node) => {
    const activate = () => {
      const reg = node.dataset.mapRegion;
      selectRegion(state.region === reg ? 'all' : reg);
    };
    node.addEventListener('click', activate);
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activate();
      }
    });
  });
}

function renderRegionBars() {
  const wrap = $('#region-bars');
  if (!wrap) return;
  const max = Math.max(...NVS_REGIONS.map((r) => r.count));
  wrap.innerHTML = NVS_REGIONS.slice()
    .sort((a, b) => b.count - a.count)
    .map(
      (r) => `
      <button type="button" class="region-bar-item ${state.region === r.id ? 'active' : ''}" data-bar-region="${escapeHtml(r.id)}">
        <span class="region-bar-name">${escapeHtml(r.label)}</span>
        <span class="region-bar-track"><span class="region-bar-fill" style="width:${Math.round((r.count / max) * 100)}%"></span></span>
        <span class="region-bar-val tabular">${r.count}</span>
      </button>`
    )
    .join('');

  $$('[data-bar-region]', wrap).forEach((btn) => {
    btn.addEventListener('click', () => {
      const reg = btn.dataset.barRegion;
      selectRegion(state.region === reg ? 'all' : reg);
    });
  });
}

function selectRegion(regionId) {
  state.region = regionId;
  state.selectedState = 'all';
  state.district = 'all';
  state.showAllSchools = false;
  syncExplorerDropdowns();
  renderRegionMap();
  renderRegionBars();
  renderExplorer(true);
}

function syncExplorerDropdowns() {
  const regionSel = $('#explorer-region');
  const stateSel = $('#explorer-state');
  const districtSel = $('#explorer-district');
  if (!regionSel || !stateSel || !districtSel) return;

  regionSel.value = state.region;

  const allowedStates =
    state.region === 'all'
      ? ALL_STATES
      : ALL_STATES.filter((st) => {
          const rObj = NVS_REGIONS.find((r) => r.id === state.region);
          return rObj ? rObj.states.includes(st) : false;
        });

  stateSel.innerHTML =
    `<option value="all">${state.region === 'all' ? 'All States & UTs' : `All in ${state.region}`}</option>` +
    allowedStates
      .map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(st)} (${STATE_TOTALS[st]})</option>`)
      .join('');
  stateSel.value = allowedStates.includes(state.selectedState) ? state.selectedState : 'all';
  state.selectedState = stateSel.value;

  const districts = [
    ...new Set(
      FEATURED_JNVS.filter((s) => {
        const regOk = state.region === 'all' || s.region === state.region;
        const stOk = state.selectedState === 'all' || s.state === state.selectedState;
        return regOk && stOk;
      }).map((s) => s.district)
    )
  ].sort();

  districtSel.innerHTML =
    `<option value="all">All Districts</option>` +
    districts.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
  districtSel.value = districts.includes(state.district) ? state.district : 'all';
  state.district = districtSel.value;
}

function initExplorer() {
  const kpi = $('#kpi-total-jnvs');
  if (kpi) kpi.textContent = String(TOTAL_OPERATIONAL_JNVS);

  const regionSel = $('#explorer-region');
  if (regionSel) {
    regionSel.innerHTML =
      `<option value="all">All 8 Regions</option>` +
      NVS_REGIONS.map((r) => `<option value="${escapeHtml(r.id)}">${escapeHtml(r.label)} (${r.count})</option>`).join('');
    regionSel.addEventListener('change', (e) => selectRegion(e.target.value));
  }

  $('#explorer-state')?.addEventListener('change', (e) => {
    state.selectedState = e.target.value;
    state.district = 'all';
    state.showAllSchools = false;
    syncExplorerDropdowns();
    renderExplorer(true);
  });

  $('#explorer-district')?.addEventListener('change', (e) => {
    state.district = e.target.value;
    state.showAllSchools = false;
    renderExplorer(false);
  });

  $('#explorer-search')?.addEventListener('input', (e) => {
    state.explorerQuery = e.target.value;
    state.showAllSchools = false;
    renderExplorer(false);
  });

  $('#explorer-reset-btn')?.addEventListener('click', () => {
    state.region = 'all';
    state.selectedState = 'all';
    state.district = 'all';
    state.explorerQuery = '';
    state.showAllSchools = false;
    const expSearch = $('#explorer-search');
    if (expSearch) expSearch.value = '';
    syncExplorerDropdowns();
    renderRegionMap();
    renderRegionBars();
    renderExplorer(true);
    showToast('Explorer filters reset');
  });

  $('#map-all-regions-btn')?.addEventListener('click', () => selectRegion('all'));

  $('#view-grid-btn')?.addEventListener('click', () => setExplorerView('grid'));
  $('#view-table-btn')?.addEventListener('click', () => setExplorerView('table'));

  $('#toggle-more-schools')?.addEventListener('click', () => {
    state.showAllSchools = !state.showAllSchools;
    renderExplorer(false);
  });

  syncExplorerDropdowns();
  renderRegionMap();
  renderRegionBars();
  renderExplorer(false);

  // Footer regional quick jump links
  const footerRegs = $('#footer-region-links');
  if (footerRegs) {
    footerRegs.innerHTML = NVS_REGIONS.map(
      (r) => `<li><button type="button" data-footer-region="${escapeHtml(r.id)}">${escapeHtml(r.label)} (${r.count} JNVs)</button></li>`
    ).join('');
    $$('[data-footer-region]', footerRegs).forEach((btn) => {
      btn.addEventListener('click', () => {
        selectRegion(btn.dataset.footerRegion);
        $('#explorer')?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }
}

function setExplorerView(view) {
  state.explorerView = view;
  const gBtn = $('#view-grid-btn');
  const tBtn = $('#view-table-btn');
  gBtn?.classList.toggle('active', view === 'grid');
  gBtn?.setAttribute('aria-pressed', String(view === 'grid'));
  tBtn?.classList.toggle('active', view === 'table');
  tBtn?.setAttribute('aria-pressed', String(view === 'table'));
  renderExplorer(false);
}

let explorerTimer;
function renderExplorer(withSkeleton = false) {
  const container = $('#schools-container');
  const label = $('#explorer-results-label');
  const moreBtn = $('#toggle-more-schools');
  const tnNote = $('#tn-policy-note');
  if (!container) return;

  const paint = () => {
    const q = state.explorerQuery.trim().toLowerCase();
    const matched = FEATURED_JNVS.filter((s) => {
      const regOk = state.region === 'all' || s.region === state.region;
      const stOk = state.selectedState === 'all' || s.state === state.selectedState;
      const distOk = state.district === 'all' || s.district === state.district;
      const qOk = !q || `${s.name} ${s.district} ${s.state} ${s.region} ${s.belt}`.toLowerCase().includes(q);
      return regOk && stOk && distOk && qOk;
    });

    // Update dynamic stats
    let nationalScope = TOTAL_OPERATIONAL_JNVS;
    let activeRegionsCount = NVS_REGIONS.length;
    let activeStatesCount = Object.values(STATE_TOTALS).filter((v) => v > 0).length;

    if (state.selectedState !== 'all') {
      nationalScope = STATE_TOTALS[state.selectedState] ?? 0;
      activeRegionsCount = nationalScope > 0 ? 1 : 0;
      activeStatesCount = nationalScope > 0 ? 1 : 0;
    } else if (state.region !== 'all') {
      const rObj = NVS_REGIONS.find((r) => r.id === state.region);
      nationalScope = rObj ? rObj.count : 0;
      activeRegionsCount = 1;
      activeStatesCount = rObj ? rObj.states.length : 0;
    }

    $('#stat-total-matched').textContent = String(nationalScope);
    $('#stat-regions-active').textContent = String(activeRegionsCount);
    $('#stat-states-matched').textContent = String(activeStatesCount);
    $('#stat-featured-count').textContent = String(matched.length);

    if (tnNote) {
      tnNote.hidden = state.selectedState !== 'Tamil Nadu';
    }

    const limit = state.showAllSchools ? matched.length : 12;
    const shown = matched.slice(0, limit);

    if (label) {
      label.textContent = `Showing ${shown.length} of ${matched.length} featured campus profiles (${nationalScope} operational JNVs in selected scope).`;
    }

    if (moreBtn) {
      moreBtn.hidden = matched.length <= 12;
      moreBtn.textContent = state.showAllSchools ? 'Show fewer campuses' : `Show all ${matched.length} featured campuses`;
    }

    if (!shown.length) {
      container.innerHTML = `<div class="empty-state">No featured campus matches these filters. Click <strong>Reset</strong> to browse all ${TOTAL_OPERATIONAL_JNVS} indexed JNVs.</div>`;
      return;
    }

    if (state.explorerView === 'table') {
      container.innerHTML = `
        <div class="table-wrap glass">
          <table class="schools-table">
            <thead>
              <tr>
                <th>Vidyalaya</th>
                <th>District</th>
                <th>State / UT</th>
                <th>Region</th>
                <th>Est.</th>
                <th>Streams</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${shown
                .map(
                  (s) => `
                <tr>
                  <td><strong>${escapeHtml(s.name)}</strong></td>
                  <td>${escapeHtml(s.district)}</td>
                  <td>${escapeHtml(s.state)}</td>
                  <td><span class="badge badge-new">${escapeHtml(s.region)}</span></td>
                  <td class="tabular">${s.est}</td>
                  <td>${escapeHtml(s.streams)}</td>
                  <td><button type="button" class="update-action" data-school-name="${escapeHtml(s.name)}">Details</button></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    } else {
      container.innerHTML = `
        <div class="schools-grid">
          ${shown
            .map(
              (s) => `
            <button type="button" class="school-card glass glass-interactive" data-school-name="${escapeHtml(s.name)}">
              <div class="school-head">
                <div>
                  <div class="school-name">${escapeHtml(s.name)}</div>
                  <div class="school-loc">${icons.mapPin()} <span style="vertical-align:middle">${escapeHtml(s.district)}, ${escapeHtml(s.state)}</span></div>
                </div>
                <span class="badge badge-new">${escapeHtml(s.region)}</span>
              </div>
              <div class="school-meta-row">
                <span class="school-tag">Est. ${s.est}</span>
                <span class="school-tag">${escapeHtml(s.belt)}</span>
                <span class="school-tag">${escapeHtml(s.students)} students</span>
              </div>
              <div class="school-foot">
                <span>${escapeHtml(s.streams)}</span>
                <span>View profile →</span>
              </div>
            </button>`
            )
            .join('')}
        </div>`;
    }

    $$('[data-school-name]', container).forEach((el) => {
      el.addEventListener('click', () => {
        const school = FEATURED_JNVS.find((s) => s.name === el.dataset.schoolName);
        if (school) openSchoolModal(school);
      });
    });
  };

  clearTimeout(explorerTimer);
  if (withSkeleton) {
    container.innerHTML = `<div class="schools-grid">${renderUpdateSkeletons(6)}</div>`;
    explorerTimer = setTimeout(paint, 220);
  } else {
    paint();
  }
}

/* ---------- Alumni & Campus Spotlight ---------- */
function initSpotlight() {
  $$('[data-story-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const story = SPOTLIGHT_STORIES[btn.dataset.storyId];
      if (story) openStoryModal(story);
    });
  });

  const renderVoice = () => {
    const v = NAVODAYAN_VOICES[state.voiceIndex];
    const qEl = $('#voice-quote');
    const nEl = $('#voice-name');
    const rEl = $('#voice-role');
    const dEl = $('#voice-dots');
    if (qEl) qEl.textContent = v.quote;
    if (nEl) nEl.textContent = v.name;
    if (rEl) rEl.textContent = v.role;
    if (dEl) {
      dEl.innerHTML = NAVODAYAN_VOICES.map(
        (_, i) => `<span class="voice-dot ${i === state.voiceIndex ? 'active' : ''}"></span>`
      ).join('');
    }
  };

  $('#voice-prev')?.addEventListener('click', () => {
    state.voiceIndex = (state.voiceIndex - 1 + NAVODAYAN_VOICES.length) % NAVODAYAN_VOICES.length;
    renderVoice();
  });
  $('#voice-next')?.addEventListener('click', () => {
    state.voiceIndex = (state.voiceIndex + 1) % NAVODAYAN_VOICES.length;
    renderVoice();
  });

  renderVoice();
}

/* ---------- Resource Hub & Live Countdowns ---------- */
function initCountdowns() {
  const grid = $('#countdown-grid');
  if (!grid) return;

  grid.innerHTML = EXAM_COUNTDOWNS.map(
    (cd) => `
    <div class="countdown-card glass ${cd.accent === 'amber' ? 'countdown-card--amber' : ''}" data-cd-id="${cd.id}">
      <div>
        <div class="countdown-title">${escapeHtml(cd.title)}</div>
        <div class="countdown-date">${escapeHtml(cd.subtitle)}</div>
      </div>
      <div class="countdown-clock tabular" aria-label="Time remaining for ${escapeHtml(cd.title)}">
        <div class="clock-box"><span class="clock-num" data-unit="d">--</span><span class="clock-unit">Days</span></div>
        <div class="clock-box"><span class="clock-num" data-unit="h">--</span><span class="clock-unit">Hrs</span></div>
        <div class="clock-box"><span class="clock-num" data-unit="m">--</span><span class="clock-unit">Min</span></div>
        <div class="clock-box"><span class="clock-num" data-unit="s">--</span><span class="clock-unit">Sec</span></div>
      </div>
    </div>`
  ).join('');

  const tick = () => {
    const now = Date.now();
    EXAM_COUNTDOWNS.forEach((cd) => {
      const card = grid.querySelector(`[data-cd-id="${cd.id}"]`);
      if (!card) return;
      let diff = new Date(cd.targetISO).getTime() - now;
      if (diff <= 0) diff = 0;
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const min = Math.floor((diff % 3600000) / 60000);
      const sec = Math.floor((diff % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, '0');
      card.querySelector('[data-unit="d"]').textContent = String(days).padStart(2, '0');
      card.querySelector('[data-unit="h"]').textContent = pad(hrs);
      card.querySelector('[data-unit="m"]').textContent = pad(min);
      card.querySelector('[data-unit="s"]').textContent = pad(sec);
    });
  };

  tick();
  setInterval(tick, 1000);
}

function initResources() {
  const tabsWrap = $('#resource-tabs');
  if (tabsWrap) {
    tabsWrap.innerHTML = RESOURCE_CATEGORIES.map(
      (cat, idx) => `
      <button type="button" class="tab-btn ${idx === 0 ? 'active' : ''}" role="tab" aria-selected="${idx === 0}" data-res-cat="${cat.id}">
        ${escapeHtml(cat.label)}
      </button>`
    ).join('');

    $$('.tab-btn', tabsWrap).forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.tab-btn', tabsWrap).forEach((b) => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        state.resourceCategory = btn.dataset.resCat;
        renderResources();
      });
    });
  }
  renderResources();
}

function renderResources() {
  const grid = $('#resources-grid');
  if (!grid) return;

  const list = RESOURCES.filter((r) => state.resourceCategory === 'all' || r.type === state.resourceCategory);

  grid.innerHTML = list
    .map((r) => {
      const iconHtml =
        r.type === 'pyq' ? icons.fileText() : r.type === 'notes' ? icons.bookOpen() : icons.clipboard();
      return `
      <article class="resource-card glass glass-interactive">
        <div class="resource-head">
          <div class="resource-icon-wrap ${r.accent === 'amber' ? 'resource-icon-wrap--amber' : ''}">
            ${iconHtml}
          </div>
          <div>
            <span class="badge ${r.accent === 'amber' ? 'badge-amber' : 'badge-new'}">${escapeHtml(r.classTag)}</span>
            <h3 class="resource-title" style="margin-top:6px;">${escapeHtml(r.title)}</h3>
          </div>
        </div>
        <p class="resource-desc">${escapeHtml(r.description)}</p>
        <div class="resource-meta">
          <span>${escapeHtml(r.format)}</span>
          <span>${escapeHtml(r.size)}</span>
        </div>
        <div class="resource-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-res-preview="${escapeHtml(r.id)}">Preview</button>
          <button type="button" class="btn btn-primary btn-sm" data-res-download="${escapeHtml(r.id)}">${icons.download()} Study Brief</button>
        </div>
      </article>`;
    })
    .join('');

  $$('[data-res-preview]', grid).forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = RESOURCES.find((x) => x.id === btn.dataset.resPreview);
      if (r) openResourceModal(r);
    });
  });

  $$('[data-res-download]', grid).forEach((btn) => {
    btn.addEventListener('click', () => {
      const r = RESOURCES.find((x) => x.id === btn.dataset.resDownload);
      if (r) downloadResourceChecklist(r);
    });
  });
}

function downloadResourceChecklist(resource) {
  const content = [
    `JNV TIMES (jnvtimes.in) — Offline Study Brief`,
    `==============================================`,
    `Title   : ${resource.title}`,
    `Class   : ${resource.classTag}`,
    `Type    : ${resource.typeLabel}`,
    `Format  : ${resource.format}`,
    ``,
    `Overview:`,
    resource.description,
    ``,
    `Key Sections & Exam Checklist:`,
    ...resource.sections.map((s, i) => `  ${i + 1}. ${s}`),
    ``,
    `Note: Independent study companion by jnvtimes.in.`,
    `Always cross-check official syllabus notifications at https://navodaya.gov.in`
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${resource.id}-study-brief.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast(`Downloaded "${resource.classTag}" study brief`);
}

/* ---------- Modal System ---------- */
let lastFocusedEl = null;

function openModal({ badgesHtml = '', title, bodyHtml, actionsHtml = '' }) {
  const backdrop = $('#detail-modal');
  if (!backdrop) return;
  lastFocusedEl = document.activeElement;
  $('#modal-badges').innerHTML = badgesHtml;
  $('#modal-title').textContent = title;
  $('#modal-body').innerHTML = bodyHtml;
  $('#modal-actions').innerHTML = actionsHtml;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#modal-close')?.focus();
}

function closeModal() {
  const backdrop = $('#detail-modal');
  if (!backdrop || backdrop.hidden) return;
  backdrop.hidden = true;
  document.body.style.overflow = '';
  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

function openUpdateModal(u) {
  const saved = state.bookmarks.includes(u.id);
  openModal({
    badgesHtml: `<span class="badge ${priorityBadgeClass(u.priority)}">${escapeHtml(u.priorityLabel)}</span><span class="badge badge-neutral">${escapeHtml(u.categoryLabel)}</span>`,
    title: u.title,
    bodyHtml: `
      <div class="modal-info-grid">
        <div class="modal-info-box"><span>Reference ID</span><strong>${escapeHtml(u.refCode)}</strong></div>
        <div class="modal-info-box"><span>Published</span><strong>${escapeHtml(u.date)} · ${escapeHtml(u.readTime)}</strong></div>
      </div>
      <p>${escapeHtml(u.summary)}</p>
      <ul class="modal-list">${u.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
      <p style="font-size:0.82rem; color:var(--text-subtle); border-left:2px solid var(--cyan); padding-left:12px;">${escapeHtml(u.note)}</p>
    `,
    actionsHtml: `
      <a class="btn btn-primary btn-sm" href="${escapeHtml(u.officialPortal)}" target="_blank" rel="noopener noreferrer">Official Portal ${icons.external()}</a>
      <button type="button" class="btn btn-ghost btn-sm" id="modal-bm-btn">${icons.bookmark(saved)} ${saved ? 'Bookmarked' : 'Save Brief'}</button>
      <button type="button" class="btn btn-ghost btn-sm" id="modal-copy-ref">Copy Ref ID</button>
    `
  });

  $('#modal-bm-btn')?.addEventListener('click', (e) => {
    toggleBookmark(u.id);
    renderUpdates(false);
    const nowSaved = state.bookmarks.includes(u.id);
    e.currentTarget.innerHTML = `${icons.bookmark(nowSaved)} ${nowSaved ? 'Bookmarked' : 'Save Brief'}`;
  });
  $('#modal-copy-ref')?.addEventListener('click', () => copyText(u.refCode, 'Reference ID copied'));
}

function openSchoolModal(s) {
  openModal({
    badgesHtml: `<span class="badge badge-new">${escapeHtml(s.region)} Region</span><span class="badge badge-amber">Est. ${s.est}</span>`,
    title: s.name,
    bodyHtml: `
      <div class="modal-info-grid">
        <div class="modal-info-box"><span>District</span><strong>${escapeHtml(s.district)}</strong></div>
        <div class="modal-info-box"><span>State / UT</span><strong>${escapeHtml(s.state)}</strong></div>
        <div class="modal-info-box"><span>Streams</span><strong>${escapeHtml(s.streams)}</strong></div>
        <div class="modal-info-box"><span>Approx. Strength</span><strong>${escapeHtml(s.students)}</strong></div>
      </div>
      <div class="modal-info-box">
        <span>Migration &amp; Campus Profile</span>
        <strong>${escapeHtml(s.belt)} · ${escapeHtml(s.migration)}</strong>
      </div>
      <p style="font-size:0.86rem; color:var(--text-muted);">
        Standard four-house residential campus system: <strong>Aravali</strong> (Blue), <strong>Nilgiri</strong> (Green), <strong>Shivalik</strong> (Red), and <strong>Udaigiri</strong> (Yellow). Verify exact contact address and seat vacancies on the NVS Regional Office directory.
      </p>
    `,
    actionsHtml: `
      <a href="/directory/${encodeURIComponent(slugify(s.name))}" data-link class="btn btn-primary btn-sm" id="modal-open-school-page">Full Profile Page →</a>
      <a class="btn btn-ghost btn-sm" href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer">NVS Directory ${icons.external()}</a>
      <button type="button" class="btn btn-ghost btn-sm" id="modal-copy-school">Copy Info</button>
    `
  });

  $('#modal-open-school-page')?.addEventListener('click', () => closeModal());
  $('#modal-copy-school')?.addEventListener('click', () =>
    copyText(`${s.name} — ${s.district}, ${s.state} (${s.region} Region) · Est. ${s.est}`, 'Campus info copied')
  );
}

function openStoryModal(story) {
  openModal({
    badgesHtml: `<span class="badge ${story.badgeClass}">${escapeHtml(story.tag)}</span><span class="badge badge-neutral">${escapeHtml(story.readTime)}</span>`,
    title: story.title,
    bodyHtml: `
      <p style="font-size:0.82rem; color:var(--text-subtle);">By ${escapeHtml(story.author)}</p>
      ${story.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
      <ul class="modal-list">${story.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
    `,
    actionsHtml: `<button type="button" class="btn btn-primary btn-sm" id="modal-share-story">Share Story</button>`
  });

  $('#modal-share-story')?.addEventListener('click', () =>
    copyText(`${story.title} — Read on JNV Times (jnvtimes.in)`, 'Story link text copied')
  );
}

function openResourceModal(r) {
  openModal({
    badgesHtml: `<span class="badge ${r.accent === 'amber' ? 'badge-amber' : 'badge-new'}">${escapeHtml(r.classTag)}</span><span class="badge badge-neutral">${escapeHtml(r.typeLabel)}</span>`,
    title: r.title,
    bodyHtml: `
      <div class="modal-info-grid">
        <div class="modal-info-box"><span>Format</span><strong>${escapeHtml(r.format)}</strong></div>
        <div class="modal-info-box"><span>Mobile Size</span><strong>${escapeHtml(r.size)}</strong></div>
      </div>
      <p>${escapeHtml(r.description)}</p>
      <ul class="modal-list">${r.sections.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
    `,
    actionsHtml: `
      <button type="button" class="btn btn-primary btn-sm" id="modal-dl-res">${icons.download()} Download Study Brief</button>
      <a class="btn btn-ghost btn-sm" href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer">Official Syllabus ${icons.external()}</a>
    `
  });

  $('#modal-dl-res')?.addEventListener('click', () => downloadResourceChecklist(r));
}

function openBookmarksModal() {
  const existing = document.getElementById('reading-list-drawer');
  if (existing) existing.remove();

  const savedUpdates = LIVE_UPDATES.filter((u) => state.bookmarks.includes(u.id));
  const total = savedUpdates.length + state.noticeBookmarks.length + state.resourceBookmarks.length;

  const blocks = [];
  if (state.noticeBookmarks.length) {
    blocks.push(`<div class="search-group-title" style="padding-left:0;">Saved Notices (/updates)</div>`);
    state.noticeBookmarks.forEach((n) => {
      blocks.push(`
        <div class="modal-info-box" style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div style="min-width:0;"><span>${escapeHtml(n.meta)}</span><strong>${escapeHtml(n.title)}</strong></div>
          <a href="/updates/${encodeURIComponent(n.slug)}" data-link class="btn btn-ghost btn-sm" data-close-drawer>Open</a>
        </div>`);
    });
  }
  if (state.resourceBookmarks.length) {
    blocks.push(`<div class="search-group-title" style="padding-left:0;">Saved Study Resources (/resources)</div>`);
    state.resourceBookmarks.forEach((r) => {
      blocks.push(`
        <div class="modal-info-box" style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div style="min-width:0;"><span>${escapeHtml(r.meta)}</span><strong>${escapeHtml(r.title)}</strong></div>
          <a href="/resources" data-link class="btn btn-ghost btn-sm" data-close-drawer>Vault</a>
        </div>`);
    });
  }
  if (savedUpdates.length) {
    blocks.push(`<div class="search-group-title" style="padding-left:0;">Home Feed Briefs</div>`);
    savedUpdates.forEach((u) => {
      blocks.push(`
        <div class="modal-info-box" style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
          <div style="min-width:0;"><span>${escapeHtml(u.categoryLabel)} · ${escapeHtml(u.date)}</span><strong>${escapeHtml(u.title)}</strong></div>
          <button type="button" class="btn btn-ghost btn-sm" data-open-saved="${escapeHtml(u.id)}">Open</button>
        </div>`);
    });
  }

  const backdrop = document.createElement('div');
  backdrop.id = 'reading-list-drawer';
  backdrop.className = 'reading-drawer-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Saved Reading List');
  backdrop.innerHTML = `
    <aside class="reading-drawer">
      <div class="modal-head">
        <div>
          <span class="badge badge-amber" style="margin-bottom:6px;">Saved Reading List</span>
          <h2 class="modal-title">Reading List (${total})</h2>
        </div>
        <button type="button" class="icon-btn" id="drawer-close-btn" aria-label="Close reading list">×</button>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px; flex:1;">
        ${total
          ? blocks.join('')
          : `<p style="color:var(--text-muted); font-size:0.9rem;">No saved items yet. Tap the bookmark icon on any Notice, Exam Brief, or PYQ Resource to keep track of it locally.</p>`}
      </div>
      ${total ? `<button type="button" class="btn btn-ghost btn-sm" id="clear-bookmarks-btn" style="width:100%;">Clear Reading List</button>` : ''}
    </aside>`;
  document.body.appendChild(backdrop);
  document.body.style.overflow = 'hidden';

  const closeDrawer = () => {
    backdrop.remove();
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onEsc);
  };
  const onEsc = (e) => {
    if (e.key === 'Escape') closeDrawer();
  };

  document.addEventListener('keydown', onEsc);
  backdrop.querySelector('#drawer-close-btn')?.addEventListener('click', closeDrawer);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDrawer();
  });
  backdrop.querySelectorAll('[data-close-drawer]').forEach((el) => el.addEventListener('click', closeDrawer));
  backdrop.querySelectorAll('[data-open-saved]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = LIVE_UPDATES.find((u) => u.id === btn.dataset.openSaved);
      closeDrawer();
      if (item) openUpdateModal(item);
    });
  });
  backdrop.querySelector('#clear-bookmarks-btn')?.addEventListener('click', () => {
    state.bookmarks = [];
    state.noticeBookmarks = [];
    state.resourceBookmarks = [];
    saveBookmarks();
    renderUpdates(false);
    closeDrawer();
    showToast('Reading list cleared');
  });
}

function openDbStatusModal() {
  const mode = getDataSourceMode();
  const counts = getLocalCounts();
  const preview = getSeedPayloadJson().slice(0, 1200) + '\n...';

  openModal({
    badgesHtml: `<span class="badge ${mode === 'firestore' ? 'badge-verified' : 'badge-amber'}">${mode === 'firestore' ? 'Live Cloud Firestore' : 'Fallback Mock DB'}</span>`,
    title: 'Firestore Data Hub & Seed Script',
    bodyHtml: `
      <p style="font-size:0.88rem; color:var(--text-muted);">
        All 4 collections work immediately via local fallback storage. Add your Firebase keys in <code>js/services/firebase-config.js</code> to switch seamlessly to live Cloud Firestore REST API v1.
      </p>
      <div class="modal-info-grid">
        <div class="modal-info-box"><span>notices</span><strong class="tabular">${counts.notices} docs</strong></div>
        <div class="modal-info-box"><span>schools</span><strong class="tabular">${counts.schools} docs</strong></div>
        <div class="modal-info-box"><span>resources</span><strong class="tabular">${counts.resources} docs</strong></div>
        <div class="modal-info-box"><span>submissions</span><strong class="tabular">${counts.submissions} docs</strong></div>
      </div>
      <div class="code-preview">${escapeHtml(preview)}</div>
    `,
    actionsHtml: `
      <button type="button" class="btn btn-primary btn-sm" id="btn-seed-now">${mode === 'firestore' ? 'Push Seed to Firestore' : 'Reset & Seed Mock DB'}</button>
      <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-seed">Copy Seed JSON</button>
      <button type="button" class="btn btn-ghost btn-sm" id="btn-copy-cli">Copy CLI Command</button>
    `
  });

  $('#btn-seed-now')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    btn.textContent = 'Seeding…';
    try {
      const res = await seedDatabase({ pushToLive: mode === 'firestore' });
      showToast(
        res.mode === 'firestore'
          ? `Pushed ${res.pushed} docs to live Firestore!`
          : `Mock DB seeded (${res.counts.notices} notices, ${res.counts.schools} schools, ${res.counts.resources} resources)`
      );
      closeModal();
      if (router) router.navigate(router.current().path, { replace: true });
    } catch (err) {
      showToast('Seed failed — check Firebase rules & keys');
    } finally {
      btn.disabled = false;
    }
  });

  $('#btn-copy-seed')?.addEventListener('click', () => copyText(getSeedPayloadJson(), 'Full Seed JSON copied!'));
  $('#btn-copy-cli')?.addEventListener('click', () =>
    copyText('FIREBASE_PROJECT_ID=your-project FIREBASE_API_KEY=your-key node scripts/seed-firestore.mjs', 'CLI seed command copied!')
  );
}

function copyText(text, successMsg) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(successMsg),
      () => showToast(successMsg)
    );
  } else {
    showToast(successMsg);
  }
}

function initModalEvents() {
  const backdrop = $('#detail-modal');
  $('#modal-close')?.addEventListener('click', closeModal);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  $('#open-bookmarks-btn')?.addEventListener('click', openBookmarksModal);
  $('#open-db-modal-btn')?.addEventListener('click', openDbStatusModal);
  $('#footer-db-btn')?.addEventListener('click', openDbStatusModal);

  const dbPill = $('#open-db-modal-btn');
  const dbLabel = $('#db-pill-label');
  if (dbPill && dbLabel) {
    const live = getDataSourceMode() === 'firestore';
    dbPill.classList.toggle('live', live);
    dbLabel.textContent = live ? 'Firestore Live' : 'Mock DB';
  }

  $('#open-disclaimer-btn')?.addEventListener('click', () => {
    openModal({
      badgesHtml: `<span class="badge badge-neutral">Independent Platform</span>`,
      title: 'Editorial & Data Disclaimer',
      bodyHtml: `
        <p><strong>JNV Times (jnvtimes.in)</strong> is an independent student, alumni, and aspirant digital hub. It is <strong>not</strong> officially affiliated with, endorsed by, or operated by Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education.</p>
        <p>Live updates and featured campus profiles presented here serve as structured editorial summaries for fast mobile reading. For final admit cards, seat matrices, fee rules, and official circulars, always verify directly on <strong>navodaya.gov.in</strong> and <strong>cbse.gov.in</strong>.</p>
      `
    });
  });
}

/* ---------- Community CTA & Newsletter ---------- */
function initCommunity() {
  $$('.role-pills .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $$('.role-pills .chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      state.selectedRole = chip.dataset.role;
    });
  });

  const form = $('#newsletter-form');
  const emailInput = $('#newsletter-email');
  const statusEl = $('#newsletter-status');

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (emailInput?.value || '').trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!valid) {
      statusEl.textContent = 'Please enter a valid email address.';
      statusEl.className = 'form-status err';
      emailInput?.focus();
      return;
    }
    try {
      localStorage.setItem(STORAGE.newsletter, JSON.stringify({ email, role: state.selectedRole, at: Date.now() }));
    } catch {}
    statusEl.textContent = `Subscribed! Weekly ${state.selectedRole} digest will be ready for ${email}.`;
    statusEl.className = 'form-status ok';
    emailInput.value = '';
    showToast('Welcome to the JNV Times Digest!');
  });

  $('#whatsapp-join-btn')?.addEventListener('click', () => {
    openModal({
      badgesHtml: `<span class="badge badge-amber">WhatsApp Broadcast</span><span class="badge badge-verified">Zero Spam</span>`,
      title: 'JNV Times Official WhatsApp Channel',
      bodyHtml: `
        <p>Get instant mobile-light alerts for:</p>
        <ul class="modal-list">
          <li>JNVST Class 6 Admit Cards &amp; Result flash links</li>
          <li>Class 9 &amp; 11 Lateral Entry seat-matrix alerts</li>
          <li>CBSE Class X &amp; XII exam schedules &amp; toppers</li>
          <li>Weekly curated PYQ packs &amp; alumni mentorship slots</li>
        </ul>
        <div class="modal-info-box"><span>Channel Handle</span><strong>whatsapp.com/channel/jnvtimes-in (preview)</strong></div>
      `,
      actionsHtml: `<button type="button" class="btn btn-amber btn-sm" id="copy-wa-link">Copy Channel Link</button>`
    });
    $('#copy-wa-link')?.addEventListener('click', () =>
      copyText('https://whatsapp.com/channel/jnvtimes-in', 'Channel link copied to clipboard')
    );
  });

  $('#share-hub-btn')?.addEventListener('click', () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'JNV Times — The Pulse of Every Navodayan',
          text: 'Check out jnvtimes.in for JNVST updates, 650+ JNV explorer, CBSE results & PYQs.',
          url: window.location.href
        })
        .catch(() => {});
    } else {
      copyText('https://jnvtimes.in — The Pulse of Every Navodayan', 'jnvtimes.in link copied!');
    }
  });
}

/* ---------- Scroll Reveal & Back To Top ---------- */
function initScrollUX() {
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  const backTop = $('#back-top-btn');
  if (backTop) {
    window.addEventListener(
      'scroll',
      () => {
        backTop.classList.toggle('visible', window.scrollY > 460);
      },
      { passive: true }
    );
    backTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

/* ---------- Boot & SPA Route Mounting ---------- */
function syncNavActive(routeName) {
  const mapped =
    routeName === 'school-detail' ? 'directory' : routeName === 'update-detail' ? 'updates' : routeName;
  $$('[data-nav]').forEach((el) => {
    const on = el.dataset.nav === mapped;
    el.classList.toggle('active', on);
    if (on) el.setAttribute('aria-current', 'page');
    else el.removeAttribute('aria-current');
  });
  const drawer = $('#mobile-drawer');
  const menuBtn = $('#mobile-menu-btn');
  if (drawer?.classList.contains('open')) {
    drawer.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initMobileNav();

  // Bilingual EN | हिं instant toggle (zero page reload)
  let currentLang = applyLanguage(getSavedLang());
  $('#lang-toggle')?.addEventListener('click', () => {
    currentLang = applyLanguage(currentLang === 'en' ? 'hi' : 'en');
    showToast(currentLang === 'hi' ? 'भाषा बदली गई: हिन्दी' : 'Language switched: English');
  });

  // Live Offline Banner + PWA Service Worker registration
  const offlineBanner = $('#offline-banner');
  const syncOnline = () => {
    if (offlineBanner) offlineBanner.hidden = navigator.onLine;
  };
  syncOnline();
  window.addEventListener('online', syncOnline);
  window.addEventListener('offline', syncOnline);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }

  // Dismissible floating WhatsApp Channel invite card
  const waCard = $('#wa-float-card');
  if (waCard) {
    let dismissed = false;
    try {
      dismissed = localStorage.getItem('jnvtimes-wa-dismissed') === '1';
    } catch {}
    if (!dismissed) {
      setTimeout(() => {
        waCard.hidden = false;
      }, 1800);
    }
    $('#wa-float-close')?.addEventListener('click', () => {
      waCard.hidden = true;
      try {
        localStorage.setItem('jnvtimes-wa-dismissed', '1');
      } catch {}
    });
    $('#wa-float-join')?.addEventListener('click', () => {
      $('#whatsapp-join-btn')?.click();
    });
  }

  updateBookmarkBadge();
  renderTicker();
  initGlobalSearch();
  initUpdateTabs();
  renderUpdates(true, 420);
  initExplorer();
  initSpotlight();
  initCountdowns();
  initResources();
  initModalEvents();
  initCommunity();
  initScrollUX();

  const homeView = $('#home-view');
  const routeView = $('#route-view');
  const pageCtx = {
    showToast,
    openModal,
    closeModal,
    isResourceBookmarked,
    toggleResourceBookmark,
    isNoticeBookmarked,
    toggleNoticeBookmark,
    navigate: (to, opts) => router?.navigate(to, opts)
  };

  router = createRouter((route) => {
    unmountTracker();
    syncNavActive(route.name);

    if (route.name === 'home') {
      homeView.hidden = false;
      routeView.hidden = true;
      routeView.innerHTML = '';
      setPageSEO({ path: '/' });
      return;
    }

    homeView.hidden = true;
    routeView.hidden = false;

    if (route.name === 'tracker') {
      renderTracker(routeView, pageCtx);
    } else if (route.name === 'resources') {
      renderResourcesPage(routeView, pageCtx);
    } else if (route.name === 'directory') {
      renderDirectoryPage(routeView, pageCtx);
    } else if (route.name === 'school-detail') {
      renderSchoolDetailPage(routeView, route.params.slug, pageCtx);
    } else if (route.name === 'updates') {
      renderUpdatesPage(routeView, pageCtx);
    } else if (route.name === 'update-detail') {
      renderUpdateDetailPage(routeView, route.params.slug, pageCtx);
    } else if (route.name === 'contribute') {
      renderContributePage(routeView, pageCtx);
    } else if (route.name === 'quiz') {
      renderQuizPage(routeView, pageCtx);
    } else if (route.name === 'alumni') {
      renderAlumniPage(routeView, pageCtx);
    } else if (route.name === 'admin-login') {
      renderAdminLoginPage(routeView, pageCtx);
    } else if (route.name === 'admin-seed') {
      renderAdminSeedPage(routeView, pageCtx);
    } else if (route.name === 'admin-backup') {
      renderAdminBackupPage(routeView, pageCtx);
    } else if (route.name === 'admin-status') {
      renderAdminStatusPage(routeView, pageCtx);
    } else if (route.name === 'admin') {
      renderAdminDashboardPage(routeView, pageCtx);
    } else if (route.name === 'about' || route.name === 'contact' || route.name === 'privacy' || route.name === 'disclaimer') {
      renderTrustPage(routeView, route.name);
    }
  });

  router.start();
  palette = initCommandPalette({ navigate: (to, opts) => router.navigate(to, opts) });
});
