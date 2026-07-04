// Seed data for CaseBench — a UK judicial case-management platform.
// State persists to localStorage via AppContext; this is the first-run baseline.

const iso = (offsetDays) => {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return d.toISOString().slice(0, 10)
}

export const TODAY = iso(0)

export const COURTS = [
  { id: 'ct-lon', name: 'Central London Justice Centre', city: 'London', rooms: ['Court 1', 'Court 2', 'Court 3'] },
  { id: 'ct-man', name: 'Manchester Civil & Family Court', city: 'Manchester', rooms: ['Court 1', 'Court 2'] },
  { id: 'ct-brs', name: 'Bristol Combined Court', city: 'Bristol', rooms: ['Court 1', 'Court 2'] },
]

export const DEPARTMENTS = ['Civil', 'Family', 'Criminal', 'Tribunal']

export const JUDGES = [
  { id: 'j1', name: 'HHJ Margaret Ellery', dept: 'Civil' },
  { id: 'j2', name: 'HHJ David Okonkwo', dept: 'Criminal' },
  { id: 'j3', name: 'DJ Fiona Rutherford', dept: 'Family' },
  { id: 'j4', name: 'HHJ Alan Pemberton', dept: 'Tribunal' },
]

// Fine-grained permission model.
export const PERMISSION_KEYS = [
  { key: 'viewCases', label: 'View cases' },
  { key: 'editCases', label: 'Create / edit cases' },
  { key: 'scheduleHearings', label: 'Schedule hearings' },
  { key: 'manageDocuments', label: 'Manage documents' },
  { key: 'viewConfidential', label: 'View confidential records' },
  { key: 'manageAccess', label: 'Manage users & access' },
  { key: 'viewAudit', label: 'View audit trail' },
]

export const ROLE_PERMISSIONS = {
  administrator: { viewCases: true, editCases: true, scheduleHearings: true, manageDocuments: true, viewConfidential: true, manageAccess: true, viewAudit: true },
  clerk:         { viewCases: true, editCases: true, scheduleHearings: true, manageDocuments: true, viewConfidential: false, manageAccess: false, viewAudit: false },
  listing:       { viewCases: true, editCases: false, scheduleHearings: true, manageDocuments: false, viewConfidential: false, manageAccess: false, viewAudit: false },
  records:       { viewCases: true, editCases: false, scheduleHearings: false, manageDocuments: true, viewConfidential: true, manageAccess: false, viewAudit: true },
  advisor:       { viewCases: true, editCases: false, scheduleHearings: false, manageDocuments: false, viewConfidential: true, manageAccess: false, viewAudit: false },
  readonly:      { viewCases: true, editCases: false, scheduleHearings: false, manageDocuments: false, viewConfidential: false, manageAccess: false, viewAudit: false },
}

export const ROLE_LABELS = {
  administrator: 'Court Administrator',
  clerk: 'Court Clerk',
  listing: 'Listing Officer',
  records: 'Records Officer',
  advisor: 'Legal Advisor',
  readonly: 'Read-only',
}

export const USERS = [
  { id: 'u1', name: 'Eleanor Whitfield', role: 'administrator', dept: 'Administration', email: 'e.whitfield@ashworth.gov.uk' },
  { id: 'u2', name: 'Raj Patel', role: 'clerk', dept: 'Civil', email: 'r.patel@ashworth.gov.uk' },
  { id: 'u3', name: 'James Cole', role: 'listing', dept: 'Scheduling', email: 'j.cole@ashworth.gov.uk' },
  { id: 'u4', name: 'Sophie Marsh', role: 'records', dept: 'Records', email: 's.marsh@ashworth.gov.uk' },
  { id: 'u5', name: 'Nadia Rahman', role: 'advisor', dept: 'Family', email: 'n.rahman@ashworth.gov.uk' },
]

