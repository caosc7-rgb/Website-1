import type { MetadataRoute } from 'next'
export default function sitemap(): MetadataRoute.Sitemap {
  const base = 'https://lunelle-website-cr6a.netlify.app'
  return [{ url: base + '/' }, { url: base + '/fr' }]
}
