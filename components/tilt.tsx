'use client'

import { useRef } from 'react'

type TiltProps = {
  as?: 'article' | 'figure' | 'div'
  className?: string
  max?: number
  children: React.ReactNode
}

export function Tilt({ as: Tag = 'div', className = '', max = 8, children }: TiltProps) {
  const ref = useRef<HTMLElement>(null)

  function handleMove(e: React.PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height
    el.style.setProperty('--rx', `${(0.5 - y) * max}deg`)
    el.style.setProperty('--ry', `${(x - 0.5) * max}deg`)
    el.style.setProperty('--gx', `${x * 100}%`)
    el.style.setProperty('--gy', `${y * 100}%`)
  }

  function handleLeave() {
    const el = ref.current
    if (!el) return
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`tilt ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
      <span aria-hidden="true" className="glare" />
    </Tag>
  )
}
