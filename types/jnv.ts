/* ==========================================================================
   Canonical JNV School Schema Types (/types/jnv.ts)
   - Matches bulk import `jnvSchools/{id}` & `/data/jnv-supaul.json` shape.
   ========================================================================== */

export type JnvVerificationStatus = 'verified' | 'needs-review';

export interface JnvSchemaFaq {
  qEn: string;
  qHi: string;
  aEn: string;
  aHi: string;
}

export interface JnvSchemaSchool {
  id: string;
  nameEn: string;
  nameHi?: string;
  state: string;
  stateSlug: string;
  district: string;
  districtSlug: string;
  region: string;
  affiliationNo?: string;
  establishedYear?: number | null;
  pinCode?: string | null;
  addressDisplay?: string;
  mapsQuery?: string;
  officialWebsiteUrl?: string;
  coordinates?: { lat: number; lng: number } | null;
  verificationStatus: JnvVerificationStatus;
  lastVerifiedAt: string;
  faqs: JnvSchemaFaq[];
}

export interface JnvDistrictLinkDoc {
  id: string;
  stateSlug: string;
  districtSlug: string;
  districtName: string;
  division: string;
  borderSlugs?: string[];
  verificationStatus?: 'verified' | 'needs-review' | 'pending-verification';
  lastVerifiedAt?: string;
}
