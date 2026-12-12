# Sparkling Laundry API

Express API deployed on Vercel. The entry point is `src/index.ts`, which exports the Express app.

- `GET /health` status
- `GET /catalog` services and prices from Supabase
- `POST /bookings` creates a booking (needs `SUPABASE_SERVICE_ROLE_KEY`)

Environment variables are listed in `.env.example`. Real values go in the Vercel project settings, never in GitHub.
