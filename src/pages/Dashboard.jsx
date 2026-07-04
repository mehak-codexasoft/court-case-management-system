import { useApp, caseById, fmtDateShort } from '../context/AppContext'
import { TODAY } from '../data/seed'
import { Link } from 'react-router-dom'

export default function Dashboard() {
  const { cases, hearings, documents, audit, courts } = useApp()

  const activeCases = cases.filter((c) => c.status !== 'Closed')
  const today = TODAY
  const in7 = (d) => {
    const diff = (new Date(d) - new Date(today)) / 86400000
    return diff >= 0 && diff < 7
  }
  const todaysHearings = hearings.filter((h) => h.date === today && h.status !== 'Adjourned')
  const weekHearings = hearings.filter((h) => in7(h.date) && h.status !== 'Adjourned' && h.status !== 'Completed')
  const confidential = documents.filter((d) => d.security === 'Confidential').length

  const stats = [
    { label: 'Active cases', value: activeCases.length, kicker: `${cases.length} on register`, accent: 'navy' },
    { label: 'Hearings today', value: todaysHearings.length, kicker: `${weekHearings.length} this week`, accent: 'gold' },
    { label: 'Documents indexed', value: documents.length, kicker: `${confidential} confidential`, accent: 'burgundy' },
    { label: 'Audit entries', value: audit.length, kicker: 'full activity trail', accent: 'green' },
  ]

  // Caseload by type
  const types = ['Civil', 'Family', 'Criminal', 'Tribunal']
  const byType = types.map((t) => ({ type: t, n: cases.filter((c) => c.type === t).length }))
  const maxType = Math.max(...byType.map((t) => t.n), 1)

  const courtName = (id) => courts.find((c) => c.id === id)?.city ?? '—'

  const cause = [...todaysHearings].sort((a, b) => a.time.localeCompare(b.time))

  const catIcon = { case: '§', hearing: '⚖', document: '📄', access: '🔐', auth: '→', default: '•' }

  return (
    <div className="page">
      <div className="page-title-block">
        <div className="kicker">Court operations · {fmtDateShort(today)}</div>
        <h1>Overview</h1>
      </div>

      <div className="stat-grid">
        {stats.map((s) => (
          <div key={s.label} className={`stat-card accent-${s.accent}`}>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div className="stat-kicker">{s.kicker}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head">
            <h2>Today's cause list</h2>
            <Link to="/hearings" className="link-more">Full listing →</Link>
          </div>
          <ul className="cause-list">
            {cause.length === 0 && <li className="empty">No hearings listed for today.</li>}
            {cause.map((h) => {
              const c = caseById(cases, h.caseId)
              return (
                <li key={h.id} className="cause-item">
                  <div className="cause-time">{h.time}</div>
                  <div className="cause-main">
                    <strong>{c?.title}</strong>
                    <div className="muted small">{c?.caseNumber} · {h.type} · {courtName(h.courtId)} {h.room}</div>
                  </div>
                  <span className={`chip chip-${h.status.toLowerCase()}`}>{h.status}</span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Caseload by division</h2></div>
          <div className="bars">
            {byType.map((t) => (
              <div className="bar-row" key={t.type}>
                <span className="bar-label">{t.type}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(t.n / maxType) * 100}%` }}><span>{t.n}</span></div>
                </div>
              </div>
            ))}
          </div>
          <div className="panel-divide" />
          <div className="mini-stats">
            {courts.map((ct) => (
              <div key={ct.id} className="mini-stat">
                <div className="mini-n">{cases.filter((c) => c.courtId === ct.id && c.status !== 'Closed').length}</div>
                <div className="muted small">{ct.city}</div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Recent activity</h2>
          <Link to="/audit" className="link-more">Audit trail →</Link>
        </div>
        <ul className="activity">
          {audit.slice(0, 6).map((a) => (
            <li key={a.id} className="activity-item">
              <span className={`act-icon act-${a.category}`}>{catIcon[a.category] || catIcon.default}</span>
              <div className="act-main">
                <span><strong>{a.user}</strong> — {a.action}</span>
                <span className="muted small">{a.target}</span>
              </div>
              <span className="muted small mono">{a.ts.slice(-5)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
