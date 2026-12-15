'use client'

import { useActionState } from 'react'
import { bulkProductStatus } from './collection-actions'

export default function BulkProductStatus() {
  const [state, action, pending] = useActionState(
    bulkProductStatus,
    { message: '', ok: false }
  )

  return (
    <form action={action} className="bulk-product-status">
      <div className="bulk-product-buttons">
        <button
          type="submit"
          name="operation"
          value="activate"
          disabled={pending}
          className="product-add-button"
          onClick={e => {
            if (!window.confirm('Activate all non-archived products?')) {
              e.preventDefault()
            }
          }}
        >
          {pending ? 'Updating...' : '✓ Activate all'}
        </button>

        <button
          type="submit"
          name="operation"
          value="deactivate"
          disabled={pending}
          className="product-edit-button"
          onClick={e => {
            if (!window.confirm('Deactivate all non-archived products?')) {
              e.preventDefault()
            }
          }}
        >
          Deactivate all
        </button>
      </div>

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
