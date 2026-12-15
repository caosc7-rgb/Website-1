'use server'

import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

async function getAdminDatabase() {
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

  const { data: { user }, error } =
    await auth.auth.getUser()

  if (error || !user) return null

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

  if (adminError || !admin) return null

  return database
}

export async function saveCollection(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const database = await getAdminDatabase()

  if (!database) {
    return { message: 'Access denied.', ok: false }
  }

  const id = String(formData.get('id') ?? '').trim()
  const name = String(formData.get('name') ?? '').trim()
  const nameFr = String(formData.get('name_fr') ?? '').trim()
  const description = String(formData.get('description') ?? '').trim()
  const descriptionFr = String(formData.get('description_fr') ?? '').trim()
  const rawOrder = String(formData.get('display_order') ?? '0')
  const order = Number(rawOrder)

  const slug = String(formData.get('slug') ?? '')
    .trim()
    .toLowerCase()

  if (
    !name ||
    name.length > 100 ||
    nameFr.length > 100 ||
    description.length > 5000 ||
    descriptionFr.length > 5000 ||
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ||
    slug.length > 100 ||
    !Number.isInteger(order) ||
    order < 0 ||
    order > 9999 ||
    (id && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
  ) {
    return {
      message: 'Please check your collection details.',
      ok: false
    }
  }

  const values = {
    name,
    name_fr: nameFr,
    description,
    description_fr: descriptionFr,
    display_order: order,
    active: formData.get('active') === 'on',
    show_on_homepage: formData.get('show_on_homepage') === 'on',
    show_in_navigation: formData.get('show_in_navigation') === 'on'
  }

  const result = id
    ? await database.from('collections')
        .update(values)
        .eq('id', id)
        .eq('slug', slug)
        .select('id')
        .single()
    : await database.from('collections')
        .insert({ ...values, slug })
        .select('id')
        .single()

  if (result.error || !result.data) {
    return {
      message: result.error?.code === '23505'
        ? 'This collection URL already exists.'
        : 'Unable to save collection.',
      ok: false
    }
  }

  revalidatePath('/admin/collections')
  revalidatePath('/admin')
  revalidatePath('/')

  return {
    message: id
      ? 'Collection updated successfully!'
      : 'New collection created successfully!',
    ok: true
  }
}

export async function deleteCollection(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const database = await getAdminDatabase()

  if (!database) {
    return { message: 'Access denied.', ok: false }
  }

  const id = String(formData.get('id') ?? '').trim()

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
    return { message: 'Invalid collection.', ok: false }
  }

  const { data, error } = await database
    .from('collections')
    .delete()
    .eq('id', id)
    .eq('active', false)
    .neq('slug', 'chinese-zodiac')
    .neq('slug', 'western-zodiac')
    .select('id')
    .maybeSingle()

  if (error || !data) {
    return {
      message: 'Cannot delete this collection. Unpublish it first. Original zodiac collections are protected.',
      ok: false
    }
  }

  revalidatePath('/admin/collections')
  revalidatePath('/admin')
  revalidatePath('/')

  return {
    message: 'Collection deleted successfully!',
    ok: true
  }
}

export async function saveCollectionProducts(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const database = await getAdminDatabase()

  if (!database) {
    return { message: 'Access denied.', ok: false }
  }

  const id = String(formData.get('collection_id') ?? '')

  const rawIds = formData.getAll('product_ids')
    .map(value => String(value))

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
    rawIds.length > 2000 ||
    rawIds.some(value =>
      !/^[0-9]+$/.test(value) ||
      !Number.isSafeInteger(Number(value)) ||
      Number(value) > 2147483647
    )
  ) {
    return { message: 'Invalid selection.', ok: false }
  }

  const ids = [...new Set(rawIds.map(Number))]

  const { data, error } = await database.rpc(
    'set_collection_products',
    {
      target_collection: id,
      selected_products: ids
    }
  )

  if (error || data !== true) {
    return {
      message: 'Unable to save products. Please refresh and try again.',
      ok: false
    }
  }

  revalidatePath('/admin/collections')
  revalidatePath('/admin/products')
  revalidatePath('/')

  return {
    message: 'Collection products saved successfully!',
    ok: true
  }
}

export async function updateCollectionImage(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const database = await getAdminDatabase()

  if (!database) {
    return { message: 'Access denied.', ok: false }
  }

  const id = String(formData.get('id') ?? '')
  const kind = String(formData.get('kind') ?? '')
  const operation = String(formData.get('operation') ?? '')

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
    !['cover', 'banner'].includes(kind) ||
    !['upload', 'remove'].includes(operation)
  ) {
    return { message: 'Invalid image action.', ok: false }
  }

  const column = kind === 'cover' ? 'image_url' : 'banner_url'

  const { data: collection, error: collectionError } =
    await database.from('collections')
      .select('id, image_url, banner_url')
      .eq('id', id)
      .maybeSingle()

  if (collectionError || !collection) {
    return { message: 'Collection not found.', ok: false }
  }

  let imageUrl: string | null = null
  let uploadedPath: string | null = null

  if (operation === 'upload') {
    const file = formData.get('image')

    if (!(file instanceof File) || file.size === 0) {
      return { message: 'Please choose a picture.', ok: false }
    }

    if (file.size > 5 * 1024 * 1024) {
      return { message: 'Maximum picture size is 5 MB.', ok: false }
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

    uploadedPath =
      `${id}/${kind}-${crypto.randomUUID()}.${extension}`

    const { error } = await database.storage
      .from('collection-images')
      .upload(uploadedPath, bytes, {
        contentType: file.type,
        cacheControl: '3600',
        upsert: false
      })

    if (error) {
      return { message: 'Unable to upload picture.', ok: false }
    }

    imageUrl = database.storage
      .from('collection-images')
      .getPublicUrl(uploadedPath).data.publicUrl
  }

  let query = database.from('collections')
    .update({ [column]: imageUrl })
    .eq('id', id)

  query = collection[column] === null
    ? query.is(column, null)
    : query.eq(column, collection[column])

  const { data, error } = await query
    .select('id')
    .maybeSingle()

  if (error || !data) {
    if (uploadedPath) {
      await database.storage
        .from('collection-images')
        .remove([uploadedPath])
    }

    return {
      message: 'Unable to save picture. Please try again.',
      ok: false
    }
  }

  revalidatePath('/admin/collections')
  revalidatePath('/')

  return {
    message: operation === 'remove'
      ? 'Picture removed successfully!'
      : 'Picture saved successfully!',
    ok: true
  }
}

export async function bulkProductStatus(
  previous: { message: string; ok: boolean },
  formData: FormData
) {
  const database = await getAdminDatabase()

  if (!database) {
    return { message: 'Access denied.', ok: false }
  }

  const operation = formData.get('operation')

  if (operation !== 'activate' && operation !== 'deactivate') {
    return { message: 'Invalid action.', ok: false }
  }

  const active = operation === 'activate'

  const { data, error } = await database
    .from('products')
    .update({ active })
    .is('archived_at', null)
    .neq('active', active)
    .select('id')

  if (error) {
    return { message: 'Unable to update products.', ok: false }
  }

  revalidatePath('/admin/products')
  revalidatePath('/admin/collections')
  revalidatePath('/admin')
  revalidatePath('/')
  revalidatePath('/fr')

  return {
    message: `${data?.length ?? 0} products ${active ? 'activated' : 'deactivated'} successfully!`,
    ok: true
  }
}
