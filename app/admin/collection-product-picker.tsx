'use client'

import { useActionState, useState, useEffect } from 'react'
import { saveCollectionProducts } from './collection-actions'

type Product = {
  id: number
  name: string
  name_fr: string | null
  price_cents: number
  active: boolean
  image_url: string | null
}

export default function CollectionProductPicker({
  collectionId,
  products,
  assignedIds,
  onSaved
}: {
  collectionId: string
  products: Product[]
  assignedIds: number[]
  onSaved: (message: string) => void
}) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<number[]>(assignedIds)
  const [state, action, pending] = useActionState(
    saveCollectionProducts,
    { message: '', ok: false }
  )

  useEffect(() => {
    if (state.ok && !pending) {
      onSaved(state.message)
    }
  }, [state, pending, onSaved])

  const filtered = products.filter(p =>
    (p.name + ' ' + (p.name_fr ?? ''))
      .toLowerCase().includes(search.toLowerCase())
  )

  function toggle(id: number) {
    setSelected(old =>
      old.includes(id)
        ? old.filter(value => value !== id)
        : [...old, id]
    )
  }

  return (
    <form action={action} className="product-edit-form">

      <input type="hidden" name="collection_id"
        value={collectionId} />

      {selected.map(id => (
        <input key={id} type="hidden"
          name="product_ids" value={id} />
      ))}

      <h3>Collection products ♡</h3>

      <p>Choose the little companions in this collection.</p>

      <input
        placeholder="Search products..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="collection-picker-toolbar">
        <strong>{selected.length} selected</strong>

        <button type="button" disabled={pending}
          onClick={() => setSelected(products.map(p => p.id))}>
          Select all
        </button>

        <button type="button" disabled={pending}
          onClick={() => setSelected([])}>
          Clear all
        </button>
      </div>

      <div className="collection-product-list">
        {filtered.map(product => (
          <label key={product.id}
            className="collection-product-row">

            <input type="checkbox"
              checked={selected.includes(product.id)}
              disabled={pending}
              onChange={() => toggle(product.id)} />

            {product.image_url && (
              <img
                src={product.image_url.startsWith('https://') ||
                     product.image_url.startsWith('/')
                     ? product.image_url
                     : '/' + product.image_url}
                alt=""
                onError={e => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            )}

            <span>
              <strong>{product.name}</strong>
              <small>
                ${(product.price_cents / 100).toFixed(2)}
                {' · '}
                {product.active ? 'Active' : 'Inactive'}
              </small>
            </span>
          </label>
        ))}

        {!filtered.length && <p>No products found.</p>}
      </div>

      <button type="submit" disabled={pending}
        className="product-save-button">
        {pending ? 'Saving...' : 'Save collection products ✧'}
      </button>

      {state.message && (
        <p role="status" style={{
          color: state.ok ? '#36734B' : '#A84040'
        }}>
          {state.message}
        </p>
      )}
    </form>
  )
}
