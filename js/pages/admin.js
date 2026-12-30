/* ==========================================================================
   /admin/login & /admin — Protected Admin Dashboard
   - Email/Password Firebase Auth guard protecting all /admin routes
   - Full CRUD for Notices (add/edit/pin/delete), Resources (with Storage PDF
     upload), JNV Schools, and Submissions Review Queue (approve/reject)
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import {
  getAdminSession,
  isAdminAuthenticated,
  signInAdmin,
  signOutAdmin
} from '../services/admin-auth.js';
import { getActiveFirebaseConfig } from '../services/firebase-config.js';
import { extractGoogleDriveId, toDirectDownloadUrl, detectFileSource } from '../services/file-utils.js';
import {
  getNotices,
  upsertNotice,
  togglePinNotice,
  deleteNotice,
  getResources,
  upsertResource,
  deleteResource,
  getSchools,
  upsertSchool,
  deleteSchool,
  getSubmissions,
  updateSubmissionStatus,
  deleteSubmission,
  seedInitialDataIdempotent,
  exportAllCollectionsBackup,
  validateBackupPayload,
  restoreCollectionsFromBackup
} from '../services/firestore.js';
import {
  INITIAL_SEED_NOTICES,
  INITIAL_SEED_SCHOOLS,
  INITIAL_SEED_RESOURCES,
  INITIAL_SEED_QUIZZES,
  INITIAL_SEED_ALUMNI
} from '../services/initial-seed.js';
import { NVS_REGIONS } from '../data/jnvs.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso || '';
  }
}

/* ---------- /admin/login ---------- */
export function renderAdminLoginPage(container, ctx) {
  if (isAdminAuthenticated()) {
    ctx.navigate('/admin', { replace: true });
    return;
  }

  const cfg = getActiveFirebaseConfig();
  setPageSEO({
    title: 'Admin Login',
    description: 'Protected administrator sign-in for JNV Times (jnvtimes.in).',
    path: '/admin/login'
  });

  container.innerHTML = `
    <div class="page-shell">
      <div class="container" style="max-width:480px;">
        <div class="panel-card glass" style="padding:32px; gap:20px;">
          <div>
            <span class="badge ${cfg.isConfigured ? 'badge-verified' : 'badge-amber'}">
              ${cfg.isConfigured ? 'Firebase Email/Password Auth' : 'Demo Admin Preview Mode'}
            </span>
            <h1 class="page-title" style="font-size:1.85rem; margin-top:12px;">Admin <span class="text-gradient">Console Login</span></h1>
            <p class="panel-desc" style="margin-top:6px;">
              ${cfg.isConfigured
                ? 'Sign in with your Firebase admin account (requires <code>admin: true</code> custom claim for write rules).'
                : 'Firebase keys are not set yet. Enter any valid email and 6+ character password to preview the protected CRUD dashboard locally.'}
            </p>
          </div>

          <form id="admin-login-form" class="calc-form" novalidate>
            <div class="field">
              <label for="admin-email" class="field-label">Admin Email</label>
              <input type="email" id="admin-email" class="control-input" placeholder="admin@jnvtimes.in" required autocomplete="username" />
            </div>
            <div class="field">
              <label for="admin-password" class="field-label">Password</label>
              <input type="password" id="admin-password" class="control-input" placeholder="••••••••" required minlength="6" autocomplete="current-password" />
            </div>
            <button type="submit" class="btn btn-primary" id="admin-login-btn" style="width:100%;">Sign In to Dashboard</button>
            <div class="form-status" id="admin-login-status" role="alert" aria-live="polite"></div>
          </form>

          <a href="/" data-link class="btn btn-ghost btn-sm" style="width:fit-content;">← Back to Public Site</a>
        </div>
      </div>
    </div>
  `;

  const form = container.querySelector('#admin-login-form');
  const statusEl = container.querySelector('#admin-login-status');
  const btn = container.querySelector('#admin-login-btn');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = container.querySelector('#admin-email').value.trim();
    const password = container.querySelector('#admin-password').value;

    btn.disabled = true;
    btn.textContent = 'Signing in…';
    statusEl.textContent = '';

    try {
      await signInAdmin(email, password);
      ctx.showToast('Signed in to JNV Times Admin');
      ctx.navigate('/admin', { replace: true });
    } catch (err) {
      statusEl.className = 'form-status err';
      statusEl.textContent = err?.message || 'Sign-in failed.';
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In to Dashboard';
    }
  });
}

