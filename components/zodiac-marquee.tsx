import { content, type Lang } from '@/lib/content'

export function ZodiacMarquee({ lang }: { lang: Lang }) {
  const t = content[lang]
  const items = t.marquee
  return (
    <div className="marquee" role="region" aria-label={t.marqueeLabel}>
      <ul className="sr-only">
        {items.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div className="marquee-group" key={copy}>
            {items.map((name) => (
              <span key={name}>
                {name} <span className="marquee-star">✧</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
