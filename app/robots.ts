import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin',
          '/admin/login',
          '/api/',
          '/orders',
          '/my-courses',
          '/payment',
          '/cart',
          '/checkout',
          '/affiliate/dashboard',
          '/affiliate/apply'
        ]
      }
    ],
    sitemap: [
      'https://jnvtimes.in/sitemap.xml',
      'https://jnvtimes.in/jnv/sitemap/core.xml'
    ],
    host: 'https://jnvtimes.in'
  };
}
