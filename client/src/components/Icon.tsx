export type IconName =
  | 'fold' | 'shirt' | 'iron' | 'drop' | 'bolt' | 'bed' | 'curtain' | 'shoe' | 'gem' | 'truck' | 'briefcase'
  | 'cap' | 'box' | 'user' | 'mail' | 'home' | 'calendar' | 'orders' | 'shield' | 'check' | 'phone' | 'pin' | 'star' | 'arrow' | 'menu' | 'close'

const PATHS: Record<IconName, string> = {
  fold: 'M4 7l8-4 8 4-8 4-8-4z M4 12l8 4 8-4 M4 17l8 4 8-4',
  shirt: 'M8 3L3 6l2 4 3-1v11h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z',
  iron: 'M3 18h17a1 1 0 0 0 1-1 8 8 0 0 0-8-8H9a6 6 0 0 0-6 6v3z M8 14h6',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7l1-8z',
  bed: 'M3 19V6 M3 15h18v4 M21 15v-3a3 3 0 0 0-3-3h-7v6 M7 12h.01',
  curtain: 'M3 4h18 M5 4v16 M19 4v16 M5 9c4 1 4 5 0 7 M19 9c-4 1-4 5 0 7',
  shoe: 'M3 16l5-1 3-6 4 3h5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-1z',
  gem: 'M6 3h12l4 6-10 12L2 9l4-6z M2 9h20',
  truck: 'M2 6h11v10H2z M13 10h4l3 3v3h-7 M6 19.5h.01 M17 19.5h.01',
  briefcase: 'M3 8h18v11H3z M9 8V5h6v3 M3 13h18',
  cap: 'M2 9l10-5 10 5-10 5-10-5z M6 11.5V16c3 2.5 9 2.5 12 0v-4.5',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5z M3 8l9 5 9-5 M12 13v8',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z M9 12l2 2 4-4',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  pin: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z M12 11.5h.01',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  menu: 'M4 7h16 M4 12h16 M4 17h16',
  user: 'M20 21a8 8 0 0 0-16 0 M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  mail: 'M3 6h18v12H3z M3 7l9 6 9-6',
  orders: 'M9 4h6v3H9z M7 5H5v16h14V5h-2 M9 12h6 M9 16h4',
  home: 'M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4 M12 13v4 M10 15h4',
  close: 'M6 6l12 12 M18 6L6 18',
}

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}