/* ---------- /admin (Protected Dashboard) ---------- */
export function renderAdminDashboardPage(container, ctx) {
  if (!isAdminAuthenticated()) {
    ctx.navigate('/admin/login', { replace: true });
    return;
  }

  const session = getAdminSession();
  setPageSEO({
    title: 'Admin Dashboard',
    description: 'Manage notices, resources, JNV schools, and campus news submissions.',
    path: '/admin'
  });

  let activeTab = 'notices';
  let subFilter = 'all';
  let editingNotice = null;
  let editingResource = null;
  let editingSchool = null;
  let schoolSearch = '';

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <div class="section-header" style="margin-bottom:20px;">
          <div>
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:6px;">
              <span class="badge ${session.mode === 'firebase' ? 'badge-verified' : 'badge-amber'}">
                ${session.mode === 'firebase' ? 'Firebase Authenticated' : 'Demo Admin Preview'}
              </span>
              <span style="font-size:0.78rem; color:var(--text-subtle); font-family:var(--font-mono);">${esc(session.email)}</span>
            </div>
            <h1 class="page-title" style="font-size:clamp(1.6rem,3vw,2.25rem);">JNV Times <span class="text-gradient">Admin Console</span></h1>
          </div>
          <div class="section-head-actions">
            <a href="/admin/status" data-link class="btn btn-ghost btn-sm">Launch Status</a>
            <a href="/admin/seed" data-link class="btn btn-primary btn-sm">Seed Initial Data</a>
            <a href="/admin/backup" data-link class="btn btn-ghost btn-sm">Backup &amp; Export</a>
            <a href="/" data-link class="btn btn-ghost btn-sm">View Public Site</a>
            <button type="button" class="btn btn-amber btn-sm" id="admin-logout-btn">Sign Out</button>
          </div>
        </div>

        <!-- Admin KPIs -->
        <div class="hero-stats" style="max-width:none; margin:0 0 22px;">
          <div class="stat-tile glass">
            <span class="stat-value stat-value--cyan tabular" id="adm-kpi-notices">-</span>
            <span class="stat-label">Notices</span>
          </div>
          <div class="stat-tile glass">
            <span class="stat-value tabular" id="adm-kpi-resources">-</span>
            <span class="stat-label">Study Resources</span>
          </div>
          <div class="stat-tile glass">
            <span class="stat-value tabular" id="adm-kpi-schools">-</span>
            <span class="stat-label">JNV Schools</span>
          </div>
          <div class="stat-tile glass">
            <span class="stat-value stat-value--amber tabular" id="adm-kpi-pending">-</span>
            <span class="stat-label">Pending Reviews</span>
          </div>
        </div>

        <!-- Launch Status Quick Bar -->
        <div class="panel-card glass" style="padding:16px 20px; margin-bottom:20px; flex-direction:row; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px; font-size:0.84rem;">
            <span class="badge ${session.mode === 'firebase' ? 'badge-verified' : 'badge-amber'}">
              Auth: ${esc(session.email)}
            </span>
            <span style="color:var(--text-muted);">Quick Launch Links:</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            <a href="/updates" data-link class="chip">/updates</a>
            <a href="/resources" data-link class="chip">/resources</a>
            <a href="/directory" data-link class="chip">/directory</a>
            <a href="/feed.xml" target="_blank" rel="noopener noreferrer" class="chip">/feed.xml ↗</a>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" class="chip">/sitemap.xml ↗</a>
          </div>
        </div>

        <!-- Tabs -->
        <div class="tabs-scroll" role="tablist" aria-label="Admin management tabs" id="adm-tabs" style="margin-bottom:20px;">
          <button type="button" class="tab-btn active" role="tab" aria-selected="true" data-adm-tab="notices">Notices</button>
          <button type="button" class="tab-btn" role="tab" aria-selected="false" data-adm-tab="resources">Resources (PDF Links)</button>
          <button type="button" class="tab-btn" role="tab" aria-selected="false" data-adm-tab="schools">JNV Schools</button>
          <button type="button" class="tab-btn" role="tab" aria-selected="false" data-adm-tab="submissions">Review Queue</button>
        </div>

        <div id="adm-panel" aria-live="polite"></div>
      </div>
    </div>
  `;

  container.querySelector('#admin-logout-btn').addEventListener('click', () => {
    signOutAdmin();
    ctx.showToast('Signed out');
    ctx.navigate('/admin/login', { replace: true });
  });

  const panel = container.querySelector('#adm-panel');

  const refreshKpis = async () => {
    const [n, r, s, sub] = await Promise.all([
      getNotices(),
      getResources(),
      getSchools(),
      getSubmissions()
    ]);
    container.querySelector('#adm-kpi-notices').textContent = String(n.length);
    container.querySelector('#adm-kpi-resources').textContent = String(r.length);
    container.querySelector('#adm-kpi-schools').textContent = String(s.length);
    container.querySelector('#adm-kpi-pending').textContent = String(sub.filter((x) => x.status === 'pending').length);
    return { n, r, s, sub };
  };

  /* --- Tab 1: Notices CRUD --- */
  const renderNoticesTab = async () => {
    const { n: notices } = await refreshKpis();
    const e = editingNotice;
    panel.innerHTML = `
      <div class="admin-grid">
        <section class="panel-card glass">
          <h2 class="panel-title">${e ? 'Edit Notice' : 'Add New Notice'}</h2>
          <form id="adm-notice-form" class="calc-form">
            <div class="field">
              <label class="field-label" for="an-title">Title</label>
              <input id="an-title" class="control-input" required value="${esc(e?.title)}" placeholder="Notice headline" />
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="an-category">Category</label>
                <select id="an-category" class="control-select">
                  ${['Admissions', 'Results', 'Vacancies/Jobs', 'Campus News'].map((c) => `<option value="${c}" ${e?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="an-priority">Priority</label>
                <select id="an-priority" class="control-select">
                  ${['Urgent', 'New', 'Verified'].map((p) => `<option value="${p}" ${e?.priority === p ? 'selected' : ''}>${p}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="an-summary">Summary</label>
              <input id="an-summary" class="control-input" required value="${esc(e?.summary)}" placeholder="Short 1-sentence summary" />
            </div>
            <div class="field">
              <label class="field-label" for="an-content">Full Content</label>
              <textarea id="an-content" class="control-textarea" required placeholder="Detailed notice paragraphs…">${esc(e?.content)}</textarea>
            </div>
            <div class="field">
              <label class="field-label" for="an-pdf">Direct PDF HTTPS URL (Google Drive, Cloudinary, GitHub)</label>
              <input id="an-pdf" class="control-input" value="${esc(e?.pdfUrl || '#generated-pdf')}" placeholder="https://drive.google.com/file/d/.../view" />
              <small id="an-pdf-hint" style="font-size:0.74rem; color:var(--text-muted); margin-top:4px;">Spark-plan friendly: Google Drive share links auto-convert to direct PDF downloads.</small>
            </div>
            <label class="check-row" style="padding:10px 12px;">
              <input type="checkbox" id="an-pin" ${e?.isPinned ? 'checked' : ''} />
              <span><strong>Pin to top of Notice Alert Hub</strong></span>
            </label>
            <div style="display:flex; gap:8px;">
              <button type="submit" class="btn btn-primary btn-sm">${e ? 'Save Changes' : 'Publish Notice'}</button>
              ${e ? `<button type="button" class="btn btn-ghost btn-sm" id="an-cancel">Cancel</button>` : ''}
            </div>
          </form>
        </section>

        <section class="panel-card glass">
          <h2 class="panel-title">All Notices (${notices.length})</h2>
          <div class="admin-list">
            ${notices
              .map(
                (item) => `
              <div class="admin-row">
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                    ${item.isPinned ? '<span class="badge badge-amber">Pinned</span>' : ''}
                    <span class="badge badge-neutral">${esc(item.category)}</span>
                    <span class="badge ${item.priority === 'Urgent' ? 'badge-urgent' : item.priority === 'Verified' ? 'badge-verified' : 'badge-new'}">${esc(item.priority)}</span>
                  </div>
                  <strong>${esc(item.title)}</strong>
                  <div style="font-size:0.75rem; color:var(--text-subtle);">${formatDate(item.publishedAt)} · /updates/${esc(item.slug)}</div>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="btn btn-whatsapp btn-sm" data-copy-post="${esc(item.id)}">Copy Post</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-pin-notice="${esc(item.id)}">${item.isPinned ? 'Unpin' : 'Pin'}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-edit-notice="${esc(item.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-notice="${esc(item.id)}">Delete</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
    `;

    const pdfHint = panel.querySelector('#an-pdf-hint');
    panel.querySelector('#an-pdf')?.addEventListener('input', (ev) => {
      const val = ev.target.value.trim();
      const driveId = extractGoogleDriveId(val);
      pdfHint.textContent = driveId
        ? `Google Drive ID detected — will auto-convert to direct download link.`
        : `Source detected: ${detectFileSource(val)}.`;
    });

    panel.querySelector('#an-cancel')?.addEventListener('click', () => {
      editingNotice = null;
      renderNoticesTab();
    });

    panel.querySelector('#adm-notice-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try {
        await upsertNotice(
          {
            title: panel.querySelector('#an-title').value,
            slug: editingNotice?.slug || '',
            category: panel.querySelector('#an-category').value,
            priority: panel.querySelector('#an-priority').value,
            summary: panel.querySelector('#an-summary').value,
            content: panel.querySelector('#an-content').value,
            pdfUrl: panel.querySelector('#an-pdf').value,
            isPinned: panel.querySelector('#an-pin').checked,
            publishedAt: editingNotice?.publishedAt
          },
          editingNotice?.id || ''
        );
        ctx.showToast(editingNotice ? 'Notice updated' : 'Notice published');
        editingNotice = null;
        renderNoticesTab();
      } catch (err) {
        ctx.showToast(err?.message || 'Could not save notice');
      }
    });

    panel.querySelectorAll('[data-copy-post]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = notices.find((x) => x.id === btn.dataset.copyPost);
        if (!item) return;
        const badge = item.priority === 'Urgent' ? '🚨 URGENT' : item.priority === 'Verified' ? '✅ VERIFIED' : '🆕 NEW';
        const post = [
          `${badge} | ${item.category.toUpperCase()}`,
          '',
          `📢 *${item.title}*`,
          '',
          item.summary,
          '',
          `🔗 Read full notice & PDF:`,
          `https://jnvtimes.in/updates/${item.slug}`,
          '',
          `📲 Follow JNV Times for instant JNVST & CBSE alerts!`
        ].join('\n');
        navigator.clipboard?.writeText(post).catch(() => {});
        ctx.showToast('Formatted WhatsApp / Telegram post copied!');
      });
    });

    panel.querySelectorAll('[data-pin-notice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await togglePinNotice(btn.dataset.pinNotice);
        ctx.showToast('Pin status toggled');
        renderNoticesTab();
      });
    });

    panel.querySelectorAll('[data-edit-notice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingNotice = notices.find((x) => x.id === btn.dataset.editNotice) || null;
        renderNoticesTab();
      });
    });

    panel.querySelectorAll('[data-del-notice]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteNotice(btn.dataset.delNotice);
        ctx.showToast('Notice deleted');
        renderNoticesTab();
      });
    });
  };

  /* --- Tab 2: Resources CRUD + Firebase Storage PDF Upload --- */
  const renderResourcesTab = async () => {
    const { r: resources } = await refreshKpis();
    const e = editingResource;
    panel.innerHTML = `
      <div class="admin-grid">
        <section class="panel-card glass">
          <h2 class="panel-title">${e ? 'Edit Resource' : 'Add Resource (Direct HTTPS URL)'}</h2>
          <form id="adm-res-form" class="calc-form">
            <div class="field">
              <label class="field-label" for="ar-title">Title</label>
              <input id="ar-title" class="control-input" required value="${esc(e?.title)}" placeholder="e.g. JNVST Class 6 Solved Paper 2027" />
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="ar-class">Class</label>
                <select id="ar-class" class="control-select">
                  ${['6th', '7th', '8th', '9th', '10th', '11th', '12th'].map((c) => `<option value="${c}" ${e?.classLevel === c ? 'selected' : ''}>${c}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="ar-exam">Exam Type</label>
                <select id="ar-exam" class="control-select">
                  ${['JNVST', 'CBSE'].map((t) => `<option value="${t}" ${e?.examType === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="ar-subject">Subject</label>
                <input id="ar-subject" class="control-input" required value="${esc(e?.subject || 'Mixed')}" placeholder="Mathematics / Physics / Mixed" />
              </div>
              <div class="field">
                <label class="field-label" for="ar-year">Year</label>
                <input id="ar-year" type="number" class="control-input" required value="${esc(e?.year || 2026)}" min="2015" max="2030" />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="ar-url">Direct PDF HTTPS URL (Google Drive, Cloudinary, GitHub)</label>
              <input id="ar-url" class="control-input" value="${esc(e?.fileUrl || '#generated-pdf')}" placeholder="https://drive.google.com/file/d/FILE_ID/view" />
              <small id="ar-url-hint" style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">No Firebase Storage billing needed — Drive share links auto-convert on download.</small>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="submit" class="btn btn-primary btn-sm">${e ? 'Save Changes' : 'Add Resource'}</button>
              ${e ? `<button type="button" class="btn btn-ghost btn-sm" id="ar-cancel">Cancel</button>` : ''}
            </div>
          </form>
        </section>

        <section class="panel-card glass">
          <h2 class="panel-title">All Resources (${resources.length})</h2>
          <div class="admin-list">
            ${resources
              .map(
                (item) => `
              <div class="admin-row">
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                    <span class="badge ${item.examType === 'JNVST' ? 'badge-new' : 'badge-amber'}">${esc(item.examType)}</span>
                    <span class="badge badge-neutral">${esc(item.classLevel)}</span>
                    <span class="badge badge-neutral">${item.year}</span>
                  </div>
                  <strong>${esc(item.title)}</strong>
                  <div style="font-size:0.75rem; color:var(--text-subtle);">${esc(item.subject)} · ${(item.downloadsCount || 0).toLocaleString('en-IN')} downloads</div>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-edit-res="${esc(item.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-res="${esc(item.id)}">Delete</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
    `;

    const resHint = panel.querySelector('#ar-url-hint');
    panel.querySelector('#ar-url')?.addEventListener('input', (ev) => {
      const val = ev.target.value.trim();
      const driveId = extractGoogleDriveId(val);
      resHint.textContent = driveId
        ? `Google Drive link detected → direct URL: ${toDirectDownloadUrl(val)}`
        : `Source: ${detectFileSource(val)} (works on Firebase Spark free plan).`;
    });

    panel.querySelector('#ar-cancel')?.addEventListener('click', () => {
      editingResource = null;
      renderResourcesTab();
    });

    panel.querySelector('#adm-res-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try {
        await upsertResource(
          {
            title: panel.querySelector('#ar-title').value,
            classLevel: panel.querySelector('#ar-class').value,
            examType: panel.querySelector('#ar-exam').value,
            subject: panel.querySelector('#ar-subject').value,
            year: Number(panel.querySelector('#ar-year').value),
            fileUrl: panel.querySelector('#ar-url').value,
            downloadsCount: editingResource?.downloadsCount || 0,
            createdAt: editingResource?.createdAt
          },
          editingResource?.id || ''
        );
        ctx.showToast(editingResource ? 'Resource updated' : 'Resource added');
        editingResource = null;
        renderResourcesTab();
      } catch (err) {
        ctx.showToast(err?.message || 'Could not save resource');
      }
    });

    panel.querySelectorAll('[data-edit-res]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingResource = resources.find((x) => x.id === btn.dataset.editRes) || null;
        renderResourcesTab();
      });
    });

    panel.querySelectorAll('[data-del-res]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteResource(btn.dataset.delRes);
        ctx.showToast('Resource deleted');
        renderResourcesTab();
      });
    });
  };

  /* --- Tab 3: JNV Schools CRUD --- */
  const renderSchoolsTab = async () => {
    const { s: schools } = await refreshKpis();
    const filtered = schools.filter((x) =>
      `${x.name} ${x.district} ${x.state} ${x.region}`.toLowerCase().includes(schoolSearch.toLowerCase())
    );
    const e = editingSchool;
    panel.innerHTML = `
      <div class="admin-grid">
        <section class="panel-card glass">
          <h2 class="panel-title">${e ? 'Edit JNV School' : 'Add JNV School'}</h2>
          <form id="adm-school-form" class="calc-form">
            <div class="field">
              <label class="field-label" for="as-name">School Name</label>
              <input id="as-name" class="control-input" required value="${esc(e?.name)}" placeholder="e.g. JNV Varanasi" />
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="as-region">Region</label>
                <select id="as-region" class="control-select">
                  ${NVS_REGIONS.map((r) => `<option value="${esc(r.id)}" ${e?.region === r.id ? 'selected' : ''}>${esc(r.label)}</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label class="field-label" for="as-est">Established Year</label>
                <input id="as-est" type="number" class="control-input" required value="${esc(e?.establishedYear || 1986)}" min="1985" max="2030" />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label class="field-label" for="as-state">State / UT</label>
                <input id="as-state" class="control-input" required value="${esc(e?.state)}" placeholder="Uttar Pradesh" />
              </div>
              <div class="field">
                <label class="field-label" for="as-district">District</label>
                <input id="as-district" class="control-input" required value="${esc(e?.district)}" placeholder="Varanasi" />
              </div>
            </div>
            <div class="field">
              <label class="field-label" for="as-web">Official Website</label>
              <input id="as-web" class="control-input" value="${esc(e?.website || 'https://navodaya.gov.in')}" />
            </div>
            <div class="field">
              <label class="field-label" for="as-img">Campus Banner Image HTTPS URL (Cloudinary / GitHub / Drive)</label>
              <input id="as-img" class="control-input" value="${esc(e?.imageUrl || '')}" placeholder="Optional — leave blank for built-in regional SVG banner" />
            </div>
            <div class="field">
              <label class="field-label" for="as-summary">Summary</label>
              <textarea id="as-summary" class="control-textarea" required placeholder="Brief profile of the campus…">${esc(e?.summary)}</textarea>
            </div>
            <div style="display:flex; gap:8px;">
              <button type="submit" class="btn btn-primary btn-sm">${e ? 'Save School' : 'Add School'}</button>
              ${e ? `<button type="button" class="btn btn-ghost btn-sm" id="as-cancel">Cancel</button>` : ''}
            </div>
          </form>
        </section>

        <section class="panel-card glass">
          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
            <h2 class="panel-title">Schools (${filtered.length})</h2>
            <input id="as-filter" type="search" class="control-input" style="max-width:220px; height:36px;" placeholder="Filter schools…" value="${esc(schoolSearch)}" />
          </div>
          <div class="admin-list">
            ${filtered
              .slice(0, 25)
              .map(
                (item) => `
              <div class="admin-row">
                <div style="min-width:0; flex:1;">
                  <strong>${esc(item.name)}</strong>
                  <div style="font-size:0.75rem; color:var(--text-subtle);">${esc(item.district)}, ${esc(item.state)} · ${esc(item.region)} · Est. ${item.establishedYear}</div>
                </div>
                <div class="admin-row-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-edit-school="${esc(item.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-school="${esc(item.id)}">Delete</button>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </section>
      </div>
    `;

    panel.querySelector('#as-filter').addEventListener('input', (ev) => {
      schoolSearch = ev.target.value;
      renderSchoolsTab();
    });

    panel.querySelector('#as-cancel')?.addEventListener('click', () => {
      editingSchool = null;
      renderSchoolsTab();
    });

    panel.querySelector('#adm-school-form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      try {
        await upsertSchool(
          {
            name: panel.querySelector('#as-name').value,
            slug: editingSchool?.slug || '',
            region: panel.querySelector('#as-region').value,
            establishedYear: Number(panel.querySelector('#as-est').value),
            state: panel.querySelector('#as-state').value,
            district: panel.querySelector('#as-district').value,
            website: panel.querySelector('#as-web').value,
            summary: panel.querySelector('#as-summary').value,
            imageUrl: panel.querySelector('#as-img').value.trim() || editingSchool?.imageUrl || ''
          },
          editingSchool?.id || ''
        );
        ctx.showToast(editingSchool ? 'School updated' : 'School added');
        editingSchool = null;
        renderSchoolsTab();
      } catch (err) {
        ctx.showToast(err?.message || 'Could not save school');
      }
    });

    panel.querySelectorAll('[data-edit-school]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingSchool = schools.find((x) => x.id === btn.dataset.editSchool) || null;
        renderSchoolsTab();
      });
    });

    panel.querySelectorAll('[data-del-school]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await deleteSchool(btn.dataset.delSchool);
        ctx.showToast('School removed');
        renderSchoolsTab();
      });
    });
  };

  /* --- Tab 4: Submissions Review Queue (Tabs + Search + Batch Delete) --- */
  let subSearch = '';
  const selectedSubs = new Set();

  const renderSubmissionsTab = async () => {
    const { sub: subs } = await refreshKpis();
    const counts = {
      all: subs.length,
      pending: subs.filter((x) => x.status === 'pending').length,
      approved: subs.filter((x) => x.status === 'approved').length,
      rejected: subs.filter((x) => x.status === 'rejected').length
    };
    const q = subSearch.trim().toLowerCase();
    const filtered = subs.filter((x) => {
      if (subFilter !== 'all' && x.status !== subFilter) return false;
      if (q && !`${x.name} ${x.schoolName} ${x.title} ${x.message} ${x.role} ${x.type || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });

    panel.innerHTML = `
      <section class="panel-card glass">
        <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
          <div>
            <h2 class="panel-title">Moderation Review Queue</h2>
            <p class="panel-desc">Filter by status, search entries, approve/publish, or batch-delete old spam.</p>
          </div>
          <div class="role-pills" role="tablist" aria-label="Submission status tabs">
            ${['pending', 'approved', 'rejected', 'all']
              .map(
                (st) =>
                  `<button type="button" class="chip ${subFilter === st ? 'active' : ''}" data-adm-sf="${st}">${st[0].toUpperCase() + st.slice(1)} (${counts[st]})</button>`
              )
              .join('')}
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
          <input type="search" id="adm-sub-search" class="control-input" style="flex:1; min-width:200px; height:40px;" placeholder="Search by name, JNV school, title, or alumni…" value="${esc(subSearch)}" />
          <button type="button" class="btn btn-ghost btn-sm" id="adm-sub-selall">Select All</button>
          <button type="button" class="btn btn-danger btn-sm" id="adm-sub-batchdel" ${selectedSubs.size === 0 ? 'disabled' : ''}>Delete Selected (${selectedSubs.size})</button>
        </div>

        <div class="admin-list">
          ${filtered.length
            ? filtered
                .map(
                  (item) => `
              <div class="admin-row" style="align-items:flex-start;">
                <input type="checkbox" data-sub-check="${esc(item.id)}" ${selectedSubs.has(item.id) ? 'checked' : ''} aria-label="Select submission ${esc(item.title)}" style="width:18px;height:18px;margin-top:4px;accent-color:var(--cyan);flex-shrink:0;" />
                <div style="min-width:0; flex:1;">
                  <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:4px;">
                    <span class="badge ${item.status === 'approved' ? 'badge-verified' : item.status === 'rejected' ? 'badge-urgent' : 'badge-amber'}">${esc(item.status)}</span>
                    ${item.type === 'alumni' ? '<span class="badge badge-new">Alumni Profile</span>' : ''}
                    <span style="font-size:0.75rem; color:var(--text-subtle);">${formatDate(item.createdAt)}</span>
                  </div>
                  <strong>${esc(item.title)}</strong>
                  <p style="font-size:0.84rem; color:var(--text-muted); margin:4px 0;">${esc(item.message)}</p>
                  <div style="font-size:0.76rem; color:var(--text-secondary);">${esc(item.name)} · ${esc(item.role)} · ${esc(item.schoolName)}</div>
                </div>
                <div class="admin-row-actions">
                  ${item.status !== 'approved' ? `<button type="button" class="btn btn-primary btn-sm" data-pub-sub="${esc(item.id)}">Approve &amp; Publish</button>` : ''}
                  ${item.status !== 'approved' ? `<button type="button" class="btn btn-ghost btn-sm" data-app-sub="${esc(item.id)}">Approve</button>` : ''}
                  ${item.status !== 'rejected' ? `<button type="button" class="btn btn-ghost btn-sm" data-rej-sub="${esc(item.id)}">Reject</button>` : ''}
                  <button type="button" class="btn btn-danger btn-sm" data-del-sub="${esc(item.id)}">Delete</button>
                </div>
              </div>`
                )
                .join('')
            : `<div class="empty-state">No ${esc(subFilter)} submissions match your search.</div>`}
        </div>
      </section>
    `;

    panel.querySelector('#adm-sub-search')?.addEventListener('input', (ev) => {
      subSearch = ev.target.value;
      renderSubmissionsTab();
    });

    panel.querySelector('#adm-sub-selall')?.addEventListener('click', () => {
      const allSelected = filtered.length > 0 && filtered.every((x) => selectedSubs.has(x.id));
      filtered.forEach((x) => (allSelected ? selectedSubs.delete(x.id) : selectedSubs.add(x.id)));
      renderSubmissionsTab();
    });

    panel.querySelectorAll('[data-sub-check]').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) selectedSubs.add(cb.dataset.subCheck);
        else selectedSubs.delete(cb.dataset.subCheck);
        const bd = panel.querySelector('#adm-sub-batchdel');
        if (bd) {
          bd.disabled = selectedSubs.size === 0;
          bd.textContent = `Delete Selected (${selectedSubs.size})`;
        }
      });
    });

    panel.querySelector('#adm-sub-batchdel')?.addEventListener('click', async () => {
      if (!selectedSubs.size) return;
      const ids = [...selectedSubs];
      for (const id of ids) {
        await deleteSubmission(id);
      }
      selectedSubs.clear();
      ctx.showToast(`Deleted ${ids.length} submission(s)`);
      renderSubmissionsTab();
    });

    panel.querySelectorAll('[data-adm-sf]').forEach((b) => {
      b.addEventListener('click', () => {
        subFilter = b.dataset.admSf;
        selectedSubs.clear();
        renderSubmissionsTab();
      });
    });
    panel.querySelectorAll('[data-pub-sub]').forEach((b) => {
      b.addEventListener('click', async () => {
        await updateSubmissionStatus(b.dataset.pubSub, 'approved', { publishToNotices: true });
        ctx.showToast('Approved & published to Notices!');
        renderSubmissionsTab();
      });
    });
    panel.querySelectorAll('[data-app-sub]').forEach((b) => {
      b.addEventListener('click', async () => {
        await updateSubmissionStatus(b.dataset.appSub, 'approved');
        ctx.showToast('Submission approved');
        renderSubmissionsTab();
      });
    });
    panel.querySelectorAll('[data-rej-sub]').forEach((b) => {
      b.addEventListener('click', async () => {
        await updateSubmissionStatus(b.dataset.rejSub, 'rejected');
        ctx.showToast('Submission rejected');
        renderSubmissionsTab();
      });
    });
    panel.querySelectorAll('[data-del-sub]').forEach((b) => {
      b.addEventListener('click', async () => {
        await deleteSubmission(b.dataset.delSub);
        ctx.showToast('Submission deleted');
        renderSubmissionsTab();
      });
    });
  };

  const renderActive = () => {
    if (activeTab === 'notices') renderNoticesTab();
    else if (activeTab === 'resources') renderResourcesTab();
    else if (activeTab === 'schools') renderSchoolsTab();
    else renderSubmissionsTab();
  };

  container.querySelectorAll('[data-adm-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-adm-tab]').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      activeTab = btn.dataset.admTab;
      renderActive();
    });
  });

  renderActive();
}

