import { content, type Lang } from '@/lib/content'

export function Story({ lang }: { lang: Lang }) {
  const t = content[lang].story
  return (
    <section className="story" id="story">
      <div className="eyebrow">✧ LUNELLE ✧</div>
      <h2 className="text-balance">{t.title}</h2>
      <p>{t.text}</p>
    </section>
  )
}

export function Faq({ lang }: { lang: Lang }) {
  const t = content[lang].faq
  return (
    <section className="faq" id="faq">
      <h2>{t.title}</h2>
      {t.items.map((item) => (
        <details key={item.q}>
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </section>
  )
}

export function SiteFooter({ lang }: { lang: Lang }) {
  const t = content[lang].footer
  return (
    <footer className="site-footer">
      <strong>Lunelle ☾</strong>
      <span>{t.note}</span>
      <a href="#home">{t.top}</a>
    </footer>
  )
}
