/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'firebasestorage.googleapis.com'
      },
      {
        protocol: 'https',
        hostname: '*.googleusercontent.com'
      }
    ]
  },
  async redirects() {
    return [
      // Common WordPress archive & taxonomy paths -> /updates
      { source: '/category/:slug*', destination: '/updates', statusCode: 301 },
      { source: '/tag/:slug*', destination: '/updates', statusCode: 301 },

      // Common WordPress trust page slugs -> new Next.js routes
      { source: '/about-us', destination: '/about', statusCode: 301 },
      { source: '/contact-us', destination: '/contact', statusCode: 301 },
      { source: '/privacy', destination: '/privacy-policy', statusCode: 301 },

      // Old WordPress admin & login paths -> homepage
      { source: '/wp-admin', destination: '/', statusCode: 301 },
      { source: '/wp-admin/:path*', destination: '/', statusCode: 301 },
      { source: '/wp-login.php', destination: '/', statusCode: 301 },

      // WordPress date-based post permalinks (/2024/08/my-post -> /updates/my-post)
      { source: '/:year(\\d{4})/:month(\\d{2})/:slug*', destination: '/updates/:slug*', statusCode: 301 }

      /*
       * ADD SPECIFIC TOP-RANKING LEGACY WORDPRESS ARTICLES BELOW:
       * Example:
       * { source: '/jnvst-class-6-syllabus-pdf', destination: '/resources', statusCode: 301 },
       * { source: '/navodaya-result-2025-check-online', destination: '/updates', statusCode: 301 },
       * { source: '/jnv-jaipur-admission-details', destination: '/directory/jnv-jaipur', statusCode: 301 },
       */
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' }
        ]
      },
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
        ]
      },
      {
        source: '/assets/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }
        ]
      },
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' }
        ]
      },
      {
        source: '/(e-jnv|jnvst-prep|jnvst-prep/omr|partners/dakshana|partners/dakshana/ncst-vs-jdst|partners/dakshana/campuses|partners/dakshana/checklist|products|services|careers|courses|notes|directory|resources|faq|campus-life|tracker|quiz|alumni|updates)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' }
        ]
      }
    ];
  }
};

export default nextConfig;
