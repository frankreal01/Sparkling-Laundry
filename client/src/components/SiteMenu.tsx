import { useEffect, useState } from 'react'
import { Icon, type IconName } from './Icon'
import { readAuthHint } from '../authHint'
import { phone } from '../data/content'
import '../menu.css'

type Item = { label: string; href: string; icon: IconName; current?: boolean }

/** Menu button and slide-in drawer, so people can always get back to Home, orders and account. */
export function SiteMenu({ current }: { current?: 'book' }) {
  const [open, setOpen] = useState(false)
  const signedIn = !!readAuthHint()

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey) }
  }, [open])

  const items: Item[] = [
    { label: 'Home', href: '#/', icon: 'home' },
    { label: 'Services', href: '#/book', icon: 'shirt', current: current === 'book' },
    ...(signedIn
      ? [{ label: 'My orders', href: '#/orders', icon: 'orders' as IconName }, { label: 'My account', href: '#/account', icon: 'user' as IconName }]
      : [{ label: 'Sign in', href: '#/signin', icon: 'user' as IconName }]),
  ]

  return (
    <>
      <button className="sm-burger" aria-label="Open menu" aria-expanded={open} aria-controls="sm-drawer" onClick={() => setOpen(true)}><Icon name="menu" size={24} /></button>
      <div className={`sm-scrim${open ? ' open' : ''}`} onClick={() => setOpen(false)} />
      <aside id="sm-drawer" className={`sm-drawer${open ? ' open' : ''}`} aria-label="Menu">
        <button className="sm-close" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" size={24} /></button>
        {items.map(i => (
          <a key={i.href} href={i.href} aria-current={i.current ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={i.icon} size={22} />{i.label}</a>
        ))}
        <a href={phone.href} onClick={() => setOpen(false)}><Icon name="phone" size={22} />Call {phone.label}</a>
      </aside>
    </>
  )
}
