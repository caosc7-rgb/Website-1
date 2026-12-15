'use client'

import { useActionState, useState, useEffect, useRef } from 'react'
import { updateCollectionImage } from './collection-actions'

export default function CollectionImageEditor({
  id, kind, image
}: {
  id: string
  kind: 'cover' | 'banner'
  image: string | null
}) {
  const [state, action, pending] = useActionState(
    updateCollectionImage,
    { message: '', ok: false }
  )

  const [preview, setPreview] = useState<string | null>(null)
  const [fileError, setFileError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [preview])

  useEffect(() => {
    if (state.ok && !pending) {
      setPreview(null)
      if (inputRef.current) inputRef.current.value = ''
    }
  }, [state, pending])

  const currentImage = preview || image

  return (
    <form action={action} className="product-image-editor">

      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="kind" value={kind} />

      <h3>
        {kind === 'cover' ? 'Collection cover' : 'Collection banner'}
      </h3>

      <div className={'collection-image-preview ' + kind}>
        {currentImage ? (
          <img src={currentImage} alt={kind} />
        ) : (
          <div className="product-image-placeholder">
            <span>✧</span>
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

            setPreview(null)
            setFileError('')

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
          }}
        />
      </label>

      <small>
        {kind === 'cover'
          ? 'Recommended: 1200 × 1200 px'
          : 'Recommended: 1920 × 750 px'}
        {' · Maximum 5 MB'}
      </small>

      {fileError && <p role="alert">{fileError}</p>}

      <div className="product-image-actions">

        <button type="submit"
          name="operation" value="upload"
          disabled={pending || !preview}
          className="product-save-button">
          {pending ? 'Saving...' : 'Save picture ✧'}
        </button>

        {image && (
          <button type="submit"
            name="operation" value="remove"
            disabled={pending}
            className="product-delete-button"
            onClick={e => {
              if (!window.confirm('Remove this picture?')) {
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
