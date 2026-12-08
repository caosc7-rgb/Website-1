'use client'

import { content } from '@/lib/content'
import { DEMO_SHIPPING, formatPrice, products } from '@/lib/products'
import { useCart } from './cart-provider'

export type CartView = 'bag' | 'checkout' | 'done'

type Props = {
  ref: React.Ref<HTMLDialogElement>
  view: CartView
  setView: (view: CartView) => void
}

export function CartDrawer({ ref, view, setView }: Props) {
  const { lang, bag, count, subtotal, change, remove, clear } = useCart()
  const t = content[lang].cart
  const money = (n: number) => formatPrice(n, lang)

  const close = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest('dialog')?.close()

  const title = view === 'checkout' ? t.checkoutTitle : view === 'done' ? t.doneTitle : t.title

  return (
    <dialog ref={ref} aria-labelledby="cartTitle" className="cart">
      <div className="cart-head">
        <h2 id="cartTitle">{title}</h2>
        <button type="button" aria-label={t.close} onClick={close}>
          ×
        </button>
      </div>

      {view === 'bag' && (
        <div>
          <p className="cart-note">{t.note}</p>
          {count ? (
            Object.entries(bag).map(([key, q]) => {
              const p = products[Number(key)]
              return (
                <div className="cart-line" key={p.id}>
                  <img src={p.img} alt="" />
                  <div className="info">
                    <strong>{p.name[lang]}</strong>
                    <div>{money(p.price)}</div>
                    <div className="qty">
                      <button type="button" aria-label={t.decrease} onClick={() => change(p.id, -1)}>
                        −
                      </button>
                      <span>{q}</span>
                      <button type="button" aria-label={t.increase} onClick={() => change(p.id, 1)}>
                        +
                      </button>
                      <button type="button" onClick={() => remove(p.id)}>
                        {t.remove}
                      </button>
                    </div>
                  </div>
                  <strong>{money(p.price * q)}</strong>
                </div>
              )
            })
          ) : (
            <p>{t.empty}</p>
          )}
          <div className="totals">
            <strong>{t.subtotal}</strong>
            <strong>{money(subtotal)}</strong>
          </div>
          <p className="small">{t.excluded}</p>
          <button type="button" className="primary" disabled={!count} onClick={() => count && setView('checkout')}>
            {t.toCheckout}
          </button>
        </div>
      )}

      {view === 'checkout' && (
        <div>
          <p className="cart-note">{t.checkoutNote}</p>
          <div className="checkout-fields">
            <label>
              {t.customer}
              <input value="Demo Customer" readOnly />
            </label>
            <label>
              {t.email}
              <input value="demo@example.com" readOnly />
            </label>
            <label>
              {t.address}
              <input value="123 Example Street, Montréal, QC" readOnly />
            </label>
          </div>
          <div className="totals">
            <span>{t.subtotal}</span>
            <strong>{money(subtotal)}</strong>
          </div>
          <div className="totals">
            <span>{t.shipping}</span>
            <strong>{money(DEMO_SHIPPING)}</strong>
          </div>
          <div className="totals">
            <span>{t.total}</span>
            <strong>{money(subtotal + DEMO_SHIPPING)}</strong>
          </div>
          <p className="small">{t.checkoutFine}</p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              clear()
              setView('done')
            }}
          >
            {t.simulate}
          </button>
          <button type="button" className="secondary" onClick={() => setView('bag')}>
            {t.back}
          </button>
        </div>
      )}

      {view === 'done' && (
        <div>
          <p>{t.doneText}</p>
          <button type="button" className="primary" onClick={close}>
            {t.continue}
          </button>
        </div>
      )}
    </dialog>
  )
}
