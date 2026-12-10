import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'LifeNavigator',
    short_name: 'LifeNavigator',
    description: 'Explore career paths, practice reasoning, and plan your next step.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#faf9f6',
    theme_color: '#245c96',
    icons: [
      { src: '/icons/compass-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/compass-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/compass-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
