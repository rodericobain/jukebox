import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import './globals.css';
import { ServiceWorkerRegister } from '../components/sw-register';

const displayFont = Cormorant_Garamond({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700']
});

const sansFont = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700', '800']
});

export const metadata: Metadata = {
  title: 'Wurlitzer Spotify Jukebox',
  description: 'Premium iPad-first Spotify jukebox inspired by classic Wurlitzer machines.',
  applicationName: 'Wurlitzer Spotify Jukebox',
  appleWebApp: {
    capable: true,
    title: 'Wurlitzer Jukebox',
    statusBarStyle: 'black-translucent'
  },
  formatDetection: {
    telephone: false
  },
  icons: {
    icon: [
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }
    ],
    apple: [{ url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }]
  }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1a0f10',
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-startup-image" href="/splash/ipad-portrait.png" media="(orientation: portrait)" />
        <link rel="apple-touch-startup-image" href="/splash/ipad-landscape.png" media="(orientation: landscape)" />
      </head>
      <body className={`${displayFont.variable} ${sansFont.variable} font-sans`}>
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
