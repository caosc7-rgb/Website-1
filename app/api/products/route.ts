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
      { error: 'Catalogue unavailable' },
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
    .from('products')
    .select(
      'id, name, name_fr, description, description_fr, price_cents, currency, image_url'
    )
    .eq('active', true)
    .is('archived_at', null)
    .order('id')

  if (error) {
    return NextResponse.json(
      { error: 'Unable to load catalogue' },
      { status: 503, headers }
    )
  }

  return NextResponse.json(
    { products: data ?? [] },
    { headers }
  )
}
