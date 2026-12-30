import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: 'https://jnvtimes.in/',
    name: 'JNV Times — The Pulse of Every Navodayan',
    short_name: 'JNV Times',
    description:
      'Independent digital hub for Jawahar Navodaya Vidyalaya students, alumni, teachers, and aspirants across India.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#090D16',
    theme_color: '#090D16',
    categories: ['education', 'news'],
    icons: [
      {
        src: '/assets/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any'
      },
      {
        src: '/assets/favicon.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
        purpose: 'maskable'
      }
    ]
  };
}
