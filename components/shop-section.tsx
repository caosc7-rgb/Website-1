import { content, type Lang } from '@/lib/content'
import { characters, priceLabel, products, TRIO_ID } from '@/lib/products'
import { AddToBagButton, DiscoverButton } from './cart-buttons'
import { Reveal } from './reveal'

export function ShopSection({ lang }: { lang: Lang }) {
  const t = content[lang].shop
  return (
    <section id="shop">
      <Reveal>
        <div className="center">
          <div className="eyebrow">{t.eyebrow}</div>
          <h2 className="text-balance">{t.title}</h2>
          <p>{t.text}</p>
        </div>
      </Reveal>
      <div className="cards">
        {characters.map((c, i) => {
          const product = products[c.productId]
          return (
            <Reveal key={product.id} delay={i * 120}>
              <article className="card">
                <div className="card-art">
                  <img
                    alt={c.imageAlt[lang]}
                    decoding="async"
                    loading="lazy"
                    src={product.img}
                    width={c.width}
                    height={c.height}
                  />
                </div>
                <p className="tag">{c.tag[lang]}</p>
                <h3>{c.title[lang]}</h3>
                <p className="price">{priceLabel(product.price, lang)}</p>
                <AddToBagButton productId={product.id}>{t.add}</AddToBagButton>{' '}
                <DiscoverButton index={i}>{t.discover}</DiscoverButton>
              </article>
            </Reveal>
          )
        })}
      </div>
      <Reveal>
        <div className="bundle center">
          <div className="bundle-faces" aria-hidden="true">
            {characters.map((c) => (
              <img key={c.productId} src={products[c.productId].img} alt="" width={64} height={64} />
            ))}
          </div>
          <h3>{t.bundleTitle}</h3>
          <p>
            {t.bundleText} · {priceLabel(products[TRIO_ID].price, lang)}
          </p>
          <AddToBagButton productId={TRIO_ID}>{t.bundleAdd}</AddToBagButton>
        </div>
      </Reveal>
      <p className="small center" style={{ marginTop: 20 }}>
        {t.disclaimer}
      </p>
    </section>
  )
}
