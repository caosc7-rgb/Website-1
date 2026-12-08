import '../globals.css'
import { buildMetadata, viewport as sharedViewport } from '@/lib/seo'

export const metadata = buildMetadata('en')
export const viewport = sharedViewport

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="bg-background">
      <body>{children}</body>
    </html>
  )
}