/* ---------- /admin/seed (Protected Idempotent Seeder) ---------- */
export function renderAdminSeedPage(container, ctx) {
  if (!isAdminAuthenticated()) {
    ctx.navigate('/admin/login', { replace: true });
    return;
  }

  const session = getAdminSession();
  setPageSEO({
    title: 'Seed Initial Data — Admin',
    description: 'Safely populate Firestore collections without duplicates.',
    path: '/admin/seed'
  });

  container.innerHTML = `
    <div class="page-shell">
      <div class="container" style="max-width:780px;">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/admin" data-link>Admin Console</a>
          <span aria-hidden="true">/</span>
          <span>Seed Initial Data</span>
        </nav>

        <section class="panel-card glass" style="padding:28px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <span class="badge ${session.mode === 'firebase' ? 'badge-verified' : 'badge-amber'}">
              ${session.mode === 'firebase' ? 'Live Firestore Write' : 'Mock DB Mode'}
            </span>
            <span class="badge badge-new">Idempotent · Checks slug</span>
          </div>

          <h1 class="page-title" style="font-size:1.9rem;">Populate <span class="text-gradient">Sample Data</span></h1>
          <p class="panel-desc">
            Safely populates <code>notices</code>, <code>schools</code>, and <code>resources</code> keyed by unique <code>slug</code> (equivalent to Firestore <code>setDoc</code> by slug)—clicking twice never creates duplicates.
          </p>

          <div class="modal-info-grid" style="grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));">
            <div class="modal-info-box"><span>notices</span><strong>${INITIAL_SEED_NOTICES.length} sample notices</strong></div>
            <div class="modal-info-box"><span>schools</span><strong>${INITIAL_SEED_SCHOOLS.length} JNVs (1/region)</strong></div>
            <div class="modal-info-box"><span>resources</span><strong>${INITIAL_SEED_RESOURCES.length} resources</strong></div>
            <div class="modal-info-box"><span>quizzes</span><strong>${INITIAL_SEED_QUIZZES.length} JNVST Qs</strong></div>
            <div class="modal-info-box"><span>alumni</span><strong>${INITIAL_SEED_ALUMNI.length} profiles</strong></div>
          </div>

          <ul class="modal-list" style="font-size:0.88rem; color:var(--text-secondary);">
            <li><strong>Notices:</strong> Class 6 Admission, Class 9 Lateral Entry, Class 11 Selection List, CBSE Date Sheet, Campus Sports Meet.</li>
            <li><strong>Schools:</strong> Patna, Lucknow, Bhopal, Chandigarh, Hyderabad (Ranga Reddy), Jaipur, Pune, Shillong (East Khasi Hills).</li>
            <li><strong>Resources:</strong> Class 6 MAT, Arithmetic, Language, Class 9 Science Set, Class 10 CBSE Maths Notes, Class 12 Physics Formula Sheet.</li>
          </ul>

          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-primary" id="run-idempotent-seed-btn">Populate Sample Data</button>
            <a href="/admin" data-link class="btn btn-ghost">← Back to Dashboard</a>
          </div>

          <div id="seed-report" class="eligibility-result" aria-live="polite" hidden></div>
        </section>
      </div>
    </div>
  `;

  const btn = container.querySelector('#run-idempotent-seed-btn');
  const reportEl = container.querySelector('#seed-report');

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = 'Checking slugs & seeding…';
    try {
      const res = await seedInitialDataIdempotent();
      reportEl.hidden = false;
      reportEl.className = 'eligibility-result eligible';
      reportEl.innerHTML = `
        <strong>Sample Data Seeded (${esc(res.mode)})</strong>
        <span style="font-size:0.86rem;">Notices: <strong>${res.notices.inserted} inserted</strong>, ${res.notices.skipped} skipped</span>
        <span style="font-size:0.86rem;">Schools: <strong>${res.schools.inserted} inserted</strong>, ${res.schools.skipped} skipped</span>
        <span style="font-size:0.86rem;">Resources: <strong>${res.resources.inserted} inserted</strong>, ${res.resources.skipped} skipped</span>
        <span style="font-size:0.86rem;">Quizzes: <strong>${res.quizzes.inserted} inserted</strong>, ${res.quizzes.skipped} skipped</span>
        <span style="font-size:0.86rem;">Alumni: <strong>${res.alumni.inserted} inserted</strong>, ${res.alumni.skipped} skipped</span>
      `;
      ctx.showToast('Idempotent seed completed cleanly!');
    } catch (err) {
      reportEl.hidden = false;
      reportEl.className = 'eligibility-result ineligible';
      reportEl.innerHTML = `<strong>Seed Failed</strong><span>${esc(err?.message || 'Check Firebase rules and authentication.')}</span>`;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Seed Initial Data';
    }
  });
}

