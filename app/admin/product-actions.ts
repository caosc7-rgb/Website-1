'use server'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function updateProduct(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const cookieStore = await cookies()

  const auth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: items => {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )

  const { data: { user }, error: authError } =
    await auth.auth.getUser()

  if (authError || !user) {
    return { message: 'Please sign in again.', ok: false }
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

  const { data: admin, error: adminError } = await database
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError || !admin) {
    return { message: 'Access denied.', ok: false }
  }

  const rawId = String(formData.get('id') ?? '')
  const id = Number(rawId)
  const name = String(formData.get('name') ?? '').trim()
  const nameFr = String(formData.get('name_fr') ?? '').trim()
  const rawPrice = String(formData.get('price') ?? '').trim()
  const price = Number(rawPrice)
  const description = String(formData.get('description') ?? '').trim()
  const descriptionFr = String(formData.get('description_fr') ?? '').trim()
  const status = String(formData.get('status') ?? '')

  if (
    !rawId ||
    !Number.isSafeInteger(id) ||
    id < 0 ||
    !name ||
    name.length > 100 ||
    nameFr.length > 100 ||
    !/^\d+(\.\d{1,2})?$/.test(rawPrice) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 10000 ||
    description.length > 5000 ||
    descriptionFr.length > 5000 ||
    !['active', 'inactive'].includes(status)
  ) {
    return { message: 'Please check your product details.', ok: false }
  }

  const { data, error } = await database
    .from('products')
    .update({
      name,
      name_fr: nameFr,
      price_cents: Math.round(price * 100),
      description,
      description_fr: descriptionFr,
      active: status === 'active'
    })
    .eq('id', id)
    .is('archived_at', null)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    return { message: 'Unable to save product.', ok: false }
  }

  revalidatePath('/admin/products')
  revalidatePath('/admin/inventory')
  revalidatePath('/admin')

  return { message: 'Product saved successfully!', ok: true }
}

export async function createProduct(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const cookieStore = await cookies()

  const auth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: items => {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )

  const { data: { user }, error: authError } =
    await auth.auth.getUser()

  if (authError || !user) {
    return { message: 'Please sign in again.', ok: false }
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

  const { data: admin, error: adminError } = await database
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError || !admin) {
    return { message: 'Access denied.', ok: false }
  }

  const name = String(formData.get('name') ?? '').trim()
  const nameFr = String(formData.get('name_fr') ?? '').trim()
  const rawPrice = String(formData.get('price') ?? '').trim()
  const price = Number(rawPrice)
  const description = String(formData.get('description') ?? '').trim()
  const descriptionFr = String(formData.get('description_fr') ?? '').trim()

  if (
    !name ||
    name.length > 100 ||
    nameFr.length > 100 ||
    !/^[0-9]+([.][0-9]{1,2})?$/.test(rawPrice) ||
    !Number.isFinite(price) ||
    price < 0 ||
    price > 10000 ||
    description.length > 5000 ||
    descriptionFr.length > 5000
  ) {
    return { message: 'Please check your product details.', ok: false }
  }

  const { data, error } = await database
    .from('products')
    .insert({
      name,
      name_fr: nameFr,
      price_cents: Math.round(price * 100),
      description,
      description_fr: descriptionFr,
      currency: 'CAD',
      active: false
    })
    .select('id')
    .single()

  if (error || !data) {
    return { message: 'Unable to create product.', ok: false }
  }

  revalidatePath('/admin/products')
  revalidatePath('/admin/inventory')
  revalidatePath('/admin')

  return { message: 'New product created successfully!', ok: true }
}

