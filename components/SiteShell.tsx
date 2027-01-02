'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Compass,
  GraduationCap,
  HelpCircle,
  Home,
  LogIn,
  Map,
  MapPin,
  Menu,
  Moon,
  Search,
  ShoppingBag,
  Sun,
  Users,
  Wrench,
  X
} from 'lucide-react';
import { useLanguage } from '../app/components/LanguageProvider';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from '../data/toolsCatalog';
import { WHATSAPP_CHANNEL_URL } from '../lib/constants';
import { useAuth } from './AuthProvider';
import { useCart } from './CartProvider';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { ProfileCompletenessToast } from './ProfileCompletenessToast';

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
  const { user, isAdmin, openModal } = useAuth();
  const { totalCount: cartCount, setDrawerOpen: setCartDrawerOpen } = useCart();
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const communityRef = useRef<HTMLDivElement>(null);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);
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

  // Global Alt+L shortcut to toggle EN | हिं
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        toggleLang();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleLang]);

  // Auto-close mobile drawer & dropdowns on route navigation
  useEffect(() => {
    setMenuOpen(false);
    setCommunityOpen(false);
    setExploreOpen(false);
  }, [pathname]);

  // Close Community & Explore dropdowns on outside click or Escape key
  useEffect(() => {
    if (!communityOpen && !exploreOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (communityRef.current && !communityRef.current.contains(e.target as Node)) {
        setCommunityOpen(false);
      }
      if (exploreRef.current && !exploreRef.current.contains(e.target as Node)) {
        setExploreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCommunityOpen(false);
        setExploreOpen(false);
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [communityOpen, exploreOpen]);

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

  const communityItems = [
    {
      href: '/student',
      label: lang === 'hi' ? 'स्टूडेंट हब' : 'Student Hub',
      mobileLabel: lang === 'hi' ? 'स्टूडेंट (Student)' : 'Student',
      desc:
        lang === 'hi'
          ? 'प्रोग्रेस ट्रैकर, लक्ष्य और स्टडी टूल्स'
          : 'Progress tracker, targets & study tools',
      Icon: GraduationCap
    },
    {
      href: '/teacher',
      label: lang === 'hi' ? 'टीचर हब' : 'Teacher Hub',
      mobileLabel: lang === 'hi' ? 'टीचर (Teacher)' : 'Teacher',
      desc:
        lang === 'hi'
          ? 'नोट्स, लेसन प्लान और PYQ लाइब्रेरी'
          : 'Notes, lesson plans & PYQ library',
      Icon: BookOpen
    },
    {
      href: '/alumni',
      label: lang === 'hi' ? 'एलुमनाई नेटवर्क' : 'Alumni Network',
      mobileLabel: lang === 'hi' ? 'एलुमनाई (Alumni)' : 'Alumni',
      desc:
        lang === 'hi'
          ? 'मेंटरशिप और बैच डायरेक्टरी'
          : 'Mentorship & batch directory',
      Icon: Award
    }
  ];

  const isCommunityActive =
    pathname.startsWith('/student') ||
    pathname.startsWith('/teacher') ||
    pathname.startsWith('/alumni');

  const exploreItems = [
    {
      href: '/roadmap',
      label: lang === 'hi' ? 'रोडमैप (Roadmaps)' : 'Roadmaps',
      desc:
        lang === 'hi'
          ? 'परीक्षा-वार तैयारी रोडमैप'
          : 'Exam-wise preparation roadmaps',
      Icon: Map
    },
    {
      href: '/directory',
      label: t('nav.directory', 'Directory'),
      desc:
        lang === 'hi'
          ? '652+ जेएनवी स्कूल और राज्य हब'
          : '652+ JNV schools & state hubs',
      Icon: Compass
    },
    {
      href: '/updates',
      label: t('nav.updates', 'Updates'),
      desc:
        lang === 'hi'
          ? 'नवीनतम जेएनवीएसटी और एनवीएस सूचनाएं'
          : 'Latest JNVST & NVS circulars',
      Icon: Bell
    },
    {
      href: '/faq',
      label: t('nav.faq', 'FAQ'),
      desc:
        lang === 'hi'
          ? 'प्रवेश और पोर्टल से जुड़े सामान्य प्रश्न'
          : 'Common admissions & portal answers',
      Icon: HelpCircle
    }
  ];

  const isExploreActive =
    pathname.startsWith('/roadmap') ||
    pathname.startsWith('/directory') ||
    pathname.startsWith('/updates') ||
    pathname.startsWith('/faq') ||
    pathname.startsWith('/tools');

  const desktopLinks = [
    { href: '/', label: t('nav.home', 'Home'), visibility: 'inline-flex' },
    { href: '/courses', label: lang === 'hi' ? 'कोर्सेस' : 'Courses', visibility: 'inline-flex' },
    ...(user
      ? [{ href: '/orders', label: lang === 'hi' ? 'ऑर्डर्स' : 'Orders', visibility: 'inline-flex' }]
      : []),
    { href: '/resources', label: t('nav.resources', 'Resources'), visibility: 'hidden lg:inline-flex' }
  ];

  const mobileLinks = [
    { href: '/', label: t('nav.home', 'Home') },
    { href: '/roadmap', label: lang === 'hi' ? 'रोडमैप (Roadmaps)' : 'Roadmaps' },
    { href: '/courses', label: lang === 'hi' ? 'कोर्सेस (Courses)' : 'Courses' },
    ...(user ? [{ href: '/orders', label: lang === 'hi' ? 'मेरे ऑर्डर्स (Orders)' : 'Orders' }] : []),
    { href: '/updates', label: t('nav.updates', 'Updates') },
    { href: '/resources', label: t('nav.resources', 'Resources') },
    { href: '/directory', label: t('nav.directory', 'Directory') },
    { href: '/tracker', label: t('nav.tracker', 'Tracker') },
    { href: '/quiz', label: t('nav.quiz', 'Quiz') },
    { href: '/campus-life', label: t('nav.campus', 'Campus Life') },
    { href: '/faq', label: t('nav.faq', 'FAQ') }
  ];

  return (
    <BookmarkContext.Provider value={bmValue}>
      <header
        className="no-print sticky top-0 z-50 border-b backdrop-blur-xl"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-subtle)' }}
      >
        <div className="container flex h-[68px] items-center justify-between gap-2 lg:gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <Image src="/assets/favicon.svg" alt="" width={34} height={34} className="rounded-lg" priority />
            <span className="leading-none">
              <span className="block text-base font-extrabold">JNV Times</span>
              <span className="block font-mono text-[11px]" style={{ color: 'var(--cyan-text)' }}>
                jnvtimes.in
              </span>
            </span>
          </Link>

          <nav className="hidden min-w-0 items-center gap-0.5 md:flex lg:gap-1" aria-label="Primary">
            {desktopLinks.slice(0, 2).map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${link.visibility} shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition lg:px-3 lg:text-sm`}
                  style={{
                    background: active ? 'var(--cyan-soft)' : 'transparent',
                    color: active ? 'var(--cyan-text)' : 'var(--text-muted)'
                  }}
                >
                  {link.label}
                </Link>
              );
            })}

            {/* Community Dropdown (hover + click accessible) */}
            <div
              ref={communityRef}
              className="relative shrink-0"
              onMouseEnter={() => setCommunityOpen(true)}
              onMouseLeave={() => setCommunityOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCommunityOpen((v) => !v)}
                aria-expanded={communityOpen}
                aria-haspopup="menu"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition lg:px-3 lg:text-sm"
                style={{
                  background: isCommunityActive || communityOpen ? 'var(--cyan-soft)' : 'transparent',
                  color: isCommunityActive || communityOpen ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                <Users size={14} className="hidden lg:inline" />
                <span>{lang === 'hi' ? 'कम्युनिटी' : 'Community'}</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${communityOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {communityOpen ? (
                <div
                  role="menu"
                  aria-label="Community Portals"
                  className="absolute left-0 top-full z-50 pt-1.5"
                >
                  <div
                    className="w-72 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl"
                    style={{
                      background: 'var(--bg-modal)',
                      borderColor: 'var(--border-glow)'
                    }}
                  >
                    {communityItems.map(({ href, label, desc, Icon }) => {
                      const active = pathname.startsWith(href);
                      return (
                        <Link
                          key={href}
                          href={href}
                          role="menuitem"
                          onClick={() => setCommunityOpen(false)}
                          className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:brightness-110"
                          style={{
                            background: active ? 'var(--cyan-soft)' : 'transparent'
                          }}
                        >
                          <span
                            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                            style={{
                              background: active ? 'var(--cyan)' : 'var(--bg-chip)',
                              color: active ? '#061018' : 'var(--cyan-text)'
                            }}
                          >
                            <Icon size={16} />
                          </span>
                          <span className="min-w-0">
                            <span
                              className="block text-sm font-semibold"
                              style={{ color: active ? 'var(--cyan-text)' : 'var(--text-main)' }}
                            >
                              {label}
                            </span>
                            <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                              {desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Explore Dropdown (Roadmap, Directory, Updates, FAQ, Tools Mega-Menu) */}
            <div
              ref={exploreRef}
              className="relative shrink-0"
              onMouseEnter={() => setExploreOpen(true)}
              onMouseLeave={() => {
                setExploreOpen(false);
                setToolsOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setExploreOpen((v) => !v);
                  setToolsOpen(false);
                }}
                aria-expanded={exploreOpen}
                aria-haspopup="menu"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition lg:px-3 lg:text-sm"
                style={{
                  background: isExploreActive || exploreOpen ? 'var(--cyan-soft)' : 'transparent',
                  color: isExploreActive || exploreOpen ? 'var(--cyan-text)' : 'var(--text-muted)'
                }}
              >
                <Compass size={14} className="hidden lg:inline" />
                <span>{lang === 'hi' ? 'एक्सप्लोर' : 'Explore'}</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-150 ${exploreOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {exploreOpen ? (
                <div
                  role="menu"
                  aria-label="Explore JNV Times"
                  className="absolute left-0 top-full z-50 pt-1.5"
                >
                  <div className="relative flex items-start">
                    <div
                      className="w-72 rounded-2xl border p-2 shadow-2xl backdrop-blur-xl"
                      style={{
                        background: 'var(--bg-modal)',
                        borderColor: 'var(--border-glow)'
                      }}
                    >
                      {exploreItems.map(({ href, label, desc, Icon }) => {
                        const active = pathname.startsWith(href);
                        return (
                          <Link
                            key={href}
                            href={href}
                            role="menuitem"
                            onMouseEnter={() => setToolsOpen(false)}
                            onClick={() => {
                              setExploreOpen(false);
                              setToolsOpen(false);
                            }}
                            className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition hover:brightness-110"
                            style={{
                              background: active ? 'var(--cyan-soft)' : 'transparent'
                            }}
                          >
                            <span
                              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                background: active ? 'var(--cyan)' : 'var(--bg-chip)',
                                color: active ? '#061018' : 'var(--cyan-text)'
                              }}
                            >
                              <Icon size={16} />
                            </span>
                            <span className="min-w-0">
                              <span
                                className="block text-sm font-semibold"
                                style={{ color: active ? 'var(--cyan-text)' : 'var(--text-main)' }}
                              >
                                {label}
                              </span>
                              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                                {desc}
                              </span>
                            </span>
                          </Link>
                        );
                      })}

                      {/* Enterprise Tools Flyout Trigger */}
                      <div
                        className="mt-1 border-t pt-1"
                        style={{ borderColor: 'var(--border-subtle)' }}
                        onMouseEnter={() => setToolsOpen(true)}
                      >
                        <button
                          type="button"
                          onClick={() => setToolsOpen((v) => !v)}
                          aria-expanded={toolsOpen}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition hover:brightness-110"
                          style={{
                            background:
                              pathname.startsWith('/tools') || toolsOpen
                                ? 'var(--cyan-soft)'
                                : 'transparent'
                          }}
                        >
                          <span className="flex items-start gap-3 min-w-0">
                            <span
                              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                              style={{
                                background:
                                  pathname.startsWith('/tools') || toolsOpen
                                    ? 'var(--cyan)'
                                    : 'var(--bg-chip)',
                                color:
                                  pathname.startsWith('/tools') || toolsOpen
                                    ? '#061018'
                                    : 'var(--cyan-text)'
                              }}
                            >
                              <Wrench size={16} />
                            </span>
                            <span className="min-w-0">
                              <span
                                className="block text-sm font-semibold"
                                style={{
                                  color:
                                    pathname.startsWith('/tools') || toolsOpen
                                      ? 'var(--cyan-text)'
                                      : 'var(--text-main)'
                                }}
                              >
                                {lang === 'hi' ? 'टूल्स (Tools)' : 'Tools'}
                              </span>
                              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                                {lang === 'hi'
                                  ? '10 परीक्षा व शिक्षक टूल्स'
                                  : '10 Exam, Study & Teacher Tools'}
                              </span>
                            </span>
                          </span>
                          <ChevronRight size={15} style={{ color: 'var(--cyan-text)' }} className="shrink-0" />
                        </button>
                      </div>
                    </div>

                    {/* Horizontal Enterprise Tools Mega-Panel */}
                    {toolsOpen ? (
                      <div
                        className="ml-1.5 w-[min(740px,calc(100vw-24rem))] rounded-2xl border p-4 shadow-2xl backdrop-blur-xl"
                        style={{
                          background: 'var(--bg-modal)',
                          borderColor: 'var(--border-glow)'
                        }}
                      >
                        <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
                          <div>
                            <div className="text-xs font-extrabold uppercase tracking-wider" style={{ color: 'var(--cyan-text)' }}>
                              {lang === 'hi' ? 'JNVTimes एंटरप्राइज़ टूल्स' : 'JNVTimes Enterprise Tools'}
                            </div>
                            <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              {lang === 'hi'
                                ? 'दैनिक तैयारी व शिक्षकों के लिए 100% निःशुल्क ब्राउज़र टूल्स'
                                : '100% free browser-based utilities for daily prep & teaching'}
                            </div>
                          </div>
                          <Link
                            href="/tools"
                            onClick={() => {
                              setExploreOpen(false);
                              setToolsOpen(false);
                            }}
                            className="btn btn-primary btn-sm text-xs"
                          >
                            {lang === 'hi' ? 'सभी 10 टूल्स →' : 'All 10 Tools →'}
                          </Link>
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                          {TOOL_CATEGORIES.map((cat) => {
                            const catTools = TOOLS_CATALOG.filter((tItem) => tItem.category === cat.id);
                            return (
                              <div key={cat.id} className="flex flex-col gap-1.5">
                                <div className="px-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--cyan-text)' }}>
                                  {lang === 'hi' ? cat.titleHi : cat.titleEn}
                                </div>
                                {catTools.map((tool) => {
                                  const activeTool = pathname === tool.href;
                                  return (
                                    <Link
                                      key={tool.id}
                                      href={tool.href}
                                      onClick={() => {
                                        setExploreOpen(false);
                                        setToolsOpen(false);
                                      }}
                                      className="rounded-xl px-2.5 py-2 transition hover:brightness-110"
                                      style={{
                                        background: activeTool ? 'var(--cyan-soft)' : 'rgba(255,255,255,0.02)'
                                      }}
                                    >
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="text-xs font-bold leading-snug" style={{ color: activeTool ? 'var(--cyan-text)' : 'var(--text-main)' }}>
                                          {lang === 'hi' ? tool.titleHi : tool.titleEn}
                                        </span>
                                      </div>
                                      <span className="mt-0.5 block text-[11px] leading-snug" style={{ color: 'var(--text-muted)' }}>
                                        {lang === 'hi' ? tool.descHi : tool.descEn}
                                      </span>
                                    </Link>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            {desktopLinks.slice(2).map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`${link.visibility} shrink-0 whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition lg:px-3 lg:text-sm`}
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
              className="hidden h-10 items-center gap-2 rounded-full border px-3 text-xs font-medium xl:inline-flex"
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
              onClick={() => setCartDrawerOpen(true)}
              className="relative inline-flex h-11 w-11 items-center justify-center rounded-full border"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              aria-label="Open shopping cart"
            >
              <ShoppingBag size={17} />
              {cartCount > 0 ? (
                <span
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[10px] font-bold"
                  style={{ background: 'var(--cyan)', color: '#061018' }}
                >
                  {cartCount}
                </span>
              ) : null}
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
              onClick={() => openModal('signin')}
              className="inline-flex h-11 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition hover:brightness-110"
              style={{
                borderColor: user ? 'var(--border-glow)' : 'var(--border-glass)',
                background: user ? 'var(--cyan-soft)' : 'var(--bg-chip)',
                color: 'var(--cyan-text)'
              }}
              aria-label={user ? (lang === 'hi' ? 'प्रोफ़ाइल खोलें' : 'Open account menu') : (lang === 'hi' ? 'साइन इन करें' : 'Sign in')}
            >
              {user ? (
                user.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photoURL}
                    alt=""
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold" style={{ background: 'var(--cyan)', color: '#061018' }}>
                    {(user.displayName || user.email || 'N').charAt(0).toUpperCase()}
                  </span>
                )
              ) : (
                <LogIn size={15} />
              )}
              <span className="hidden sm:inline">
                {user
                  ? isAdmin
                    ? 'Admin'
                    : (user.displayName?.split(' ')[0] || (lang === 'hi' ? 'खाता' : 'Account'))
                  : lang === 'hi'
                    ? 'साइन इन'
                    : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border md:hidden"
              style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-chip)' }}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav
            className="flex max-h-[80vh] flex-col gap-1 overflow-y-auto border-t px-4 py-3 md:hidden"
            style={{ background: 'var(--bg-modal)', borderColor: 'var(--border-subtle)' }}
            aria-label="Mobile Navigation"
          >
            {mobileLinks.map((link) => {
              const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="w-full rounded-xl px-4 py-3 text-sm font-semibold transition"
                  style={{
                    background: active ? 'var(--cyan-soft)' : 'transparent',
                    color: active ? 'var(--cyan-text)' : 'var(--text-main)'
                  }}
                >
                  {link.label}
                </Link>
              );
            })}

            <div
              className="mt-2 border-t pt-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--cyan-text)' }}
              >
                {lang === 'hi' ? 'एक्सप्लोर (Explore)' : 'Explore'}
              </div>
              <div className="flex flex-col gap-1">
                {exploreItems.map(({ href, label, desc, Icon }) => {
                  const active = pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 transition"
                      style={{
                        background: active ? 'var(--cyan-soft)' : 'transparent',
                        color: active ? 'var(--cyan-text)' : 'var(--text-main)'
                      }}
                    >
                      <Icon size={18} style={{ color: 'var(--cyan-text)' }} className="shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{label}</span>
                        <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                          {desc}
                        </span>
                      </span>
                    </Link>
                  );
                })}
                <Link
                  href="/tools"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3 transition"
                  style={{
                    background: pathname.startsWith('/tools') ? 'var(--cyan-soft)' : 'transparent',
                    color: pathname.startsWith('/tools') ? 'var(--cyan-text)' : 'var(--text-main)'
                  }}
                >
                  <Wrench size={18} style={{ color: 'var(--cyan-text)' }} className="shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">
                      {lang === 'hi' ? 'टूल्स हब (10 Exam Tools)' : 'Tools Hub (10 Exam Tools)'}
                    </span>
                    <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                      {lang === 'hi'
                        ? 'पात्रता, आयु, फोटो रिसाइज़र, PDF, OMR व टाइपिंग'
                        : 'Eligibility, Age, Photo Resizer, PDF, OMR & Typing'}
                    </span>
                  </span>
                </Link>
              </div>
            </div>

            <div
              className="mt-2 border-t pt-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div
                className="px-4 pb-1.5 text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--cyan-text)' }}
              >
                {lang === 'hi' ? 'कम्युनिटी पोर्टल (Community Portals)' : 'Community Portals'}
              </div>
              <div className="flex flex-col gap-1">
                {communityItems.map(({ href, mobileLabel, desc, Icon }) => {
                  const active = pathname.startsWith(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-3 rounded-xl px-4 py-3 transition"
                      style={{
                        background: active ? 'var(--cyan-soft)' : 'transparent',
                        color: active ? 'var(--cyan-text)' : 'var(--text-main)'
                      }}
                    >
                      <Icon size={18} style={{ color: 'var(--cyan-text)' }} className="shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{mobileLabel}</span>
                        <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>
                          {desc}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
        ) : null}
      </header>

      <div className="pb-20 lg:pb-0">{children}</div>

      <Footer />

      <CartDrawer />

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        className="no-print fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 border-t px-2 py-1.5 backdrop-blur-xl lg:hidden"
        style={{ background: 'var(--bg-nav)', borderColor: 'var(--border-glass)' }}
        aria-label="Mobile bottom navigation"
      >
        {[
          { href: '/', label: t('nav.home'), Icon: Home },
          { href: '/updates', label: t('nav.updates'), Icon: Bell },
          { href: '/resources', label: t('nav.resources'), Icon: BookOpen },
          { href: '/directory', label: t('nav.directory'), Icon: MapPin }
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
            <strong className="block">{t('wa.title')}</strong>
            <span style={{ color: 'var(--text-muted)' }}>{t('wa.subtitle')}</span>
          </div>
          <a
            href={WHATSAPP_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp btn-sm"
          >
            {t('wa.join')}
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
              <h2 className="text-xl font-extrabold">{t('drawer.title')} ({items.length})</h2>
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
                {t('drawer.empty')}
              </p>
            )}
            {items.length > 0 ? (
              <button type="button" className="btn btn-ghost btn-sm" onClick={bmValue.clear}>
                {t('drawer.clear')}
              </button>
            ) : null}
          </aside>
        </div>
      ) : null}
      <ProfileCompletenessToast />
    </BookmarkContext.Provider>
  );
}
