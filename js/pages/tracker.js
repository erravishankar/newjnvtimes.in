/* ==========================================================================
   /tracker — JNVST Exam Tracker, Eligibility Calculator, Timeline & Checklist
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { triggerPdfDownload } from '../services/pdf-gen.js';
import { icons } from '../icons.js';

const CHECKLIST_KEY = 'jnvtimes-doc-checklist-v1';

const TRACKER_EXAMS = [
  {
    id: 't-class6-p1',
    title: 'JNVST Class 6 (Phase-I)',
    dateLabel: 'Jan 16, 2027 · 11:30 AM IST',
    targetISO: '2027-01-16T11:30:00+05:30',
    startISO: '2026-07-01T00:00:00+05:30',
    accent: 'cyan'
  },
  {
    id: 't-class9',
    title: 'JNVST Class 9 LEST',
    dateLabel: 'Feb 06, 2027 · 11:15 AM IST',
    targetISO: '2027-02-06T11:15:00+05:30',
    startISO: '2026-09-01T00:00:00+05:30',
    accent: 'amber'
  },
  {
    id: 't-class11',
    title: 'JNVST Class 11 LEST',
    dateLabel: 'Feb 06, 2027 · 11:00 AM IST',
    targetISO: '2027-02-06T11:00:00+05:30',
    startISO: '2026-09-01T00:00:00+05:30',
    accent: 'cyan'
  },
  {
    id: 't-class6-p2',
    title: 'JNVST Class 6 (Phase-II)',
    dateLabel: 'Apr 10, 2027 · 11:30 AM IST',
    targetISO: '2027-04-10T11:30:00+05:30',
    startISO: '2026-08-01T00:00:00+05:30',
    accent: 'amber'
  }
];

const ELIGIBILITY_RULES = {
  '6': {
    label: 'Class 6 (JNVST 2027–28)',
    minDOB: '2015-05-01',
    maxDOB: '2017-07-31',
    minLabel: 'May 1, 2015',
    maxLabel: 'July 31, 2017',
    note: 'Candidate must be studying in Class V in a recognized school in the same district where admission is sought.'
  },
  '9': {
    label: 'Class 9 Lateral Entry (LEST 2027–28)',
    minDOB: '2012-05-01',
    maxDOB: '2014-07-31',
    minLabel: 'May 1, 2012',
    maxLabel: 'July 31, 2014',
    note: 'Candidate must be studying in Class VIII during 2026–27 in a recognized school within the same district.'
  },
  '11': {
    label: 'Class 11 Lateral Entry (LEST 2027–28)',
    minDOB: '2010-06-01',
    maxDOB: '2012-07-31',
    minLabel: 'June 1, 2010',
    maxLabel: 'July 31, 2012',
    note: 'Candidate must have passed/appeared in Class X board exams in 2026–27 from a recognized board within the same district.'
  }
};

const TIMELINE_STEPS = [
  { title: 'Official Prospectus & Online Form', window: 'Jul – Oct 2026', desc: 'Submit district-wise online application on navodaya.gov.in with Headmaster-certified study verification.', status: 'done' },
  { title: 'Application Correction Window', window: 'Nov 2026', desc: 'Review Category, Rural/Urban quota, Gender, Medium, and Photo clarity carefully before lock.', status: 'done' },
  { title: 'Admit Card Download & Verification', window: 'Dec 2026 – Jan 2027', desc: 'Print signed hall ticket, confirm exam centre route, and arrange Blue/Black ballpoint pens.', status: 'active' },
  { title: 'OMR Selection Examination', window: 'Jan – Apr 2027', desc: 'Phase-I Class 6, Class 9/11 LEST (Feb), and Phase-II winter-bound Class 6 tests.', status: 'upcoming' },
  { title: 'Provisional Select List Release', window: 'Mar – May 2027', desc: 'District merit list and waiting-list rounds published on NVS Regional Office portals.', status: 'upcoming' },
  { title: 'Document Verification & Hostel Joining', window: 'Jun – Jul 2027', desc: 'Submit birth, residence, rural study, caste/EWS & medical certificates at the allotted Vidyalaya.', status: 'upcoming' }
];

const DOCUMENTS = [
  { id: 'doc-admit', label: 'Printed Admit Card (Signed)', detail: 'Mandatory for exam entry & post-result verification', classes: ['6', '9', '11'] },
  { id: 'doc-birth', label: 'Date of Birth Certificate', detail: 'Issued by competent municipal/gram panchayat authority', classes: ['6', '9', '11'] },
  { id: 'doc-residence', label: 'District Residence Proof', detail: 'Valid Aadhaar / domicile proof of parent & candidate', classes: ['6', '9', '11'] },
  { id: 'doc-study', label: 'Headmaster Study Certificate', detail: 'Proves Classes III–V (or VIII/X) in same district school', classes: ['6', '9', '11'] },
  { id: 'doc-rural', label: 'Rural Area Study Proof (if applicable)', detail: 'Required to claim 75% rural block reservation', classes: ['6'] },
  { id: 'doc-category', label: 'SC / ST / OBC-NCL / EWS / Divyang Proof', detail: 'Central format valid certificate if claiming quota', classes: ['6', '9', '11'] },
  { id: 'doc-marksheet', label: 'Class VIII / X Marksheet & TC', detail: 'Issued after qualifying exam for lateral entry joining', classes: ['9', '11'] },
  { id: 'doc-medical', label: 'Medical Fitness & Blood Group Report', detail: 'Standard format signed by registered medical officer', classes: ['6', '9', '11'] }
];

let countdownInterval = null;

export function unmountTracker() {
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}

function loadChecked() {
  try {
    const raw = localStorage.getItem(CHECKLIST_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveChecked(obj) {
  try {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(obj));
  } catch {}
}

export function renderTracker(container, { showToast }) {
  unmountTracker();
  setPageSEO({
    title: 'JNVST Exam Tracker, Eligibility Calculator & Checklist',
    description: 'Live countdown timers for JNVST Class 6, 9, and 11 exams, interactive Date of Birth eligibility calculator, step-by-step admission timeline, and persistent document checklist.',
    path: '/tracker'
  });

  let activeDocClass = 'all';
  let checkedMap = loadChecked();

  container.innerHTML = `
    <div class="page-shell">
      <div class="container">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>JNVST Exam Tracker</span>
        </nav>

        <header class="page-hero">
          <span class="section-eyebrow">Session 2027–28 Command Center</span>
          <h1 class="page-title">JNVST Exam <span class="text-gradient">Tracker &amp; Countdown</span></h1>
          <p class="page-subtitle">
            Monitor live exam clocks for Class 6, 9, and 11, verify Date of Birth eligibility in one tap, follow every admission milestone, and save your document checklist offline.
          </p>
        </header>

        <!-- Live Countdown Cards -->
        <div class="tracker-countdown-grid" id="tracker-clocks" aria-label="Live JNVST countdown clocks">
          ${TRACKER_EXAMS.map(
            (ex) => `
            <article class="countdown-card glass ${ex.accent === 'amber' ? 'countdown-card--amber' : ''}" data-tc-id="${ex.id}">
              <div>
                <span class="badge ${ex.accent === 'amber' ? 'badge-amber' : 'badge-new'}">${ex.title.includes('6') ? 'Class 6' : ex.title.includes('9') ? 'Class 9' : 'Class 11'}</span>
                <h2 class="countdown-title" style="margin-top:8px;">${ex.title}</h2>
                <div class="countdown-date">${ex.dateLabel}</div>
              </div>
              <div class="countdown-clock tabular">
                <div class="clock-box"><span class="clock-num" data-u="d">--</span><span class="clock-unit">Days</span></div>
                <div class="clock-box"><span class="clock-num" data-u="h">--</span><span class="clock-unit">Hrs</span></div>
                <div class="clock-box"><span class="clock-num" data-u="m">--</span><span class="clock-unit">Min</span></div>
                <div class="clock-box"><span class="clock-num" data-u="s">--</span><span class="clock-unit">Sec</span></div>
              </div>
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:var(--text-subtle); margin-bottom:4px;">
                  <span>Cycle Progress</span>
                  <span class="tabular" data-u="pct">--%</span>
                </div>
                <div class="progress-track"><span class="progress-fill" data-u="bar" style="width:0%"></span></div>
              </div>
            </article>`
          ).join('')}
        </div>

        <!-- Eligibility Calculator + Admission Timeline -->
        <div class="tracker-split">
          <section class="panel-card glass" aria-labelledby="elig-heading">
            <div>
              <span class="section-eyebrow">Instant Check</span>
              <h2 id="elig-heading" class="panel-title">Interactive Eligibility Calculator</h2>
              <p class="panel-desc">Enter your target admission class and Date of Birth to check standard NVS 2027–28 age eligibility windows instantly.</p>
            </div>

            <form id="elig-form" class="calc-form" novalidate>
              <div class="calc-row">
                <div class="field">
                  <label for="elig-class" class="field-label">Target Class</label>
                  <select id="elig-class" class="control-select">
                    <option value="6">Class 6 (JNVST)</option>
                    <option value="9">Class 9 (Lateral Entry)</option>
                    <option value="11">Class 11 (Lateral Entry)</option>
                  </select>
                </div>
                <div class="field">
                  <label for="elig-dob" class="field-label">Date of Birth</label>
                  <input type="date" id="elig-dob" class="control-input" required />
                </div>
              </div>

              <div class="field">
                <label for="elig-district-study" class="field-label">Schooling in Same District?</label>
                <select id="elig-district-study" class="control-select">
                  <option value="yes">Yes — studying in the same district</option>
                  <option value="no">No — different district</option>
                </select>
              </div>

              <button type="submit" class="btn btn-primary">Check Eligibility</button>
            </form>

            <div id="elig-result" class="eligibility-result" aria-live="polite">
              <strong style="font-size:0.94rem;">Waiting for your Date of Birth</strong>
              <span style="font-size:0.84rem; color:var(--text-muted);">
                Example Class 6 window: Born between <strong>May 1, 2015</strong> and <strong>July 31, 2017</strong> (inclusive).
              </span>
            </div>
          </section>

          <section class="panel-card glass" aria-labelledby="timeline-heading">
            <div>
              <span class="section-eyebrow">Roadmap</span>
              <h2 id="timeline-heading" class="panel-title">Admission Timeline (2027–28)</h2>
              <p class="panel-desc">Track every milestone from online form submission through hostel joining day.</p>
            </div>

            <div class="timeline-list">
              ${TIMELINE_STEPS.map(
                (st) => `
                <div class="timeline-step ${st.status}">
                  <span class="timeline-dot" aria-hidden="true"></span>
                  <div class="timeline-step-head">
                    <h4>${st.title}</h4>
                    <span class="badge ${st.status === 'done' ? 'badge-verified' : st.status === 'active' ? 'badge-new' : 'badge-neutral'}">
                      ${st.window}
                    </span>
                  </div>
                  <p>${st.desc}</p>
                </div>`
              ).join('')}
            </div>
          </section>
        </div>

        <!-- Expected Cutoff Estimator (Unofficial Guidance) -->
        <section class="panel-card glass" style="margin-bottom:28px;" aria-labelledby="cutoff-heading">
          <div>
            <span class="badge badge-amber" style="width:fit-content;">Unofficial Trend Reference · Past JNVST Cycles</span>
            <h2 id="cutoff-heading" class="panel-title" style="margin-top:8px;">Expected Cutoff Estimator (Class 6, Out of 100)</h2>
            <p class="panel-desc">Select Region, Category, and Area to view reference safe-score ranges and targeted preparation tips.</p>
          </div>
          <div class="explorer-filters glass" style="margin:0; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));">
            <div class="field">
              <label for="co-region" class="field-label">NVS Region</label>
              <select id="co-region" class="control-select">
                <option value="Lucknow">Lucknow</option>
                <option value="Jaipur">Jaipur</option>
                <option value="Patna">Patna</option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Bhopal">Bhopal</option>
                <option value="Pune">Pune</option>
                <option value="Hyderabad">Hyderabad</option>
                <option value="Shillong">Shillong</option>
              </select>
            </div>
            <div class="field">
              <label for="co-cat" class="field-label">Category</label>
              <select id="co-cat" class="control-select">
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>
            <div class="field">
              <label for="co-area" class="field-label">Area Quota</label>
              <select id="co-area" class="control-select">
                <option value="Rural">Rural (75% Quota)</option>
                <option value="Urban">Urban (25% Quota)</option>
              </select>
            </div>
          </div>
          <div id="co-output" class="eligibility-result verify" aria-live="polite"></div>
        </section>

        <!-- Checkable Document Checklist -->
        <section class="panel-card glass" aria-labelledby="checklist-heading">
          <div style="display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:14px;">
            <div>
              <span class="section-eyebrow">Saved Automatically in Browser</span>
              <h2 id="checklist-heading" class="panel-title">Document Verification Checklist</h2>
              <p class="panel-desc">Tick off every document as you gather it—your progress stays saved on this device even offline.</p>
            </div>
            <div class="no-print" style="display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-primary btn-sm" id="dl-checklist-pdf">${icons.download()} Export PDF</button>
              <button type="button" class="btn btn-ghost btn-sm" id="print-checklist-btn">Print Checklist</button>
              <button type="button" class="btn btn-ghost btn-sm" id="reset-checklist-btn">Reset</button>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px;">
            <div class="role-pills" role="group" aria-label="Filter documents by class" id="doc-class-filters">
              <button type="button" class="chip active" data-doc-class="all">All Classes</button>
              <button type="button" class="chip" data-doc-class="6">Class 6</button>
              <button type="button" class="chip" data-doc-class="9">Class 9</button>
              <button type="button" class="chip" data-doc-class="11">Class 11</button>
            </div>
            <div style="min-width:190px; flex:0 0 auto;">
              <div style="display:flex; justify-content:space-between; font-size:0.78rem; margin-bottom:4px;">
                <span style="color:var(--text-muted);">Readiness</span>
                <strong class="tabular" id="checklist-progress-label" style="color:var(--cyan-text);">0 / 0</strong>
              </div>
              <div class="progress-track"><span class="progress-fill" id="checklist-progress-bar" style="width:0%"></span></div>
            </div>
          </div>

          <div class="checklist-items" id="checklist-items"></div>
        </section>
      </div>
    </div>
  `;

  // Live Countdowns tick
  const tick = () => {
    const now = Date.now();
    TRACKER_EXAMS.forEach((ex) => {
      const card = container.querySelector(`[data-tc-id="${ex.id}"]`);
      if (!card) return;
      const target = new Date(ex.targetISO).getTime();
      const start = new Date(ex.startISO).getTime();
      const diff = Math.max(0, target - now);
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      const pad = (n) => String(n).padStart(2, '0');
      card.querySelector('[data-u="d"]').textContent = pad(d);
      card.querySelector('[data-u="h"]').textContent = pad(h);
      card.querySelector('[data-u="m"]').textContent = pad(m);
      card.querySelector('[data-u="s"]').textContent = pad(s);

      const pct = Math.min(100, Math.max(4, Math.round(((now - start) / (target - start)) * 100)));
      card.querySelector('[data-u="pct"]').textContent = `${pct}%`;
      card.querySelector('[data-u="bar"]').style.width = `${pct}%`;
    });
  };
  tick();
  countdownInterval = setInterval(tick, 1000);

  // Eligibility Calculator
  const form = container.querySelector('#elig-form');
  const resBox = container.querySelector('#elig-result');
  const clsSel = container.querySelector('#elig-class');
  const dobInput = container.querySelector('#elig-dob');
  const distSel = container.querySelector('#elig-district-study');

  clsSel.addEventListener('change', () => {
    const rule = ELIGIBILITY_RULES[clsSel.value];
    resBox.className = 'eligibility-result';
    resBox.innerHTML = `
      <strong style="font-size:0.94rem;">${rule.label}</strong>
      <span style="font-size:0.84rem; color:var(--text-muted);">
        Standard DOB window: <strong>${rule.minLabel}</strong> to <strong>${rule.maxLabel}</strong> (inclusive).
      </span>`;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const dob = dobInput.value;
    const cls = clsSel.value;
    const sameDistrict = distSel.value === 'yes';
    const rule = ELIGIBILITY_RULES[cls];

    if (!dob) {
      resBox.className = 'eligibility-result ineligible';
      resBox.innerHTML = `<strong>Please select your Date of Birth</strong><span style="font-size:0.84rem;">Choose a valid calendar date to verify eligibility.</span>`;
      dobInput.focus();
      return;
    }

    const dobTime = new Date(`${dob}T00:00:00`).getTime();
    const minTime = new Date(`${rule.minDOB}T00:00:00`).getTime();
    const maxTime = new Date(`${rule.maxDOB}T00:00:00`).getTime();
    const ageYears = ((new Date('2027-07-01').getTime() - dobTime) / (365.25 * 86400000)).toFixed(1);

    if (dobTime < minTime || dobTime > maxTime) {
      resBox.className = 'eligibility-result ineligible';
      resBox.innerHTML = `
        <span class="badge badge-urgent" style="width:fit-content;">Not Eligible (DOB Outside Window)</span>
        <strong style="font-size:1.02rem;">Age by July 2027: ~${ageYears} years</strong>
        <span style="font-size:0.85rem; color:var(--text-secondary);">
          For ${rule.label}, the candidate must be born between <strong>${rule.minLabel}</strong> and <strong>${rule.maxLabel}</strong> (both inclusive).
        </span>
        <span style="font-size:0.78rem; color:var(--text-muted);">Tip: Always confirm final cut-offs in the official NVS prospectus at navodaya.gov.in.</span>`;
    } else if (!sameDistrict) {
      resBox.className = 'eligibility-result verify';
      resBox.innerHTML = `
        <span class="badge badge-amber" style="width:fit-content;">Age Eligible · Verify District Rule</span>
        <strong style="font-size:1.02rem;">Age by July 2027: ~${ageYears} years</strong>
        <span style="font-size:0.85rem; color:var(--text-secondary);">
          Your Date of Birth falls inside the ${rule.label} window, but NVS requires qualifying schooling inside the <strong>same district</strong> where the JNV is located.
        </span>`;
    } else {
      resBox.className = 'eligibility-result eligible';
      resBox.innerHTML = `
        <span class="badge badge-verified" style="width:fit-content;">Eligible to Apply</span>
        <strong style="font-size:1.02rem;">Matches ${rule.label} Criteria</strong>
        <span style="font-size:0.85rem; color:var(--text-secondary);">
          Estimated age by July 2027: <strong>~${ageYears} years</strong>. ${rule.note}
        </span>`;
    }
  });

  // Document Checklist
  const paintChecklist = () => {
    const items = DOCUMENTS.filter((d) => activeDocClass === 'all' || d.classes.includes(activeDocClass));
    const listEl = container.querySelector('#checklist-items');
    listEl.innerHTML = items
      .map((d) => {
        const isChecked = Boolean(checkedMap[d.id]);
        return `
        <label class="check-row ${isChecked ? 'checked' : ''}">
          <input type="checkbox" data-doc-id="${d.id}" ${isChecked ? 'checked' : ''} />
          <span>
            <strong>${d.label}</strong>
            <small>${d.detail}</small>
          </span>
        </label>`;
      })
      .join('');

    const doneCount = items.filter((d) => checkedMap[d.id]).length;
    const pct = items.length ? Math.round((doneCount / items.length) * 100) : 0;
    container.querySelector('#checklist-progress-label').textContent = `${doneCount} / ${items.length} (${pct}%)`;
    container.querySelector('#checklist-progress-bar').style.width = `${pct}%`;

    listEl.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        checkedMap[cb.dataset.docId] = cb.checked;
        saveChecked(checkedMap);
        paintChecklist();
      });
    });
  };

  container.querySelectorAll('[data-doc-class]').forEach((btn) => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('[data-doc-class]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeDocClass = btn.dataset.docClass;
      paintChecklist();
    });
  });

  container.querySelector('#print-checklist-btn')?.addEventListener('click', () => window.print());

  container.querySelector('#reset-checklist-btn').addEventListener('click', () => {
    checkedMap = {};
    saveChecked(checkedMap);
    paintChecklist();
    showToast('Checklist cleared');
  });

  container.querySelector('#dl-checklist-pdf').addEventListener('click', () => {
    const items = DOCUMENTS.filter((d) => activeDocClass === 'all' || d.classes.includes(activeDocClass));
    triggerPdfDownload(`jnvst-document-checklist-class-${activeDocClass}.pdf`, {
      title: `JNVST Document Verification Checklist (${activeDocClass === 'all' ? 'Classes 6/9/11' : `Class ${activeDocClass}`})`,
      subtitle: 'Generated offline from JNV Times /tracker',
      lines: items.map((d) => `[${checkedMap[d.id] ? 'DONE' : '    '}] ${d.label} - ${d.detail}`)
    });
    showToast('Checklist PDF downloaded');
  });

  paintChecklist();

  // Expected Cutoff Estimator logic (clearly unofficial guidance)
  const regionBias = { Lucknow: 2, Jaipur: 2, Patna: 1, Chandigarh: 1, Bhopal: 0, Pune: 0, Hyderabad: -1, Shillong: -3 };
  const catBase = { General: 86, OBC: 82, SC: 76, ST: 71 };
  const updateCutoff = () => {
    const reg = container.querySelector('#co-region').value;
    const cat = container.querySelector('#co-cat').value;
    const area = container.querySelector('#co-area').value;
    const urbanBonus = area === 'Urban' ? 3 : 0;
    const center = Math.min(97, Math.max(60, catBase[cat] + (regionBias[reg] || 0) + urbanBonus));
    const low = Math.max(58, center - 3);
    const high = Math.min(99, center + 3);
    const tip =
      center >= 88
        ? 'Aim for 38+/40 in Mental Ability and zero silly OMR errors—every single mark matters in high-competition districts.'
        : center >= 80
        ? 'Secure 35+/40 in Mental Ability and prioritize speed in Arithmetic fractions & percentages.'
        : 'Master unseen Language passages and daily 20-question Mental Ability drills for a strong safety buffer.';

    container.querySelector('#co-output').innerHTML = `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
        <div>
          <span style="font-size:0.78rem; color:var(--text-muted);">${reg} Region · ${cat} · ${area}</span>
          <div style="font-size:1.55rem; font-weight:800; color:var(--amber-text);" class="tabular">${low} – ${high} / 100 marks</div>
        </div>
        <span class="badge badge-neutral">Unofficial Estimate</span>
      </div>
      <span style="font-size:0.86rem; color:var(--text-secondary);"><strong>Prep Tip:</strong> ${tip}</span>
      <span style="font-size:0.74rem; color:var(--text-muted);">Note: Actual district cutoffs vary yearly with applicants and vacancies. Reference only.</span>`;
  };
  ['#co-region', '#co-cat', '#co-area'].forEach((sel) =>
    container.querySelector(sel)?.addEventListener('change', updateCutoff)
  );
  updateCutoff();
}
