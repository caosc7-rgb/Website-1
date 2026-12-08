'use client'

import { useState } from 'react'
import { content, type Lang } from '@/lib/content'
import { characters, products } from '@/lib/products'
import { AddToBagButton, DiscoverButton } from './cart-buttons'

const ZODIAC_TO_PRODUCT: Record<number, number> = { 2: 1, 3: 0, 11: 2 }

export function ZodiacFinder({ lang }: { lang: Lang }) {
  const t = content[lang].finder
  const shop = content[lang].shop
  const [year, setYear] = useState('')
  const [sign, setSign] = useState<number | null>(null)
  const [error, setError] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = Number(year)
    if (!Number.isInteger(value) || value < 1900 || value > 2100) {
      setError(true)
      setSign(null)
      return
    }
    setError(false)
    setSign((((value - 4) % 12) + 12) % 12)
  }

  const productId = sign === null ? undefined : ZODIAC_TO_PRODUCT[sign]
  const product = productId === undefined ? undefined : products[productId]
  const characterIndex = characters.findIndex((c) => c.productId === productId)

  return (
    <section className="finder" id="finder" aria-labelledby="finder-title">
      <div className="center">
        <div className="eyebrow">{t.eyebrow}</div>
        <h2 id="finder-title" className="text-balance">
          {t.title}
        </h2>
        <p>{t.text}</p>
        <form className="finder-form" onSubmit={handleSubmit} noValidate>
          <label htmlFor="birth-year" className="sr-only">
            {t.label}
          </label>
          <input
            id="birth-year"
            inputMode="numeric"
            maxLength={4}
            placeholder={t.label}
            value={year}
            onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))}
            aria-invalid={error}
            aria-describedby={error ? 'finder-error' : undefined}
          />
          <button type="submit" className="add">
            {t.submit}
          </button>
        </form>
        {error && (
          <p id="finder-error" className="finder-error" role="alert">
            {t.invalid}
          </p>
        )}
        <div aria-live="polite">
          {sign !== null && (
            <div className="finder-result" key={`${year}-${sign}`}>
              <p className="eyebrow">{t.result}</p>
              <p className="finder-sign">{content[lang].marquee[sign]}</p>
              {product ? (
                <>
                  <img src={product.img} alt={product.name[lang]} width={160} height={180} />
                  <p>{t.available}</p>
                  <div className="finder-actions">
                    <AddToBagButton productId={product.id}>{shop.add}</AddToBagButton>
                    <DiscoverButton index={characterIndex}>{shop.discover}</DiscoverButton>
                  </div>
                </>
              ) : (
                <p>{t.upcoming}</p>
              )}
              <p className="small">{t.lunarNote}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
