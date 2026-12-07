import { useEffect, useRef, useState } from 'react'
import { currentSession, login, logout, postJson, type Session } from './api'
import { AdminArea, ADMIN_TABS, type AdminTab } from './AdminArea'
import { FamilyDashboard } from './FamilyDashboard'
import { CalendarView } from './CalendarView'
import './app.css'

const workspaceDate = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

export function AppShell() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [changingPassword, setChangingPassword] = useState(false)
  const [adminTab, setAdminTab] = useState<AdminTab>('mine')
  const [adminTabView, setAdminTabView] = useState(0)
  const [familyPage, setFamilyPage] = useState<'dashboard' | 'calendar'>('dashboard')
  const [seniorToOpen, setSeniorToOpen] = useState<string | null>(null)
  const profileMenu = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    currentSession()
      .then(setSession)
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !profileMenu.current?.contains(event.target)) {
        profileMenu.current?.removeAttribute('open')
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [])

  if (loading) {
    return (
      <main className="app app-loading" aria-label="Laden">
        <div className="loading-mark">MY</div>
      </main>
    )
  }

  return (
    <main className={`app${session ? ' app-workspace' : ' app-login'}`}>
      {!session ? (
        <div className="login-layout">
          <div className="login-intro">
            <a className="workspace-brand" href="/">
              <span className="brand-monogram">MY</span>
              <span className="brand-name">Maison Yvonne</span>
            </a>
            <div className="login-intro-copy">
              <p className="workspace-kicker">Het zorgplatform</p>
              <h1>Met aandacht, elke dag.</h1>
              <p>Een vertrouwde plek om zorg, bezoeken en familie-updates samen te brengen.</p>
            </div>
            <p className="login-footer">Goed eten. Echte aandacht. Gewoon thuis.</p>
          </div>
          <div className="login-panel">
            <LoginForm onLoggedIn={setSession} />
          </div>
        </div>
      ) : (
        <div className="workspace-shell">
          <aside className="workspace-sidebar">
            <a className="workspace-brand" href="/app" aria-label="Maison Yvonne — werkruimte">
              <span className="brand-monogram">MY</span>
              <span className="brand-name">Maison Yvonne</span>
            </a>
            <nav className="sidebar-navigation" aria-label="Hoofdnavigatie">
              {session.role === 'ADMIN' ? (
                ADMIN_TABS.map((tab) => (
                  <button
                    className={`sidebar-link${adminTab === tab.key ? ' is-active' : ''}`}
                    key={tab.key}
                    type="button"
                    aria-current={adminTab === tab.key ? 'page' : undefined}
                    onClick={() => {
                      setAdminTab(tab.key)
                      setAdminTabView((view) => view + 1)
                    }}
                  >
                    <span className={`sidebar-icon sidebar-icon--${tab.key}`} aria-hidden="true">
                      {tab.key === 'calendar' ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
                          <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 17h2" />
                        </svg>
                      ) : tab.key === 'mine' ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="m3.5 10 8.5-7 8.5 7M5.5 8.5V20h13V8.5" />
                          <path d="M10 20v-6h4v6" />
                        </svg>
                      ) : tab.key === 'seniors' ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 10a7 7 0 0 1 14 0v1.5a7 7 0 0 1-14 0V10Z" />
                          <path d="M5 9c-1.6-.7-1.6-3.2.2-4 1-.4 2 .1 2.4 1M19 9c1.6-.7 1.6-3.2-.2-4-1-.4-2 .1-2.4 1M9 11h.01M15 11h.01M10 14c1.2.9 2.8.9 4 0" />
                          <path d="M5 24c.7-3.3 3.2-5.2 7-5.2s6.3 1.9 7 5.2" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="8" r="3.5" />
                          <path d="M5 20c.7-3.3 3.2-5.2 7-5.2s6.3 1.9 7 5.2" />
                        </svg>
                      )}
                    </span>
                    {tab.label}
                  </button>
                ))
              ) : (
                <>
                  <button
                    className={`sidebar-link${familyPage === 'dashboard' ? ' is-active' : ''}`}
                    type="button"
                    aria-current={familyPage === 'dashboard' ? 'page' : undefined}
                    onClick={() => setFamilyPage('dashboard')}
                  >
                    <span className="sidebar-icon" aria-hidden="true">⌂</span>
                    Familieoverzicht
                  </button>
                  <button
                    className={`sidebar-link${familyPage === 'calendar' ? ' is-active' : ''}`}
                    type="button"
                    aria-current={familyPage === 'calendar' ? 'page' : undefined}
                    onClick={() => setFamilyPage('calendar')}
                  >
                    <span className="sidebar-icon sidebar-icon--calendar" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3.5" y="5" width="17" height="16" rx="2.5" />
                        <path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 17h2" />
                      </svg>
                    </span>
                    Kalender
                  </button>
                </>
              )}
            </nav>
            <div className="sidebar-bottom">
              <span className="status-dot" aria-hidden="true" />
              <span>
                <strong>Alles op één plek</strong>
                <small>Maison Yvonne zorgplatform</small>
              </span>
            </div>
          </aside>

          <div className="workspace-main">
            <header className="app-bar">
              <div className="topbar-date">
                <span className="topbar-date-label">Vandaag</span>
                <span>{workspaceDate.format(new Date())}</span>
              </div>
              <details className="profile-menu" ref={profileMenu}>
                <summary aria-label={`Profiel van ${session.displayName}`}>
                  <span className="profile-avatar" aria-hidden="true">
                    {session.displayName.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="profile-summary-copy">
                    <span className="profile-summary-name">{session.displayName}</span>
                    <span className="profile-summary-role">
                      {session.role === 'ADMIN' ? 'Beheerder' : 'Familie'}
                    </span>
                  </span>
                  <span className="profile-menu-chevron" aria-hidden="true" />
                </summary>
                <div className="profile-panel">
                  <span className="profile-email">{session.email}</span>
                  <span className="profile-role">
                    {session.role === 'ADMIN' ? 'Beheerder' : 'Familie'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setChangingPassword(true)
                      profileMenu.current?.removeAttribute('open')
                    }}
                  >
                    Wachtwoord wijzigen
                  </button>
                  <button
                    type="button"
                    onClick={() => logout().then(() => {
                      setChangingPassword(false)
                      setSession(null)
                    })}
                  >
                    Afmelden
                  </button>
                </div>
              </details>
            </header>

            <div className="page-area">
              {changingPassword ? (
                <div className="page-heading">
                  <p className="workspace-kicker">Accountinstellingen</p>
                  <h1>Wachtwoord wijzigen</h1>
                  <p>Beveilig je account met een nieuw wachtwoord.</p>
                </div>
              ) : session.role === 'FAMILY' && familyPage === 'dashboard' ? (
                <div className="page-heading">
                  <p className="workspace-kicker">FAMILIEPORTAAL</p>
                  <h1>Familieoverzicht</h1>
                </div>
              ) : null}
              {changingPassword && <PasswordForm onDone={() => setChangingPassword(false)} />}
              {session.role === 'ADMIN' && !changingPassword && (
                <AdminArea
                  tab={adminTab}
                  viewKey={adminTabView}
                  seniorToOpen={seniorToOpen}
                  onNavigateToSenior={(seniorId) => {
                    setSeniorToOpen(seniorId)
                    setAdminTab('seniors')
                    setAdminTabView((view) => view + 1)
                  }}
                  onSeniorOpened={() => setSeniorToOpen(null)}
                />
              )}
              {session.role === 'FAMILY' && !changingPassword && familyPage === 'dashboard' && <FamilyDashboard />}
              {session.role === 'FAMILY' && !changingPassword && familyPage === 'calendar' && (
                <CalendarView key="family-calendar" role="FAMILY" />
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

function LoginForm({ onLoggedIn }: { onLoggedIn: (session: Session) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    login(email, password)
      .then(currentSession)
      .then((session) => session && onLoggedIn(session))
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="card login" onSubmit={submit}>
      <h1>Aanmelden</h1>
      <label>
        E-mailadres
        <input
          type="email"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label>
        Wachtwoord
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn" type="submit" disabled={busy}>
        Aanmelden
      </button>
    </form>
  )
}

function PasswordForm({ onDone }: { onDone: () => void }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    postJson('/api/me/password', { currentPassword, newPassword })
      .then(onDone)
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="card login" onSubmit={submit}>
      <h1>Wachtwoord wijzigen</h1>
      <label>
        Huidig wachtwoord
        <input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          required
        />
      </label>
      <label>
        Nieuw wachtwoord <span className="optional">— minstens 8 tekens</span>
        <input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          minLength={8}
          required
        />
      </label>
      {error && <p className="error">{error}</p>}
      <button className="btn" type="submit" disabled={busy}>
        Opslaan
      </button>
      <button className="linkish" type="button" onClick={onDone}>
        Annuleren
      </button>
    </form>
  )
}
