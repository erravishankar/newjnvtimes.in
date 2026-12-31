'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const ADMIN_LINKS = [
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/courses', label: 'Courses' },
  { href: '/admin/coupons', label: 'Coupons' },
  { href: '/admin/alumni', label: 'Alumni' },
  { href: '/admin/teacher-resources', label: 'Teacher Resources' },
  { href: '/admin/mentorship', label: 'Mentorship' },
  { href: '/admin/payouts', label: 'Payouts' },
  { href: '/admin/clawbacks', label: 'Clawbacks' }
] as const;

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Admin navigation"
      className="no-print print:hidden flex flex-wrap gap-2 rounded-xl border p-2.5"
      style={{ borderColor: 'var(--border)', background: 'rgba(255,255,255,0.02)' }}
    >
      {ADMIN_LINKS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`btn btn-sm min-h-[40px] ${active ? 'btn-primary' : 'btn-ghost'}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