// security: Public | Restricted | Confidential
// status: Open | Active | Adjourned | Reserved | Closed
export const CASES = [
  { id: 'c1', caseNumber: 'CL-2026-0142', title: 'Harrow Metals Ltd v. Bexcorp Holdings', type: 'Civil', status: 'Active', courtId: 'ct-lon', judgeId: 'j1', security: 'Restricted', priority: 'high', filedDate: iso(-64), claimant: 'Harrow Metals Ltd', defendant: 'Bexcorp Holdings plc' },
  { id: 'c2', caseNumber: 'FM-2026-0087', title: 'Re: The Osei Children', type: 'Family', status: 'Active', courtId: 'ct-man', judgeId: 'j3', security: 'Confidential', priority: 'high', filedDate: iso(-40), claimant: 'Local Authority', defendant: 'A. & B. Osei' },
  { id: 'c3', caseNumber: 'CR-2026-0311', title: 'R v. Callum Doyle', type: 'Criminal', status: 'Reserved', courtId: 'ct-lon', judgeId: 'j2', security: 'Confidential', priority: 'high', filedDate: iso(-22), claimant: 'Crown Prosecution Service', defendant: 'Callum Doyle' },
  { id: 'c4', caseNumber: 'CL-2026-0150', title: 'Pennington v. Riverside Estates', type: 'Civil', status: 'Open', courtId: 'ct-brs', judgeId: 'j1', security: 'Public', priority: 'standard', filedDate: iso(-12), claimant: 'M. Pennington', defendant: 'Riverside Estates Ltd' },
  { id: 'c5', caseNumber: 'TR-2026-0033', title: 'Ashwell v. HM Revenue & Customs', type: 'Tribunal', status: 'Active', courtId: 'ct-lon', judgeId: 'j4', security: 'Restricted', priority: 'standard', filedDate: iso(-31), claimant: 'D. Ashwell', defendant: 'HMRC' },
  { id: 'c6', caseNumber: 'FM-2026-0091', title: 'Vernon v. Vernon (Financial Remedy)', type: 'Family', status: 'Open', courtId: 'ct-man', judgeId: 'j3', security: 'Confidential', priority: 'standard', filedDate: iso(-8), claimant: 'H. Vernon', defendant: 'G. Vernon' },
  { id: 'c7', caseNumber: 'CL-2026-0161', title: 'Baxendale Foods v. Trans-Logistics', type: 'Civil', status: 'Adjourned', courtId: 'ct-brs', judgeId: 'j1', security: 'Public', priority: 'standard', filedDate: iso(-55), claimant: 'Baxendale Foods Ltd', defendant: 'Trans-Logistics UK' },
  { id: 'c8', caseNumber: 'CR-2026-0327', title: 'R v. Farida Nasser', type: 'Criminal', status: 'Active', courtId: 'ct-lon', judgeId: 'j2', security: 'Restricted', priority: 'high', filedDate: iso(-18), claimant: 'Crown Prosecution Service', defendant: 'Farida Nasser' },
  { id: 'c9', caseNumber: 'TR-2026-0040', title: 'Okonjo v. Meridian Care Ltd', type: 'Tribunal', status: 'Open', courtId: 'ct-man', judgeId: 'j4', security: 'Public', priority: 'standard', filedDate: iso(-5), claimant: 'P. Okonjo', defendant: 'Meridian Care Ltd' },
  { id: 'c10', caseNumber: 'CL-2026-0166', title: 'Greenhill Partners v. Aldous', type: 'Civil', status: 'Closed', courtId: 'ct-brs', judgeId: 'j1', security: 'Public', priority: 'standard', filedDate: iso(-98), claimant: 'Greenhill Partners LLP', defendant: 'T. Aldous' },
]

// status: Scheduled | Confirmed | Adjourned | Completed
export const HEARINGS = [
  { id: 'h1', caseId: 'c1', date: iso(0), time: '10:00', durationMins: 120, courtId: 'ct-lon', room: 'Court 1', judgeId: 'j1', type: 'Case Management', status: 'Confirmed' },
  { id: 'h2', caseId: 'c3', date: iso(0), time: '14:00', durationMins: 180, courtId: 'ct-lon', room: 'Court 2', judgeId: 'j2', type: 'Trial', status: 'Confirmed' },
  { id: 'h3', caseId: 'c2', date: iso(1), time: '09:30', durationMins: 90, courtId: 'ct-man', room: 'Court 1', judgeId: 'j3', type: 'Directions', status: 'Scheduled' },
  { id: 'h4', caseId: 'c5', date: iso(1), time: '11:30', durationMins: 60, courtId: 'ct-lon', room: 'Court 3', judgeId: 'j4', type: 'Preliminary', status: 'Scheduled' },
  { id: 'h5', caseId: 'c8', date: iso(2), time: '10:00', durationMins: 120, courtId: 'ct-lon', room: 'Court 1', judgeId: 'j2', type: 'Plea', status: 'Scheduled' },
  { id: 'h6', caseId: 'c4', date: iso(3), time: '14:30', durationMins: 60, courtId: 'ct-brs', room: 'Court 1', judgeId: 'j1', type: 'Directions', status: 'Scheduled' },
  { id: 'h7', caseId: 'c7', date: iso(-1), time: '10:00', durationMins: 90, courtId: 'ct-brs', room: 'Court 2', judgeId: 'j1', type: 'Case Management', status: 'Adjourned' },
  { id: 'h8', caseId: 'c10', date: iso(-6), time: '11:00', durationMins: 120, courtId: 'ct-brs', room: 'Court 1', judgeId: 'j1', type: 'Final', status: 'Completed' },
]

