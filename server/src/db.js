import { createClient } from '@supabase/supabase-js'

const url = process.env.SUPABASE_URL
const opts = { auth: { persistSession: false, autoRefreshToken: false } }

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Public client: can only read what row-level security allows anyone to read.
export const anon = url && process.env.SUPABASE_ANON_KEY ? createClient(url, process.env.SUPABASE_ANON_KEY, opts) : null

// Server client: bypasses row-level security. Its key must never reach the browser or GitHub.
export const admin = url && process.env.SUPABASE_SERVICE_ROLE_KEY ? createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, opts) : null
