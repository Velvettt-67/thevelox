import type { Metadata, Viewport } from 'next';
import { Instrument_Sans, Instrument_Serif } from 'next/font/google';
import '@/styles/globals.css';

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-instrument-sans',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  display: 'swap',
  variable: '--font-instrument-serif',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.thevelox.xyz'),
  title: 'Velox: find your frequency',
  description:
    'Velox is a music player app built in Liquid Glass, launching soon. Explore genuine music releases from India and around the world.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Velox: find your frequency',
    description:
      'Velox is a music player app built in Liquid Glass, launching soon. Explore genuine music releases from India and around the world.',
    url: 'https://www.thevelox.xyz',
    siteName: 'Velox',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: 'Velox: find your frequency',
    description:
      'Velox is a music player app built in Liquid Glass, launching soon. Explore genuine music releases from India and around the world.',
  },
  referrer: 'strict-origin-when-cross-origin',
  formatDetection: {
    telephone: false,
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Velox',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0f1c',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${instrumentSans.variable} ${instrumentSerif.variable}`}>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
