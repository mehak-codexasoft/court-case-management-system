import { useMemo, useState } from 'react'
import { useApp, judgeById, courtById, fmtDate } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'

const STATUSES = ['Open', 'Active', 'Reserved', 'Adjourned', 'Closed']

export default function Cases() {
  const { cases, judges, courts, departments, hearings, documents, can, addCase, setCaseStatus } = useApp()
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [type, setType] = useState('all')
  const [status, setStatus] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [detailId, setDetailId] = useState(null)

  const filtered = useMemo(() =>
    cases
      .filter((c) => type === 'all' || c.type === type)
      .filter((c) => status === 'all' || c.status === status)
      .filter((c) => !query ||
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.caseNumber.toLowerCase().includes(query.toLowerCase()) ||
        c.claimant.toLowerCase().includes(query.toLowerCase())),
    [cases, type, status, query]
  )

  const detail = cases.find((c) => c.id === detailId)

  return (
    <div className="page">
      <div className="page-title-block row">
        <div>
          <div className="kicker">Case management</div>
          <h1>Case Register</h1>
        </div>
        {can('editCases') && <button className="btn primary" onClick={() => setShowForm(true)}>Open new case</button>}
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Search title, case no. or party…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="all">All divisions</option>
          {departments.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="result-count">{filtered.length} case{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Case no.</th><th>Title</th><th>Division</th><th>Court</th><th>Judge</th><th>Security</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={8} className="empty">No cases match your filters.</td></tr>}
            {filtered.map((c) => (
              <tr key={c.id}>
                <td className="mono nowrap">{c.caseNumber}{c.priority === 'high' && <span className="prio-dot" title="High priority" />}</td>
                <td className="cell-title">{c.title}</td>
                <td>{c.type}</td>
                <td>{courtById(courts, c.courtId)?.city}</td>
                <td className="nowrap">{judgeById(judges, c.judgeId)?.name}</td>
                <td><span className={`sec sec-${c.security.toLowerCase()}`}>{c.security}</span></td>
                <td><span className={`chip chip-${c.status.toLowerCase()}`}>{c.status}</span></td>
                <td><button className="btn ghost sm" onClick={() => setDetailId(c.id)}>Open</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && <NewCaseForm onClose={() => setShowForm(false)}
        onCreate={(d) => { addCase(d); setShowForm(false); toast('Case opened & logged to audit trail', 'success') }}
        {...{ courts, judges, departments }} />}

      {detail && <CaseDetail c={detail} onClose={() => setDetailId(null)} toast={toast}
        {...{ courts, judges, hearings, documents, can, setCaseStatus }} />}
    </div>
  )
}

function NewCaseForm({ onClose, onCreate, courts, judges, departments }) {
  const [f, setF] = useState({ title: '', type: 'Civil', courtId: courts[0].id, judgeId: judges[0].id, claimant: '', defendant: '', security: 'Public', priority: 'standard' })
  const submit = (e) => { e.preventDefault(); if (!f.title.trim()) return; onCreate(f) }
  return (
    <Modal kicker="New matter" title="Open a case" width={620} onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" form="case-form" type="submit">Open case</button></>}>
      <form id="case-form" onSubmit={submit} className="form-grid">
        <label className="field span-2"><span>Case title</span>
          <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Smith v. Jones" required autoFocus /></label>
        <label className="field"><span>Claimant / Applicant</span>
          <input value={f.claimant} onChange={(e) => setF({ ...f, claimant: e.target.value })} /></label>
        <label className="field"><span>Defendant / Respondent</span>
          <input value={f.defendant} onChange={(e) => setF({ ...f, defendant: e.target.value })} /></label>
        <label className="field"><span>Division</span>
          <select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{departments.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label className="field"><span>Court</span>
          <select value={f.courtId} onChange={(e) => setF({ ...f, courtId: e.target.value })}>{courts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="field"><span>Assigned judge</span>
          <select value={f.judgeId} onChange={(e) => setF({ ...f, judgeId: e.target.value })}>{judges.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}</select></label>
        <label className="field"><span>Security classification</span>
          <select value={f.security} onChange={(e) => setF({ ...f, security: e.target.value })}><option>Public</option><option>Restricted</option><option>Confidential</option></select></label>
        <label className="field span-2 inline-check">
          <input type="checkbox" checked={f.priority === 'high'} onChange={(e) => setF({ ...f, priority: e.target.checked ? 'high' : 'standard' })} />
          <span>Flag as high priority</span></label>
      </form>
    </Modal>
  )
}

function CaseDetail({ c, onClose, toast, courts, judges, hearings, documents, can, setCaseStatus }) {
  const caseHearings = hearings.filter((h) => h.caseId === c.id).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const caseDocs = documents.filter((d) => d.caseId === c.id)
  return (
    <Modal kicker={`${c.type} · ${c.caseNumber}`} title={c.title} width={680} onClose={onClose}>
      <div className="detail-band">
        <div><dt>Claimant</dt><dd>{c.claimant}</dd></div>
        <div><dt>Defendant</dt><dd>{c.defendant}</dd></div>
        <div><dt>Court</dt><dd>{courtById(courts, c.courtId)?.name}</dd></div>
        <div><dt>Judge</dt><dd>{judgeById(judges, c.judgeId)?.name}</dd></div>
        <div><dt>Filed</dt><dd>{fmtDate(c.filedDate)}</dd></div>
        <div><dt>Security</dt><dd><span className={`sec sec-${c.security.toLowerCase()}`}>{c.security}</span></dd></div>
      </div>

      <div className="detail-section">
        <h4>Status</h4>
        {can('editCases') ? (
          <div className="seg">
            {STATUSES.map((s) => (
              <button key={s} className={`seg-btn${c.status === s ? ' active' : ''}`}
                onClick={() => { setCaseStatus(c.id, s); toast(`Status set to ${s}`, 'success') }}>{s}</button>
            ))}
          </div>
        ) : <span className={`chip chip-${c.status.toLowerCase()}`}>{c.status}</span>}
      </div>

      <div className="detail-section">
        <h4>Hearings ({caseHearings.length})</h4>
        {caseHearings.length === 0 ? <p className="muted small">No hearings listed.</p> : (
          <ul className="mini-list">
            {caseHearings.map((h) => (
              <li key={h.id}><span className="mono">{fmtDate(h.date)} · {h.time}</span> — {h.type} <span className={`chip sm chip-${h.status.toLowerCase()}`}>{h.status}</span></li>
            ))}
          </ul>
        )}
      </div>

      <div className="detail-section">
        <h4>Documents ({caseDocs.length})</h4>
        {caseDocs.length === 0 ? <p className="muted small">No documents indexed.</p> : (
          <ul className="mini-list">
            {caseDocs.map((d) => (
              <li key={d.id}><span className="mono">{d.ref}</span> — {d.title} <span className={`sec sm sec-${d.security.toLowerCase()}`}>{d.security}</span></li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  )
}
