import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { CommunityModuleConfig } from '../data/communityModules';

interface CommunityPortalViewProps {
  module: CommunityModuleConfig;
}

export function CommunityPortalView({ module }: CommunityPortalViewProps) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Breadcrumb" className="text-xs flex flex-wrap items-center gap-2" style={{ color: 'var(--text-muted)' }}>
        <Link href="/" className="hover:underline">Home</Link>
        <span>/</span>
        <span style={{ color: 'var(--text-primary)' }}>{module.title}</span>
      </nav>

      <header className="page-hero" style={{ marginBottom: 0 }}>
        <span
          className="badge w-fit text-[11px] font-bold"
          style={{
            borderColor: `${module.accentColor}55`,
            background: `${module.accentColor}18`,
            color: module.accentColor
          }}
        >
          <Sparkles size={12} /> {module.tagline}
        </span>
        <h1 className="page-title">{module.title}</h1>
        <p className="page-subtitle">{module.description}</p>
      </header>

      {/* Quick Links Strip */}
      <div className="flex flex-wrap gap-2">
        {module.quickLinks.map((ql) => (
          <Link key={ql.href} href={ql.href} className="btn btn-ghost btn-sm min-h-[44px]">
            {ql.label}
          </Link>
        ))}
      </div>

      {/* Feature Highlights Grid */}
      <section className="grid gap-4 sm:grid-cols-2">
        {module.highlights.map((item) => (
          <article key={item.title} className="panel-card glass justify-between">
            <div className="flex flex-col gap-1.5">
              <h2 className="text-base font-bold">{item.title}</h2>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {item.summary}
              </p>
            </div>
            <Link
              href={item.href}
              className="inline-flex items-center gap-1.5 text-xs font-bold pt-2 hover:underline"
              style={{ color: module.accentColor }}
            >
              Open Module <ArrowRight size={13} />
            </Link>
          </article>
        ))}
      </section>

      {/* Primary CTA */}
      <section className="panel-card glass flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <strong className="block text-base">{module.title} Action Center</strong>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            Zero-cost static portal · https://jnvtimes.in/{module.slug}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={module.cta.href} className="btn btn-primary btn-sm min-h-[44px]">
            {module.cta.label} <ArrowRight size={14} />
          </Link>
          {module.cta.secondaryHref && module.cta.secondaryLabel && (
            <Link href={module.cta.secondaryHref} className="btn btn-ghost btn-sm min-h-[44px]">
              {module.cta.secondaryLabel}
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}
