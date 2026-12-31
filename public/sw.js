/* ==========================================================================
   JNV Times Service Worker — jnvtimes-sw-v14 (Next.js App Router + Spark Plan)
   - Cache-First: /_next/static/**, /assets/**, fonts, icons, images
   - Network-First (with cache fallback): HTML page navigations (deploys appear immediately)
   - Stale-While-Revalidate: bundled JSON datasets
   - Network-Only: /api/** (incl. /api/ejnv-tutor), /admin*, Firebase Auth/Firestore
   ========================================================================== */

const CACHE_VERSION = 'jnvtimes-sw-v14';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;

const PRECACHE_STATIC = ['/assets/favicon.svg', '/assets/og-image.svg', '/offline.html'];
const PRECACHE_PAGES = ['/', '/e-jnv', '/jnvst-prep', '/jnvst-prep/omr', '/jnvst-prep/alerts', '/jnvst-prep/mocks', '/jnvst-prep/cutoff-checker', '/jnvst-prep/eligibility', '/partners/dakshana', '/products', '/services', '/careers', '/careers/nvs-jobs', '/courses', '/notes', '/directory', '/resources', '/resources/admission-documents', '/notices', '/community', '/alumni', '/alumni/stories', '/alerts', '/faq', '/campus-life', '/offline'];

const BYPASS_HOST_PATTERNS = [
  /firebaseio\.com$/i,
  /firestore\.googleapis\.com$/i,
  /identitytoolkit\.googleapis\.com$/i,
  /securetoken\.googleapis\.com$/i,
  /firebasestorage\.googleapis\.com$/i,
  /googletagmanager\.com$/i,
  /google-analytics\.com$/i,
  /googlesyndication\.com$/i,
  /doubleclick\.net$/i
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then((cache) =>
        Promise.allSettled(PRECACHE_STATIC.map((url) => cache.add(url)))
      ),
      caches.open(PAGES_CACHE).then((cache) =>
        Promise.allSettled(PRECACHE_PAGES.map((url) => cache.add(url)))
      )
    ]).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== STATIC_CACHE && k !== PAGES_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CLEAR_CACHE') {
    event.waitUntil(
      caches.keys().then((keys) =>
        Promise.all(keys.filter((k) => k.startsWith('jnvtimes-')).map((k) => caches.delete(k)))
      )
    );
  }
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/assets/') ||
    /\.(?:woff2?|ttf|otf|png|jpe?g|webp|svg|ico|gif)$/i.test(pathname)
  );
}

function isNetworkOnlyPath(pathname) {
  return (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/affiliate') ||
    pathname.startsWith('/cart') ||
    pathname.startsWith('/my-courses') ||
    (pathname.startsWith('/courses/') && pathname.endsWith('/learn')) ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/payment') ||
    pathname.startsWith('/orders') ||
    pathname === '/sw.js' ||
    pathname === '/ads.txt' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/feed.xml'
  );
}

function isCoreSvrPath(pathname) {
  return (
    pathname === '/' ||
    pathname === '/e-jnv' ||
    pathname === '/jnvst-prep' ||
    pathname.startsWith('/jnvst-prep/') ||
    pathname.startsWith('/jnv/') ||
    pathname === '/notices' ||
    pathname === '/community' ||
    pathname === '/alerts' ||
    pathname === '/student' ||
    pathname === '/teacher' ||
    pathname.startsWith('/alumni') ||
    pathname.startsWith('/careers') ||
    pathname.startsWith('/resources/') ||
    pathname === '/partners/dakshana' ||
    pathname.startsWith('/partners/dakshana/') ||
    pathname === '/products' ||
    pathname === '/store' ||
    pathname === '/services' ||
    pathname === '/courses' ||
    pathname.startsWith('/courses/') ||
    pathname === '/notes' ||
    pathname === '/directory' ||
    pathname.startsWith('/directory/') ||
    pathname === '/resources' ||
    pathname === '/faq' ||
    pathname === '/roadmap' ||
    pathname.startsWith('/roadmap/') ||
    pathname === '/campus-life' ||
    pathname === '/tracker' ||
    pathname === '/quiz' ||
    pathname === '/updates' ||
    pathname.startsWith('/updates/') ||
    pathname.endsWith('.json')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never cache Firebase Auth/Firestore, Analytics, or AdSense requests
  if (BYPASS_HOST_PATTERNS.some((re) => re.test(url.hostname))) return;

  // Google Fonts: Stale-While-Revalidate for fast EN | HI typography on repeat visits
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((res) => {
              if (res && res.ok) cache.put(request, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || network;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Network-only for APIs (including /api/ejnv-tutor), /admin*, and meta files
  if (isNetworkOnlyPath(url.pathname) || request.headers.has('authorization')) return;

  // Cache-First for immutable Next.js static chunks, icons, fonts, and images
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.open(STATIC_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          if (cached) return cached;
          return fetch(request).then((res) => {
            if (res && res.ok && res.type !== 'opaque') {
              cache.put(request, res.clone());
            }
            return res;
          });
        })
      )
    );
    return;
  }

  // HTML navigations: Network-First so new deploys appear immediately, falling back to cache offline
  if (request.mode === 'navigate') {
    event.respondWith(
      caches.open(PAGES_CACHE).then((cache) =>
        fetch(request)
          .then((res) => {
            if (res && res.ok) {
              cache.put(request, res.clone());
            }
            return res;
          })
          .catch(async () => {
            return (
              (await cache.match(request)) ||
              (await cache.match('/offline')) ||
              (await caches.match('/offline.html')) ||
              (await cache.match('/'))
            );
          })
      )
    );
    return;
  }

  // Stale-While-Revalidate for bundled JSON datasets and RSC payloads
  if (isCoreSvrPath(url.pathname)) {
    event.respondWith(
      caches.open(PAGES_CACHE).then((cache) =>
        cache.match(request).then((cached) => {
          const network = fetch(request)
            .then((res) => {
              if (res && res.ok) {
                cache.put(request, res.clone());
              }
              return res;
            })
            .catch(() => cached || Response.error());
          return cached || network;
        })
      )
    );
  }
});
