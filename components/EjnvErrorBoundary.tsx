'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface EjnvErrorBoundaryProps {
  children: React.ReactNode;
  scope?: string;
}

interface EjnvErrorBoundaryState {
  hasError: boolean;
}

/**
 * Resilient client ErrorBoundary for <EjnvTutorDrawer /> and /e-jnv panels.
 * Falls back cleanly to direct links into static local-dataset pages.
 */
export class EjnvErrorBoundary extends React.Component<
  EjnvErrorBoundaryProps,
  EjnvErrorBoundaryState
> {
  constructor(props: EjnvErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): EjnvErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally silent in production to avoid leaking client details
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="no-print panel-card glass flex flex-col gap-3 p-4 text-xs"
        style={{ borderColor: 'var(--border-amber)' }}
      >
        <div className="flex items-center gap-2 font-bold" style={{ color: 'var(--amber-text)' }}>
          <ShieldAlert size={16} />
          <span>
            {this.props.scope ? `${this.props.scope}: ` : ''}
            Temporarily switched to safe fallback / सुरक्षित बैकअप मोड सक्रिय
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
          All verified JNVST study guides, FAQs, and the 652-school directory remain available directly
          below with zero quota impact.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="btn btn-primary btn-sm"
          >
            <RefreshCw size={13} />
            Retry
          </button>
          <Link href="/jnvst-prep" className="btn btn-ghost btn-sm">
            JNVST Prep
          </Link>
          <Link href="/resources" className="btn btn-ghost btn-sm">
            Resources
          </Link>
          <Link href="/directory" className="btn btn-ghost btn-sm">
            Directory
          </Link>
        </div>
      </div>
    );
  }
}
