import { useMemo, useState } from 'react'
import { useApp, caseById, judgeById, courtById, findHearingClash, fmtDate, fmtDateShort } from '../context/AppContext'
import { TODAY } from '../data/seed'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'

const HEARING_TYPES = ['Case Management', 'Directions', 'Preliminary', 'Trial', 'Plea', 'Sentencing', 'Final', 'Review']
const STATUSES = ['Scheduled', 'Confirmed', 'Adjourned', 'Completed']

export default function Hearings() {
  const { hearings, cases, judges, courts, can, addHearing, setHearingStatus } = useApp()
  const toast = useToast()
  const [showForm, setShowForm] = useState(false)
  const [manageId, setManageId] = useState(null)

  // Group by date, upcoming first.
  const grouped = useMemo(() => {
    const map = new Map()
    ;[...hearings]
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
      .forEach((h) => {
        if (!map.has(h.date)) map.set(h.date, [])
        map.get(h.date).push(h)
      })
    return [...map.entries()]
  }, [hearings])

  const manage = hearings.find((h) => h.id === manageId)

  return (
    <div className="page">
      <div className="page-title-block row">
        <div>
          <div className="kicker">Scheduling</div>
          <h1>Hearings &amp; Listing</h1>
        </div>
        {can('scheduleHearings') && <button className="btn primary" onClick={() => setShowForm(true)}>List a hearing</button>}
      </div>

      <div className="schedule">
        {grouped.length === 0 && <p className="empty panel">No hearings listed.</p>}
        {grouped.map(([date, items]) => (
          <div key={date} className="sched-day">
            <div className={`sched-date${date === TODAY ? ' is-today' : ''}`}>
              <span className="sched-dow">{fmtDateShort(date)}</span>
              {date === TODAY && <span className="today-badge">Today</span>}
            </div>
            <div className="sched-items">
              {items.map((h) => {
                const c = caseById(cases, h.caseId)
                return (
                  <div key={h.id} className="sched-card">
                    <div className="sched-time">
                      <strong>{h.time}</strong>
                      <span className="muted small">{h.durationMins}m</span>
                    </div>
                    <div className="sched-body">
                      <strong>{c?.title}</strong>
                      <div className="muted small">{c?.caseNumber} · {h.type}</div>
                      <div className="sched-meta">
                        <span className="pill-room">{courtById(courts, h.courtId)?.city} · {h.room}</span>
                        <span className="muted small">{judgeById(judges, h.judgeId)?.name}</span>
                      </div>
                    </div>
                    <div className="sched-side">
                      <span className={`chip chip-${h.status.toLowerCase()}`}>{h.status}</span>
                      {can('scheduleHearings') && <button className="btn ghost sm" onClick={() => setManageId(h.id)}>Manage</button>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {showForm && <ListHearingForm onClose={() => setShowForm(false)} toast={toast}
        onCreate={(d) => { addHearing(d); setShowForm(false); toast('Hearing listed & logged', 'success') }}
        {...{ cases, judges, courts, hearings }} />}

      {manage && (
        <Modal kicker={caseById(cases, manage.caseId)?.caseNumber} title={`${manage.type} — ${fmtDate(manage.date)} ${manage.time}`} onClose={() => setManageId(null)}>
          <p className="muted">{courtById(courts, manage.courtId)?.name} · {manage.room} · {judgeById(judges, manage.judgeId)?.name}</p>
          <div className="detail-section">
            <h4>Update status</h4>
            <div className="seg">
              {STATUSES.map((s) => (
                <button key={s} className={`seg-btn${manage.status === s ? ' active' : ''}`}
                  onClick={() => { setHearingStatus(manage.id, s); toast(`Hearing ${s.toLowerCase()}`, s === 'Adjourned' ? 'warn' : 'success'); setManageId(null) }}>{s}</button>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

function ListHearingForm({ onClose, onCreate, toast, cases, judges, courts, hearings }) {
  const open = cases.filter((c) => c.status !== 'Closed')
  const [f, setF] = useState({
    caseId: open[0]?.id, type: 'Directions', date: TODAY, time: '10:00', durationMins: 60,
    courtId: courts[0].id, room: courts[0].rooms[0], judgeId: judges[0].id,
  })
  const court = courtById(courts, f.courtId)
  const clashes = findHearingClash(hearings, { ...f, durationMins: Number(f.durationMins) })

  const submit = (e) => {
    e.preventDefault()
    if (clashes.length) { toast('Cannot list — courtroom already booked at that time', 'error'); return }
    onCreate({ ...f, durationMins: Number(f.durationMins) })
  }

  return (
    <Modal kicker="Listing" title="List a hearing" width={640} onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" form="hear-form" type="submit">List hearing</button></>}>
      <form id="hear-form" onSubmit={submit} className="form-grid">
        <label className="field span-2"><span>Case</span>
          <select value={f.caseId} onChange={(e) => setF({ ...f, caseId: e.target.value })}>
            {open.map((c) => <option key={c.id} value={c.id}>{c.caseNumber} — {c.title}</option>)}
          </select></label>
        <label className="field"><span>Hearing type</span>
          <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{HEARING_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="field"><span>Duration (mins)</span>
          <input type="number" min="15" step="15" value={f.durationMins} onChange={(e) => setF({ ...f, durationMins: e.target.value })} /></label>
        <label className="field"><span>Date</span>
          <input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
        <label className="field"><span>Time</span>
          <input type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
        <label className="field"><span>Court</span>
          <select value={f.courtId} onChange={(e) => setF({ ...f, courtId: e.target.value, room: courtById(courts, e.target.value).rooms[0] })}>
            {courts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select></label>
        <label className="field"><span>Courtroom</span>
          <select value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })}>{court.rooms.map((r) => <option key={r}>{r}</option>)}</select></label>
        <label className="field span-2"><span>Presiding judge</span>
          <select value={f.judgeId} onChange={(e) => setF({ ...f, judgeId: e.target.value })}>{judges.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select></label>

        {clashes.length > 0 && (
          <div className="clash-warn span-2">
            ⚠ Courtroom conflict: {court.city} {f.room} is already booked at {clashes[0].time} on {fmtDate(f.date)}.
          </div>
        )}
      </form>
    </Modal>
  )
}
