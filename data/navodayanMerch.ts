/* ==========================================================================
   Navodayan Merchandise & Partner Store Catalog (/data/navodayanMerch.ts)
   - Zero-read static fallback for /store and /api/store/out/[id].
   - Strict https:// + allowlisted e-commerce host validation.
   ========================================================================== */

export type MerchCategory = 't-shirts' | 'hoodies' | 'gifts' | 'accessories' | 'books';
export type MerchPlatform = 'Amazon' | 'Flipkart' | 'Meesho' | 'Other';

export interface NavodayanMerchItem {
  id: string;
  slug: string;
  title: string;
  category: MerchCategory;
  designTag: string;
  imageUrl: string;
  priceInr: number;
  mrpInr: number;
  platform: MerchPlatform;
  affiliateUrl: string;
  featured: boolean;
  active: boolean;
  clickCount: number;
}

export const ALLOWED_MERCH_HOSTS = new Set([
  'amazon.in',
  'www.amazon.in',
  'amzn.to',
  'flipkart.com',
  'www.flipkart.com',
  'fkrt.it',
  'meesho.com',
  'www.meesho.com'
]);

export function isAllowedMerchAffiliateUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return ALLOWED_MERCH_HOSTS.has(host);
  } catch {
    return false;
  }
}

export const NAVODAYAN_MERCH_SEED: NavodayanMerchItem[] = [
  {
    id: 'jnv-proud-oversized-tee',
    slug: 'jnv-proud-oversized-tee',
    title: 'Navodayan Forever Cotton T-Shirt (Navy)',
    category: 't-shirts',
    designTag: 'Navodayan Forever',
    imageUrl: 'https://jnvtimes.in/assets/og-image.svg',
    priceInr: 499,
    mrpInr: 999,
    platform: 'Amazon',
    affiliateUrl: 'https://www.amazon.in/s?k=navodaya+tshirt',
    featured: true,
    active: true,
    clickCount: 0
  },
  {
    id: 'jnv-reunion-hoodie',
    slug: 'jnv-reunion-hoodie',
    title: 'JNV Batch Reunion Fleece Hoodie',
    category: 'hoodies',
    designTag: 'Batch Reunion',
    imageUrl: 'https://jnvtimes.in/assets/og-image.svg',
    priceInr: 899,
    mrpInr: 1699,
    platform: 'Flipkart',
    affiliateUrl: 'https://www.flipkart.com/search?q=college+hoodie',
    featured: true,
    active: true,
    clickCount: 0
  },
  {
    id: 'jnv-insulated-mug-bottle',
    slug: 'jnv-insulated-mug-bottle',
    title: 'JNV Proud Stainless Steel Bottle & Mug Combo',
    category: 'gifts',
    designTag: 'JNV Proud',
    imageUrl: 'https://jnvtimes.in/assets/og-image.svg',
    priceInr: 399,
    mrpInr: 799,
    platform: 'Amazon',
    affiliateUrl: 'https://www.amazon.in/s?k=insulated+steel+bottle+mug',
    featured: true,
    active: true,
    clickCount: 0
  },
  {
    id: 'jnv-study-desk-diary-pack',
    slug: 'jnv-study-desk-diary-pack',
    title: 'Navodayan Hardbound Diary & Laptop Stickers Pack',
    category: 'accessories',
    designTag: 'Hostel Memories',
    imageUrl: 'https://jnvtimes.in/assets/og-image.svg',
    priceInr: 249,
    mrpInr: 499,
    platform: 'Meesho',
    affiliateUrl: 'https://www.meesho.com/search?q=study+diary+stickers',
    featured: false,
    active: true,
    clickCount: 0
  },
  {
    id: 'jnvst-class6-guide-book',
    slug: 'jnvst-class6-guide-book',
    title: 'JNVST Class 6 Complete Practice Book & OMR Pack',
    category: 'books',
    designTag: 'JNVST Prep',
    imageUrl: 'https://jnvtimes.in/assets/og-image.svg',
    priceInr: 299,
    mrpInr: 495,
    platform: 'Amazon',
    affiliateUrl: 'https://www.amazon.in/s?k=jnvst+class+6+guide',
    featured: true,
    active: true,
    clickCount: 0
  }
];
