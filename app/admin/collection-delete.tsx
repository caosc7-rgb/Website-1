'use client'

import { useActionState, useState, useEffect } from 'react'
import { deleteCollection } from './collection-actions'

export default function CollectionDelete({
  id, name, active, slug
}: {
  id: string
  name: string
  active: boolean
  slug: string
}) {
  const [confirming, setConfirming] = useState(false)
  const [state, action, pending] = useActionState(
    deleteCollection,
    { message: '', ok: false }
  )

  useEffect(() => {
    if (state.ok) setConfirming(false)
  }, [state])

  const protectedCollection =
    slug === 'chinese-zodiac' || slug === 'western-zodiac'

  return (
    <>
      <button type="button"
        className="collection-delete-button"
        disabled={active || protectedCollection}
        title={protectedCollection
          ? 'Original collection is protected'
          : active ? 'Unpublish before deleting' : 'Delete collection'}
        onClick={() => setConfirming(true)}>
        Delete collection
      </button>

      {confirming && (
        <div className="product-modal-overlay">
          <div className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Delete collection">

            <form action={action}
              className="product-edit-form">

              <input type="hidden" name="id" value={id} />

              <h3>Delete {name}?</h3>

              <p>This collection will be permanently removed.</p>

              <p>Your individual products, inventory and
                order history will remain unchanged.</p>

              <div className="product-confirm-actions">
                <button type="button"
                  className="product-edit-button"
                  disabled={pending}
                  onClick={() => setConfirming(false)}>
                  Cancel
                </button>

                <button type="submit"
                  className="product-delete-button"
                  disabled={pending}>
                  {pending ? 'Deleting...' : 'Confirm delete'}
                </button>
              </div>

              {state.message && !state.ok && (
                <p role="alert" style={{ color: '#A84040' }}>
                  {state.message}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  )
}
