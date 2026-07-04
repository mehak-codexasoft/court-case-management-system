import { useMemo, useState } from 'react'
import { useApp, caseById, fmtDate } from '../context/AppContext'
import { useToast } from '../context/ToastContext'
import Modal from '../components/Modal'

export default function Documents() {
  const { documents, cases, docCategories, can, currentUser, roleLabels, addDocument, logAudit } = useApp()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState('all')
  const [showForm, setShowForm] = useState(false)

  const canSeeConfidential = can('viewConfidential')

  const filtered = useMemo(() =>
    documents
      .filter((d) => cat === 'all' || d.category === cat)
      .filter((d) => {
        const c = caseById(cases, d.caseId)
        return !query || d.title.toLowerCase().includes(query.toLowerCase()) ||
          d.ref.toLowerCase().includes(query.toLowerCase()) ||
          (c && c.caseNumber.toLowerCase().includes(query.toLowerCase()))
      })
      .sort((a, b) => b.date.localeCompare(a.date)),
    [documents, cat, query, cases]
  )

  const restrictedCount = documents.filter((d) => d.security === 'Confidential' && !canSeeConfidential).length

  const openDoc = (d) => {
    if (d.security === 'Confidential' && !canSeeConfidential) {
      toast('Access denied — confidential clearance required', 'error')
      return
    }
    logAudit('Accessed document', `${d.ref} · ${d.title}`, d.security === 'Confidential' ? 'access' : 'document')
    toast(`Opened ${d.ref}`, 'success')
  }

  return (
    <div className="page">
      <div className="page-title-block row">
        <div>
          <div className="kicker">Records</div>
          <h1>Document Management</h1>
        </div>
        {can('manageDocuments') && <button className="btn primary" onClick={() => setShowForm(true)}>Index document</button>}
      </div>

      <div className="access-note">
        <span className="lock">🔐</span>
        Signed in as <strong>{roleLabels[currentUser.role]}</strong>.
        {canSeeConfidential
          ? ' You hold clearance to view confidential records.'
          : ` ${restrictedCount} confidential record${restrictedCount !== 1 ? 's are' : ' is'} masked for your role.`}
      </div>

      <div className="toolbar">
        <input className="search" placeholder="Search title, reference or case…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="all">All categories</option>
          {docCategories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <span className="result-count">{filtered.length} document{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="doc-grid">
        {filtered.map((d) => {
          const c = caseById(cases, d.caseId)
          const masked = d.security === 'Confidential' && !canSeeConfidential
          return (
            <article key={d.id} className={`doc-card${masked ? ' masked' : ''}`}>
              <div className="doc-top">
                <span className="doc-ref mono">{d.ref}</span>
                <span className={`sec sec-${d.security.toLowerCase()}`}>{d.security}</span>
              </div>
              <h3 className="doc-title">{masked ? '████████ Restricted ████' : d.title}</h3>
              <div className="doc-meta muted small">
                {masked ? 'Metadata withheld' : <>{c?.caseNumber} · {d.category} · {d.pages} pp</>}
              </div>
              <div className="doc-foot">
                <span className="muted small">{masked ? '—' : `${d.uploadedBy} · ${fmtDate(d.date)}`}</span>
                <button className={`btn sm ${masked ? 'locked' : 'ghost'}`} onClick={() => openDoc(d)}>
                  {masked ? '🔒 Locked' : 'Open'}
                </button>
              </div>
            </article>
          )
        })}
        {filtered.length === 0 && <p className="empty panel">No documents match your filters.</p>}
      </div>

      {showForm && <IndexForm onClose={() => setShowForm(false)}
        onCreate={(d) => { addDocument(d); setShowForm(false); toast('Document indexed & logged', 'success') }}
        {...{ cases, docCategories }} />}
    </div>
  )
}

function IndexForm({ onClose, onCreate, cases, docCategories }) {
  const open = cases.filter((c) => c.status !== 'Closed')
  const [f, setF] = useState({ caseId: open[0]?.id, title: '', category: docCategories[0], security: 'Public', pages: 1, ref: '' })

  const submit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return
    const c = caseById(cases, f.caseId)
    const ref = f.ref.trim() || `${c.caseNumber.replace(/-/g, '').slice(2, 8)}-${f.category.slice(0, 2).toUpperCase()}-${String(Math.floor(new Date().getSeconds())).padStart(2, '0')}`
    onCreate({ ...f, ref, pages: Number(f.pages) })
  }

  return (
    <Modal kicker="Index a record" title="Add document" width={600} onClose={onClose}
      footer={<><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" form="doc-form" type="submit">Index document</button></>}>
      <form id="doc-form" onSubmit={submit} className="form-grid">
        <label className="field span-2"><span>Case</span>
          <select value={f.caseId} onChange={(e) => setF({ ...f, caseId: e.target.value })}>
            {open.map((c) => <option key={c.id} value={c.id}>{c.caseNumber} — {c.title}</option>)}
          </select></label>
        <label className="field span-2"><span>Document title</span>
          <input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Witness Statement" required autoFocus /></label>
        <label className="field"><span>Category</span>
          <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{docCategories.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label className="field"><span>Pages</span>
          <input type="number" min="1" value={f.pages} onChange={(e) => setF({ ...f, pages: e.target.value })} /></label>
        <label className="field span-2"><span>Security classification</span>
          <select value={f.security} onChange={(e) => setF({ ...f, security: e.target.value })}><option>Public</option><option>Restricted</option><option>Confidential</option></select></label>
      </form>
    </Modal>
  )
}
