'use client'

import CollectionImageEditor from './collection-image-editor'

import CollectionProductPicker from './collection-product-picker'

import CollectionDelete from './collection-delete'

import { useActionState, useState, useEffect } from 'react'
import { saveCollection } from './collection-actions'

type Collection = {
  id: string
  slug: string
  name: string
  name_fr: string | null
  description: string | null
  description_fr: string | null
  active: boolean
  show_on_homepage: boolean
  show_in_navigation: boolean
  display_order: number
  image_url: string | null
  banner_url: string | null
}

function CollectionForm({
  collection,
  onSaved
}: {
  collection?: Collection
  onSaved: (message: string) => void
}) {
  const [state, action, pending] = useActionState(
    saveCollection,
    { message: '', ok: false }
  )

  const [name, setName] = useState(collection?.name ?? '')
  const [slug, setSlug] = useState(collection?.slug ?? '')

  useEffect(() => {
    if (state.ok && !pending) {
      onSaved(state.message)
    }
  }, [state, pending, onSaved])

  return (
    <form action={action} className="product-edit-form">
      <input type="hidden" name="id"
        value={collection?.id ?? ''} />

      <h3>
        {collection ? 'Edit collection' : 'A new little universe ♡'}
      </h3>

      <div className="product-form-grid">
        <label>
          Collection name (English)
          <input name="name" required maxLength={100}
            value={name}
            onChange={e => {
              setName(e.target.value)
              if (!collection) {
                setSlug(e.target.value
                  .normalize('NFD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/^-|-$/g, ''))
              }
            }} />
        </label>

        <label>
          Collection name (French)
          <input name="name_fr" maxLength={100}
            defaultValue={collection?.name_fr ?? ''} />
        </label>

        <label>
          Collection URL
          <input name="slug" required maxLength={100}
            value={slug}
            readOnly={Boolean(collection)}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            onChange={e => setSlug(e.target.value)} />
        </label>

        <label>
          Display order
          <input name="display_order" type="number"
            min="0" max="9999" step="1" required
            defaultValue={collection?.display_order ?? 0} />
        </label>
      </div>

      <label>
        Description (English)
        <textarea name="description" rows={4}
          maxLength={5000}
          defaultValue={collection?.description ?? ''} />
      </label>

      <label>
        Description (French)
        <textarea name="description_fr" rows={4}
          maxLength={5000}
          defaultValue={collection?.description_fr ?? ''} />
      </label>

      <div className="collection-visibility">
        <label>
          <input type="checkbox" name="active"
            defaultChecked={collection?.active ?? false} />
          Publish collection
        </label>

        <label>
          <input type="checkbox" name="show_on_homepage"
            defaultChecked={collection?.show_on_homepage ?? false} />
          Show on homepage
        </label>

        <label>
          <input type="checkbox" name="show_in_navigation"
            defaultChecked={collection?.show_in_navigation ?? false} />
          Show in navigation menu
        </label>
      </div>

      <button type="submit" disabled={pending}
        className="product-save-button">
        {pending ? 'Saving...' : 'Save collection ✧'}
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

export default function CollectionEditor({
  collections,
  products,
  assignments
}: {
  collections: Collection[]
  products: {
    id: number
    name: string
    name_fr: string | null
    price_cents: number
    active: boolean
    image_url: string | null
  }[]
  assignments: {
    collection_id: string
    product_id: number
    display_order: number
  }[]
}) {
  const [editing, setEditing] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  const [picking, setPicking] = useState<string | null>(null)


  return (
    <div className="product-manager">
      <div className="product-toolbar">
        <button type="button" className="product-add-button"
          onClick={() => setEditing('new')}>
          + Add collection
        </button>
      </div>

      {notice && <p role="status">{notice}</p>}

      <div className="collection-grid">
        {collections.map(collection => (
          <article key={collection.id}
            className="collection-card">

            <div className="collection-art">
              {collection.image_url ? (
                <img src={collection.image_url}
                  alt={collection.name} />
              ) : collection.slug === 'chinese-zodiac'
                ? '♡'
                : collection.slug === 'western-zodiac'
                  ? '☾' : '✧'}
            </div>

            <h3>{collection.name}</h3>
            <p>{collection.name_fr}</p>
            <p>{collection.description || 'No description yet.'}</p>

            <div className="collection-meta">
              <span>{collection.active ? 'Published' : 'Draft'}</span>
              <span>Order: {collection.display_order}</span>
            </div>

            <button type="button" className="product-edit-button"
              onClick={() => setEditing(collection.id)}>
              Edit collection
            </button>

            <p>
              {assignments.filter(a =>
                a.collection_id === collection.id &&
                products.some(p => p.id === a.product_id)
              ).length} products
            </p>

            <button type="button"
              className="product-add-button"
              onClick={() => setPicking(collection.id)}>
              Manage products
            </button>

            <CollectionDelete
              id={collection.id}
              name={collection.name}
              active={collection.active}
              slug={collection.slug}
            />
          </article>
        ))}
      </div>

      {picking !== null && (
        <div className="product-modal-overlay">
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Manage collection products">

            <button type="button"
              className="product-modal-close"
              aria-label="Close"
              onClick={() => setPicking(null)}>
              ×
            </button>

            <CollectionProductPicker
              key={picking}
              collectionId={picking}
              onSaved={message => {
                setPicking(null)
                setNotice(message)
              }}
              products={products}
              assignedIds={assignments
                .filter(a => a.collection_id === picking &&
                  products.some(p => p.id === a.product_id))
                .map(a => a.product_id)}
            />

          </div>
        </div>
      )}

      {editing !== null && (
        <div className="product-modal-overlay"
          onClick={() => setEditing(null)}>
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Collection editor"
            onClick={e => e.stopPropagation()}>

            <button type="button"
              className="product-modal-close"
              aria-label="Close"
              onClick={() => setEditing(null)}>
              ×
            </button>

            {collections.find(c => c.id === editing) && (
              <>
                <CollectionImageEditor
                  key={'cover-' + editing}
                  id={editing!}
                  kind="cover"
                  image={collections.find(c => c.id === editing)!.image_url}
                />
                <CollectionImageEditor
                  key={'banner-' + editing}
                  id={editing!}
                  kind="banner"
                  image={collections.find(c => c.id === editing)!.banner_url}
                />
              </>
            )}

            <CollectionForm
              key={editing}
              collection={collections.find(c => c.id === editing)}
              onSaved={message => {
                setEditing(null)
                setNotice(message)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
