import '../../globals.css'
import { buildMetadata, viewport as sharedViewport } from '@/lib/seo'

export const metadata = buildMetadata('fr')
export const viewport = sharedViewport

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className="bg-background">
      <body>{children}</body>
    </html>
  )
}