/* ---------- /admin/backup (Protected Export & Dry-Run Restore) ---------- */
export function renderAdminBackupPage(container, ctx) {
  if (!isAdminAuthenticated()) {
    ctx.navigate('/admin/login', { replace: true });
    return;
  }

  setPageSEO({
    title: 'Data Export & Backup — Admin',
    description: 'Export timestamped JSON backups and restore Firestore collections with dry-run preview.',
    path: '/admin/backup'
  });

  let validatedPayload = null;

  container.innerHTML = `
    <div class="page-shell">
      <div class="container" style="max-width:800px;">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/admin" data-link>Admin Console</a>
          <span aria-hidden="true">/</span>
          <span>Backup &amp; Restore</span>
        </nav>

        <section class="panel-card glass" style="padding:28px;">
          <span class="badge badge-new" style="width:fit-content;">Admin Maintenance · Zero Dependencies</span>
          <h1 class="page-title" style="font-size:1.9rem;">Data Export &amp; <span class="text-gradient">JSON Backup</span></h1>
          <p class="panel-desc">
            Download a timestamped snapshot of all <code>notices</code>, <code>schools</code>, <code>resources</code>, and <code>submissions</code>, or import a JSON backup with a safe dry-run preview before writing.
          </p>

          <div style="display:flex; flex-wrap:wrap; gap:10px;">
            <button type="button" class="btn btn-primary" id="bk-export-btn">Export All Data (JSON)</button>
            <a href="/admin" data-link class="btn btn-ghost">← Back to Dashboard</a>
          </div>

          <hr style="border:none; border-top:1px solid var(--border-subtle); width:100%;" />

          <div class="field">
            <label for="bk-import-file" class="field-label">Import / Restore from JSON (Dry-Run Preview)</label>
            <input id="bk-import-file" type="file" accept="application/json,.json" class="control-input" style="padding:8px;" />
          </div>

          <div id="bk-preview" class="eligibility-result verify" aria-live="polite" hidden></div>
          <div id="bk-status" class="form-status" role="status" aria-live="polite"></div>
        </section>
      </div>
    </div>
  `;

  const statusEl = container.querySelector('#bk-status');
  const previewEl = container.querySelector('#bk-preview');

  container.querySelector('#bk-export-btn').addEventListener('click', async () => {
    try {
      const data = await exportAllCollectionsBackup();
      const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jnvtimes-backup-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      statusEl.className = 'form-status ok';
      statusEl.textContent = `Exported ${data.counts.notices} notices, ${data.counts.schools} schools, ${data.counts.resources} resources, ${data.counts.submissions} submissions, ${data.counts.quizzes} quizzes, ${data.counts.alumni} alumni.`;
      ctx.showToast('Timestamped JSON backup downloaded!');
    } catch (err) {
      statusEl.className = 'form-status err';
      statusEl.textContent = err?.message || 'Backup export failed.';
    }
  });

  container.querySelector('#bk-import-file').addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    validatedPayload = null;
    previewEl.hidden = true;
    statusEl.textContent = '';
    if (!file) return;

    try {
      const parsed = JSON.parse(await file.text());
      validatedPayload = validateBackupPayload(parsed);
      const c = validatedPayload.counts;
      previewEl.hidden = false;
      previewEl.innerHTML = `
        <strong>Dry-Run Preview Ready (${c.total} records)</strong>
        <span style="font-size:0.86rem;">Notices: <strong>${c.notices}</strong> · Schools: <strong>${c.schools}</strong> · Resources: <strong>${c.resources}</strong> · Submissions: <strong>${c.submissions}</strong> · Quizzes: <strong>${c.quizzes}</strong> · Alumni: <strong>${c.alumni}</strong></span>
        <button type="button" class="btn btn-amber btn-sm" id="bk-confirm-restore" style="width:fit-content;">Confirm Restore</button>
      `;

      previewEl.querySelector('#bk-confirm-restore').addEventListener('click', async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        b.textContent = 'Restoring…';
        try {
          const rep = await restoreCollectionsFromBackup(validatedPayload);
          statusEl.className = 'form-status ok';
          statusEl.textContent = `Restored ${rep.notices} notices, ${rep.schools} schools, ${rep.resources} resources, ${rep.submissions} submissions, ${rep.quizzes} quizzes, ${rep.alumni} alumni.`;
          previewEl.hidden = true;
          ctx.showToast('Backup restored cleanly!');
        } catch (err) {
          statusEl.className = 'form-status err';
          statusEl.textContent = err?.message || 'Restore failed.';
        }
      });
    } catch (err) {
      statusEl.className = 'form-status err';
      statusEl.textContent = err?.message || 'Invalid JSON backup file.';
    }
  });
}

