import { content, type Lang } from '@/lib/content'
import { Tilt } from './tilt'

export function Hero({ lang }: { lang: Lang }) {
  const t = content[lang].hero
  return (
    <div className="hero" id="home">
      <div className="hero-copy">
        <div className="eyebrow">{t.eyebrow}</div>
        <h1 className="text-balance">{t.title}</h1>
        <p>{t.text}</p>
        <a className="cta" href="#shop">
          {t.cta}
        </a>
      </div>
      <figure className="hero-figure">
        <span aria-hidden="true" className="spark">
          ✧
        </span>
        <span aria-hidden="true" className="spark spark-sm">
          ✦
        </span>
        <span aria-hidden="true" className="spark spark-xs">
          ✧
        </span>
        <Tilt className="hero-art" max={6}>
          <img alt={t.imageAlt} fetchPriority="high" src="/assets/collection.webp" width={1448} height={1086} />
        </Tilt>
        <figcaption>{t.caption}</figcaption>
      </figure>
    </div>
  )
}
