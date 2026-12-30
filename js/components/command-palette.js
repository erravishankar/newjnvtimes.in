/* ==========================================================================
   Global Command Palette (Cmd+K / Ctrl+K) for Live SPA Preview
   - Searches Notices, JNV Schools, Study Resources & Quick Jump Actions
   - Arrow Up/Down + Enter + Escape keyboard navigation
   - Respects active EN/HI language toggle and dark/light theme
   ========================================================================== */

import { getNotices, getSchools, getResources } from '../services/firestore.js';

const COPY = {
  en: {
    placeholder: 'Search notices, JNV schools, PYQs, or jump to a page…',
    actions: 'Quick Jump',
    notices: 'Notices',
    schools: 'JNV Schools',
    resources: 'Resources',
    empty: 'No matching results. Try "Jaipur", "LEST", or "Maths".',
    goTracker: 'Go to JNVST Exam Tracker',
    goResources: 'Go to Smart PYQ & Study Vault',
    goDirectory: 'Go to Navodaya Explorer',
    goUpdates: 'Go to Notice Alert Hub',
    goContribute: 'Go to Submit Campus News',
    goQuiz: 'Take Daily JNVST Quick Quiz',
    goAlumni: 'Browse Alumni Directory',
    hint: '↑↓ Navigate · ↵ Open · Esc Close'
  },
  hi: {
    placeholder: 'नोटिस, JNV स्कूल, PYQ या पेज खोजें…',
    actions: 'त्वरित नेविगेशन',
    notices: 'नोटिस',
    schools: 'JNV स्कूल',
    resources: 'संसाधन',
    empty: 'कोई परिणाम नहीं मिला। "Jaipur", "LEST" या "Maths" आज़माएं।',
    goTracker: 'JNVST एग्ज़ाम ट्रैकर खोलें',
    goResources: 'PYQ और स्टडी वॉल्ट खोलें',
    goDirectory: 'नवोदय एक्सप्लोरर खोलें',
    goUpdates: 'नोटिस अलर्ट हब खोलें',
    goContribute: 'कैंपस न्यूज़ भेजें',
    goQuiz: 'दैनिक JNVST क्विज़ खेलें',
    goAlumni: 'पूर्व छात्र डायरेक्टरी देखें',
    hint: '↑↓ चुनें · ↵ खोलें · Esc बंद करें'
  }
};

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export function initCommandPalette({ navigate }) {
  const backdrop = document.createElement('div');
  backdrop.id = 'cmd-palette';
  backdrop.className = 'cmd-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-label', 'Global Command Palette');
  backdrop.hidden = true;
  backdrop.innerHTML = `
    <div class="cmd-panel glass">
      <div class="cmd-input-row">
        <input id="cmd-input" type="search" class="cmd-input" autocomplete="off" />
        <button type="button" class="btn btn-ghost btn-sm" id="cmd-close-btn">Esc</button>
      </div>
      <div id="cmd-results" class="cmd-results" role="listbox"></div>
      <div id="cmd-footer" class="cmd-footer"></div>
    </div>`;
  document.body.appendChild(backdrop);

  const input = backdrop.querySelector('#cmd-input');
  const resultsEl = backdrop.querySelector('#cmd-results');
  const footerEl = backdrop.querySelector('#cmd-footer');

  let cachedData = null;
  let items = [];
  let activeIdx = 0;

  const getLang = () => (document.documentElement.getAttribute('lang') === 'hi' ? 'hi' : 'en');

  const close = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  const render = () => {
    const t = COPY[getLang()];
    input.placeholder = t.placeholder;
    footerEl.textContent = t.hint;

    const q = input.value.trim().toLowerCase();
    const actions = [
      { title: t.goTracker, meta: '/tracker', href: '/tracker', group: t.actions },
      { title: t.goResources, meta: '/resources', href: '/resources', group: t.actions },
      { title: t.goDirectory, meta: '/directory', href: '/directory', group: t.actions },
      { title: t.goUpdates, meta: '/updates', href: '/updates', group: t.actions },
      { title: t.goContribute, meta: '/contribute', href: '/contribute', group: t.actions },
      { title: t.goQuiz, meta: '/quiz', href: '/quiz', group: t.actions },
      { title: t.goAlumni, meta: '/alumni', href: '/alumni', group: t.actions }
    ];

    const notices = (cachedData?.notices || []).map((n) => ({
      title: n.title,
      meta: `${n.category} · ${n.priority}`,
      href: `/updates/${n.slug}`,
      group: t.notices
    }));
    const schools = (cachedData?.schools || []).map((s) => ({
      title: s.name,
      meta: `${s.district}, ${s.state} · ${s.region}`,
      href: `/directory/${s.slug}`,
      group: t.schools
    }));
    const resources = (cachedData?.resources || []).map((r) => ({
      title: r.title,
      meta: `${r.examType} · ${r.classLevel} · ${r.subject}`,
      href: '/resources',
      group: t.resources
    }));

    items = !q
      ? [...actions, ...notices.slice(0, 3), ...schools.slice(0, 3)]
      : [...actions, ...notices, ...schools, ...resources]
          .filter((x) => `${x.title} ${x.meta}`.toLowerCase().includes(q))
          .slice(0, 14);

    activeIdx = Math.min(activeIdx, Math.max(0, items.length - 1));

    if (!items.length) {
      resultsEl.innerHTML = `<div class="search-empty">${esc(t.empty)}</div>`;
      return;
    }

    resultsEl.innerHTML = items
      .map(
        (item, i) => `
      <button type="button" class="cmd-item ${i === activeIdx ? 'active' : ''}" role="option" aria-selected="${i === activeIdx}" data-cmd-idx="${i}">
        <div class="search-result-main">
          <div class="search-result-title">${esc(item.title)}</div>
          <div class="search-result-meta">${esc(item.meta)}</div>
        </div>
        <span class="badge badge-neutral">${esc(item.group)}</span>
      </button>`
      )
      .join('');

    resultsEl.querySelectorAll('[data-cmd-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = items[Number(btn.dataset.cmdIdx)];
        if (target) {
          close();
          navigate(target.href);
        }
      });
      btn.addEventListener('mouseenter', () => {
        activeIdx = Number(btn.dataset.cmdIdx);
        resultsEl.querySelectorAll('.cmd-item').forEach((el, k) => el.classList.toggle('active', k === activeIdx));
      });
    });
  };

  const open = async () => {
    backdrop.hidden = false;
    document.body.style.overflow = 'hidden';
    input.value = '';
    activeIdx = 0;
    if (!cachedData) {
      const [notices, schools, resources] = await Promise.all([getNotices(), getSchools(), getResources()]);
      cachedData = { notices, schools, resources };
    }
    render();
    setTimeout(() => input.focus(), 20);
  };

  input.addEventListener('input', () => {
    activeIdx = 0;
    render();
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = Math.min(activeIdx + 1, Math.max(0, items.length - 1));
      render();
      resultsEl.querySelector('.cmd-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = Math.max(activeIdx - 1, 0);
      render();
      resultsEl.querySelector('.cmd-item.active')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items[activeIdx]) {
      e.preventDefault();
      const target = items[activeIdx];
      close();
      navigate(target.href);
    }
  });

  backdrop.querySelector('#cmd-close-btn').addEventListener('click', close);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.hidden) open();
      else close();
    } else if (e.key === 'Escape' && !backdrop.hidden) {
      close();
    }
  });

  return { open, close };
}
