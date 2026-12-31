/* ==========================================================================
   XSS-Safe JSON-LD Structured Data Builder (/lib/jnv-schema.ts)
   - Returns [schoolSchema, faqSchema] for `School` + `FAQPage` rich results.
   - Escapes `<`, `>`, `&` when serializing inside <script type="application/ld+json">.
   ========================================================================== */

import type { JnvSchemaSchool } from '../types/jnv';

export function buildJnvJsonLd(school: JnvSchemaSchool, canonicalUrl: string) {
  const sameAs: string[] = [];
  if (school.officialWebsiteUrl && school.officialWebsiteUrl.startsWith('https://')) {
    sameAs.push(school.officialWebsiteUrl);
  }
  if (school.mapsQuery) {
    sameAs.push(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(school.mapsQuery)}`
    );
  }

  const schoolSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: school.nameEn,
    ...(school.nameHi ? { alternateName: school.nameHi } : {}),
    url: canonicalUrl,
    ...(sameAs.length > 0 ? { sameAs } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(school.addressDisplay ? { streetAddress: school.addressDisplay } : {}),
      addressLocality: school.district,
      addressRegion: school.state,
      ...(school.pinCode ? { postalCode: school.pinCode } : {}),
      addressCountry: 'IN'
    },
    ...(school.establishedYear ? { foundingDate: String(school.establishedYear) } : {}),
    ...(school.coordinates
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: school.coordinates.lat,
            longitude: school.coordinates.lng
          }
        }
      : {})
  };

  const faqSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: school.faqs.map((f) => ({
      '@type': 'Question',
      name: f.qEn,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.aEn
      }
    }))
  };

  return [schoolSchema, faqSchema] as const;
}

/**
 * Escapes `<`, `>`, `&` so embedding JSON-LD in a <script> tag cannot break out
 * or inject markup/XSS.
 */
export function serializeSafeJsonLd(payload: unknown): string {
  return JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
