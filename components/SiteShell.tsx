'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Bell,
  BookOpen,
  Bookmark,
  Compass,
  Home,
  MapPin,
  Menu,
  Moon,
  Search,
  Sun,
  X
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';

export interface SavedBookmark {
  id: string;
  title: string;
  meta: string;
  href: string;
}

interface BookmarkCtx {
  items: SavedBookmark[];
  isSaved: (id: string) => boolean;
  toggle: (item: SavedBookmark) => void;
  clear: () => void;
}

const BookmarkContext = createContext<BookmarkCtx | null>(null);
const BM_KEY = 'jnvtimes-next-bookmarks-v1';

export function useBookmarks() {
  const ctx = useContext(BookmarkContext);
  if (!ctx) throw new Error('useBookmarks must be used inside SiteShell');
  return ctx;
}

export function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { lang, toggleLang, t } = useLanguage();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [waDismissed, setWaDismissed] = useState(true);
  const [items, setItems] = useState<SavedBookmark[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('jnvtimes-theme');
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      }
      const savedBm = localStorage.getItem(BM_KEY);
      if (savedBm) setItems(JSON.parse(savedBm));
      setWaDismissed(localStorage.getItem('jnvtimes-wa-dismissed') === '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('jnvtimes-theme', next);
    } catch {
      // ignore
    }
  };

  const persist = (next: SavedBookmark[]) => {
    setItems(next);
    try {
      localStorage.setItem(BM_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const bmValue: BookmarkCtx = {
    items,
    isSaved: (id) => items.some((x) => x.id === id),
    toggle: (item) => {
      const exists = items.some((x) => x.id === item.id);
      persist(exists ? items.filter((x) => x.id !== item.id) : [item, ...items]);
    },
    clear: () => persist([])
  };

  const navLinks = [
    { href: '/', label: t('nav.home', 'Home') },
    { href: '/updates', label: t('nav.updates', 'Updates') },
    { href: '/resources', label: t('nav.resources', 'Resources') },
    { href: '/directory', label: t('nav.directory', 'Directory') },
    { href: '/tracker', label: t('nav.tracker', 'Tracker') },
    { href: '/quiz', label: lang === 'hi' ? 'क्विज़' : 'Quiz' },
    { href: '/alumni', label: lang === 'hi' ? 'पूर्व छात्र' : 'Alumni' },
    { href: '/contribute', label: t('nav.contribute', 'Contribute') }
  ];

  return (
    <BookmarkContext.Provider value={bmValue}>
      <header
        className="no-print sticky top-0 z-50 border-b backdrop-blur-xl"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="container flex h-[68px] items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <Image src="/assets/favicon.svg" alt="" width={34} height={34} className="rounded-lg" priority />
            <span className="leading-none">
              <span className="block text-base font-extrabold">JNV Times</span>
              <span className="block font-mono text-[11px]" style={{ color: 'var(--cyan-text)' }}>
                jnvtimes.in
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navLinks.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-full px-3 py-1.5 text-sm font-medium transition"
                  style={{
                    background: active ? 'var(--cyan-soft)' : 'transparent',
                    color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                  }}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('jnvtimes:open-palette'))}
              className="hidden h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium sm:inline-flex"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-chip)',
                color: 'var(--text-muted)'
              }}
              aria-label="Open Command Palette"
            >
              <Search size={15} />
              <span>⌘K</span>
            </button>

            <button
              type="button"
              onClick={toggleLang}
              className="h-10 min-w-[56px] rounded-full border px-2.5 font-mono text-xs font-bold"
              style={{
                borderColor: 'var(--border-subtle)',
                background: 'var(--bg-chip)',
                color: 'var(--cyan-text)'
              }}
              aria-label="Toggle language"
            >
              {lang === 'en' ? 'EN | हिं' : 'हिं | EN'}
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              aria-label="Open reading list"
            >
              <Bookmark size={17} />
              {items.length > 0 ? (
                <span
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  style={{ background: '#FFB020', color: '#1A1000' }}
                >
                  {items.length}
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              aria-label="Toggle light and dark theme"
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border lg:hidden"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav
            className="flex flex-col gap-1 border-t px-4 py-3 lg:hidden"
            style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-subtle)' }}
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-semibold"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ) : null}
      </header>

      <div className="pb-20 lg:pb-0">{children}</div>

      <footer
        className="no-print border-t py-10 text-sm"
        style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-canvas-alt)' }}
      >
        <div className="container grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-base font-extrabold">JNV Times</div>
            <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              Independent digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants.
            </p>
          </div>
          <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Explore</strong>
            <Link href="/updates">Updates</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/directory">Directory</Link>
            <Link href="/tracker">Tracker</Link>
          </div>
          <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Community</strong>
            <Link href="/quiz">Daily JNVST Quiz</Link>
            <Link href="/alumni">Alumni Directory</Link>
            <Link href="/contribute">Submit News</Link>
            <Link href="/admin">Admin Console</Link>
          </div>
          <div className="flex flex-col gap-1.5" style={{ color: 'var(--text-muted)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>Trust &amp; Feeds</strong>
            <Link href="/about">About Us</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy-policy">Privacy Policy</Link>
            <Link href="/disclaimer">Disclaimer</Link>
            <a href="/feed.xml">RSS Feed (/feed.xml)</a>
          </div>
        </div>
        <div className="container mt-8 border-t pt-5 text-xs" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}>
          © 2026 JNV Times (jnvtimes.in) · Independent platform, not officially affiliated with NVS or MoE.
        </div>
      </footer>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t px-2 py-1.5 backdrop-blur-xl lg:hidden"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-glass)' }}
        aria-label="Mobile bottom navigation"
      >
        {[
          { href: '/', label: 'Home', Icon: Home },
          { href: '/updates', label: 'Updates', Icon: Bell },
          { href: '/resources', label: 'Resources', Icon: BookOpen },
          { href: '/directory', label: 'Directory', Icon: MapPin }
        ].map(({ href, label, Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className="flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-semibold"
              style={{
                background: active ? 'var(--cyan-soft)' : 'transparent',
                color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Dismissible Floating WhatsApp Channel Banner */}
      {!waDismissed ? (
        <aside
          className="no-print fixed bottom-20 left-3 right-3 z-40 flex items-center gap-3 rounded-2xl border p-3 shadow-2xl sm:left-4 sm:right-auto sm:max-w-[340px] lg:bottom-5"
          style={{ background: 'var(--bg-modal)', borderColor: 'var(--verified-border)' }}
        >
          <Compass size={20} style={{ color: 'var(--verified)' }} />
          <div className="min-w-0 flex-1 text-xs">
            <strong className="block">Instant JNVST Alerts</strong>
            <span style={{ color: 'var(--text-muted)' }}>Join JNV Times WhatsApp Channel</span>
          </div>
          <a
            href="https://whatsapp.com/channel/jnvtimes-in"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            Join
          </a>
          <button
            type="button"
            aria-label="Dismiss banner"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full"
            onClick={() => {
              setWaDismissed(true);
              try {
                localStorage.setItem('jnvtimes-wa-dismissed', '1');
              } catch {
                // ignore
              }
            }}
          >
            <X size={16} />
          </button>
        </aside>
      ) : null}

      {/* Slide-Out Reading List Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end backdrop-blur-sm"
          style={{ background: 'var(--bg-backdrop)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col gap-4 overflow-y-auto border-l p-6"
            style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-glow)' }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold">Reading List ({items.length})</h2>
              <button
                type="button"
                aria-label="Close reading list"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border"
                style={{ borderColor: 'var(--border-subtle)' }}
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {items.length ? (
              <div className="flex flex-1 flex-col gap-2.5">
                {items.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="modal-info-box"
                  >
                    <span>{item.meta}</span>
                    <strong>{item.title}</strong>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Save important notices, exam dates, and PYQs to access them quickly on your phone.
              </p>
            )}
            {items.length > 0 ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={bmValue.clear}>
                Clear Reading List
              </button>
            ) : null}
          </aside>
        </div>
      ) : null}
    </BookmarkContext.Provider>
  );
}
