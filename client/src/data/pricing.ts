// Prices come from the Sparkling flyer. Edit here until the admin page serves them.
export type Item = { id: string; name: string; price: number }
export type Group = { title: string; items: Item[] }
export type Option = { id: string; name: string; note?: string; quote?: boolean }

export const MIN_PIECES = 5
export const naira = (n: number) => '₦' + n.toLocaleString('en-NG')

// type 'priced' services have a catalog below; the rest are quote-only until rates are confirmed.
export const options: Option[] = [
  { id: 'wash-iron', name: 'Wash & iron', note: 'Priced per garment' },
  { id: 'ironing', name: 'Ironing only', note: '₦300 per piece' },
  { id: 'bedding', name: 'Bedding and duvets', note: 'Priced per item' },
  { id: 'wash-fold', name: 'Wash & fold', quote: true },
  { id: 'stain', name: 'Stain removal', quote: true },
  { id: 'express', name: 'Express laundry', quote: true },
  { id: 'curtains', name: 'Curtains, carpets and rugs', quote: true },
  { id: 'shoes', name: 'Shoes and bags', quote: true },
  { id: 'leather', name: 'Leather and delicate garments', quote: true },
  { id: 'business', name: 'Business laundry', quote: true },
]

export const catalog: Record<string, { groups: Group[] }> = {
  'wash-iron': { groups: [
    { title: 'Everyday wear', items: [
      { id: 'shirt', name: 'Shirts / T-shirts', price: 400 },
      { id: 'polo', name: 'Polos', price: 300 },
      { id: 'trouser', name: 'Trousers / Jeans', price: 500 },
      { id: 'shorts', name: 'Shorts / Knickers', price: 300 },
      { id: 'wrapper', name: 'Wrappers', price: 500 },
      { id: 'jalabiya', name: 'Jalabiya', price: 1000 },
      { id: 'jalabiya-w', name: 'Jalabiya (white)', price: 1200 },
    ] },
    { title: 'Native & formal', items: [
      { id: 'native', name: 'Native wear (2-piece)', price: 800 },
      { id: 'gown', name: 'Gowns (casual / office)', price: 500 },
      { id: 'suit', name: 'Suits (jacket + trousers + inner)', price: 1200 },
    ] },
  ] },
  ironing: { groups: [{ title: 'Ironing only', items: [{ id: 'iron', name: 'Pieces to iron', price: 300 }] }] },
  bedding: { groups: [{ title: 'Bedding', items: [
    { id: 'sheet', name: 'Bed sheets', price: 600 },
    { id: 'sheet-w', name: 'Bed sheets (white)', price: 800 },
    { id: 'duvet', name: 'Duvet', price: 1500 },
    { id: 'duvet-w', name: 'Duvet (white)', price: 2000 },
  ] }] },
}
