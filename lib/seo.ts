import type { Metadata, Viewport } from 'next'
import type { Lang } from './content'

const seo = {
  en: {
    title: 'Lunelle | Zodiac Dreamkeepers – Collectible Figurines',
    description:
      'Explore Lunelle’s Chinese and Western zodiac collectible companions, character profiles and dreamy universe. Our figurines are currently in development.',
    locale: 'en_CA',
  },
  fr: {
    title: 'Lunelle | Les gardiens des rêves – Figurines de collection',
    description:
      'Découvrez les compagnons de collection Lunelle inspirés des zodiaques chinois et occidental. Nos figurines sont en cours de développement.',
    locale: 'fr_CA',
  },
} as const

// Allow search engine indexing during pre-launch.
export function buildMetadata(lang: Lang): Metadata {
  const s = seo[lang]
  return {
    metadataBase: new URL('https://lunelle-website-cr6a.netlify.app'),
    alternates: { canonical: lang === 'fr' ? '/fr' : '/', languages: { 'en-CA': '/', 'fr-CA': '/fr' } },
    title: s.title,
    description: s.description,
    robots: { index: true, follow: true },
    icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
    openGraph: {
      title: s.title,
      description: s.description,
      type: 'website',
      siteName: 'Lunelle',
      locale: s.locale,
    },
    twitter: { card: 'summary' },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#E9E0F7',
}
