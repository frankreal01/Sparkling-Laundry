# Sparkling Laundry API

Express API, deployed on Vercel as its own project. Endpoints:

- `GET /api/health`
- `GET /api/prices` (active services and prices from Supabase)
- `POST /api/bookings` (validates, prices from the database, saves the order)

Environment variables (set in Vercel, never in GitHub): see `.env.example`.
`SUPABASE_SERVICE_ROLE_KEY` is a secret. It lives only in Vercel's environment settings.
