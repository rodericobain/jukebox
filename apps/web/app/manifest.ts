import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Wurlitzer Spotify Jukebox',
    short_name: 'Wurlitzer',
    description: 'Jukebox premium inspirada en Wurlitzer con Spotify real y optimizada para iPad.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#110b0d',
    theme_color: '#1a0f10',
    orientation: 'any',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png'
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png'
      },
      {
        src: '/icons/maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable'
      }
    ]
  };
}
