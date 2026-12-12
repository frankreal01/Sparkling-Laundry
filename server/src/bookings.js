import { anon, admin, HttpError } from './db.js'

const MIN_PIECES = 5
const FREQUENCIES = ['Weekly', 'Every 2 weeks', 'Monthly']
const bad = msg => new HttpError(400, msg)
const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

// POST /api/bookings: validates the order, prices it from the database, and saves it.
export async function createBooking(req, res) {
  if (!anon) throw new HttpError(503, 'Database is not configured')
  const b = req.body || {}
  const name = str(b.name, 100)
  const phone = str(b.phone, 20)
  const digits = phone.replace(/\D/g, '')
  const { handover, returnMethod, scheduleType } = b
  if (name.length < 2) throw bad('Enter your name')
  if (digits.length < 10 || digits.length > 13) throw bad('Enter a valid phone number')
  if (!['pickup', 'dropoff'].includes(handover)) throw bad('Invalid handover option')
  if (!['deliver', 'collect'].includes(returnMethod)) throw bad('Invalid return option')
  if (!['asap', 'later'].includes(scheduleType)) throw bad('Invalid schedule option')

  const area = str(b.area, 120)
  const address = str(b.address, 240)
  const notes = str(b.notes, 500)
  if ((handover === 'pickup' || returnMethod === 'deliver') && (!area || !address)) {
    throw bad('Enter your hostel or area and your address')
  }

  let date = null
  let time = null
  if (scheduleType === 'later') {
    date = str(b.date, 10)
    time = str(b.time, 5)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw bad('Choose a valid date')
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw bad('Choose a valid time')
    if (date < new Date(Date.now() - 864e5).toISOString().slice(0, 10)) throw bad('Choose a date from today onwards')
  }
  const repeat = b.repeat === true
  if (repeat && !FREQUENCIES.includes(b.frequency)) throw bad('Choose how often to repeat')

  // Merge duplicate lines, then price everything from the database, never from the browser.
  const qtys = new Map()
  for (const it of Array.isArray(b.items) ? b.items.slice(0, 50) : []) {
    const q = Number(it?.quantity)
    if (typeof it?.id !== 'string' || !Number.isInteger(q) || q < 1 || q > 100) throw bad('Invalid item')
    qtys.set(it.id, (qtys.get(it.id) || 0) + q)
  }
  const quoteIds = [...new Set(Array.isArray(b.quoteServices) ? b.quoteServices.filter(x => typeof x === 'string').slice(0, 20) : [])]
  if (!qtys.size && !quoteIds.length) throw bad('Add at least one item or service')
  const pieces = [...qtys.values()].reduce((n, q) => n + q, 0)
  if (qtys.size && pieces < MIN_PIECES) throw bad(`Minimum order is ${MIN_PIECES} pieces`)

  let rows = []
  if (qtys.size) {
    const { data, error } = await anon.from('price_items').select('id,name,price_ngn,service:services(name)').in('id', [...qtys.keys()])
    if (error) throw error
    if (data.length !== qtys.size) throw bad('One or more items are no longer available')
    rows = data
  }
  if (quoteIds.length) {
    const { data, error } = await anon.from('services').select('id').eq('is_quote', true).in('id', quoteIds)
    if (error) throw error
    if (data.length !== quoteIds.length) throw bad('One or more services are no longer available')
  }

  if (!admin) throw new HttpError(503, 'Bookings are not available yet')
  const items = rows.map(r => ({
    price_item_id: r.id,
    service_name: r.service?.name ?? '',
    item_name: r.name,
    unit_price: r.price_ngn,
    quantity: qtys.get(r.id),
  }))
  const estimated = items.reduce((n, i) => n + i.unit_price * i.quantity, 0)

  const { data: booking, error: e1 } = await admin
    .from('bookings')
    .insert({
      customer_name: name,
      customer_phone: phone,
      handover,
      return_method: returnMethod,
      area: area || null,
      address: address || null,
      notes: notes || null,
      schedule_type: scheduleType,
      scheduled_date: date,
      scheduled_time: time,
      is_recurring: repeat,
      repeat_frequency: repeat ? b.frequency : null,
      has_deep_stains: b.hasDeepStains === true,
      quote_services: quoteIds,
      estimated_total: estimated,
    })
    .select('id,reference,status,estimated_total')
    .single()
  if (e1) throw e1

  if (items.length) {
    const { error: e2 } = await admin.from('booking_items').insert(items.map(i => ({ ...i, booking_id: booking.id })))
    if (e2) {
      await admin.from('bookings').delete().eq('id', booking.id) // undo the half-saved order
      throw e2
    }
  }
  res.status(201).json({ reference: booking.reference, status: booking.status, estimatedTotal: booking.estimated_total })
}
