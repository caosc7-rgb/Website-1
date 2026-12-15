import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Lunelle | Private Admin Portal',
  description: 'Private Lunelle business management portal.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          background: '#E9E0F7',
          color: '#51416B',
        }}
      >
        {children}
      </body>
    </html>
  )
}