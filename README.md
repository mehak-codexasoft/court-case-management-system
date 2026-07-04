# CaseBench — Court Case Scheduling & Document Management

A judicial operations platform built for a **UK public authority** (*Ashworth Judicial Authority*)
to manage court scheduling, case documentation, and administrative workflows.
Built by **CodexaSoft** as a single-page React application.

It centralises case records, hearing schedules, document management, and administrative
workflows — with **fine-grained access controls** and a **complete audit trail** — so court
staff can coordinate case activity efficiently and accurately across departments.

---

## The problem it solves

| Challenge | How CaseBench addresses it |
|-----------|----------------------------|
| Legacy systems limited operational visibility | A unified Overview with today's cause list, caseload and live activity |
| Hearing schedules needed manual coordination | Listing workflow with **courtroom double-booking prevention** |
| Document retrieval was slow | Indexed, searchable document register filtered by case & category |
| Departments needed secure shared access | **Role × permission matrix**; confidential records masked by clearance |
| Compliance demanded activity tracking | Every action written to an immutable **audit trail** |

---

## Features

- **Overview** — active cases, hearings today/this week, indexed documents, audit count; today's cause list, caseload by division, per-court load, and recent activity.
- **Case Register** — searchable/filterable register; open new matters; case detail with parties, court, judge, security classification, hearings and linked documents; lifecycle status.
- **Hearings & Listing** — a day-grouped cause list; list new hearings with **real-time courtroom conflict detection** (a room can't be double-booked); confirm / adjourn / complete.
- **Document Management** — indexed records by case & category with security classifications. **Confidential documents are masked** unless your role holds clearance; opening one is audited.
- **Audit Trail** — complete, date-grouped activity log across cases, hearings, documents, access and sign-in — searchable and filterable (compliance).
- **Access Control** — an editable **role/permission matrix**, staff directory, and per-role access summary. Toggling a permission is itself audited.
- **Role switcher** (header) — act as any staff role to see permissions change what you can view and do (e.g. confidential documents lock/unlock live).
- State **persists to `localStorage`**; reset from Access Control.

---

## How access & compliance work

- **Fine-grained permissions** live in `AppContext` as a `role → permission` map. `can(key)` gates UI (buttons, nav tabs) and behaviour (confidential document visibility).
- **Audit-by-default** — `logAudit(action, target, category)` is called from every mutation (open case, list hearing, index/open document, change permission), producing a tamper-evident activity record.
- **Conflict-free listing** — `findHearingClash()` checks court + room + date for overlapping time windows before a hearing can be listed.

---

## Tech stack

- **React 18** + **React Router 6**
- **Vite** build tooling
- React Context API for state (no backend required — data is seeded and persisted locally)
- Hand-written CSS (no UI framework); serif display type for a formal, judicial tone

---

## Getting started

```bash
cd court-case-management-system
npm install
npm run dev
```

Then open the URL Vite prints (default `http://localhost:5185`).

### Build for production

```bash
npm run build
npm run preview
```

---

## Project structure

```
src/
  context/
    AppContext.jsx     # state, persistence, permissions, audit logging, conflict logic
    ToastContext.jsx   # transient notifications
  data/seed.js         # courts, judges, users, roles, cases, hearings, documents, audit
  components/
    Layout.jsx         # gov header, crest, role switcher, tab nav
    Modal.jsx          # reusable dialog
  pages/
    Dashboard.jsx      # overview / cause list / activity
    Cases.jsx          # case register + detail + open case
    Hearings.jsx       # listing schedule + conflict-checked booking
    Documents.jsx      # document register + clearance-gated access
    Audit.jsx          # compliance activity trail
    Access.jsx         # role/permission matrix + directory
```

---

*This is a front-end demonstration system. Data is mock/seeded and stored in the browser;
wiring it to a real API with server-enforced auth would replace the actions in `AppContext.jsx`.*
