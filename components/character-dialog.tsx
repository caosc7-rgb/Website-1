'use client'

import { content } from '@/lib/content'
import { characters, profileHeading } from '@/lib/products'
import { useCart } from './cart-provider'

export function CharacterDialog({ ref, index }: { ref: React.Ref<HTMLDialogElement>; index: number | null }) {
  const { lang } = useCart()
  const character = index === null ? null : characters[index]

  return (
    <dialog ref={ref} aria-labelledby="mt">
      <h2 id="mt">{character?.title[lang]}</h2>
      <p>{character?.description[lang]}</p>
      {character?.profile && (
        <section className="profile" aria-labelledby="profile-heading">
          <h3 id="profile-heading">{profileHeading[lang]}</h3>
          <dl>
            {character.profile.map((row) => (
              <div key={row.label.en}>
                <dt>{row.label[lang]}</dt>
                <dd>{row.value[lang]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <form method="dialog">
        <button>{content[lang].close}</button>
      </form>
    </dialog>
  )
}
