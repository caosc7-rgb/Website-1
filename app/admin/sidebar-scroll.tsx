'use client'

import { useLayoutEffect } from 'react'

export default function SidebarScroll() {
  useLayoutEffect(() => {
    const sidebar = document.querySelector<HTMLElement>(
      '.lunelle-sidebar'
    )

    if (!sidebar) return

    const saved = sessionStorage.getItem('lunelle-sidebar-scroll')

    if (saved !== null) {
      sidebar.scrollTop = Number(saved)
    }

    const saveScroll = () => {
      sessionStorage.setItem(
        'lunelle-sidebar-scroll',
        String(sidebar.scrollTop)
      )
    }

    sidebar.addEventListener('scroll', saveScroll, {
      passive: true
    })

    sidebar.addEventListener('click', saveScroll)

    return () => {
      sidebar.removeEventListener('scroll', saveScroll)
      sidebar.removeEventListener('click', saveScroll)
    }
  }, [])

  return null
}
