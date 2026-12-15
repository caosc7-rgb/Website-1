'use client'

import { useEffect, useState } from 'react'
import { useFormStatus } from 'react-dom'
import Loading from './login-loader'

export default function LoginButton() {
  const { pending } = useFormStatus()
  const [showLoading, setShowLoading] = useState(false)

  useEffect(() => {
    if (!pending) {
      setShowLoading(false)
      return
    }

    const timer = setTimeout(() => {
      setShowLoading(true)
    }, 1000)

    return () => clearTimeout(timer)
  }, [pending])

  return (
    <>
      <button
        type="submit"
        disabled={pending}
        style={{
          background: '#F9E5A4',
          opacity: pending ? 0.75 : 1,
          cursor: pending ? 'wait' : 'pointer'
        }}
      >
        {pending ? 'Signing in...' : 'Enter my universe ✧'}
      </button>

      {pending && showLoading && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: '#E9E0F7'
          }}
        >
          <Loading />
        </div>
      )}
    </>
  )
}
