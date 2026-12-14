import { createClient } from '@supabase/supabase-js'

// The URL and publishable key are safe to ship in the browser. Row-level security in the
// database decides what each signed-in person can read or change.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? 'https://rstyalmqxcsnzjmvocuz.supabase.co'
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? 'sb_publishable_RZqTcIh3qEk6nqazMctNdw_CkYh-pKv'

// PKCE keeps sign-in codes in the query string, so they never clash with our #/ page routes.
export const supabase = createClient(url, key, { auth: { flowType: 'pkce' } })
