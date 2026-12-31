'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, Menu, X } from 'lucide-react';

interface AdminNavGroup {
  label: string;
  links: { href: string; label: string }[];
}

const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: 'Commerce',
    links: [
      { href: '/admin/orders', label: 'Orders' },
      { href: '/admin/courses', label: 'Courses' },
      { href: '/admin/coupons', label: 'Coupons' },
      { href: '/admin/store', label: 'Partner Store' }
    ]
  },
  {
    label: 'Community',
    links: [
      { href: '/admin/alumni', label: 'Alumni' },
      { href: '/admin/teacher-resources', label: 'Teacher Resources' },
      { href: '/admin/mentorship', label: 'Mentorship' }
    ]
  },
  {
    label: 'Affiliates & Finance',
    links: [
      { href: '/admin/affiliates', label: 'Applications' },
      { href: '/admin/payouts', label: 'Payouts' },
      { href: '/admin/payout-alerts', label: 'Clawback Alerts' }
    ]
  }
];

export function AdminNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLinkActive = (href: string) =>
    pathname === href ||
    pathname.startsWith(`${href}/`) ||
    (href === '/admin/payout-alerts' && pathname.startsWith('/admin/clawbacks'));

  return (
    <header
      className="no-print print:hidden border-b"
      style={{ borderColor: 'var(--border-subtle)', background: 'rgba(9, 13, 22, 0.92)' }}
    >
      <div className="container py-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Link href="/" className="btn btn-ghost btn-sm min-h-[40px]">
              <ArrowLeft size={14} /> ← Back to Site
            </Link>
            <span className="badge badge-new text-[10px]">Admin Console</span>
          </div>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label="Toggle admin navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="btn btn-ghost btn-sm min-h-[40px] md:hidden"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            <span>Menu</span>
          </button>
        </div>

        {/* Desktop grouped bar + mobile collapsible drawer / horizontal scroll */}
        <nav
          aria-label="Admin navigation"
          className={`${
            mobileOpen ? 'flex' : 'hidden'
          } flex-col gap-3 md:flex md:flex-row md:flex-wrap md:items-center md:gap-4`}
        >
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1.5 md:flex-row md:items-center">
              <span
                className="text-[10px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--text-muted)' }}
              >
                {group.label}:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {group.links.map((ln) => {
                  const active = isLinkActive(ln.href);
                  return (
                    <Link
                      key={ln.href}
                      href={ln.href}
                      onClick={() => setMobileOpen(false)}
                      className={`btn btn-sm min-h-[40px] whitespace-nowrap ${
                        active ? 'btn-primary' : 'btn-ghost'
                      }`}
                    >
                      {ln.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}
