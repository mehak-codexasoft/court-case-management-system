import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'

const CATS = [
  { key: 'all', label: 'All activity' },
  { key: 'case', label: 'Cases' },
  { key: 'hearing', label: 'Hearings' },
  { key: 'document', label: 'Documents' },
  { key: 'access', label: 'Access' },
  { key: 'auth', label: 'Sign-in' },
]

const CAT_ICON = { case: '§', hearing: '⚖', document: '📄', access: '🔐', auth: '→' }

export default function Audit() {
  const { audit } = useApp()
  const [cat, setCat] = useState('all')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() =>
    audit
      .filter((a) => cat === 'all' || a.category === cat)
      .filter((a) => !query ||
        a.user.toLowerCase().includes(query.toLowerCase()) ||
        a.action.toLowerCase().includes(query.toLowerCase()) ||
        a.target.toLowerCase().includes(query.toLowerCase())),
    [audit, cat, query]
  )

  // Group by date (ts is "YYYY-MM-DD HH:MM")
  const groups = useMemo(() => {
    const map = new Map()
    filtered.forEach((a) => {
      const day = a.ts.slice(0, 10)
      if (!map.has(day)) map.set(day, [])
      map.get(day).push(a)
    })
    return [...map.entries()]
  }, [filtered])

  return (
    <div className="page">
      <div className="page-title-block">
        <div className="kicker">Compliance · complete activity tracking</div>
        <h1>Audit Trail</h1>
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Search user, action or record…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="seg">
          {CATS.map((c) => (
            <button key={c.key} className={`seg-btn${cat === c.key ? ' active' : ''}`} onClick={() => setCat(c.key)}>{c.label}</button>
          ))}
        </div>
        <span className="result-count">{filtered.length} entr{filtered.length !== 1 ? 'ies' : 'y'}</span>
      </div>

      <section className="panel">
        {groups.length === 0 && <p className="empty">No matching audit entries.</p>}
        {groups.map(([day, entries]) => (
          <div key={day} className="audit-group">
            <div className="audit-day">{day}</div>
            <ul className="audit-list">
              {entries.map((a) => (
                <li key={a.id} className="audit-row">
                  <span className="audit-time mono">{a.ts.slice(-5)}</span>
                  <span className={`act-icon act-${a.category}`}>{CAT_ICON[a.category] || '•'}</span>
                  <div className="audit-main">
                    <span><strong>{a.user}</strong> — {a.action}</span>
                    <span className="muted small">{a.target}</span>
                  </div>
                  <span className={`cat-tag cat-${a.category}`}>{a.category}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  )
}
