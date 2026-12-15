import { Icon, type IconName } from './Icon'

const TABS: { key: string; label: string; href: string; icon: IconName }[] = [
  { key: 'home', label: 'Home', href: '#/', icon: 'home' },
  { key: 'book', label: 'Book', href: '#/book', icon: 'calendar' },
  { key: 'orders', label: 'Orders', href: '#/orders', icon: 'orders' },
  { key: 'account', label: 'Account', href: '#/account', icon: 'user' },
]

export function TabBar({ active }: { active: string }) {
  return (
    <nav className="ac-nav" aria-label="Account">
      {TABS.map(t => (
        <a key={t.key} href={t.href} aria-current={t.key === active ? 'page' : undefined}><Icon name={t.icon} size={24} /><span>{t.label}</span></a>
      ))}
    </nav>
  )
}
