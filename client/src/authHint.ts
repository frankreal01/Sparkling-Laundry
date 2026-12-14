export type AuthHint = { name: string; email: string } | null

/**
 * Light check for a saved sign-in, so the header can show the right button without
 * loading the whole auth library. Supabase keeps the session in localStorage.
 */
export function readAuthHint(): AuthHint {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
        const s = JSON.parse(localStorage.getItem(k) ?? 'null')
        if (s?.access_token && s?.user) {
          const m = s.user.user_metadata ?? {}
          return { name: String(m.full_name ?? m.name ?? ''), email: String(s.user.email ?? '') }
        }
      }
    }
  } catch { /* storage unavailable */ }
  return null
}
