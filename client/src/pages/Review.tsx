import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../supabase'
import '../auth.css'
import '../features.css'

type Mine = { rating: number; comment: string; status: string }

// "Franklin Chilota" becomes "Franklin C." so customers keep some privacy.
const shortName = (full: string, email: string) => {
  const parts = full.trim().split(/\s+/).filter(Boolean)
  return parts.length >= 2 ? `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.` : parts[0] ?? email.split('@')[0]
}

export default function Review() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [mine, setMine] = useState<Mine | null | undefined>(undefined)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    document.title = 'Write a review | Sparkling Laundry'
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
  }, [])

  useEffect(() => {
    if (!session) return
    supabase.from('reviews').select('rating,comment,status').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => setMine((data as Mine | null) ?? null))
  }, [session])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!session) return
    setError('')
    if (rating < 1) { setError('Choose a star rating.'); return }
    if (comment.trim().length < 10) { setError('Please write at least 10 characters.'); return }
    setBusy(true)
    const meta = session.user.user_metadata ?? {}
    const { error: err } = await supabase.from('reviews').insert({
      user_id: session.user.id,
      author_name: shortName(String(meta.full_name ?? meta.name ?? ''), session.user.email ?? ''),
      rating,
      comment: comment.trim(),
    })
    if (err) setError(err.code === '23505' ? 'You have already shared a review. Thank you!' : 'Could not send your review. Please try again.')
    else setMine({ rating, comment: comment.trim(), status: 'pending' })
    setBusy(false)
  }

  if (session === undefined) return <div className="au"><p className="au-center" role="status">Loading…</p></div>

  return (
    <div className="au">
      <div className="au-card">
        <a className="au-back" href="#/">← Back to the website</a>
        <h1>Write a review</h1>

        {!session && (
          <>
            <p className="au-muted">Reviews come from customers with an account, so what you read on our site is real. Sign in to share yours.</p>
            <a className="au-btn rv-btn" href="#/signin">Sign in</a>
          </>
        )}

        {session && mine === undefined && <p className="au-muted" role="status">Loading…</p>}

        {session && mine && (
          <div role="status">
            <p className="rvw-stars">{'★'.repeat(mine.rating)}{'☆'.repeat(5 - mine.rating)}</p>
            <p>{mine.comment}</p>
            <p className="au-ok">
              {mine.status === 'approved' ? 'Your review is live on the website. Thank you!'
                : mine.status === 'hidden' ? 'Thank you. Your review is not shown on the website.'
                : 'Thank you! Your review will appear on the website once we approve it.'}
            </p>
          </div>
        )}

        {session && mine === null && (
          <form onSubmit={submit} noValidate>
            <p className="au-muted">How was your experience with Sparkling Laundry?</p>
            <div className="rv-stars" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map(n => (
                <button type="button" key={n} aria-label={`${n} out of 5 stars`} aria-pressed={rating === n} className={n <= rating ? 'on' : ''} onClick={() => setRating(n)}>★</button>
              ))}
            </div>
            <label>Your review
              <textarea rows={5} maxLength={500} value={comment} onChange={e => setComment(e.target.value)} placeholder="Tell us what you liked, or what we can do better." />
            </label>
            <p className="au-muted rv-count">{comment.length}/500</p>
            {error && <p className="au-error" role="alert">{error}</p>}
            <button className="au-btn" disabled={busy}>{busy ? 'Sending…' : 'Send review'}</button>
          </form>
        )}
      </div>
    </div>
  )
}
