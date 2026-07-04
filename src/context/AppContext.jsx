import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  COURTS, DEPARTMENTS, JUDGES, USERS, CASES, HEARINGS, DOCUMENTS,
  AUDIT, ROLE_PERMISSIONS, ROLE_LABELS, PERMISSION_KEYS, DOC_CATEGORIES, TODAY,
} from '../data/seed'

const AppContext = createContext(null)
const STORAGE_KEY = 'casebench-state-v1'

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* fall through to seed */
  }
  return { cases: CASES, hearings: HEARINGS, documents: DOCUMENTS, audit: AUDIT, rolePermissions: ROLE_PERMISSIONS }
}

let caseSeq = 200
let hearingSeq = 100
let docSeq = 100
let auditSeq = 1000

const stamp = () => {
  const d = new Date()
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`
}

export function AppProvider({ children }) {
  const persisted = loadState()
  const [cases, setCases] = useState(persisted.cases)
  const [hearings, setHearings] = useState(persisted.hearings)
  const [documents, setDocuments] = useState(persisted.documents)
  const [audit, setAudit] = useState(persisted.audit)
  const [rolePermissions, setRolePermissions] = useState(persisted.rolePermissions)
  const [currentUserId, setCurrentUserId] = useState('u1')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ cases, hearings, documents, audit, rolePermissions }))
  }, [cases, hearings, documents, audit, rolePermissions])

  const currentUser = USERS.find((u) => u.id === currentUserId)
  const permissions = rolePermissions[currentUser.role]
  const can = (key) => !!permissions[key]

  const logAudit = (action, target, category) => {
    setAudit((prev) => [{ id: `a-${++auditSeq}`, ts: stamp(), user: currentUser.name, action, target, category }, ...prev])
  }

  // ---- Cases ----
  const addCase = (data) => {
    const seqNum = String(++caseSeq).padStart(4, '0')
    const prefix = { Civil: 'CL', Family: 'FM', Criminal: 'CR', Tribunal: 'TR' }[data.type]
    const caseNumber = `${prefix}-2026-${seqNum}`
    const record = { id: `c-${caseSeq}`, caseNumber, status: 'Open', filedDate: TODAY, ...data }
    setCases((prev) => [record, ...prev])
    logAudit('Opened case', `${caseNumber} · ${data.title}`, 'case')
    return record
  }

  const setCaseStatus = (id, status) => {
    const c = cases.find((x) => x.id === id)
    setCases((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)))
    if (c) logAudit('Updated case status', `${c.caseNumber} → ${status}`, 'case')
  }

  // ---- Hearings ----
  const addHearing = (data) => {
    const record = { id: `h-${++hearingSeq}`, status: 'Scheduled', ...data }
    setHearings((prev) => [record, ...prev])
    const c = cases.find((x) => x.id === data.caseId)
    logAudit('Scheduled hearing', `${c?.caseNumber ?? data.caseId} · ${data.type}`, 'hearing')
    return record
  }

  const setHearingStatus = (id, status) => {
    const h = hearings.find((x) => x.id === id)
    setHearings((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)))
    const c = cases.find((x) => x.id === h?.caseId)
    if (h) logAudit(`Marked hearing ${status.toLowerCase()}`, `${c?.caseNumber ?? h.caseId}`, 'hearing')
  }

  // ---- Documents ----
  const addDocument = (data) => {
    const record = { id: `d-${++docSeq}`, uploadedBy: currentUser.name, date: TODAY, ...data }
    setDocuments((prev) => [record, ...prev])
    logAudit('Uploaded document', `${data.ref} · ${data.title}`, 'document')
    return record
  }

  // ---- Access control ----
  const togglePermission = (role, key) => {
    setRolePermissions((prev) => ({ ...prev, [role]: { ...prev[role], [key]: !prev[role][key] } }))
    logAudit('Changed role permission', `${ROLE_LABELS[role]} · ${key}`, 'access')
  }

  const resetData = () => {
    setCases(CASES); setHearings(HEARINGS); setDocuments(DOCUMENTS); setAudit(AUDIT); setRolePermissions(ROLE_PERMISSIONS)
  }

  const value = useMemo(() => ({
    courts: COURTS, departments: DEPARTMENTS, judges: JUDGES, users: USERS,
    permissionKeys: PERMISSION_KEYS, roleLabels: ROLE_LABELS, docCategories: DOC_CATEGORIES,
    cases, hearings, documents, audit, rolePermissions,
    currentUser, currentUserId, setCurrentUserId, permissions, can,
    logAudit, addCase, setCaseStatus, addHearing, setHearingStatus, addDocument, togglePermission, resetData,
  }), [cases, hearings, documents, audit, rolePermissions, currentUserId])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

// ---- Shared helpers ----
export const caseById = (cases, id) => cases.find((c) => c.id === id)
export const judgeById = (judges, id) => judges.find((j) => j.id === id)
export const courtById = (courts, id) => courts.find((c) => c.id === id)

const toMins = (t) => parseInt(t.slice(0, 2), 10) * 60 + parseInt(t.slice(3, 5), 10)

// Courtroom double-booking: same court+room+date with overlapping time windows.
export const findHearingClash = (hearings, { courtId, room, date, time, durationMins, excludeId }) => {
  const start = toMins(time)
  const end = start + durationMins
  return hearings.filter((h) => {
    if (h.id === excludeId || h.status === 'Adjourned' || h.status === 'Completed') return false
    if (h.courtId !== courtId || h.room !== room || h.date !== date) return false
    const hStart = toMins(h.time)
    const hEnd = hStart + h.durationMins
    return start < hEnd && hStart < end
  })
}

export const fmtDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })

export const fmtDateShort = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' })
