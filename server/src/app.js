import express from 'express'
import cors from 'cors'
import { prices } from './prices.js'
import { createBooking } from './bookings.js'

const app = express()
const origins = (process.env.ALLOWED_ORIGINS || 'https://sparkling-laundry-julius-on-purpose.vercel.app,http://localhost:5173')
  .split(',')
  .map(s => s.trim())

// Turns a thrown error into a JSON response. Only our own messages reach the customer.
const wrap = fn => (req, res) =>
  fn(req, res).catch(e => {
    if (!e.status) console.error(e)
    res.status(e.status || 500).json({ error: e.status ? e.message : 'Something went wrong' })
  })

app.disable('x-powered-by')
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '20kb' }))

app.get('/', (_req, res) => res.json({ name: 'Sparkling Laundry API', ok: true }))
app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.get('/api/prices', wrap(prices))
app.post('/api/bookings', wrap(createBooking))

app.use((_req, res) => res.status(404).json({ error: 'Not found' }))
app.use((err, _req, res, _next) => {
  const status = err.type === 'entity.parse.failed' ? 400 : err.type === 'entity.too.large' ? 413 : 500
  res.status(status).json({ error: status === 500 ? 'Something went wrong' : 'Invalid request' })
})

export default app
