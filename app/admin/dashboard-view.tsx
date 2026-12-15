import CollectionEditor from './collection-editor'
import ProductEditor from './product-editor'
import SidebarScroll from './sidebar-scroll'
import Link from 'next/link'
import './dashboard.css'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'



async function getAuthClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Server components cannot modify cookies.
          }
        },
      },
    }
  )
}

async function logout() {
  'use server'

  const supabase = await getAuthClient()
  await supabase.auth.signOut()
  redirect('/admin/login')
}

export default async function AdminDashboard({ active = "overview" }: { active?: string }) {
  const supabase = await getAuthClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/admin/login')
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
    .eq('user_id', user.id)
    .maybeSingle()

  if (adminError || !admin) {
    redirect('/admin/login?error=1')
  }

  const needsProducts =
    active === 'overview' || active === 'inventory'

  const needsOrders =
    active === 'overview' || active === 'orders'

  const needsInventory =
    active === 'overview' || active === 'inventory'

  const [products, orders, inventory] = await Promise.all([
    needsProducts
      ? database.from('products').select('*', {
          count: 'exact',
          head: true,
        })
      : Promise.resolve({ count: 0, error: null }),

    needsOrders
      ? database.from('orders').select('*', {
          count: 'exact',
          head: true,
        }).eq('test_mode', false)
      : Promise.resolve({ count: 0, error: null }),

    needsInventory
      ? database.from('inventory')
          .select('product_id, stock_quantity, low_stock_threshold')
      : Promise.resolve({ data: [], error: null }),
  ])

  const stock = inventory.data?.reduce(
    (total, item) => total + item.stock_quantity, 0
  )

  const statistics = [
    {
      name: 'Products',
      value: products.error ? 'Unavailable' : products.count ?? 0,
    },
    {
      name: 'Real orders',
      value: orders.error ? 'Unavailable' : orders.count ?? 0,
    },
    {
      name: 'Units in stock',
      value: inventory.error ? 'Unavailable' : stock ?? 0,
    },
  ]

  const sections = [
    ['Orders', 'Manage customer orders and payments'],
    ['Products', 'Edit your collections and prices'],
    ['Inventory', 'Manage stock and production'],
    ['Finances', 'Track revenue and expenses'],
    ['Shipping', 'Manage deliveries and tracking'],
    ['Website', 'Customize your storefront content'],
    ['Discounts', 'Create promotions and offers'],
    ['Settings', 'Manage your business preferences'],
  ]


  const navigation = [
    ['overview', '▦', 'Overview'],
    ['orders', '♧', 'Orders'],
    ['products', '◇', 'Products'],
    ['collections', '✧', 'Collections'],
    ['inventory', '▤', 'Inventory'],
    ['analytics', '↗', 'Analytics'],
    ['finances', '▱', 'Finances'],
    ['shipping', '♧', 'Shipping'],
    ['discounts', '♢', 'Discounts'],
    ['website', '◎', 'Website'],
    ['settings', '⚙', 'Settings'],
  ]

  const descriptions: Record<string, string> = {
    orders: 'Manage customer orders and payments.',
    products: 'Manage your collections, prices and descriptions.',
    inventory: 'Manage stock levels and production.',
    analytics: 'Understand your business performance.',
    finances: 'Track revenue, expenses and profits.',
    shipping: 'Manage deliveries and tracking numbers.',
    discounts: 'Create promotional codes and special offers.',
    website: 'Customize your storefront content.',
    settings: 'Manage your business preferences.',
  }

  const currentTitle =
    navigation.find(([key]) => key === active)?.[2] || 'Overview'

  const collectionsResult = active === 'collections'
    ? await database.from('collections')
        .select('id, slug, name, name_fr, description, description_fr, active, show_on_homepage, show_in_navigation, display_order, image_url, banner_url')
        .order('display_order')
    : null

  const collectionProducts = active === 'collections'
    ? await database.from('products')
        .select('id, name, name_fr, price_cents, active, image_url')
        .is('archived_at', null)
        .order('name')
    : null

  const collectionAssignments = active === 'collections'
    ? await database.from('collection_products')
        .select('collection_id, product_id, display_order')
        .order('display_order')
    : null

  const catalogue = active === 'inventory' || active === 'products'
    ? await database.from('products')
        .select('id, name, name_fr, price_cents, description, description_fr, active, archived_at, image_url')
        .order('id')
    : null

  return (
    <main className="lunelle-dashboard">

      <aside className="lunelle-sidebar"><SidebarScroll />
        <div className="lunelle-brand">
          <h1>Lunelle ☾</h1>
          <small>BUSINESS STUDIO</small>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="lunelle-navigation">
          {navigation.map(([key, icon, name]) => (
            <Link
              key={key}
              prefetch={true}
              href={key === 'overview' ? '/admin' : '/admin/' + key}
              className={active === key ? 'nav-active' : ''}
              aria-current={active === key ? 'page' : undefined}
            >
              <span>{icon}</span>{name}
            </Link>
          ))}
        </nav>

        <form action={logout} className="sidebar-logout">
          <button type="submit">↪ Sign out</button>
        </form>
      </aside>

      <div className="lunelle-content">

        <div className="dashboard-topbar">
          <span>Workspace / {currentTitle}</span>
          <span>☾ Administrator</span>
        </div>

        {active === 'overview' ? (
          <>
            <section className="welcome-panel">
              <small>YOUR LITTLE BUSINESS UNIVERSE</small>
              <h2>Welcome back ♡</h2>
              <p>Let's make a little magic today.</p>
              <span className="development-tag">
                Development mode
              </span>
            </section>

            <section className="statistics-grid">
              {statistics.map((item, index) => (
                <article className="stat-card" key={item.name}>
                  <span className="stat-icon">
                    {['◇', '♧', '▤'][index]}
                  </span>
                  <p>{item.name}</p>
                  <strong>{item.value}</strong>
                </article>
              ))}
            </section>

            <section className="overview-panel">
              <h2>Business overview</h2>
              <div className="chart-placeholder">
                <span>↗</span>
                <p>Your sales insights will appear here.</p>
              </div>
              <div className="chart-days">
                {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(
                  day => <span key={day}>{day}</span>
                )}
              </div>
            </section>

            <section className="alerts-grid">
              <article className="inventory-panel">
                <h3>Inventory alerts</h3>
                <p>Units in stock: {inventory.error ? 'Unavailable' : stock ?? 0}</p>
                <Link href="/admin/inventory">View inventory →</Link>
              </article>
              <article className="recent-panel">
                <h3>Recent orders</h3>
                <p>Real orders: {orders.error ? 'Unavailable' : orders.count ?? 0}</p>
                <Link href="/admin/orders">View orders →</Link>
              </article>
            </section>
          </>
        ) : (
          <>
            <section className="welcome-panel">
              <h2>{currentTitle}</h2>
              <p>{descriptions[active]}</p>
            </section>

            {active === 'inventory' && (
              <section className="statistics-grid">
                <article className="stat-card">
                  <p>Units in stock</p>
                  <strong>{inventory.error ? 'Unavailable' : stock ?? 0}</strong>
                </article>
                <article className="stat-card">
                  <p>Product records</p>
                  <strong>{products.error ? 'Unavailable' : products.count ?? 0}</strong>
                </article>
                <article className="stat-card">
                  <p>Low stock records</p>
                  <strong>{inventory.error ? 'Unavailable' : inventory.data?.filter(
                    item => item.stock_quantity <= item.low_stock_threshold
                  ).length ?? 0}</strong>
                </article>
              </section>
            )}

            {active === 'collections' ? (
              <section className="overview-panel">
                <h2>Your collections</h2>
                {(collectionsResult?.error || collectionProducts?.error || collectionAssignments?.error) ? (
                  <p>Unable to load collections.</p>
                ) : (
                  <CollectionEditor
                    collections={collectionsResult?.data ?? []}
                    products={collectionProducts?.data ?? []}
                    assignments={collectionAssignments?.data ?? []}
                  />
                )}
              </section>
            ) : (active === 'inventory' || active === 'products') ? (
              <section className="overview-panel">
                <h2>{active === 'inventory' ? 'Product inventory' : 'Product catalogue'}</h2>

                {active === 'products' && catalogue && !catalogue.error ? (
                  <ProductEditor products={catalogue.data ?? []} />
                ) : catalogue?.error ? (
                  <p>Unable to load products.</p>
                ) : (
                  <div className="lunelle-table-wrap">
                    <table className="lunelle-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>{active === 'inventory' ? 'In stock' : 'Price (CAD)'}</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {catalogue?.data?.map(product => {
                          const item = inventory.data?.find(
                            row => row.product_id === product.id
                          )
                          return (
                            <tr key={product.id}>
                              <td>{product.name}</td>
                              <td>
                                {active === 'inventory'
                                  ? item?.stock_quantity ?? 'Unavailable'
                                  : '$' + (product.price_cents / 100).toFixed(2)}
                              </td>
                              <td>
                                <span className="product-status">
                                  {active === 'inventory'
                                    ? !item ? 'Unavailable'
                                      : item.stock_quantity === 0
                                        ? 'Out of stock'
                                        : item.stock_quantity <= item.low_stock_threshold
                                          ? 'Low stock'
                                          : 'In stock'
                                    : product.active ? 'Active' : 'Inactive'}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
                {active === 'inventory' && <small>Editing tools coming soon.</small>}
              </section>
            ) : (
              <section className="overview-panel">
                <h2>{currentTitle} workspace</h2>
                {active === 'orders' && (
                  <p>Real orders: {orders.error ? 'Unavailable' : orders.count ?? 0}</p>
                )}
                <p>Management tools coming soon.</p>
              </section>
            )}
          </>
        )}

        <footer>
          © Lunelle · Private Management Portal
        </footer>

      </div>
    </main>
  )
}
