import './login.css'
import LoginButton from './login-button'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

async function login(formData: FormData) {
  'use server'

  const email = String(formData.get('email') || '').trim()
  const password = String(formData.get('password') || '')
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.user) {
  console.error('LUNELLE AUTH ERROR:', error?.message || 'No user returned')
  redirect('/admin/login?error=1')
}

  const database = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SECRET_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  )

  const { data: admin, error: adminError } = await database
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle()

  if (adminError || !admin) {
  console.error('LUNELLE ADMIN ERROR:', adminError?.message || 'User is not an authorized administrator')
  await supabase.auth.signOut()
  redirect('/admin/login?error=1')
}

  redirect('/admin')
}

export default async function AdminLogin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams

  return (
    <main className="lunelle-login-screen"
      style={{ background: '#E9E0F7', color: '#51416B' }}>
      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <div className="text-5xl mb-3">☾</div>
          <h1 className="text-5xl font-serif italic">
            Lunelle
          </h1>
          <p className="text-xs tracking-widest mt-3">
            THE BUSINESS STUDIO
          </p>
        </div>

        <div className="rounded-3xl p-8 shadow-lg"
          style={{ background: '#FFFCF6' }}>

          <h2 className="text-2xl font-serif text-center">
            Welcome back ♡
          </h2>

          <p className="text-sm text-center mt-2 mb-6">
            A little magic starts here.
          </p>

          {params.error && (
            <p role="alert"
              className="text-sm text-red-700 bg-red-50 rounded-xl p-3 mb-4">
              Unable to sign in. Check your credentials
              and administrator access.
            </p>
          )}

          <form action={login} className="space-y-5">

            <div>
              <label htmlFor="email" className="block text-sm mb-2">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="Your Lunelle email"
                required
                className="w-full border rounded-xl p-3 bg-white"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                required
                className="w-full border rounded-xl p-3 bg-white"
              />
            </div>

            <LoginButton />

          </form>

          <p className="text-xs text-center mt-6">
            🔒 Private administrator access
          </p>

        </div>

        <p className="text-xs text-center mt-6">
          © Lunelle · Private Management Portal
        </p>

      </div>
    </main>
  )
}