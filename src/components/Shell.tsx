import React, { useState } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import SettingsModal from './SettingsModal'

const Shell: React.FC = () => {
  const auth = useAuth()
  const nav = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const isActive = (path: string) => location.pathname === path

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/inventory', label: 'Inventory', icon: '📦' },
    { path: '/orders', label: 'Orders', icon: '🛒' },
    { path: '/shipments', label: 'Shipments', icon: '🚚' },
  ]

  const adminItems = auth.user?.role === 'admin'
    ? [{ path: '/admin/stats', label: 'Admin Stats', icon: '⚙️' }]
    : []

  const allNavItems = [...navItems, ...adminItems]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h2>LogiFlex</h2>
          <p>v1.0</p>
        </div>
        <nav className="sidebar-nav">
          {allNavItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={isActive(item.path) ? 'active' : ''}
              onClick={() => setMobileMenuOpen(false)}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {auth.user?.role === 'admin' && (
              <span style={{ marginRight: '0.5rem' }}>👑</span>
            )}
            LogiFlex
          </div>
          <div className="topbar-right">
            <button
              onClick={() => setSettingsOpen(true)}
              className="theme-toggle settings-gear-button"
              title="Settings"
            >
              <span style={{ fontSize: '1.25rem' }}>⚙️</span>
            </button>
            {auth.user ? (
              <>
                <div className="user-profile">
                  <div className="avatar">
                    {auth.user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-info">
                    <div className="name">{auth.user.username}</div>
                    <div className="role">
                      {auth.user.role === 'admin' ? 'Administrator' : 'User'}
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      auth.logout()
                      nav('/login')
                    }}
                    className="btn btn-secondary"
                    style={{ padding: '0.5rem 1rem', marginLeft: '1rem' }}
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <button
                type="button"
                className="topbar-login-button"
                onClick={() => nav('/login')}
              >
                Login
              </button>
            )}
          </div>
        </header>
        <main className="content-area">
          <Outlet />
        </main>
      </div>

      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  )
}

export default Shell
