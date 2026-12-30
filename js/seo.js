/* Dynamic SEO meta + JSON-LD updater for SPA routes & [slug] detail pages */

const DEFAULT_TITLE = 'JNV Times (jnvtimes.in) — The Pulse of Every Navodayan | JNVST Updates & Info';
const DEFAULT_DESC =
  'JNV Times is an independent digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants. Get JNVST updates, Class 6/9/11 lateral entry guides, CBSE board results, 650+ JNVs directory, PYQs, and exam countdowns.';

export function setPageSEO({ title, description, path = '/', jsonLd = null } = {}) {
  const fullTitle = title ? `${title} | JNV Times (jnvtimes.in)` : DEFAULT_TITLE;
  const desc = description || DEFAULT_DESC;
  const canonicalUrl = `https://jnvtimes.in${path.startsWith('/') ? path : `/${path}`}`;

  document.title = fullTitle;

  const setMeta = (selector, attr, val) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute(attr, val);
  };

  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', fullTitle);
  setMeta('meta[property="og:description"]', 'content', desc);
  setMeta('meta[property="og:url"]', 'content', canonicalUrl);
  setMeta('meta[name="twitter:title"]', 'content', fullTitle);
  setMeta('meta[name="twitter:description"]', 'content', desc);
  setMeta('link[rel="canonical"]', 'href', canonicalUrl);

  // Inject or remove page-specific JSON-LD structured data
  const existing = document.getElementById('dynamic-jsonld');
  if (!jsonLd) {
    if (existing) existing.remove();
    return;
  }
  const script = existing || document.createElement('script');
  script.id = 'dynamic-jsonld';
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(jsonLd);
  if (!existing) document.head.appendChild(script);
}
