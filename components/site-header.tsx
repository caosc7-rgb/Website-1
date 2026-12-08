import Link from 'next/link'
import { content, type Lang } from '@/lib/content'
import { BagButton } from './cart-buttons'

export function SiteHeader({ lang }: { lang: Lang }) {
  const t = content[lang]
  return (
    <>
      <a className="skip-link" href="#main-content">
        {t.skip}
      </a>
      <div className="announcement">{t.announcement}</div>
      <header className="site-header">
        <a href="#home">
          <img alt="Lunelle" className="logo" src="/assets/logo.webp" width={1695} height={568} />
        </a>
        <nav aria-label={t.nav.label} className="site-nav">
          <a href="#home">{t.nav.home}</a>
          <a href="#shop">{t.nav.shop}</a>
          <a href="#shop">{t.nav.characters}</a>
          <a href="#story">{t.nav.story}</a>
          <a href="#faq">{t.nav.faq}</a>
        </nav>
        <div className="tools">
          <Link
            aria-label={t.langSwitch.ariaLabel}
            className="pill"
            href={t.langSwitch.href}
            hrefLang={t.langSwitch.hrefLang}
            lang={t.langSwitch.hrefLang}
          >
            {t.langSwitch.label}
          </Link>
          <BagButton />
        </div>
      </header>
    </>
  )
}
