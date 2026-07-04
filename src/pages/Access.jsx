import { useApp } from '../context/AppContext'
import { useToast } from '../context/ToastContext'

export default function Access() {
  const { rolePermissions, permissionKeys, roleLabels, users, togglePermission, resetData } = useApp()
  const toast = useToast()
  const roles = Object.keys(rolePermissions)

  const grant = (n) => (n === roles.length ? 'all' : n === 0 ? 'none' : `${n}/${roles.length}`)

  return (
    <div className="page">
      <div className="page-title-block row">
        <div>
          <div className="kicker">Security · fine-grained permissions</div>
          <h1>Access Control</h1>
        </div>
        <button className="btn ghost sm" onClick={() => { if (confirm('Reset all data and permissions to baseline?')) { resetData(); toast('Reset to baseline', 'warn') } }}>Reset data</button>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>Role &amp; permission matrix</h2><span className="muted small">click a cell to toggle · changes are audited</span></div>
        <div className="matrix-wrap">
          <table className="matrix">
            <thead>
              <tr>
                <th className="matrix-corner">Permission</th>
                {roles.map((r) => <th key={r} className="matrix-role">{roleLabels[r]}</th>)}
              </tr>
            </thead>
            <tbody>
              {permissionKeys.map((p) => (
                <tr key={p.key}>
                  <td className="matrix-perm">{p.label}</td>
                  {roles.map((r) => {
                    const on = rolePermissions[r][p.key]
                    return (
                      <td key={r} className="matrix-cell">
                        <button className={`perm-toggle${on ? ' on' : ''}`} onClick={() => togglePermission(r, p.key)} aria-label={`${roleLabels[r]} ${p.label}`}>
                          {on ? '✓' : '—'}
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid-2">
        <section className="panel">
          <div className="panel-head"><h2>Directory</h2><span className="muted small">{users.length} staff</span></div>
          <ul className="user-list">
            {users.map((u) => (
              <li key={u.id} className="user-row">
                <div className="user-avatar sm">{u.name.split(' ').map((n) => n[0]).join('')}</div>
                <div className="user-info">
                  <strong>{u.name}</strong>
                  <span className="muted small">{u.email}</span>
                </div>
                <div className="user-role">
                  <span className="role-badge">{roleLabels[u.role]}</span>
                  <span className="muted small">{u.dept}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel-head"><h2>Access summary</h2></div>
          <ul className="access-summary">
            {Object.keys(rolePermissions).map((r) => {
              const granted = Object.values(rolePermissions[r]).filter(Boolean).length
              return (
                <li key={r} className="summary-row">
                  <span className="role-badge">{roleLabels[r]}</span>
                  <div className="bar-track slim"><div className="bar-fill" style={{ width: `${(granted / permissionKeys.length) * 100}%` }} /></div>
                  <span className="muted small nowrap">{grant(granted)} rights</span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
