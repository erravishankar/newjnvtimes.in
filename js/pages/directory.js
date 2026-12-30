/* ==========================================================================
   /directory & /directory/[slug] — Navodaya Explorer & SEO School Profiles
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { NVS_REGIONS, ALL_STATES, STATE_TOTALS, TOTAL_OPERATIONAL_JNVS } from '../data/jnvs.js';
import { getSchools, getSchoolBySlug, getSubmissions, getDataSourceMode } from '../services/firestore.js';
import { icons } from '../icons.js';
import { whatsappShareUrl, renderAdSlot, renderEmptyState } from '../components/share.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function skeletonCards() {
  return Array.from({ length: 6 })
    .map(
      () => `
      <div class="glass skeleton-card" aria-hidden="true">
        <div class="skeleton sk-title"></div>
        <div class="skeleton sk-line"></div>
        <div class="skeleton sk-foot"></div>
      </div>`
    )
    .join('');
}

export function renderDirectoryPage(container, ctx) {
  setPageSEO({
    title: 'Navodaya Explorer — 648+ JNVs Directory by Region & State',
    description: 'Search and browse Jawahar Navodaya Vidyalaya campuses across all 8 NVS regions (Patna, Lucknow, Bhopal, Chandigarh, Hyderabad, Jaipur, Pune, Shillong) and 35 States/UTs.',
    path: '/directory'
  });

  const filters = { region: 'All', state: 'All', query: '' };
  let view = 'grid';

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>Navodaya Explorer</span>
        </nav>

        <header class="page-hero">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
            <span class="section-eyebrow" style="margin:0;">Firestore Collection: schools</span>
            <span class="badge ${getDataSourceMode() === 'firestore' ? 'badge-verified' : 'badge-amber'}">
              ${TOTAL_OPERATIONAL_JNVS} Indexed · 8 Regions
            </span>
          </div>
          <h1 class="page-title">Navodaya <span class="text-gradient">Explorer</span></h1>
          <p class="page-subtitle">
            Browse Jawahar Navodaya Vidyalaya profiles across Patna, Lucknow, Bhopal, Chandigarh, Hyderabad, Jaipur, Pune, and Shillong regions. Open any campus for its dedicated SEO-friendly profile page.
          </p>
        </header>

        <!-- Quick Region Pills -->
        <div class="tabs-scroll" role="group" aria-label="Filter by NVS Region" id="dir-region-pills" style="margin-bottom:16px;">
          <button type="button" class="tab-btn active" data-dir-region="All">All 8 Regions</button>
          ${NVS_REGIONS.map((r) => `<button type="button" class="tab-btn" data-dir-region="${escapeHtml(r.id)}">${escapeHtml(r.label)} (${r.count})</button>`).join('')}
        </div>

        <div class="explorer-filters glass" style="grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));">
          <div class="field">
            <label for="dir-search" class="field-label">Search School or District</label>
            <input type="search" id="dir-search" class="control-input" placeholder="e.g. Jaipur, Ernakulam, Leh…" />
          </div>
          <div class="field">
            <label for="dir-state" class="field-label">State / UT</label>
            <select id="dir-state" class="control-select">
              <option value="All">All States &amp; UTs</option>
              ${ALL_STATES.map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(st)} (${STATE_TOTALS[st]})</option>`).join('')}
            </select>
          </div>
          <div class="field" style="justify-content:flex-end;">
            <button type="button" class="btn btn-ghost" id="dir-reset" style="height:42px;">Reset Filters</button>
          </div>
        </div>

        <div class="explorer-toolbar">
          <span id="dir-count" aria-live="polite">Loading campuses…</span>
          <div class="view-toggle" role="group" aria-label="View layout">
            <button type="button" class="active" data-dir-view="grid" aria-pressed="true">Grid</button>
            <button type="button" data-dir-view="table" aria-pressed="false">Table</button>
          </div>
        </div>

        <div id="dir-tn-note" class="policy-note glass" hidden>
          <strong>Tamil Nadu Context:</strong> Tamil Nadu currently has <strong>0 operational Jawahar Navodaya Vidyalayas</strong> under long-standing state policy regarding the three-language formula. Browse neighboring <strong>Puducherry (4)</strong>, <strong>Kerala (14)</strong>, <strong>Karnataka (31)</strong>, or <strong>Andhra Pradesh (15)</strong>.
        </div>

        <div id="dir-results" aria-live="polite"><div class="schools-grid">${skeletonCards()}</div></div>
      </div>
    </div>
  `;

  const resultsEl = container.querySelector('#dir-results');
  const countEl = container.querySelector('#dir-count');
  const stateSel = container.querySelector('#dir-state');
  const tnNote = container.querySelector('#dir-tn-note');

  const syncStates = () => {
    const allowed =
      filters.region === 'All'
        ? ALL_STATES
        : ALL_STATES.filter((st) => NVS_REGIONS.find((r) => r.id === filters.region)?.states.includes(st));
    stateSel.innerHTML =
      `<option value="All">${filters.region === 'All' ? 'All States & UTs' : `All in ${filters.region}`}</option>` +
      allowed.map((st) => `<option value="${escapeHtml(st)}">${escapeHtml(st)} (${STATE_TOTALS[st]})</option>`).join('');
    stateSel.value = allowed.includes(filters.state) ? filters.state : 'All';
    filters.state = stateSel.value;
  };

  let reqId = 0;
  const load = async (withSkeleton = false) => {
    const myReq = ++reqId;
    if (withSkeleton) resultsEl.innerHTML = `<div class="schools-grid">${skeletonCards()}</div>`;
    const rows = await getSchools(filters);
    if (myReq !== reqId) return;

    tnNote.hidden = filters.state !== 'Tamil Nadu';
    countEl.textContent = `Showing ${rows.length} featured school profile${rows.length === 1 ? '' : 's'} with full detail pages.`;

    if (!rows.length) {
      resultsEl.innerHTML = renderEmptyState({
        title: 'No JNV campuses found',
        desc: 'Check the spelling or reset your Region / State filters to browse all 648+ indexed Vidyalayas.',
        buttonId: 'dir-empty-reset',
        buttonLabel: 'Reset Directory Filters'
      });
      resultsEl.querySelector('#dir-empty-reset')?.addEventListener('click', () => {
        container.querySelector('#dir-reset')?.click();
      });
      return;
    }

    if (view === 'table') {
      resultsEl.innerHTML = `
        <div class="table-wrap glass">
          <table class="schools-table">
            <thead>
              <tr><th>School</th><th>District</th><th>State</th><th>Region</th><th>Est.</th><th></th></tr>
            </thead>
            <tbody>
              ${rows
                .map(
                  (s) => `
                <tr>
                  <td><strong>${escapeHtml(s.name)}</strong></td>
                  <td>${escapeHtml(s.district)}</td>
                  <td>${escapeHtml(s.state)}</td>
                  <td><span class="badge badge-new">${escapeHtml(s.region)}</span></td>
                  <td class="tabular">${s.establishedYear}</td>
                  <td><a href="/directory/${encodeURIComponent(s.slug)}" data-link class="update-action">Open Profile →</a></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>`;
    } else {
      resultsEl.innerHTML = `
        <div class="schools-grid">
          ${rows
            .map(
              (s) => `
            <a href="/directory/${encodeURIComponent(s.slug)}" data-link class="school-card glass glass-interactive">
              <div class="school-head">
                <div>
                  <h2 class="school-name">${escapeHtml(s.name)}</h2>
                  <div class="school-loc">${icons.mapPin()} <span style="vertical-align:middle">${escapeHtml(s.district)}, ${escapeHtml(s.state)}</span></div>
                </div>
                <span class="badge badge-new">${escapeHtml(s.region)}</span>
              </div>
              <p style="font-size:0.84rem; color:var(--text-muted); line-height:1.5; flex:1;">${escapeHtml(s.summary.slice(0, 125))}…</p>
              <div class="school-foot">
                <span>Est. ${s.establishedYear}</span>
                <span>View Profile →</span>
              </div>
            </a>`
            )
            .join('')}
        </div>`;
    }
  };

  container.querySelectorAll('[data-dir-region]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-dir-region]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filters.region = btn.dataset.dirRegion;
      filters.state = 'All';
      syncStates();
      load(true);
    });
  });

  stateSel.addEventListener('change', (e) => {
    filters.state = e.target.value;
    load(true);
  });

  container.querySelector('#dir-search').addEventListener('input', (e) => {
    filters.query = e.target.value;
    load(false);
  });

  container.querySelector('#dir-reset').addEventListener('click', () => {
    filters.region = 'All';
    filters.state = 'All';
    filters.query = '';
    container.querySelector('#dir-search').value = '';
    container.querySelectorAll('[data-dir-region]').forEach((b, i) => b.classList.toggle('active', i === 0));
    syncStates();
    load(true);
    ctx.showToast('Directory filters reset');
  });

  container.querySelectorAll('[data-dir-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      view = btn.dataset.dirView;
      container.querySelectorAll('[data-dir-view]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      load(false);
    });
  });

  load(false);
}

export async function renderSchoolDetailPage(container, slug, ctx) {
  container.innerHTML = `<div class="page-shell"><div class="container">${skeletonCards()}</div></div>`;

  const school = await getSchoolBySlug(slug);
  if (!school) {
    setPageSEO({ title: 'School Not Found', path: `/directory/${slug}` });
    container.innerHTML = `
      <div class="page-shell">
        <div class="container">
          <div class="empty-state glass">
            <h1 class="section-title">Vidyalaya Profile Not Found</h1>
            <p style="margin:12px 0 20px;">We couldn't locate a campus profile for <code>${escapeHtml(slug)}</code>.</p>
            <a href="/directory" data-link class="btn btn-primary">Back to Navodaya Explorer</a>
          </div>
        </div>
      </div>`;
    return;
  }

  setPageSEO({
    title: `${school.name} (${school.district}, ${school.state}) — JNV Profile`,
    description: school.summary,
    path: `/directory/${school.slug}`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'EducationalOrganization',
      name: school.name,
      description: school.summary,
      url: `https://jnvtimes.in/directory/${school.slug}`,
      foundingDate: String(school.establishedYear),
      sameAs: school.website,
      address: {
        '@type': 'PostalAddress',
        addressLocality: school.district,
        addressRegion: school.state,
        addressCountry: 'IN'
      }
    }
  });

  const sameRegion = (await getSchools({ region: school.region }))
    .filter((s) => s.slug !== school.slug)
    .slice(0, 3);

  let alumniTips = [];
  try {
    const subs = await getSubmissions();
    const targetName = school.name.toLowerCase();
    alumniTips = subs.filter(
      (x) =>
        x.status === 'approved' &&
        String(x.schoolName || '').toLowerCase().includes(targetName)
    );
  } catch {
    alumniTips = [];
  }

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <a href="/directory" data-link>Directory</a>
          <span aria-hidden="true">/</span>
          <span>${escapeHtml(school.name)}</span>
        </nav>

        <div class="detail-hero-banner">
          <img src="${school.imageUrl}" alt="${escapeHtml(school.name)} banner" width="800" height="320" />
        </div>

        <div class="detail-layout">
          <article class="article-body glass">
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <span class="badge badge-new">${escapeHtml(school.region)} Region</span>
              <span class="badge badge-amber">Est. ${school.establishedYear}</span>
              <span class="badge badge-verified">CBSE Residential</span>
            </div>
            <h1 class="page-title">${escapeHtml(school.name)}</h1>
            <p>${escapeHtml(school.summary)}</p>
            <p>
              As part of the nationwide Jawahar Navodaya Vidyalaya network, campus life follows the four-house residential model—<strong>Aravali</strong> (Blue), <strong>Nilgiri</strong> (Green), <strong>Shivalik</strong> (Red), and <strong>Udaigiri</strong> (Yellow)—combining academics, evening sports, supervised study hours, and national integration through the Class IX migration scheme.
            </p>
            <div class="house-pills" aria-label="Four houses">
              <div class="house-pill house-aravali"><strong>Aravali</strong>Blue House</div>
              <div class="house-pill house-nilgiri"><strong>Nilgiri</strong>Green House</div>
              <div class="house-pill house-shivalik"><strong>Shivalik</strong>Red House</div>
              <div class="house-pill house-udaigiri"><strong>Udaigiri</strong>Yellow House</div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; padding-top:8px;">
              <a href="${escapeHtml(school.website)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Official NVS Link ${icons.external()}</a>
              <a href="${whatsappShareUrl(`${school.name} (${school.district}, ${school.state}) — JNV Times`, `${window.location.origin}/directory/${school.slug}`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp btn-sm">Share on WhatsApp</a>
              <button type="button" class="btn btn-ghost btn-sm" id="copy-school-url">Copy Link</button>
              <a href="/contribute" data-link class="btn btn-ghost btn-sm">Submit Campus Update</a>
            </div>
            ${renderAdSlot('school-profile-infeed', 'in-feed')}

            <section style="padding-top:12px; border-top:1px solid var(--border-subtle);" aria-labelledby="tips-heading">
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:12px;">
                <h2 id="tips-heading" class="panel-title">Tips from Seniors &amp; Alumni</h2>
                <a href="/contribute" data-link class="btn btn-ghost btn-sm no-print">+ Share a Tip</a>
              </div>
              ${
                alumniTips.length
                  ? `<div style="display:flex; flex-direction:column; gap:10px;">
                      ${alumniTips
                        .map(
                          (t) => `
                        <div class="submission-item">
                          <div class="submission-meta">
                            <span class="badge badge-verified">Verified ${escapeHtml(t.role)}</span>
                            <span>${escapeHtml(t.name)}</span>
                          </div>
                          <h4>${escapeHtml(t.title)}</h4>
                          <p>${escapeHtml(t.message)}</p>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : `<div class="modal-info-box" style="color:var(--text-muted); font-size:0.88rem;">
                      No approved senior tips for <strong>${escapeHtml(school.name)}</strong> yet. Are you a student or alumnus? <a href="/contribute" data-link style="color:var(--cyan-text); font-weight:600;">Share your campus advice →</a>
                    </div>`
              }
            </section>
          </article>

          <aside class="sidebar-stack">
            <div class="panel-card glass">
              <h2 class="panel-title">Campus Snapshot</h2>
              <div class="info-kv-list">
                <div class="info-kv"><span>District</span><strong>${escapeHtml(school.district)}</strong></div>
                <div class="info-kv"><span>State / UT</span><strong>${escapeHtml(school.state)}</strong></div>
                <div class="info-kv"><span>NVS Region</span><strong>${escapeHtml(school.region)} RO</strong></div>
                <div class="info-kv"><span>Established</span><strong class="tabular">${school.establishedYear}</strong></div>
                <div class="info-kv"><span>Profile Slug</span><strong style="font-family:var(--font-mono); font-size:0.78rem;">${escapeHtml(school.slug)}</strong></div>
              </div>
            </div>

            <div class="panel-card glass">
              <h2 class="panel-title">Quick Actions</h2>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <a href="/tracker" data-link class="btn btn-amber btn-sm">Check JNVST Eligibility</a>
                <a href="/resources" data-link class="btn btn-ghost btn-sm">Download Class 6–12 PYQs</a>
                <a href="/directory" data-link class="btn btn-ghost btn-sm">← Back to Directory</a>
              </div>
            </div>
          </aside>
        </div>

        ${
          sameRegion.length
            ? `
        <section style="margin-top:34px;" aria-labelledby="nearby-heading">
          <h2 id="nearby-heading" class="section-title" style="font-size:1.45rem; margin-bottom:16px;">More JNVs in ${escapeHtml(school.region)} Region</h2>
          <div class="schools-grid">
            ${sameRegion
              .map(
                (s) => `
              <a href="/directory/${encodeURIComponent(s.slug)}" data-link class="school-card glass glass-interactive">
                <div class="school-head">
                  <div>
                    <div class="school-name">${escapeHtml(s.name)}</div>
                    <div class="school-loc">${icons.mapPin()} ${escapeHtml(s.district)}, ${escapeHtml(s.state)}</div>
                  </div>
                  <span class="badge badge-new">${escapeHtml(s.region)}</span>
                </div>
                <div class="school-foot"><span>Est. ${s.establishedYear}</span><span>View Profile →</span></div>
              </a>`
              )
              .join('')}
          </div>
        </section>`
            : ''
        }
      </div>
    </div>
  `;

  container.querySelector('#copy-school-url')?.addEventListener('click', () => {
    const url = `${window.location.origin}/directory/${school.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    ctx.showToast('School profile URL copied!');
  });
}
