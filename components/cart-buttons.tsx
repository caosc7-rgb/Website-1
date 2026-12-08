'use client'

import { useEffect, useRef, useState } from 'react'
import { content } from '@/lib/content'
import { useCart } from './cart-provider'

export function BagButton() {
  const { lang, count, openCart } = useCart()
  return (
    <button type="button" id="bag" aria-live="polite" onClick={openCart}>
      {content[lang].bag} (
      <span className="bag-count" key={count}>
        {count}
      </span>
      )
    </button>
  )
}

export function AddToBagButton({ productId, children }: { productId: number; children: React.ReactNode }) {
  const { lang, add } = useCart()
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleClick() {
    add(productId)
    setAdded(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1400)
  }

  return (
    <button
      type="button"
      className={added ? 'add is-added' : 'add'}
      onClick={handleClick}
      aria-live="polite"
    >
      {added ? (lang === 'fr' ? 'Ajouté !' : 'Added!') : children}
    </button>
  )
}

export function DiscoverButton({ index, children }: { index: number; children: React.ReactNode }) {
  const { openCharacter } = useCart()
  return (
    <button type="button" className="character" onClick={() => openCharacter(index)}>
      {children}
    </button>
  )
}
