import { useState } from 'react'
import { Icon } from './Icon'
import { phone, awkaAreas } from '../data/content'
import '../coverage.css'

/** Lists every area we serve in Awka and lets people type theirs to check. */
export function CoverageFinder() {
  const [q, setQ] = useState('')
  const term = q.trim().toLowerCase()
  const shown = term ? awkaAreas.filter(a => a.toLowerCase().includes(term)) : awkaAreas

  return (
    <div className="cv">
      <h3>Across Awka metropolis</h3>
      <p className="cv-sub">We collect and deliver in these {awkaAreas.length} areas. Type yours to check.</p>
      <label className="cv-search">
        <Icon name="pin" size={20} />
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Type your area, e.g. Amikwo" aria-label="Check your area" autoComplete="off" />
      </label>
      <ul className="cv-list">{shown.map(a => <li key={a}>{a}</li>)}</ul>
      {term && shown.length > 0 && (
        <p className="cv-ok" role="status">Yes, we cover {shown.length === 1 ? shown[0] : `${shown.length} matching areas`}.</p>
      )}
      {term && shown.length === 0 && (
        <p className="cv-miss" role="status">We could not find that area on our list. Call <a href={phone.href}>{phone.label}</a> and we will confirm.</p>
      )}
    </div>
  )
}
