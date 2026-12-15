import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export const dynamic = 'force-dynamic'

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY

  const headers = {
    'Cache-Control': 'no-store'
  }

  if (!url || !key) {
    return NextResponse.json(
      { error: 'Collections unavailable' },
      { status: 503, headers }
    )
  }

  const database = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  })

  const { data, error } = await database
    .from('collections')
    .select(`
      id,
      slug,
      name,
      name_fr,
      description,
      description_fr,
      image_url,
      banner_url,
      show_on_homepage,
      show_in_navigation,
      display_order,
      collection_products (
        product_id,
        display_order,
        products (
          id,
          active,
          archived_at
        )
      )
    `)
    .eq('active', true)
    .order('display_order')

  if (error) {
    return NextResponse.json(
      { error: 'Unable to load collections' },
      { status: 503, headers }
    )
  }

  const collections = (data ?? []).map(collection => {
    const { collection_products, ...details } = collection

    const product_ids = (collection_products ?? [])
      .filter(item => {
        const product = Array.isArray(item.products)
          ? item.products[0]
          : item.products

        return product?.active &&
          product.archived_at === null
      })
      .sort((a, b) => a.display_order - b.display_order)
      .map(item => item.product_id)

    return { ...details, product_ids }
  })

  return NextResponse.json(
    { collections },
    { headers }
  )
}
