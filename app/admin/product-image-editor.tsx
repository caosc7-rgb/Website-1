'use client'

import { useActionState, useState, useEffect, useRef } from 'react'
import { updateProductImage } from './product-actions'

export default function ProductImageEditor({
  id,
  image
}: {
  id: number
  image: string | null
}) {
  const [state, action, pending] = useActionState(
    updateProductImage,
    { message: '', ok: false }
  )

  const [preview, setPreview] = useState<string | null>(null)
  const [fileError, setFileError] = useState('')
  const [hasFile, setHasFile] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  useEffect(() => {
    if (state.ok && !pending) {
      setPreview(null)
      setHasFile(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }, [state, pending])

  const currentImage = preview || (
    image
      ? image.startsWith('https://') || image.startsWith('/')
        ? image
        : '/' + image
      : null
  )

  return (
    <form action={action} className="product-image-editor">
      <input type="hidden" name="id" value={id} />

      <h3>Product picture</h3>

      <div className="product-image-preview">
        {currentImage ? (
          <img src={currentImage} alt="Product preview" />
        ) : (
          <div className="product-image-placeholder">
            <span>♡</span>
            <p>No picture yet</p>
          </div>
        )}
      </div>

      <label className="product-upload-label">
        Choose a picture
        <input
          ref={inputRef}
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          disabled={pending}
          onChange={e => {
            const file = e.target.files?.[0]
            setFileError('')
            setPreview(null)
            setHasFile(false)

            if (!file) return

            if (
              file.size > 5 * 1024 * 1024 ||
              !['image/jpeg','image/png','image/webp']
                .includes(file.type)
            ) {
              setFileError('Choose a JPG, PNG or WEBP under 5 MB.')
              e.target.value = ''
              return
            }

            setPreview(URL.createObjectURL(file))
            setHasFile(true)
          }}
        />
      </label>

      <small>JPG, PNG or WEBP · Maximum 5 MB</small>

      {fileError && <p role="alert">{fileError}</p>}

      <div className="product-image-actions">
        <button
          type="submit"
          name="operation"
          value="upload"
          disabled={pending || !hasFile}
          className="product-save-button">
          {pending ? 'Saving...' : 'Save picture ✧'}
        </button>

        {image && (
          <button
            type="submit"
            name="operation"
            value="remove"
            disabled={pending}
            className="product-delete-button"
            onClick={e => {
              if (!window.confirm('Remove this product picture?')) {
                e.preventDefault()
              }
            }}>
            Remove picture
          </button>
        )}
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