export async function manageProduct(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const cookieStore = await cookies()

  const auth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: items => {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )

  const { data: { user }, error: authError } =
    await auth.auth.getUser()

  if (authError || !user) {
    return { message: 'Please sign in again.', ok: false }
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

  const { data: admin, error: adminError } = await database
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError || !admin) {
    return { message: 'Access denied.', ok: false }
  }

  const rawId = String(formData.get('id') ?? '')
  const id = Number(rawId)
  const operation = String(formData.get('operation') ?? '')

  if (
    !/^[0-9]+$/.test(rawId) ||
    !Number.isSafeInteger(id) ||
    id < 0 ||
    !['archive', 'restore', 'delete'].includes(operation)
  ) {
    return { message: 'Invalid product action.', ok: false }
  }

  if (operation === 'delete') {
    const { data, error } = await database.rpc(
      'delete_unused_product',
      { target_id: id }
    )

    if (error || data !== true) {
      return {
        message: 'Cannot delete this product. It must be inactive and have no linked orders.',
        ok: false
      }
    }
  } else {
    const { data, error } = await database
      .from('products')
      .update({
        archived_at: operation === 'archive'
          ? new Date().toISOString()
          : null,
        active: false
      })
      .eq('id', id)
      .select('id')
      .maybeSingle()

    if (error || !data) {
      return { message: 'Unable to update product.', ok: false }
    }
  }

  revalidatePath('/admin/products')
  revalidatePath('/admin/inventory')
  revalidatePath('/admin')

  const messages: Record<string, string> = {
    archive: 'Product archived successfully!',
    restore: 'Product restored successfully!',
    delete: 'Product permanently deleted!'
  }

  return { message: messages[operation], ok: true }
}

export async function updateProductImage(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const cookieStore = await cookies()

  const auth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: items => {
          items.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        }
      }
    }
  )

  const { data: { user }, error: authError } =
    await auth.auth.getUser()

  if (authError || !user) {
    return { message: 'Please sign in again.', ok: false }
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

  const { data: admin, error: adminError } = await database
    .from('admin_users')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError || !admin) {
    return { message: 'Access denied.', ok: false }
  }

  const rawId = String(formData.get('id') ?? '')
  const id = Number(rawId)
  const operation = String(formData.get('operation') ?? '')

  if (
    !/^[0-9]+$/.test(rawId) ||
    !Number.isSafeInteger(id) ||
    id < 0 ||
    !['upload', 'remove'].includes(operation)
  ) {
    return { message: 'Invalid image action.', ok: false }
  }

  const { data: product, error: productError } =
    await database.from('products')
      .select('id, image_url')
      .eq('id', id)
      .is('archived_at', null)
      .maybeSingle()

  if (productError || !product) {
    return { message: 'Product not found.', ok: false }
  }

  let imageUrl: string | null = null
  let uploadedPath: string | null = null

  if (operation === 'upload') {
    const file = formData.get('image')

    if (!(file instanceof File) || file.size === 0) {
      return { message: 'Please choose a picture.', ok: false }
    }

    if (file.size > 5 * 1024 * 1024) {
      return { message: 'Picture must be under 5 MB.', ok: false }
    }

    const bytes = new Uint8Array(await file.arrayBuffer())

    const jpeg = file.type === 'image/jpeg' &&
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255

    const png = file.type === 'image/png' &&
      [137,80,78,71,13,10,26,10].every(
        (value, index) => bytes[index] === value
      )

    const webp = file.type === 'image/webp' &&
      String.fromCharCode(...bytes.slice(0,4)) === 'RIFF' &&
      String.fromCharCode(...bytes.slice(8,12)) === 'WEBP'

    if (!jpeg && !png && !webp) {
      return {
        message: 'Please use a valid JPG, PNG or WEBP picture.',
        ok: false
      }
    }

    const extension = jpeg ? 'jpg' : png ? 'png' : 'webp'
    uploadedPath = `${id}/${crypto.randomUUID()}.${extension}`

    const { error: uploadError } = await database.storage
      .from('product-images')
      .upload(uploadedPath, bytes, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      })

    if (uploadError) {
      return { message: 'Unable to upload picture.', ok: false }
    }

    const { data } = database.storage
      .from('product-images')
      .getPublicUrl(uploadedPath)

    imageUrl = data.publicUrl
  }

  let query = database.from('products')
    .update({ image_url: imageUrl })
    .eq('id', id)
    .is('archived_at', null)

  query = product.image_url === null
    ? query.is('image_url', null)
    : query.eq('image_url', product.image_url)

  const { data, error } = await query
    .select('id')
    .maybeSingle()

  if (error || !data) {
    if (uploadedPath) {
      await database.storage
        .from('product-images')
        .remove([uploadedPath])
    }

    return { message: 'Unable to save picture. Please try again.', ok: false }
  }

  revalidatePath('/admin/products')
  revalidatePath('/admin/inventory')
  revalidatePath('/admin')

  return {
    message: operation === 'remove'
      ? 'Picture removed successfully!'
      : 'Picture saved successfully!',
    ok: true
  }
}
