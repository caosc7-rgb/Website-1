import Script from 'next/script'
import type { Lang } from '@/lib/content'

export function LatestStorefront({ lang }: { lang: Lang }) {
  return <>
    <div id="site"><main style={{padding:'3rem', textAlign:'center'}}><h1>Lunelle</h1><p>{lang === 'fr' ? 'Figurines de collection inspirées des zodiaques chinois et occidental. Bientôt disponibles.' : 'Collectible companions inspired by the Chinese and Western zodiac. Coming soon.'}</p><a href={lang === 'fr' ? '/' : '/fr'}>{lang === 'fr' ? 'English' : 'Français'}</a></main></div>
    <dialog id="character" aria-labelledby="character-title" />
    <dialog id="cart" className="cart" aria-labelledby="cart-title" />
    <Script src="/lunelle-storefront.js" strategy="afterInteractive" />
  </>
}
