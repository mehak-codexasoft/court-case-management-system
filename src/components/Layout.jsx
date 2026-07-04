import { NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const NAV = [
  { to: '/', label: 'Overview', end: true },
  { to: '/cases', label: 'Case Register' },
  { to: '/hearings', label: 'Hearings & Listing' },
  { to: '/documents', label: 'Documents' },
  { to: '/audit', label: 'Audit Trail', perm: 'viewAudit' },
  { to: '/access', label: 'Access Control', perm: 'manageAccess' },
]

// A stylised royal crest mark rendered inline.
function Crest() {
  return (
    <svg viewBox="0 0 32 32" className="crest" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="none" stroke="#c9a548" strokeWidth="1" opacity=".7" />
      <path d="M16 5v18M9 9h14M9 9l-2.5 5.5h5zM23 9l-2.5 5.5h5z" fill="none" stroke="#c9a548" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M6.5 14.5c0 1.7 1.1 2.6 2.5 2.6s2.5-.9 2.5-2.6M20.5 14.5c0 1.7 1.1 2.6 2.5 2.6s2.5-.9 2.5-2.6M12 24h8" fill="none" stroke="#c9a548" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="16" cy="7" r="1.3" fill="#c9a548" />
    </svg>
  )
}

export default function Layout({ children }) {
  const { users, currentUser, currentUserId, setCurrentUserId, roleLabels, can } = useApp()

  return (
    <div className="app-shell">
      <header className="gov-header">
        <div className="gov-header-inner">
          <div className="brand">
            <Crest />
            <div className="brand-text">
              <div className="brand-name">CaseBench</div>
              <div className="brand-authority">Ashworth Judicial Authority</div>
            </div>
          </div>

          <div className="header-right">
            <div className="role-switch">
              <span className="role-switch-label">Signed in as</span>
              <select value={currentUserId} onChange={(e) => setCurrentUserId(e.target.value)}>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} — {roleLabels[u.role]}</option>
                ))}
              </select>
            </div>
            <div className="user-avatar" title={currentUser.name}>
              {currentUser.name.split(' ').map((n) => n[0]).join('')}
            </div>
          </div>
        </div>
        <div className="gold-rule" />
      </header>

      <nav className="tab-nav">
        <div className="tab-nav-inner">
          {NAV.filter((item) => !item.perm || can(item.perm)).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => `tab-link${isActive ? ' active' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="content">
        <div className="content-inner">{children}</div>
      </main>

      <footer className="gov-footer">
        <span>CaseBench · Ashworth Judicial Authority</span>
        <span>Built by CodexaSoft · Official–Sensitive</span>
      </footer>
    </div>
  )
}