export const DOC_CATEGORIES = ['Pleadings', 'Evidence', 'Orders', 'Correspondence', 'Reports']

export const DOCUMENTS = [
  { id: 'd1', caseId: 'c1', ref: 'CL0142-PL-01', title: 'Particulars of Claim', category: 'Pleadings', security: 'Restricted', uploadedBy: 'Raj Patel', date: iso(-63), pages: 14 },
  { id: 'd2', caseId: 'c1', ref: 'CL0142-EV-04', title: 'Expert Metallurgy Report', category: 'Evidence', security: 'Restricted', uploadedBy: 'Sophie Marsh', date: iso(-20), pages: 42 },
  { id: 'd3', caseId: 'c2', ref: 'FM0087-RP-02', title: 'Section 7 Welfare Report', category: 'Reports', security: 'Confidential', uploadedBy: 'Nadia Rahman', date: iso(-15), pages: 28 },
  { id: 'd4', caseId: 'c3', ref: 'CR0311-EV-11', title: 'Forensic Evidence Bundle', category: 'Evidence', security: 'Confidential', uploadedBy: 'Sophie Marsh', date: iso(-10), pages: 66 },
  { id: 'd5', caseId: 'c4', ref: 'CL0150-PL-01', title: 'Claim Form N1', category: 'Pleadings', security: 'Public', uploadedBy: 'Raj Patel', date: iso(-12), pages: 6 },
  { id: 'd6', caseId: 'c5', ref: 'TR0033-CR-03', title: 'Appellant Correspondence', category: 'Correspondence', security: 'Restricted', uploadedBy: 'James Cole', date: iso(-9), pages: 3 },
  { id: 'd7', caseId: 'c7', ref: 'CL0161-OR-02', title: 'Order — Adjournment', category: 'Orders', security: 'Public', uploadedBy: 'Eleanor Whitfield', date: iso(-1), pages: 2 },
  { id: 'd8', caseId: 'c8', ref: 'CR0327-PL-01', title: 'Indictment', category: 'Pleadings', security: 'Restricted', uploadedBy: 'Raj Patel', date: iso(-17), pages: 5 },
  { id: 'd9', caseId: 'c6', ref: 'FM0091-EV-01', title: 'Form E Financial Statement', category: 'Evidence', security: 'Confidential', uploadedBy: 'Nadia Rahman', date: iso(-6), pages: 22 },
  { id: 'd10', caseId: 'c9', ref: 'TR0040-PL-01', title: 'ET1 Claim', category: 'Pleadings', security: 'Public', uploadedBy: 'James Cole', date: iso(-5), pages: 9 },
]

export const AUDIT = [
  { id: 'a1', ts: `${iso(0)} 08:42`, user: 'Eleanor Whitfield', action: 'Signed in', target: 'CaseBench', category: 'auth' },
  { id: 'a2', ts: `${iso(0)} 08:55`, user: 'Raj Patel', action: 'Uploaded document', target: 'CR0327-PL-01 · Indictment', category: 'document' },
  { id: 'a3', ts: `${iso(0)} 09:10`, user: 'James Cole', action: 'Scheduled hearing', target: 'FM-2026-0087 · Directions', category: 'hearing' },
  { id: 'a4', ts: `${iso(-1)} 16:20`, user: 'HHJ Margaret Ellery', action: 'Adjourned hearing', target: 'CL-2026-0161', category: 'hearing' },
  { id: 'a5', ts: `${iso(-1)} 14:02`, user: 'Sophie Marsh', action: 'Accessed confidential record', target: 'FM0087-RP-02 · Welfare Report', category: 'access' },
]
