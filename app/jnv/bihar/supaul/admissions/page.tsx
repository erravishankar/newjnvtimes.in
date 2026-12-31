import type { Metadata } from 'next';
import Link from 'next/link';
import { Bell, CalendarCheck, ExternalLink, FileCheck2, ShieldAlert, Sparkles } from 'lucide-react';
import { JnvDocumentChecklist } from '../../../../../components/JnvDocumentChecklist';
import { JnvEligibilityCalculator } from '../../../../../components/JnvEligibilityCalculator';
import { SupaulSubNav } from '../../../../../components/SupaulSubNav';
import { JNV_SUPAUL_PROFILE } from '../../../../../data/jnv-supaul';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: 'JNV Supaul Admissions (Class 6, 9 & 11) – Checklist & Eligibility | JNVTimes' },
  description:
    'Interactive JNV Supaul admission document checklist, Class 6/9/11 JNVST rules, rural/urban seat quota context, DOB eligibility check, and official Navodaya Vidyalaya Samiti prospectus link.',
  alternates: { canonical: 'https://jnvtimes.in/jnv/bihar/supaul/admissions' }
};

export default function JnvSupaulAdmissionsPage() {
  return (
    <main className="page-shell">
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <SupaulSubNav active="admissions" verificationStatus={JNV_SUPAUL_PROFILE.verificationStatus} />

        <header className="page-hero" style={{ marginBottom: 0 }}>
          <span className="badge badge-new w-fit">Patna Region · PIN {JNV_SUPAUL_PROFILE.pinCode}</span>
          <h1 className="page-title">JNV Supaul — Admissions, Document Checklist & Eligibility</h1>
          <p className="page-subtitle">
            Class 6 JNVST and Class 9 / 11 Lateral Entry (LEST) rules, interactive browser-saved document checklist, and official NVS prospectus references for Supaul district candidates.
          </p>
          <div className="flex flex-wrap gap-2 no-print">
            <Link href="/jnvst-prep/eligibility?district=Supaul" className="btn btn-primary btn-sm">
              <CalendarCheck size={14} /> Eligibility Calculator
            </Link>
            <Link href="/alerts?state=bihar" className="btn btn-ghost btn-sm">
              <Bell size={14} /> Alerts Opt-In
            </Link>
            <Link href="/e-jnv?school=bihar-supaul&tab=admissions" className="btn btn-ghost btn-sm">
              <Sparkles size={14} /> Ask e-JNV Tutor
            </Link>
            <a href="https://navodaya.gov.in/" target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
              NVS Prospectus <ExternalLink size={12} />
            </a>
          </div>
        </header>

        <JnvDocumentChecklist />

        <section className="panel-card glass">
          <h2 className="text-lg font-bold inline-flex items-center gap-2">
            <CalendarCheck size={18} style={{ color: 'var(--cyan-text)' }} />
            Check Your Reference DOB Eligibility
          </h2>
          <JnvEligibilityCalculator defaultDistrict="Supaul" />
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="modal-info-box">
              <span>Rural Quota</span>
              <strong>≥75% seats generally reserved for rural-area Supaul candidates (verify annually).</strong>
            </div>
            <div className="modal-info-box">
              <span>Urban Quota</span>
              <strong>Up to 25% seats for eligible urban candidates of the district.</strong>
            </div>
            <div className="modal-info-box">
              <span>Reservation Norms</span>
              <strong>SC/ST/OBC (NCL), Divyang & 1/3 girls seats per NVS official prospectus.</strong>
            </div>
          </div>
          <div
            className="flex items-start gap-2 rounded-lg p-3 text-xs"
            style={{ background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.25)' }}
          >
            <ShieldAlert size={15} style={{ flexShrink: 0, color: '#f59e0b' }} />
            <span>Subject to NVS official merit list and current-session prospectus rules.</span>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <Link href="/resources/admission-documents" className="btn btn-primary btn-sm">
              <FileCheck2 size={14} /> All-India Document Guide
            </Link>
            <Link href="/e-jnv?school=bihar-supaul&tab=admissions" className="btn btn-ghost btn-sm">
              <Sparkles size={14} /> Ask e-JNV Tutor
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
