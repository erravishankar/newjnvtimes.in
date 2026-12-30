/* ==========================================================================
   /alumni — Alumni Directory, Spotlight & Profile Submission Form
   - Reads from Firestore `alumni` collection with rich fallback mock entries
   - Filters by Batch Year, Region, Profession/Field, and keyword search
   - Saves "Submit Your Alumni Profile" to `submissions` with `type: "alumni"`
   - Bilingual EN | हिं UI labels
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { NVS_REGIONS } from '../data/jnvs.js';
import { getAlumni, createSubmission, getDataSourceMode } from '../services/firestore.js';

const FIELDS = ['All', 'Civil Services', 'Tech', 'Medicine', 'Academia', 'Entrepreneurship'];

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function initials(name) {
  return String(name || 'N')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0] || '')
    .join('')
    .toUpperCase();
}

export async function renderAlumniPage(container, ctx) {
  const isHi = document.documentElement.getAttribute('lang') === 'hi';

  setPageSEO({
    title: isHi ? 'नवोदय पूर्व छात्र डायरेक्टरी' : 'Navodaya Alumni Directory & Spotlight',
    description:
      'Connect with JNV alumni across Civil Services, Tech, Medicine, Academia, and Entrepreneurship. Filter by batch year, region, and profession.',
    path: '/alumni'
  });

  const alumniList = await getAlumni();
  const years = [...new Set(alumniList.map((a) => String(a.batchYear)))].sort((a, b) => Number(b) - Number(a));
  const filters = { year: 'All', region: 'All', field: 'All', query: '' };

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>${isHi ? 'होम' : 'Home'}</a>
          <span aria-hidden="true">/</span>
          <span>${isHi ? 'पूर्व छात्र नेटवर्क' : 'Alumni Directory'}</span>
        </nav>

        <header class="page-hero">
          <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
            <span class="section-eyebrow" style="margin:0;">${isHi ? 'पूर्व छात्र नेटवर्क' : 'Firestore Collection: alumni'}</span>
            <span class="badge ${getDataSourceMode() === 'firestore' ? 'badge-verified' : 'badge-amber'}">
              ${getDataSourceMode() === 'firestore' ? 'Live Firestore' : 'Verified Spotlight Set'}
            </span>
          </div>
          <h1 class="page-title">${isHi ? 'नवोदय' : 'Navodaya'} <span class="text-gradient">${isHi ? 'पूर्व छात्र डायरेक्टरी' : 'Alumni Directory'}</span></h1>
          <p class="page-subtitle">
            ${isHi
              ? 'सिविल सेवा, टेक, मेडिकल, शिक्षा और उद्यमिता में देश का नेतृत्व कर रहे नवोदयन पूर्व छात्रों से जुड़ें।'
              : 'Discover Navodayans leading across Civil Services, Tech, Medicine, Academia, and Entrepreneurship—and submit your own profile for mentorship spotlights.'}
          </p>
        </header>

        <!-- Filters -->
        <div class="explorer-filters glass" style="grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));">
          <div class="field">
            <label for="al-search" class="field-label">${isHi ? 'खोजें' : 'Search Name / JNV'}</label>
            <input type="search" id="al-search" class="control-input" placeholder="e.g. ISRO, Jaipur, AIIMS…" />
          </div>
          <div class="field">
            <label for="al-field" class="field-label">${isHi ? 'क्षेत्र / पेशा' : 'Profession / Field'}</label>
            <select id="al-field" class="control-select">
              ${FIELDS.map((f) => `<option value="${f}">${f === 'All' ? (isHi ? 'सभी क्षेत्र' : 'All Fields') : f}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="al-region" class="field-label">${isHi ? 'NVS क्षेत्र' : 'Home Region'}</label>
            <select id="al-region" class="control-select">
              <option value="All">${isHi ? 'सभी 8 क्षेत्र' : 'All 8 Regions'}</option>
              ${NVS_REGIONS.map((r) => `<option value="${esc(r.id)}">${esc(r.label)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="al-year" class="field-label">${isHi ? 'बैच वर्ष' : 'Batch Year'}</label>
            <select id="al-year" class="control-select">
              <option value="All">${isHi ? 'सभी बैच' : 'All Batches'}</option>
              ${years.map((y) => `<option value="${y}">${y}</option>`).join('')}
            </select>
          </div>
          <button type="button" class="btn btn-ghost" id="al-reset" style="height:42px; align-self:end;">${isHi ? 'रीसेट' : 'Reset'}</button>
        </div>

        <div class="schools-grid" id="al-grid" aria-live="polite" style="margin-bottom:32px;"></div>

        <!-- Submit Your Alumni Profile Form -->
        <section class="panel-card glass" id="alumni-submit-section" style="max-width:780px; margin:0 auto;">
          <div>
            <span class="badge badge-new" style="width:fit-content;">${isHi ? 'समीक्षा के लिए भेजें' : 'Moderated Submission · type: "alumni"'}</span>
            <h2 class="panel-title" style="margin-top:8px;">${isHi ? 'अपनी पूर्व छात्र प्रोफ़ाइल जोड़ें' : 'Submit Your Alumni Profile'}</h2>
            <p class="panel-desc">
              ${isHi
                ? 'आपकी प्रविष्टि एडमिन समीक्षा के बाद डायरेक्टरी में जोड़ी जाएगी।'
                : 'Your profile is saved directly to the submissions review queue (status: "pending") for approval in /admin.'}
            </p>
          </div>

          <form id="alumni-form" class="calc-form" novalidate>
            <div class="form-grid-2">
              <div class="field">
                <label for="af-name" class="field-label">${isHi ? 'पूरा नाम' : 'Full Name'}</label>
                <input id="af-name" class="control-input" required placeholder="e.g. Dr. Kavita Rao" />
              </div>
              <div class="field">
                <label for="af-school" class="field-label">${isHi ? 'होम JNV और राज्य' : 'Home JNV & Batch Year'}</label>
                <input id="af-school" class="control-input" required placeholder="e.g. JNV Pune (Batch 2016)" />
              </div>
            </div>
            <div class="field">
              <label for="af-title" class="field-label">${isHi ? 'वर्तमान भूमिका / क्षेत्र' : 'Current Role & Field'}</label>
              <input id="af-title" class="control-input" required placeholder="e.g. Senior Resident Doctor · Medicine" />
            </div>
            <div class="field">
              <label for="af-msg" class="field-label">${isHi ? 'संक्षिप्त परिचय / मेंटरशिप नोट' : 'Short Bio / Mentorship Note'}</label>
              <textarea id="af-msg" class="control-textarea" required placeholder="Share your journey or how students can learn from your field…"></textarea>
            </div>
            <button type="submit" class="btn btn-primary" id="af-submit">${isHi ? 'प्रोफ़ाइल सबमिट करें' : 'Submit Alumni Profile'}</button>
            <div class="form-status" id="af-status" role="status" aria-live="polite"></div>
          </form>
        </section>
      </div>
    </div>
  `;

  const grid = container.querySelector('#al-grid');

  const paint = () => {
    const q = filters.query.trim().toLowerCase();
    const list = alumniList.filter((a) => {
      if (filters.year !== 'All' && String(a.batchYear) !== filters.year) return false;
      if (filters.region !== 'All' && a.region !== filters.region) return false;
      if (filters.field !== 'All' && a.field !== filters.field) return false;
      if (q && !`${a.name} ${a.homeJnv} ${a.region} ${a.field} ${a.role} ${a.bio}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">${isHi ? 'इस फ़िल्टर के लिए कोई प्रोफ़ाइल नहीं मिली।' : 'No alumni profiles match these filters. Try resetting.'}</div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (a) => `
      <article class="school-card glass glass-interactive">
        <div class="school-head" style="align-items:center;">
          <div style="display:flex; align-items:center; gap:12px;">
            <div class="alumni-avatar" aria-hidden="true">${esc(initials(a.name))}</div>
            <div>
              <h2 class="school-name">${esc(a.name)}</h2>
              <div class="school-loc">${esc(a.role)}</div>
            </div>
          </div>
          <span class="badge badge-new">${esc(a.field)}</span>
        </div>
        <p style="font-size:0.86rem; color:var(--text-muted); line-height:1.55; flex:1;">${esc(a.bio)}</p>
        <div class="school-foot">
          <span>${esc(a.homeJnv)} · ${esc(a.region)}</span>
          <span class="badge badge-amber">Batch ${a.batchYear}</span>
        </div>
      </article>`
      )
      .join('');
  };

  container.querySelector('#al-search').addEventListener('input', (e) => {
    filters.query = e.target.value;
    paint();
  });
  container.querySelector('#al-field').addEventListener('change', (e) => {
    filters.field = e.target.value;
    paint();
  });
  container.querySelector('#al-region').addEventListener('change', (e) => {
    filters.region = e.target.value;
    paint();
  });
  container.querySelector('#al-year').addEventListener('change', (e) => {
    filters.year = e.target.value;
    paint();
  });
  container.querySelector('#al-reset').addEventListener('click', () => {
    Object.assign(filters, { year: 'All', region: 'All', field: 'All', query: '' });
    container.querySelector('#al-search').value = '';
    container.querySelector('#al-field').value = 'All';
    container.querySelector('#al-region').value = 'All';
    container.querySelector('#al-year').value = 'All';
    paint();
  });

  // Alumni submission form -> saves to `submissions` with type: "alumni"
  const form = container.querySelector('#alumni-form');
  const statusEl = container.querySelector('#af-status');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = container.querySelector('#af-name').value.trim();
    const schoolName = container.querySelector('#af-school').value.trim();
    const title = container.querySelector('#af-title').value.trim();
    const message = container.querySelector('#af-msg').value.trim();
    if (name.length < 2 || schoolName.length < 3 || title.length < 5 || message.length < 15) {
      statusEl.className = 'form-status err';
      statusEl.textContent = isHi
        ? 'कृपया सभी विवरण भरें (परिचय कम से कम 15 अक्षर का हो)।'
        : 'Please complete all fields (bio must be at least 15 characters).';
      return;
    }

    const submitBtn = container.querySelector('#af-submit');
    submitBtn.disabled = true;
    try {
      const created = await createSubmission({
        name,
        role: 'Alumni',
        schoolName,
        title,
        message,
        type: 'alumni'
      });
      form.reset();
      statusEl.className = 'form-status ok';
      statusEl.textContent = `Submitted! ID: ${created.id} (type: "${created.type}", status: "${created.status}").`;
      ctx.showToast(isHi ? 'पूर्व छात्र प्रोफ़ाइल समीक्षा हेतु भेजी गई!' : 'Alumni profile submitted for admin review!');
    } catch {
      statusEl.className = 'form-status err';
      statusEl.textContent = 'Submission failed. Please retry.';
    } finally {
      submitBtn.disabled = false;
    }
  });

  paint();
}
