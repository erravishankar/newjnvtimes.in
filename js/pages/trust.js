/* AdSense Trust & Compliance Pages: /about, /contact, /privacy-policy, /disclaimer */

import { setPageSEO } from '../seo.js';

const TRUST_CONTENT = {
  about: {
    badge: 'About Us',
    badgeClass: 'badge-new',
    title: 'About JNV Times',
    seoTitle: 'About JNV Times',
    desc: 'Learn about JNV Times, an independent digital hub built for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.',
    paragraphs: [
      '<strong>JNV Times (jnvtimes.in)</strong> is an independent, community-driven digital hub dedicated to Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, and aspirants across India’s 8 NVS regions.',
      'We bring together JNVST admission alerts, Class 6/9/11 lateral entry guides, CBSE board trackers, Previous Year Question Papers (PYQs), interactive school profiles, and alumni spotlights in a lightweight, mobile-first interface built for Indian networks.',
      '<strong>Independent Portal:</strong> JNV Times is not affiliated with, endorsed by, or operated by Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education.'
    ],
    actions: `<a href="/contact" data-link class="btn btn-primary btn-sm">Contact Desk</a><a href="/disclaimer" data-link class="btn btn-ghost btn-sm">Read Disclaimer</a>`
  },
  contact: {
    badge: 'Contact Desk',
    badgeClass: 'badge-amber',
    title: 'Contact JNV Times',
    seoTitle: 'Contact JNV Times',
    desc: 'Reach the JNV Times editorial team for corrections, campus stories, alumni drives, or partnership inquiries.',
    paragraphs: [
      'Have a notice correction, alumni scholarship drive, campus highlight, or advertising inquiry? Reach our editorial desk anytime.',
      '<div class="modal-info-grid"><div class="modal-info-box"><span>Editorial &amp; Corrections</span><strong>hello@jnvtimes.in</strong></div><div class="modal-info-box"><span>Response Time</span><strong>Within 24–48 hours</strong></div></div>',
      'Students, teachers, and alumni can submit campus stories or notices directly through our moderated <code>/contribute</code> portal.'
    ],
    actions: `<a href="/contribute" data-link class="btn btn-primary btn-sm">Submit Campus News →</a><a href="/about" data-link class="btn btn-ghost btn-sm">About Us</a>`
  },
  privacy: {
    badge: 'Privacy & Data',
    badgeClass: 'badge-verified',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy',
    desc: 'Privacy policy covering Google Analytics 4, Google AdSense cookies, localStorage preferences, and community submissions on jnvtimes.in.',
    paragraphs: [
      '<em>Last updated: December 30, 2026</em>',
      '<strong>Browser Storage:</strong> Your dark/light theme, EN/HI language choice, bookmarks, and JNVST document checklist are stored exclusively in your browser’s <code>localStorage</code> and are never sold to third parties.',
      '<strong>Analytics &amp; AdSense:</strong> JNV Times may use Google Analytics 4 (with IP anonymization) to understand popular study pages and Google AdSense to keep PYQs free. Third-party ad vendors may use cookies to serve relevant ads; you can opt out of personalized ads anytime in Google Ads Settings.',
      '<strong>Community Submissions:</strong> Data submitted via <code>/contribute</code> is moderated before publishing. Avoid including personal phone numbers or confidential student information.'
    ],
    actions: `<a href="/disclaimer" data-link class="btn btn-ghost btn-sm">View Disclaimer</a><a href="/contact" data-link class="btn btn-ghost btn-sm">Contact Us</a>`
  },
  disclaimer: {
    badge: 'Important Notice',
    badgeClass: 'badge-urgent',
    title: 'Disclaimer',
    seoTitle: 'Disclaimer — Independent JNV Portal',
    desc: 'jnvtimes.in is an independent portal for Jawahar Navodaya Vidyalaya info and is not an official NVS website.',
    paragraphs: [
      '<strong>JNV Times (jnvtimes.in)</strong> is an <strong>independent</strong> informational portal for Jawahar Navodaya Vidyalaya (JNV) students, alumni, teachers, and aspirants. It is <strong>not</strong> an official website of Navodaya Vidyalaya Samiti (NVS), CBSE, or the Ministry of Education, Government of India.',
      'While we work carefully to keep JNVST updates, lateral entry guides, school profiles, and PYQ blueprints accurate, visitors must always verify final admit cards, seat matrices, result declarations, and recruitment circulars directly on <a href="https://navodaya.gov.in" target="_blank" rel="noopener noreferrer" style="color:var(--cyan-text);">navodaya.gov.in</a> and <a href="https://www.cbse.gov.in" target="_blank" rel="noopener noreferrer" style="color:var(--cyan-text);">cbse.gov.in</a>.'
    ],
    actions: `<a href="/updates" data-link class="btn btn-primary btn-sm">Browse Updates</a><a href="/about" data-link class="btn btn-ghost btn-sm">About JNV Times</a>`
  }
};

export function renderTrustPage(container, key) {
  const page = TRUST_CONTENT[key];
  if (!page) return;
  const path = key === 'privacy' ? '/privacy-policy' : `/${key}`;
  setPageSEO({ title: page.seoTitle, description: page.desc, path });

  container.innerHTML = `
    <div class="page-shell">
      <div class="container" style="max-width:820px;">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/" data-link>Home</a>
          <span aria-hidden="true">/</span>
          <span>${page.title}</span>
        </nav>
        <article class="article-body glass">
          <span class="badge ${page.badgeClass}" style="width:fit-content;">${page.badge}</span>
          <h1 class="page-title">${page.title}</h1>
          ${page.paragraphs.map((p) => (p.startsWith('<div') ? p : `<p>${p}</p>`)).join('')}
          <div style="display:flex; flex-wrap:wrap; gap:10px; padding-top:8px;">${page.actions}</div>
        </article>
      </div>
    </div>
  `;
}
