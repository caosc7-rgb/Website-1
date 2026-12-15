'use client'
import BulkProductStatus from './bulk-product-status'

import ProductImageEditor from './product-image-editor'

import { useActionState, useState, useEffect, useCallback } from 'react'
import { updateProduct, createProduct, manageProduct } from './product-actions'

type Product = {
  id: number
  name: string
  name_fr: string | null
  price_cents: number
  description: string | null
  description_fr: string | null
  active: boolean
  archived_at: string | null
  image_url: string | null
}

function EditForm({ product, onSaved }: {
  product: Product
  onSaved: () => void
}) {
  const [state, action, pending] = useActionState(
    updateProduct,
    { message: '', ok: false }
  )

  useEffect(() => {
    if (state.ok && !pending) {
      onSaved()
    }
  }, [state.ok, pending, onSaved])

  return (
    <form action={action} className="product-edit-form">
      <input type="hidden" name="id" value={product.id} />

      <h3>Edit {product.name}</h3>

      <div className="product-form-grid">
        <label>
          Product name (English)
          <input name="name" defaultValue={product.name}
            required maxLength={100} />
        </label>

        <label>
          Product name (French)
          <input name="name_fr"
            defaultValue={product.name_fr ?? ''}
            maxLength={100} />
        </label>

        <label>
          Price (CAD)
          <input name="price" type="number"
            min="0" max="10000" step="0.01"
            defaultValue={(product.price_cents / 100).toFixed(2)}
            required />
        </label>

        <label>
          Product status
          <select name="status"
            defaultValue={product.active ? 'active' : 'inactive'}>
            <option value="inactive">Inactive</option>
            <option value="active">Active</option>
          </select>
        </label>
      </div>

      <label>
        Description (English)
        <textarea name="description" rows={4}
          maxLength={5000}
          defaultValue={product.description ?? ''} />
      </label>

      <label>
        Description (French)
        <textarea name="description_fr" rows={4}
          maxLength={5000}
          defaultValue={product.description_fr ?? ''} />
      </label>

      <button type="submit" disabled={pending}
        className="product-save-button">
        {pending ? 'Saving...' : 'Save changes'}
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


function AddProductForm({ onSaved }: {
  onSaved: () => void
}) {
  const [state, action, pending] = useActionState(
    createProduct,
    { message: '', ok: false }
  )

  useEffect(() => {
    if (state.ok && !pending) {
      onSaved()
    }
  }, [state.ok, pending, onSaved])

  return (
    <form action={action} className="product-edit-form">
      <h3>New little collectible ♡</h3>
      <p>Bring a new character into your universe.</p>

      <div className="product-form-grid">
        <label>
          Product name (English)
          <input name="name" required maxLength={100}
            placeholder="Product name" />
        </label>

        <label>
          Product name (French)
          <input name="name_fr" maxLength={100}
            placeholder="Nom du produit" />
        </label>

        <label>
          Price (CAD)
          <input name="price" type="number"
            min="0" max="10000" step="0.01"
            required placeholder="24.99" />
        </label>
      </div>

      <label>
        Description (English)
        <textarea name="description" rows={4}
          maxLength={5000}
          placeholder="Tell your character's story..." />
      </label>

      <label>
        Description (French)
        <textarea name="description_fr" rows={4}
          maxLength={5000}
          placeholder="Racontez son histoire..." />
      </label>

      <p>New products start inactive with zero units in stock.</p>

      <button type="submit" disabled={pending}
        className="product-save-button">
        {pending ? 'Creating...' : 'Create product ✧'}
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


function ManageProductForm({ product, onSaved }: {
  product: Product
  onSaved: (message: string) => void
}) {
  const [state, action, pending] = useActionState(
    manageProduct,
    { message: '', ok: false }
  )

  const [operation, setOperation] = useState('')

  useEffect(() => {
    if (state.ok && !pending) {
      onSaved(state.message)
    }
  }, [state, pending, onSaved])

  return (
    <div className="product-edit-form">
      <h3>Manage {product.name}</h3>

      {!operation ? (
        <>
          <button type="button"
            className="product-management-option"
            onClick={() => setOperation(
              product.archived_at ? 'restore' : 'archive'
            )}>
            {product.archived_at
              ? 'Restore product'
              : 'Archive product'}
          </button>

          <p>
            {product.archived_at
              ? 'Return this product to your catalogue as inactive.'
              : 'Hide this product from your main catalogue.'}
          </p>

          <button type="button"
            className="product-delete-button"
            disabled={product.active}
            onClick={() => setOperation('delete')}>
            Permanently delete
          </button>

          <p>
            {product.active
              ? 'Deactivate this product before deleting it.'
              : 'Only products without linked orders can be deleted.'}
          </p>
        </>
      ) : (
        <form action={action}>
          <input type="hidden" name="id" value={product.id} />
          <input type="hidden" name="operation" value={operation} />

          <h3>
            {operation === 'delete'
              ? 'Permanently delete this product?'
              : operation === 'archive'
                ? 'Archive this product?'
                : 'Restore this product?'}
          </h3>

          <p>
            {operation === 'delete'
              ? 'This cannot be undone. Its inventory record will also be removed.'
              : operation === 'archive'
                ? 'You can restore this product at any time.'
                : 'The product will return to your catalogue as inactive.'}
          </p>

          <div className="product-confirm-actions">
            <button type="button"
              disabled={pending}
              className="product-edit-button"
              onClick={() => setOperation('')}>
              Cancel
            </button>

            <button type="submit" disabled={pending}
              className={operation === 'delete'
                ? 'product-delete-button'
                : 'product-save-button'}>
              {pending ? 'Saving...' : 'Confirm ' + operation}
            </button>
          </div>

          {state.message && !state.ok && (
            <p role="alert" style={{ color: '#A84040' }}>
              {state.message}
            </p>
          )}
        </form>
      )}
    </div>
  )
}

export default function ProductEditor({
  products
}: {
  products: Product[]
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [editing, setEditing] = useState<number | null>(null)

  const [notice, setNotice] = useState('')
  const [adding, setAdding] = useState(false)
  const [managing, setManaging] = useState<number | null>(null)

  const handleManaged = useCallback((message: string) => {
    setManaging(null)
    setNotice(message)
  }, [])


  const handleCreated = useCallback(() => {
    setAdding(false)
    setNotice('New product created successfully!')
  }, [])

  const handleSaved = useCallback(() => {
    setEditing(null)
    setNotice('Product saved successfully!')
  }, [])

  useEffect(() => {
    if (!notice) return

    const timer = setTimeout(() => {
      setNotice('')
    }, 3500)

    return () => clearTimeout(timer)
  }, [notice])

  const filtered = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase()) &&
    (
      filter === 'archived'
        ? Boolean(product.archived_at)
        : !product.archived_at && (
            filter === 'all' ||
            (filter === 'active' && product.active) ||
            (filter === 'inactive' && !product.active)
          )
    )
  )

  return (
    <div className="product-manager">
      <BulkProductStatus />

      {notice && (
        <div className="product-save-notice" role="status">
          <span>✓ {notice}</span>
          <button type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice('')}>
            ×
          </button>
        </div>
      )}

      <div className="product-summary">
        {[
          ['Total products', products.length],
          ['Active', products.filter(p => p.active).length],
          ['Inactive', products.filter(p => !p.active).length]
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="product-toolbar">

        <button type="button"
          className="product-add-button"
          onClick={() => {
            setEditing(null)
            setAdding(true)
          }}>
          + Add product
        </button>
        <input
          aria-label="Search products"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select aria-label="Filter by status" value={filter}
          onChange={e => setFilter(e.target.value)}>
          <option value="all">All products</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="lunelle-table-wrap">
        <table className="lunelle-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Price (CAD)</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(product => (
              <tr key={product.id}>
                <td>
                  {product.image_url ? (
      <img
        className="product-thumbnail"
        src={
          product.image_url.startsWith('https://') ||
          product.image_url.startsWith('/')
            ? product.image_url
            : '/' + product.image_url
        }
        alt={product.name}
      />
    ) : (
      <span className="product-thumbnail-empty">♡</span>
    )}
    <div className="product-table-name">
                    {product.name}
                  </div>
                  <div className="product-table-description">
                    {product.description || 'No description yet'}
                  </div>
                </td>
                <td>${(product.price_cents / 100).toFixed(2)}</td>
                <td>
                  <span className={'product-status ' +
                    (product.active ? 'is-active' : '')}>
                    {product.archived_at ? 'Archived' : product.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button type="button"
                    className="product-edit-button"
                    disabled={Boolean(product.archived_at)}
                    onClick={() => setEditing(
                      editing === product.id ? null : product.id
                    )}>
                    {editing === product.id ? 'Close' : 'Edit'}
                  </button>

                  <button type="button"
                    className="product-more-button"
                    aria-label={'Manage ' + product.name}
                    onClick={() => {
                      setEditing(null)
                      setManaging(product.id)
                    }}>
                    ⋯
                  </button>

                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p>No matching products found.</p>
        )}
      </div>


      {managing !== null && products.find(p => p.id === managing) && (
        <div className="product-modal-overlay"
          onClick={() => setManaging(null)}>
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Manage product"
            onClick={e => e.stopPropagation()}>

            <button type="button"
              className="product-modal-close"
              aria-label="Close"
              onClick={() => setManaging(null)}>
              ×
            </button>

            <ManageProductForm
              key={managing}
              product={products.find(p => p.id === managing)!}
              onSaved={handleManaged}
            />
          </div>
        </div>
      )}

      {adding && (
        <div className="product-modal-overlay"
          onClick={() => setAdding(false)}>
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Add product"
            onClick={e => e.stopPropagation()}>

            <button type="button"
              className="product-modal-close"
              aria-label="Close"
              onClick={() => setAdding(false)}>
              ×
            </button>

            <AddProductForm onSaved={handleCreated} />

          </div>
        </div>
      )}

      {editing !== null && products.find(p => p.id === editing) && (
        <div className="product-modal-overlay"
          onClick={() => setEditing(null)}>
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit product"
            onClick={e => e.stopPropagation()}>

            <button
              type="button"
              className="product-modal-close"
              aria-label="Close editor"
              onClick={() => setEditing(null)}>
              ×
            </button>

            <ProductImageEditor
              key={'image-' + editing}
              id={editing}
              image={products.find(p => p.id === editing)!.image_url}
            />

            <EditForm
              key={editing}
              product={products.find(p => p.id === editing)!}
              onSaved={handleSaved}
            />

          </div>
        </div>
      )}

    </div>
  )
}
