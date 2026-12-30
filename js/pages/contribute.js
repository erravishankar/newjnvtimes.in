/* ==========================================================================
   /contribute — Submit Campus News Form (Firestore `submissions` collection)
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { createSubmission, getSubmissions, getDataSourceMode } from '../services/firestore.js';

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function renderContributePage(container, ctx) {
  setPageSEO({
    title: 'Contribute Campus News & Stories',
    description: 'Submit JNV campus updates, alumni mentorship drives, sports achievements, or school notices directly to JNV Times.',
    path: '/contribute'
  });

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>Contribute</span>
        </nav>

        <header class="page-hero">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:10px;">
            <span class="section-eyebrow" style="margin:0;">Firestore Collection: submissions</span>
            <span class="badge ${getDataSourceMode() === 'firestore' ? 'badge-verified' : 'badge-amber'}">
              ${getDataSourceMode() === 'firestore' ? 'Live Firestore Write' : 'Mock DB · Persisted Locally'}
            </span>
          </div>
          <h1 class="page-title">Submit <span class="text-gradient">Campus News</span></h1>
          <p class="page-subtitle">
            Share alumni reunions, Inter-House fest highlights, sports achievements, ATL robotics projects, or verified Vidyalaya circulars. All submissions start with status <code>"pending"</code> for editorial review.
          </p>
        </header>

        <div class="contribute-grid">
          <section class="panel-card glass" aria-labelledby="sub-form-heading">
            <div>
              <h2 id="sub-form-heading" class="panel-title">New Submission</h2>
              <p class="panel-desc">Takes under 60 seconds. Avoid posting personal phone numbers or confidential student data.</p>
            </div>

            <form id="contrib-form" class="calc-form" novalidate>
              <div class="form-grid-2">
                <div class="field">
                  <label for="sub-name" class="field-label">Your Name</label>
                  <input type="text" id="sub-name" class="control-input" placeholder="e.g. Rohan Verma" required minlength="2" />
                </div>
                <div class="field">
                  <label for="sub-role" class="field-label">Role</label>
                  <select id="sub-role" class="control-select" required>
                    <option value="Student">Student</option>
                    <option value="Alumni">Alumni</option>
                    <option value="Teacher">Teacher / Staff</option>
                    <option value="Parent / Aspirant">Parent / Aspirant</option>
                  </select>
                </div>
              </div>

              <div class="field">
                <label for="sub-school" class="field-label">JNV School Name &amp; State</label>
                <input type="text" id="sub-school" class="control-input" placeholder="e.g. JNV Jaipur, Rajasthan" required minlength="3" />
              </div>

              <div class="field">
                <label for="sub-title" class="field-label">Headline / Notice Title</label>
                <input type="text" id="sub-title" class="control-input" placeholder="e.g. Regional Science Exhibition Winners 2027" required minlength="5" maxlength="120" />
              </div>

              <div class="field">
                <div style="display:flex; justify-content:space-between; align-items:center;">
                  <label for="sub-message" class="field-label">Story or Notice Details</label>
                  <span style="font-size:0.72rem; color:var(--text-subtle); font-family:var(--font-mono);" id="sub-char-count">0 / 1000</span>
                </div>
                <textarea id="sub-message" class="control-textarea" maxlength="1000" placeholder="Include key dates, house/club details, verified achievements, or reference links…" required></textarea>
              </div>

              <button type="submit" class="btn btn-primary" id="sub-submit-btn">Submit for Review</button>
              <div class="form-status" id="sub-status" role="status" aria-live="polite"></div>
            </form>
          </section>

          <aside class="panel-card glass" aria-labelledby="sub-queue-heading">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
              <div>
                <h2 id="sub-queue-heading" class="panel-title">Recent Submissions</h2>
                <p class="panel-desc">Approved community stories &amp; your pending entries.</p>
              </div>
              <span class="badge badge-new tabular" id="sub-total-badge">0</span>
            </div>
            <div class="role-pills" role="group" aria-label="Filter submissions by status" id="sub-status-filters">
              <button type="button" class="chip active" data-sub-filter="all">All</button>
              <button type="button" class="chip" data-sub-filter="approved">Approved</button>
              <button type="button" class="chip" data-sub-filter="pending">Pending</button>
            </div>
            <div id="sub-feed" style="display:flex; flex-direction:column; gap:12px;" aria-live="polite"></div>
          </aside>
        </div>
      </div>
    </div>
  `;

  const feedEl = container.querySelector('#sub-feed');
  const badgeEl = container.querySelector('#sub-total-badge');
  const msgEl = container.querySelector('#sub-message');
  const charCountEl = container.querySelector('#sub-char-count');
  const statusEl = container.querySelector('#sub-status');
  const form = container.querySelector('#contrib-form');

  msgEl.addEventListener('input', () => {
    charCountEl.textContent = `${msgEl.value.length} / 1000`;
  });

  let activeStatusFilter = 'all';

  const loadFeed = async () => {
    const allRows = await getSubmissions();
    const rows = allRows.filter((s) => activeStatusFilter === 'all' || s.status === activeStatusFilter);
    badgeEl.textContent = `${rows.length}`;
    if (!rows.length) {
      feedEl.innerHTML = `<p style="color:var(--text-muted); font-size:0.88rem;">${activeStatusFilter === 'all' ? 'Be the first to share a campus update!' : `No ${escapeHtml(activeStatusFilter)} submissions yet.`}</p>`;
      return;
    }
    feedEl.innerHTML = rows
      .map(
        (s) => `
      <article class="submission-item">
        <div class="submission-meta">
          <span class="badge ${s.status === 'approved' ? 'badge-verified' : 'badge-amber'}">${escapeHtml(s.status)}</span>
          <span>${formatDate(s.createdAt)}</span>
        </div>
        <h4>${escapeHtml(s.title)}</h4>
        <p>${escapeHtml(s.message)}</p>
        <div class="submission-meta">
          <strong>${escapeHtml(s.name)} · ${escapeHtml(s.role)}</strong>
          <span>${escapeHtml(s.schoolName)}</span>
        </div>
      </article>`
      )
      .join('');
  };

  container.querySelectorAll('[data-sub-filter]').forEach((chip) => {
    chip.addEventListener('click', () => {
      container.querySelectorAll('[data-sub-filter]').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      activeStatusFilter = chip.dataset.subFilter;
      loadFeed();
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = container.querySelector('#sub-name').value.trim();
    const role = container.querySelector('#sub-role').value;
    const schoolName = container.querySelector('#sub-school').value.trim();
    const title = container.querySelector('#sub-title').value.trim();
    const message = msgEl.value.trim();

    if (name.length < 2 || schoolName.length < 3 || title.length < 5 || message.length < 15) {
      statusEl.className = 'form-status err';
      statusEl.textContent = 'Please complete all fields (message must be at least 15 characters).';
      return;
    }

    const submitBtn = container.querySelector('#sub-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try {
      const created = await createSubmission({ name, role, schoolName, title, message });
      form.reset();
      charCountEl.textContent = '0 / 1000';
      statusEl.className = 'form-status ok';
      statusEl.textContent = `Received! Submission ID: ${created.id} (status: "${created.status}").`;
      ctx.showToast('Campus story submitted for review!');
      await loadFeed();
    } catch {
      statusEl.className = 'form-status err';
      statusEl.textContent = 'Could not save submission. Please try again.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit for Review';
    }
  });

  loadFeed();
}
