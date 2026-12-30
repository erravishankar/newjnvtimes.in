/* ==========================================================================
   /quiz — Daily JNVST Quick Quiz (5 Questions + Streak + WhatsApp Share)
   - Reads from Firestore `quizzes` collection with instant fallback mock set
   - Bilingual EN | हिं UI labels
   - Persists daily streak in localStorage (`jnvtimes-quiz-streak-v1`)
   ========================================================================== */

import { setPageSEO } from '../seo.js';
import { getDailyQuizQuestions, getDataSourceMode } from '../services/firestore.js';
import { whatsappShareUrl } from '../components/share.js';

const STREAK_KEY = 'jnvtimes-quiz-streak-v1';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function getTodayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getYesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadStreak() {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        streak: Number(parsed.streak) || 0,
        lastDate: parsed.lastDate || '',
        bestScore: Number(parsed.bestScore) || 0
      };
    }
  } catch {}
  return { streak: 0, lastDate: '', bestScore: 0 };
}

function recordQuizCompletion(score) {
  const today = getTodayStr();
  const yesterday = getYesterdayStr();
  const prev = loadStreak();
  let nextStreak = prev.streak;

  if (prev.lastDate === today) {
    nextStreak = Math.max(1, prev.streak);
  } else if (prev.lastDate === yesterday) {
    nextStreak = prev.streak + 1;
  } else {
    nextStreak = 1;
  }

  const next = {
    streak: nextStreak,
    lastDate: today,
    bestScore: Math.max(prev.bestScore, score)
  };
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export async function renderQuizPage(container, ctx) {
  const isHi = document.documentElement.getAttribute('lang') === 'hi';

  setPageSEO({
    title: isHi ? 'दैनिक JNVST क्विज़' : 'Daily JNVST Quick Quiz (5 Questions)',
    description:
      'Practice 5 daily JNVST questions covering Mental Ability, Arithmetic, and Language with instant explanations, daily streak tracking, and WhatsApp score sharing.',
    path: '/quiz'
  });

  const questions = (await getDailyQuizQuestions()).slice(0, 5);
  let idx = 0;
  let score = 0;
  let answered = false;
  let streakInfo = loadStreak();

  const renderShell = () => {
    if (idx >= questions.length) {
      streakInfo = recordQuizCompletion(score);
      const pct = Math.round((score / questions.length) * 100);
      const verdict =
        score === 5
          ? isHi ? 'शानदार! Navodayan Topper स्कोर!' : 'Outstanding! Topper-Level Score!'
          : score >= 3
          ? isHi ? 'बहुत बढ़िया! रोज़ अभ्यास जारी रखें।' : 'Great job! Keep your daily streak alive.'
          : isHi ? 'अच्छा प्रयास! व्याख्या पढ़कर फिर खेलें।' : 'Good try! Review explanations and retry.';

      const shareMsg = isHi
        ? `मैंने JNV Times दैनिक JNVST क्विज़ में ${score}/${questions.length} (${pct}%) स्कोर किया! मेरी स्ट्रीक: ${streakInfo.streak} दिन 🔥 आप भी प्रयास करें:`
        : `I scored ${score}/${questions.length} (${pct}%) on today's JNV Times Daily JNVST Quiz! Streak: ${streakInfo.streak} day(s) 🔥 Try it here:`;

      container.innerHTML = `
        <div class="page-shell">
          <div class="container" style="max-width:720px;">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a href="/" data-link>${isHi ? 'होम' : 'Home'}</a>
              <span aria-hidden="true">/</span>
              <span>${isHi ? 'दैनिक क्विज़' : 'Daily Quiz'}</span>
            </nav>

            <section class="panel-card glass" style="padding:32px; text-align:center; align-items:center;">
              <span class="badge badge-amber">🔥 ${streakInfo.streak} ${isHi ? 'दिन की स्ट्रीक' : 'Day Streak'}</span>
              <h1 class="page-title">${score} / ${questions.length}</h1>
              <p class="panel-desc" style="font-size:1.05rem; color:var(--text-primary);">${verdict}</p>

              <div class="modal-info-grid" style="width:100%; max-width:420px;">
                <div class="modal-info-box"><span>${isHi ? 'सटीकता' : 'Accuracy'}</span><strong class="tabular">${pct}%</strong></div>
                <div class="modal-info-box"><span>${isHi ? 'सर्वश्रेष्ठ स्कोर' : 'Best Score'}</span><strong class="tabular">${streakInfo.bestScore}/${questions.length}</strong></div>
              </div>

              <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-top:8px;">
                <a href="${whatsappShareUrl(shareMsg, 'https://jnvtimes.in/quiz')}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
                  ${isHi ? 'WhatsApp पर स्कोर शेयर करें' : 'Share My Score on WhatsApp'}
                </a>
                <button type="button" class="btn btn-primary" id="quiz-retry-btn">
                  ${isHi ? 'फिर से अभ्यास करें' : 'Practice Again'}
                </button>
                <a href="/resources" data-link class="btn btn-ghost">
                  ${isHi ? 'PYQ वॉल्ट खोलें' : 'Open PYQ Vault'}
                </a>
              </div>
            </section>
          </div>
        </div>`;

      container.querySelector('#quiz-retry-btn')?.addEventListener('click', () => {
        idx = 0;
        score = 0;
        answered = false;
        renderShell();
      });
      return;
    }

    const q = questions[idx];
    const progressPct = Math.round((idx / questions.length) * 100);
    const questionText = isHi && q.questionHi ? q.questionHi : q.question;
    const explanationText = isHi && q.explanationHi ? q.explanationHi : q.explanation;

    container.innerHTML = `
      <div class="page-shell">
        <div class="container" style="max-width:740px;">
          <nav class="breadcrumb" aria-label="Breadcrumb">
            <a href="/" data-link>${isHi ? 'होम' : 'Home'}</a>
            <span aria-hidden="true">/</span>
            <span>${isHi ? 'दैनिक JNVST क्विज़' : 'Daily JNVST Quiz'}</span>
          </nav>

          <header class="page-hero" style="margin-bottom:20px;">
            <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
              <span class="badge badge-new">${getDataSourceMode() === 'firestore' ? 'Firestore: quizzes' : 'Daily Practice Set'}</span>
              <span class="badge badge-amber">🔥 ${streakInfo.streak} ${isHi ? 'दिन स्ट्रीक' : 'Day Streak'}</span>
              <span class="badge badge-verified tabular">${isHi ? 'स्कोर' : 'Score'}: ${score}/${questions.length}</span>
            </div>
            <h1 class="page-title">${isHi ? 'दैनिक JNVST' : 'Daily JNVST'} <span class="text-gradient">${isHi ? 'क्विक क्विज़' : 'Quick Quiz'}</span></h1>
          </header>

          <section class="panel-card glass" style="padding:26px;">
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px;">
              <span class="badge badge-neutral">${esc(q.section)}</span>
              <span class="tabular" style="font-size:0.82rem; color:var(--text-muted);">
                ${isHi ? `प्रश्न ${idx + 1} / ${questions.length}` : `Question ${idx + 1} of ${questions.length}`}
              </span>
            </div>

            <div class="progress-track"><span class="progress-fill" style="width:${progressPct}%"></span></div>

            <h2 style="font-size:1.18rem; line-height:1.45;">${esc(questionText)}</h2>

            <div id="quiz-options" style="display:grid; grid-template-columns:1fr; gap:10px;">
              ${q.options
                .map(
                  (opt, optIdx) => `
                <button type="button" class="quiz-option-btn" data-opt-idx="${optIdx}">
                  <span class="quiz-letter">${String.fromCharCode(65 + optIdx)}</span>
                  <span>${esc(opt)}</span>
                </button>`
                )
                .join('')}
            </div>

            <div id="quiz-feedback" class="eligibility-result" aria-live="polite" hidden></div>

            <div style="display:flex; justify-content:flex-end;">
              <button type="button" class="btn btn-primary" id="quiz-next-btn" hidden>
                ${idx + 1 === questions.length ? (isHi ? 'परिणाम देखें →' : 'See My Score →') : (isHi ? 'अगला प्रश्न →' : 'Next Question →')}
              </button>
            </div>
          </section>
        </div>
      </div>
    `;

    const feedbackEl = container.querySelector('#quiz-feedback');
    const nextBtn = container.querySelector('#quiz-next-btn');

    container.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        answered = true;
        const chosen = Number(btn.dataset.optIdx);
        const isCorrect = chosen === q.correctIndex;
        if (isCorrect) score++;

        container.querySelectorAll('[data-opt-idx]').forEach((b) => {
          const i = Number(b.dataset.optIdx);
          b.disabled = true;
          if (i === q.correctIndex) b.classList.add('correct');
          else if (i === chosen) b.classList.add('wrong');
        });

        feedbackEl.hidden = false;
        feedbackEl.className = `eligibility-result ${isCorrect ? 'eligible' : 'ineligible'}`;
        feedbackEl.innerHTML = `
          <strong>${isCorrect ? (isHi ? 'सही उत्तर!' : 'Correct!') : (isHi ? 'गलत उत्तर' : 'Not quite right')}</strong>
          <span style="font-size:0.88rem; color:var(--text-secondary);">${esc(explanationText)}</span>`;
        nextBtn.hidden = false;
        nextBtn.focus();
      });
    });

    nextBtn.addEventListener('click', () => {
      idx++;
      answered = false;
      renderShell();
    });
  };

  renderShell();
}