/* ---------- /admin/status (Protected Launch Checklist) ---------- */
export async function renderAdminStatusPage(container, ctx) {
  if (!isAdminAuthenticated()) {
    ctx.navigate('/admin/login', { replace: true });
    return;
  }

  const session = getAdminSession();
  const cfg = getActiveFirebaseConfig();
  setPageSEO({
    title: 'Launch Status — Admin',
    description: 'Live Firebase auth status, collection counts, and quick production links.',
    path: '/admin/status'
  });

  const [n, r, s, sub] = await Promise.all([getNotices(), getResources(), getSchools(), getSubmissions()]);
  const pendingCount = sub.filter((x) => x.status === 'pending').length;

  container.innerHTML = `
    <div class="page-shell">
      <div class="container" style="max-width:820px;">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/admin" data-link>Admin Console</a>
          <span aria-hidden="true">/</span>
          <span>Launch Status</span>
        </nav>

        <section class="panel-card glass" style="padding:28px;">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <span class="badge ${cfg.isConfigured ? 'badge-verified' : 'badge-amber'}">
              ${cfg.isConfigured ? 'Live Firebase Spark Connected' : 'Fallback Mock Data Mode'}
            </span>
            <span class="badge badge-new">Signed in: ${esc(session.email)}</span>
          </div>

          <h1 class="page-title" style="font-size:1.9rem;">Admin <span class="text-gradient">Launch Checklist</span></h1>

          <div class="hero-stats" style="max-width:none; margin:0;">
            <div class="stat-tile glass">
              <span class="stat-value stat-value--cyan tabular">${n.length}</span>
              <span class="stat-label">Notices</span>
            </div>
            <div class="stat-tile glass">
              <span class="stat-value tabular">${s.length}</span>
              <span class="stat-label">Schools</span>
            </div>
            <div class="stat-tile glass">
              <span class="stat-value tabular">${r.length}</span>
              <span class="stat-label">Resources</span>
            </div>
            <div class="stat-tile glass">
              <span class="stat-value stat-value--amber tabular">${pendingCount}</span>
              <span class="stat-label">Pending Submissions</span>
            </div>
          </div>

          <div class="info-kv-list">
            <div class="info-kv"><span>Firebase Auth Session</span><strong>${esc(session.email)} (${esc(session.mode)})</strong></div>
            <div class="info-kv"><span>Firestore Plan</span><strong>Spark Free Plan (Direct HTTPS Links)</strong></div>
            <div class="info-kv"><span>Storage Billing Needed?</span><strong>No — Google Drive / Cloudinary URLs</strong></div>
            <div class="info-kv"><span>Env Secrets Protection</span><strong>.env.local listed in .gitignore</strong></div>
          </div>

          <div>
            <p class="field-label" style="margin-bottom:8px;">Quick Production Links</p>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              <a href="/updates" data-link class="btn btn-ghost btn-sm">/updates</a>
              <a href="/resources" data-link class="btn btn-ghost btn-sm">/resources</a>
              <a href="/directory" data-link class="btn btn-ghost btn-sm">/directory</a>
              <a href="/feed.xml" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">/feed.xml ↗</a>
              <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">/sitemap.xml ↗</a>
              <a href="/api/health" target="_blank" rel="noopener noreferrer" class="btn btn-amber btn-sm">/api/health ↗</a>
            </div>
          </div>

          <div>
            <a href="/admin" data-link class="btn btn-ghost btn-sm">← Back to Admin Console</a>
          </div>
        </section>
      </div>
    </div>
  `;
}
