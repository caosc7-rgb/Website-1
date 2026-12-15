import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { NextResponse } from 'next/server'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (process.env.ENABLE_CHECKOUT !== 'true') {
    return NextResponse.json(
      { error: 'Lunelle is coming soon!' },
      { status: 503 }
    )
  }

  try {
    const key = process.env.STRIPE_SECRET_KEY

    if (!key || !key.startsWith('sk_test_')) {
      return NextResponse.json(
        { error: 'Sandbox checkout is unavailable.' },
        { status: 503 }
      )
    }

    const stripe = new Stripe(key)
    const body = await request.json()
    const items = body.items

    if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
      return NextResponse.json(
        { error: 'Invalid shopping bag.' },
        { status: 400 }
      )
    }

    const quantities = new Map<number, number>()

    for (const item of items) {
      if (
        !item ||
        !Number.isInteger(item.id) ||
        item.id < 0 || item.id > 3 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return NextResponse.json(
          { error: 'Invalid product or quantity.' },
          { status: 400 }
        )
      }

      quantities.set(
        item.id,
        (quantities.get(item.id) || 0) + item.quantity
      )
    }

    const totalQuantity = Array.from(quantities.values())
      .reduce((sum, quantity) => sum + quantity, 0)

    if (totalQuantity > 20) {
      return NextResponse.json(
        { error: 'Order quantity exceeds test limit.' },
        { status: 400 }
      )
    }

    const database = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SECRET_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    )

    const { data, error } = await database
      .from('products')
      .select('id, name, price_cents, currency')
      .in('id', Array.from(quantities.keys()))
      .eq('active', true)
      .is('archived_at', null)

    if (error || !data) {
      return NextResponse.json(
        { error: 'Catalogue unavailable.' },
        { status: 503 }
      )
    }

    if (
      data.length !== quantities.size ||
      data.some(p =>
        p.currency !== 'CAD' ||
        !Number.isInteger(p.price_cents) ||
        p.price_cents < 50
      )
    ) {
      return NextResponse.json(
        { error: 'A product is unavailable or has an invalid price.' },
        { status: 400 }
      )
    }

    const products = Object.fromEntries(
      data.map(p => [
        p.id,
        { name: p.name, price: p.price_cents }
      ])
    )

    const lineItems = Array.from(quantities.entries())
      .map(([id, quantity]) => ({
        price_data: {
          currency: 'cad',
          product_data: {
            name: products[id].name,
          },
          unit_amount: products[id].price,
        },
        quantity,
      }))

    const origin = 'https://lunelleofficial.netlify.app'

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      shipping_address_collection: {
        allowed_countries: ['CA'],
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: 899,
              currency: 'cad',
            },
            display_name: 'Standard shipping',
          },
        },
      ],
      success_url: `${origin}/?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/?checkout=cancelled`,
    })

    return NextResponse.json({ url: session.url })
  } catch {
    return NextResponse.json(
      { error: 'Unable to create checkout session.' },
      { status: 500 }
    )
  }
}