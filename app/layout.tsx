import type { Metadata } from 'next';
import Script from 'next/script';
import {
  Barlow_Condensed,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';
import CookieConsentBanner from '@/components/CookieConsentBanner';
import { DEFAULT_CLUB_DATA } from '@/lib/default-club-data';

const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const SITE_URL = process.env.APP_URL || 'https://www.victoryacademy.fr';
const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const GSC_TOKEN = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Victory Academy | Salle de boxe, fitness et préparation physique à Serris – Val d'Europe",
    template: '%s | Victory Academy Serris',
  },
  description:
    "Club de boxe anglaise, kickboxing, boxe sans contact, Cross Training, HYROX, Lady Strike et Boxin'Kids à Serris (Val d'Europe). 400 m² encadrés par des coachs diplômés. Séance d'essai gratuite.",
  keywords: [
    'Salle de boxe Serris',
    "Club de boxe Val d'Europe",
    'Boxe anglaise Serris',
    'Kickboxing Serris',
    'Salle de sport Serris',
    "Fitness Val d'Europe",
    'Cross Training Serris',
    'HYROX Serris',
    'Boxe enfant Serris',
  ],
  openGraph: {
    title: "Victory Academy — Boxe, Fitness & Préparation Physique à Serris – Val d'Europe",
    description:
      "400 m² dédiés à la boxe, au fitness, au Cross Training et au HYROX à Serris. Réservez votre séance d'essai gratuite.",
    type: 'website',
    locale: 'fr_FR',
    url: SITE_URL,
    siteName: 'Victory Academy',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Victory Academy Serris — Ton corps. Ton mental. Ta victoire.',
    description:
      "Club de boxe et préparation physique à Serris – Val d'Europe. Séance d'essai gratuite.",
  },
  verification: GSC_TOKEN ? { google: GSC_TOKEN } : undefined,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { clubInfo } = DEFAULT_CLUB_DATA;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: 'Victory Academy',
    description:
      "Club de boxe anglaise, kickboxing, boxe sans contact, Cross Training, HYROX, Lady Strike et Boxin'Kids à Serris – Val d'Europe.",
    url: SITE_URL,
    telephone: '+33611320845',
    email: clubInfo.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: clubInfo.address,
      addressLocality: clubInfo.city,
      postalCode: clubInfo.postalCode,
      addressCountry: 'FR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 48.8548,
      longitude: 2.7852,
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
        ],
        opens: '09:00',
        closes: '21:00',
      },
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday'],
        opens: '09:00',
        closes: '17:00',
      },
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      reviewCount: '70',
      bestRating: '5',
    },
    sameAs: [clubInfo.instagramUrl],
  };

  return (
    <html
      lang="fr"
      className={`${barlowCondensed.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="font-sans antialiased bg-[#0A0A0B] text-[#F7F7F5] selection:bg-[#E1431E] selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="va-ga4-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('consent', 'default', { analytics_storage: 'denied' });
                gtag('js', new Date());
                gtag('config', '${GA_ID}', { anonymize_ip: true });
              `}
            </Script>
          </>
        ) : null}

        {children}
        <CookieConsentBanner />
      </body>
    </html>
  );
}
