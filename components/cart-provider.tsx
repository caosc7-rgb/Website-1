'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { Lang } from '@/lib/content'
import { products } from '@/lib/products'
import { CartDrawer, type CartView } from './cart-drawer'
import { CharacterDialog } from './character-dialog'

const STORAGE_KEY = 'lunelle-demo-bag-v3'
const MAX_QTY = 99

export type Bag = Record<number, number>

type CartContextValue = {
  lang: Lang
  bag: Bag
  count: number
  subtotal: number
  change: (id: number, delta: number) => void
  remove: (id: number) => void
  clear: () => void
  add: (id: number) => void
  addAndOpen: (id: number) => void
  openCart: () => void
  openCharacter: (index: number) => void
}

const CartContext = createContext<CartContextValue | null>(null)

function readSavedBag(): Bag {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    const bag: Bag = {}
    for (const p of products) {
      const q = saved[p.id]
      if (Number.isInteger(q) && q > 0 && q <= MAX_QTY) bag[p.id] = q
    }
    return bag
  } catch {
    return {}
  }
}

export function CartProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const [bag, setBag] = useState<Bag>({})
  const [loaded, setLoaded] = useState(false)
  const [view, setView] = useState<CartView>('bag')
  const [character, setCharacter] = useState<number | null>(null)
  const cartRef = useRef<HTMLDialogElement>(null)
  const characterRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    setBag(readSavedBag())
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag))
    } catch {}
  }, [bag, loaded])

  const change = useCallback((id: number, delta: number) => {
    setBag((prev) => {
      const next = { ...prev }
      const q = Math.min(MAX_QTY, Math.max(0, (prev[id] || 0) + delta))
      if (q) next[id] = q
      else delete next[id]
      return next
    })
  }, [])

  const remove = useCallback((id: number) => {
    setBag((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const clear = useCallback(() => setBag({}), [])

  const openCart = useCallback(() => {
    setView('bag')
    if (!cartRef.current?.open) cartRef.current?.showModal()
  }, [])

  const add = useCallback((id: number) => change(id, 1), [change])

  const addAndOpen = useCallback(
    (id: number) => {
      change(id, 1)
      openCart()
    },
    [change, openCart],
  )

  const openCharacter = useCallback((index: number) => {
    setCharacter(index)
    characterRef.current?.showModal()
  }, [])

  const value = useMemo<CartContextValue>(() => {
    const entries = Object.entries(bag).map(([id, q]) => [Number(id), q] as const)
    return {
      lang,
      bag,
      count: entries.reduce((a, [, q]) => a + q, 0),
      subtotal: entries.reduce((a, [id, q]) => a + products[id].price * q, 0),
      change,
      remove,
      clear,
      add,
      addAndOpen,
      openCart,
      openCharacter,
    }
  }, [lang, bag, change, remove, clear, add, addAndOpen, openCart, openCharacter])

  return (
    <CartContext.Provider value={value}>
      {children}
      <CharacterDialog ref={characterRef} index={character} />
      <CartDrawer ref={cartRef} view={view} setView={setView} />
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
