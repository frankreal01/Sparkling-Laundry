import { useEffect, useState } from 'react'
import { fetchReviews, type Review } from '../api'
import { Icon } from './Icon'
import '../features.css'

const stars = (n: number) => '★'.repeat(n) + '☆'.repeat(5 - n)
const month = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { month: 'short', year: 'numeric' })

/** Shows up to ten approved customer reviews, plus a link for customers to write one. */
export function Reviews() {
  const [list, setList] = useState<Review[] | null>(null)
  useEffect(() => { fetchReviews().then(setList).catch(() => setList([])) }, [])
  const avg = list && list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0

  return (
    <div className="rvw">
      {list === null && <p className="rvw-note" role="status">Loading reviews…</p>}
      {list && list.length === 0 && (
        <div className="hx-empty"><Icon name="star" size={26} /><strong>No reviews yet</strong><p>Customers with an account can share their experience after booking with us.</p></div>
      )}
      {list && list.length > 0 && (
        <>
          <p className="rvw-sum"><strong>{avg.toFixed(1)}</strong><span aria-hidden="true"> ★</span> from {list.length} {list.length === 1 ? 'review' : 'reviews'}</p>
          <ul className="rvw-track">
            {list.map(r => (
              <li key={r.id} className="rvw-card">
                <p className="rvw-stars" role="img" aria-label={`${r.rating} out of 5 stars`}>{stars(r.rating)}</p>
                <p className="rvw-text">{r.comment}</p>
                <p className="rvw-by"><strong>{r.author_name}</strong>{r.verified && <span className="rvw-badge">Verified customer</span>}<small>{month(r.created_at)}</small></p>
              </li>
            ))}
          </ul>
        </>
      )}
      <a className="rvw-cta" href="#/review">Write a review</a>
    </div>
  )
}
