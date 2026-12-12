import { anon, HttpError } from './db.js'

// GET /api/prices: active services with their priced items.
export async function prices(_req, res) {
  if (!anon) throw new HttpError(503, 'Database is not configured')
  const [s, p] = await Promise.all([
    anon.from('services').select('id,name,note,is_quote').order('sort_order'),
    anon.from('price_items').select('id,service_id,group_title,name,price_ngn').order('sort_order'),
  ])
  if (s.error || p.error) throw s.error || p.error
  res.set('Cache-Control', 'public, max-age=60')
  res.json({
    services: s.data.map(x => ({
      id: x.id,
      name: x.name,
      note: x.note,
      isQuote: x.is_quote,
      items: p.data
        .filter(i => i.service_id === x.id)
        .map(i => ({ id: i.id, group: i.group_title, name: i.name, price: i.price_ngn })),
    })),
  })
}
