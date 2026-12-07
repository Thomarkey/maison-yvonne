import { useEffect, useRef, useState } from 'react'
import { getJson, postJson, putJson, type Account, type AdminVisit, type Role, type Senior } from './api'
import { VisitForm } from './VisitForm'
import { EditActionButton } from './EditActionButton'
import { CalendarView } from './CalendarView'
import { VisitDetails } from './VisitDetails'

export const ADMIN_TABS = [
  { key: 'mine', label: 'Mijn bezoeken' },
  { key: 'calendar', label: 'Kalender' },
  { key: 'seniors', label: 'Seniors' },
  { key: 'accounts', label: 'Accounts' },
] as const

export type AdminTab = (typeof ADMIN_TABS)[number]['key']

const dateFormat = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

function matchesSearch(searchTerm: string, ...values: Array<string | null | undefined>) {
  return !searchTerm || values.some((value) => value?.toLocaleLowerCase('nl-BE').includes(searchTerm))
}

export function AdminArea({
  tab,
  viewKey,
  seniorToOpen,
  onNavigateToSenior,
  onSeniorOpened,
}: {
  tab: AdminTab
  viewKey: number
  seniorToOpen: string | null
  onNavigateToSenior: (seniorId: string) => void
  onSeniorOpened: () => void
}) {
  return (
    <div className="admin-content">
      {tab === 'mine' && <MyVisits key={viewKey} />}
      {tab === 'calendar' && <CalendarView key={viewKey} role="ADMIN" />}
      {tab === 'seniors' && (
        <SeniorsOverview
          key={viewKey}
          seniorToOpen={seniorToOpen}
          onSeniorOpened={onSeniorOpened}
        />
      )}
      {tab === 'accounts' && (
        <AccountsOverview key={viewKey} onNavigateToSenior={onNavigateToSenior} />
      )}
    </div>
  )
}

/** Tabs mount on open, so every visit to a tab fetches fresh data; [reload] refetches after an edit. */
function useAdminData<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  useEffect(() => {
    getJson<T>(url)
      .then(setData)
      .catch((e: Error) => setError(e.message))
  }, [url, version])
  return { data, error, reload: () => setVersion((v) => v + 1) }
}

function MyVisits() {
  const visits = useAdminData<AdminVisit[]>('/api/admin/visits/mine')
  const seniors = useAdminData<Senior[]>('/api/admin/seniors')
  // remounting the <details> closes it again once the new visit is saved
  const [added, setAdded] = useState(0)
  const [editingVisit, setEditingVisit] = useState<AdminVisit | null>(null)
  const [newVisitOpen, setNewVisitOpen] = useState(false)

  if (visits.error) return <p className="error">{visits.error}</p>
  if (!visits.data) return null

  const name = (seniorId: string) =>
    seniors.data?.find((s) => s.id === seniorId)?.preferredName ?? '—'
  return (
    <>
      <div className="section-toolbar">
        <div className="section-toolbar__heading">
          <h1>Mijn bezoeken</h1>
        </div>
        <details className="new-item my-visits-new-item" key={added} open={newVisitOpen}>
          <summary
            className="btn"
            onClick={(event) => {
              event.preventDefault()
              setEditingVisit(null)
              setNewVisitOpen((open) => !open)
            }}
          >
            + Nieuw bezoek
          </summary>
          <VisitForm
            onSaved={() => {
              setAdded((n) => n + 1)
              setNewVisitOpen(false)
              visits.reload()
            }}
          />
        </details>
      </div>
      <div className="card my-visits-list">
        <VisitList
          visits={visits.data}
          seniorName={name}
          seniorPicture={(seniorId) => seniors.data?.find((senior) => senior.id === seniorId)?.picture ?? null}
          editable={new Set(visits.data.map((v) => v.id))}
          editing={editingVisit}
          compactCards
          onEditingChange={(visit) => {
            setEditingVisit(visit)
            if (visit) setNewVisitOpen(false)
          }}
          onChanged={visits.reload}
        />
      </div>
    </>
  )
}

function SeniorsOverview({
  seniorToOpen,
  onSeniorOpened,
}: {
  seniorToOpen: string | null
  onSeniorOpened: () => void
}) {
  const visits = useAdminData<AdminVisit[]>('/api/admin/visits')
  // only your own visits can be edited, from any tab
  const mine = useAdminData<AdminVisit[]>('/api/admin/visits/mine')
  const seniors = useAdminData<Senior[]>('/api/admin/seniors')
  const accounts = useAdminData<Account[]>('/api/admin/accounts')
  const [editing, setEditing] = useState<string | null>(null)
  const [editingVisit, setEditingVisit] = useState<AdminVisit | null>(null)
  const [newVisitSeniorId, setNewVisitSeniorId] = useState<string | null>(null)
  const [openSeniorPanel, setOpenSeniorPanel] = useState<{ seniorId: string; panel: 'family' | 'visits' } | null>(null)
  const [newSeniorKey, setNewSeniorKey] = useState(0)
  const [search, setSearch] = useState('')
  const newSeniorDetails = useRef<HTMLDetailsElement>(null)
  const seniorCards = useRef(new Map<string, HTMLDetailsElement>())

  useEffect(() => {
    if (!seniorToOpen || !seniors.data) return
    const card = seniorCards.current.get(seniorToOpen)
    if (!card) return
    card.open = true
    card.scrollIntoView({ behavior: 'smooth', block: 'center' })
    onSeniorOpened()
  }, [seniorToOpen, seniors.data, onSeniorOpened])

  const error = visits.error ?? seniors.error ?? accounts.error
  if (error) return <p className="error">{error}</p>
  if (!visits.data || !seniors.data || !accounts.data) return null

  const allAccounts = accounts.data
  const searchTerm = search.trim().toLocaleLowerCase('nl-BE')
  const filteredSeniors = seniors.data.filter((senior) =>
    matchesSearch(
      searchTerm,
      senior.preferredName,
      senior.fullName,
    ),
  )
  const editable = new Set(mine.data?.map((v) => v.id))
  const changed = () => {
    visits.reload()
    mine.reload()
  }

  return (
    <>
      <div className="section-toolbar">
        <div className="section-toolbar__heading">
          <h1>Seniors</h1>
        </div>
        <details className="new-item new-senior-item" ref={newSeniorDetails}>
          <summary className="btn">+ Nieuwe senior</summary>
          <SeniorForm
            key={newSeniorKey}
            onSaved={seniors.reload}
            onCancel={() => {
              if (newSeniorDetails.current) newSeniorDetails.current.open = false
              setNewSeniorKey((key) => key + 1)
            }}
          />
        </details>
      </div>
      <SearchBox
        value={search}
        onChange={setSearch}
        label="Zoek seniors"
        placeholder="Zoek op naam..."
      />
      {filteredSeniors.length === 0 ? (
        <p className="search-empty-state">
          {searchTerm ? 'Geen seniors gevonden.' : 'Nog geen seniors.'}
        </p>
      ) : filteredSeniors.map((senior) => {
        const theirs = visits.data?.filter((v) => v.seniorId === senior.id) ?? []
        const family = allAccounts.filter(
          (account) => account.role === 'FAMILY' && account.links.some((link) => link.seniorId === senior.id),
        )
        return (
          <details
            className="card senior"
            key={senior.id}
            ref={(element) => {
              if (element) seniorCards.current.set(senior.id, element)
              else seniorCards.current.delete(senior.id)
            }}
          >
            <summary>
              {senior.picture ? (
                <img
                  className="senior-avatar"
                  src={senior.picture}
                  alt={`Profielfoto van ${senior.preferredName}`}
                />
              ) : (
                <span className="senior-avatar senior-avatar--empty" aria-hidden="true">
                  {senior.preferredName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <strong>{senior.preferredName}</strong>
            </summary>
            {editing !== senior.id && (
              <EditActionButton
                label="Gegevens bewerken"
                className="senior-edit-button"
                onClick={() => setEditing(senior.id)}
              />
            )}
            {editing === senior.id ? (
              <SeniorForm
                senior={senior}
                onSaved={() => {
                  setEditing(null)
                  seniors.reload()
                }}
                onCancel={() => setEditing(null)}
              />
            ) : (
              <div className="senior-details">
                <p>{senior.fullName}</p>
                {senior.address && (
                  <p className="senior-address">
                    {[
                      [senior.address.street, senior.address.houseNumber]
                        .filter(Boolean)
                        .join(' '),
                      senior.address.box ? `bus ${senior.address.box}` : '',
                      [senior.address.postalCode, senior.address.municipality]
                        .filter(Boolean)
                        .join(' '),
                    ].filter(Boolean).join(', ')}
                  </p>
                )}
              </div>
            )}
            {editing !== senior.id && (
              <div className="senior-tabs" aria-label={`Gegevens van ${senior.preferredName}`}>
              <button
                type="button"
                className={`senior-tab${openSeniorPanel?.seniorId === senior.id && openSeniorPanel.panel === 'visits' ? ' is-active' : ''}`}
                aria-expanded={openSeniorPanel?.seniorId === senior.id && openSeniorPanel.panel === 'visits'}
                aria-controls={`senior-visits-${senior.id}`}
                onClick={() =>
                  setOpenSeniorPanel((current) =>
                    current?.seniorId === senior.id && current.panel === 'visits'
                      ? null
                      : { seniorId: senior.id, panel: 'visits' },
                  )
                }
              >
                Bezoeken
              </button>
              <button
                type="button"
                className={`senior-tab${openSeniorPanel?.seniorId === senior.id && openSeniorPanel.panel === 'family' ? ' is-active' : ''}`}
                aria-expanded={openSeniorPanel?.seniorId === senior.id && openSeniorPanel.panel === 'family'}
                aria-controls={`senior-family-${senior.id}`}
                onClick={() =>
                  setOpenSeniorPanel((current) =>
                    current?.seniorId === senior.id && current.panel === 'family'
                      ? null
                      : { seniorId: senior.id, panel: 'family' },
                  )
                }
              >
                Familie
              </button>
              </div>
            )}
            {editing !== senior.id &&
              openSeniorPanel?.seniorId === senior.id &&
              openSeniorPanel.panel === 'family' && (
              <section className="senior-tab-panel" id={`senior-family-${senior.id}`}>
                {family.length > 0 ? (
                  <ul className="senior-family">
                    {family.map((account) => {
                      const link = account.links.find((item) => item.seniorId === senior.id)
                      return (
                        <li className="senior-family-entry" key={account.id}>
                          <div className="senior-family__details">
                            <strong>{account.displayName}</strong>
                            {link?.relationLabel && <span>{link.relationLabel}</span>}
                            {account.phoneNumber && <span>{account.phoneNumber}</span>}
                            <span className="senior-family__email">{account.email}</span>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="senior-tab-empty">Nog geen familie gekoppeld.</p>
                )}
              </section>
            )}
            {editing !== senior.id &&
              openSeniorPanel?.seniorId === senior.id &&
              openSeniorPanel.panel === 'visits' && (
              <section className="senior-tab-panel" id={`senior-visits-${senior.id}`}>
                <VisitList
                  visits={theirs}
                  seniorName={(seniorId) =>
                    seniors.data?.find((item) => item.id === seniorId)?.preferredName ?? '—'
                  }
                  seniorPicture={(seniorId) =>
                    seniors.data?.find((item) => item.id === seniorId)?.picture ?? null
                  }
                  editable={editable}
                  editing={editingVisit?.seniorId === senior.id ? editingVisit : null}
                  compactCards
                  upcomingAction={
                    <details className="new-item senior-new-visit" open={newVisitSeniorId === senior.id}>
                      <summary
                        className="btn"
                        onClick={(event) => {
                          event.preventDefault()
                          setEditingVisit(null)
                          setNewVisitSeniorId((current) => current === senior.id ? null : senior.id)
                        }}
                      >
                        + Nieuw bezoek
                      </summary>
                      <VisitForm
                        key={senior.id}
                        fixedSeniorId={senior.id}
                        onSaved={() => {
                          setNewVisitSeniorId(null)
                          changed()
                        }}
                      />
                    </details>
                  }
                  onEditingChange={(visit) => {
                    setEditingVisit(visit)
                    if (visit) setNewVisitSeniorId(null)
                  }}
                  onChanged={changed}
                  showVisitor
                />
              </section>
            )}
          </details>
        )
      })}
    </>
  )
}

function AccountsOverview({ onNavigateToSenior }: { onNavigateToSenior: (seniorId: string) => void }) {
  const accounts = useAdminData<Account[]>('/api/admin/accounts')
  const seniors = useAdminData<Senior[]>('/api/admin/seniors')
  const [newAccountKey, setNewAccountKey] = useState(0)
  const [search, setSearch] = useState('')
  const newAccountDetails = useRef<HTMLDetailsElement>(null)

  if (accounts.error) return <p className="error">{accounts.error}</p>
  if (!accounts.data) return null

  const seniorName = (id: string) => seniors.data?.find((s) => s.id === id)?.fullName ?? '—'
  const searchTerm = search.trim().toLocaleLowerCase('nl-BE')
  const filteredAccounts = accounts.data.filter((account) => matchesSearch(searchTerm, account.displayName))

  return (
    <>
      <div className="section-toolbar section-toolbar--plain">
        <div className="section-toolbar__heading">
          <h1>Accounts</h1>
        </div>
        <details className="new-item new-account-item" ref={newAccountDetails}>
          <summary className="btn">+ Nieuw account</summary>
          <AccountForm
            key={newAccountKey}
            onSaved={accounts.reload}
            onCancel={() => {
              if (newAccountDetails.current) newAccountDetails.current.open = false
              setNewAccountKey((key) => key + 1)
            }}
          />
        </details>
      </div>
      <SearchBox
        value={search}
        onChange={setSearch}
        label="Zoek accounts"
        placeholder="Zoek op naam..."
      />
      <AccountList
        title="Admins"
        accounts={filteredAccounts.filter((a) => a.role === 'ADMIN')}
        searchActive={Boolean(searchTerm)}
        onChanged={accounts.reload}
      />
      <AccountList
        title="Familie"
        accounts={filteredAccounts.filter((a) => a.role === 'FAMILY')}
        searchActive={Boolean(searchTerm)}
        seniorName={seniorName}
        onNavigateToSenior={onNavigateToSenior}
        onChanged={accounts.reload}
      />
    </>
  )
}

function AccountList({
  title,
  accounts,
  detail,
  seniorName,
  onNavigateToSenior,
  onChanged,
  searchActive,
}: {
  title: string
  accounts: Account[]
  detail?: (account: Account) => string
  seniorName?: (seniorId: string) => string
  onNavigateToSenior?: (seniorId: string) => void
  onChanged: () => void
  searchActive: boolean
}) {
  const [resetting, setResetting] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)

  return (
    <section className="card">
      <p className="eyebrow">{title}</p>
      {accounts.length === 0 ? (
        <p>{searchActive ? `Geen ${title.toLocaleLowerCase('nl-BE')} gevonden.` : 'Nog geen accounts.'}</p>
      ) : (
        <ul className="meals">
          {accounts.map((a) => (
            <li className="account-entry" key={a.id}>
              <div className="account-entry__content">
                {editing === a.id ? (
                  <FamilyAccountForm
                    account={a}
                    onSaved={() => {
                      setEditing(null)
                      onChanged()
                    }}
                    onCancel={() => setEditing(null)}
                  />
                ) : (
                  <>
                    <strong>{a.displayName}</strong>
                    {detail ? (
                      <>
                        <span className="account-entry__detail">{detail(a)}</span>
                        {a.phoneNumber && <span className="account-entry__phone">{a.phoneNumber}</span>}
                        <em>{a.email}</em>
                      </>
                    ) : seniorName && onNavigateToSenior ? (
                      <>
                        <span className="account-entry__detail">
                          {a.links.map((link, index) => (
                            <span key={link.seniorId}>
                              {index > 0 && ', '}
                              {link.relationLabel ?? 'familie'} van{' '}
                              <button
                                type="button"
                                className="account-senior-link"
                                onClick={() => onNavigateToSenior(link.seniorId)}
                              >
                                {seniorName(link.seniorId)}
                              </button>
                            </span>
                          ))}
                        </span>
                        {a.phoneNumber && <span className="account-entry__phone">{a.phoneNumber}</span>}
                        <em>{a.email}</em>
                      </>
                    ) : (
                      <em>{a.email}</em>
                    )}
                    {resetting === a.id ? (
                      <ResetPasswordForm account={a} onDone={() => setResetting(null)} />
                    ) : (
                      <button type="button" className="linkish" onClick={() => setResetting(a.id)}>
                        Wachtwoord resetten
                      </button>
                    )}
                  </>
                )}
              </div>
              {a.role === 'FAMILY' && editing !== a.id && (
                <EditActionButton
                  label="Gegevens bewerken"
                  className="account-edit-button"
                  onClick={() => setEditing(a.id)}
                />
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function SearchBox({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
}) {
  return (
    <label className="search-box">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <circle cx="10.8" cy="10.8" r="6.8" />
        <path d="m16 16 4.2 4.2" />
      </svg>
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

/** Sets a new starting password for someone who forgot theirs; pass it on to them yourself. */
function ResetPasswordForm({ account, onDone }: { account: Account; onDone: () => void }) {
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    putJson(`/api/admin/accounts/${account.id}/password`, { newPassword })
      .then(onDone)
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  return (
    <form onSubmit={submit}>
      <label>
        Nieuw startwachtwoord voor {account.displayName} <span className="optional">— minstens 8 tekens</span>
        <input
          type="text"
          autoComplete="off"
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

function FamilyAccountForm({
  account,
  onSaved,
  onCancel,
}: {
  account: Account
  onSaved: () => void
  onCancel: () => void
}) {
  const seniors = useAdminData<Senior[]>('/api/admin/seniors')
  const [email, setEmail] = useState(account.email)
  const [displayName, setDisplayName] = useState(account.displayName)
  const [phoneNumber, setPhoneNumber] = useState(account.phoneNumber ?? '')
  const [seniorId, setSeniorId] = useState(account.links[0]?.seniorId ?? '')
  const [relationLabel, setRelationLabel] = useState(account.links[0]?.relationLabel ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    putJson(`/api/admin/accounts/${account.id}`, {
      email,
      displayName,
      phoneNumber: phoneNumber.trim() || null,
      seniorId,
      relationLabel: relationLabel.trim() || null,
    })
      .then(onSaved)
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="family-account-edit-form" onSubmit={submit}>
      <label>
        Naam
        <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required />
      </label>
      <label>
        E-mailadres
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label>
        Telefoonnummer <span className="optional">— optioneel</span>
        <input
          type="tel"
          autoComplete="tel"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
        />
      </label>
      <label>
        Senior
        <select value={seniorId} onChange={(e) => setSeniorId(e.target.value)} required>
          <option value="">— kies —</option>
          {seniors.data?.map((senior) => (
            <option key={senior.id} value={senior.id}>
              {senior.fullName}
            </option>
          ))}
        </select>
      </label>
      <label>
        Relatie <span className="optional">— optioneel</span>
        <input value={relationLabel} onChange={(e) => setRelationLabel(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      {seniors.error && <p className="error">{seniors.error}</p>}
      <div className="senior-form-actions">
        <button className="btn" type="submit" disabled={busy || !seniors.data}>
          Opslaan
        </button>
        <button className="linkish" type="button" onClick={onCancel}>
          Annuleren
        </button>
      </div>
    </form>
  )
}

/** Hands out an account with a starting password; its owner changes it after logging in. */
function AccountForm({ onSaved, onCancel }: { onSaved: () => void; onCancel: () => void }) {
  const seniors = useAdminData<Senior[]>('/api/admin/seniors')
  const empty = {
    email: '',
    displayName: '',
    phoneNumber: '',
    role: 'FAMILY' as Role,
    password: '',
    seniorId: '',
    relationLabel: '',
  }
  const [form, setForm] = useState(empty)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (field: keyof typeof empty) => (e: { target: { value: string } }) =>
    setForm({ ...form, [field]: e.target.value })
  const family = form.role === 'FAMILY'

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setCreated(null)
    postJson('/api/admin/accounts', { ...form, seniorId: family ? form.seniorId : null })
      .then(() => {
        setCreated(form.email)
        setForm(empty)
        onSaved()
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  return (
    <form className="account-form" onSubmit={submit}>
      <label>
        E-mailadres
        <input type="email" value={form.email} onChange={set('email')} required />
      </label>
      <label>
        Naam
        <input value={form.displayName} onChange={set('displayName')} required />
      </label>
      {family && (
        <label>
          Telefoonnummer <span className="optional">— optioneel</span>
          <input type="tel" autoComplete="tel" value={form.phoneNumber} onChange={set('phoneNumber')} />
        </label>
      )}
      <label>
        Rol
        <select value={form.role} onChange={set('role')}>
          <option value="FAMILY">Familie</option>
          <option value="ADMIN">Admin</option>
        </select>
      </label>
      {family && (
        <>
          <label>
            Relatie <span className="optional">— bv. dochter</span>
            <input value={form.relationLabel} onChange={set('relationLabel')} />
          </label>
          <label>
            Van senior
            <select value={form.seniorId} onChange={set('seniorId')} required>
              <option value="">— kies —</option>
              {seniors.data?.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        Startwachtwoord <span className="optional">— minstens 8 tekens, geef het zelf door</span>
        <input type="text" autoComplete="off" value={form.password} onChange={set('password')} minLength={8} required />
      </label>
      {error && <p className="error">{error}</p>}
      {created && <p>Account voor {created} aangemaakt.</p>}
      <button className="btn" type="submit" disabled={busy}>
        Account aanmaken
      </button>
      <button className="linkish" type="button" onClick={onCancel}>
        Annuleren
      </button>
    </form>
  )
}

/** Creates a senior, or edits [senior] when given one. */
function SeniorForm({
  senior,
  onSaved,
  onCancel,
}: {
  senior?: Senior
  onSaved: () => void
  onCancel?: () => void
}) {
  const [preferredName, setPreferredName] = useState(senior?.preferredName ?? '')
  const [fullName, setFullName] = useState(senior?.fullName ?? '')
  const [address, setAddress] = useState({
    street: senior?.address?.street ?? '',
    houseNumber: senior?.address?.houseNumber ?? '',
    box: senior?.address?.box ?? '',
    postalCode: senior?.address?.postalCode ?? '',
    municipality: senior?.address?.municipality ?? '',
  })
  const [picture, setPicture] = useState(senior?.picture ?? null)
  const [pictureError, setPictureError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [readingPicture, setReadingPicture] = useState(false)
  const pictureFileInput = useRef<HTMLInputElement>(null)
  const pictureCameraInput = useRef<HTMLInputElement>(null)

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const hasAddress = Object.values(address).some((value) => value.trim())
    const body = {
      preferredName,
      fullName,
      picture,
      address: hasAddress
        ? Object.fromEntries(
            Object.entries(address).map(([field, value]) => [field, value.trim() || null]),
          )
        : null,
    }
    ;(senior ? putJson(`/api/admin/seniors/${senior.id}`, body) : postJson('/api/admin/seniors', body))
      .then(() => {
        if (!senior) {
          setPreferredName('')
          setFullName('')
          setPicture(null)
          setAddress({ street: '', houseNumber: '', box: '', postalCode: '', municipality: '' })
        }
        onSaved()
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setBusy(false))
  }

  const readPicture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPictureError(null)
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPictureError('Kies een JPEG-, PNG- of WebP-afbeelding.')
      event.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPictureError('De foto mag maximaal 5 MB groot zijn.')
      event.target.value = ''
      return
    }
    setReadingPicture(true)
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') setPicture(reader.result)
      else setPictureError('De foto kon niet worden gelezen.')
      setReadingPicture(false)
      event.target.value = ''
    }
    reader.onerror = () => {
      setPictureError('De foto kon niet worden gelezen.')
      setReadingPicture(false)
      event.target.value = ''
    }
    reader.readAsDataURL(file)
  }

  return (
    <form className={senior ? 'senior-edit-form' : onCancel ? 'senior-new-form' : undefined} onSubmit={submit}>
      <label>
        Roepnaam <span className="optional">— leeg = voornaam</span>
        <input value={preferredName} onChange={(e) => setPreferredName(e.target.value)} />
      </label>
      <label>
        Volledige naam
        <input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
      </label>
      <fieldset className="senior-address-fields">
        <legend>Adres <span className="optional">— optioneel</span></legend>
        <label>
          Straat
          <input
            autoComplete="address-line1"
            value={address.street}
            onChange={(e) => setAddress({ ...address, street: e.target.value })}
          />
        </label>
        <label>
          Nummer
          <input
            autoComplete="address-line2"
            value={address.houseNumber}
            onChange={(e) => setAddress({ ...address, houseNumber: e.target.value })}
          />
        </label>
        <label>
          Bus <span className="optional">— optioneel</span>
          <input
            value={address.box}
            onChange={(e) => setAddress({ ...address, box: e.target.value })}
          />
        </label>
        <label>
          Postcode
          <input
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="[0-9]{4}"
            title="Een Belgische postcode bestaat uit vier cijfers."
            maxLength={4}
            value={address.postalCode}
            onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
          />
        </label>
        <label>
          Gemeente
          <input
            autoComplete="address-level2"
            value={address.municipality}
            onChange={(e) => setAddress({ ...address, municipality: e.target.value })}
          />
        </label>
      </fieldset>
      <label>
        Profielfoto <span className="optional">— optioneel, JPEG/PNG/WebP (max. 5 MB)</span>
        <span className="picture-actions">
          <button
            className="linkish"
            type="button"
            disabled={readingPicture}
            onClick={() => pictureFileInput.current?.click()}
          >
            Kies foto
          </button>
          <button
            className="linkish"
            type="button"
            disabled={readingPicture}
            onClick={() => pictureCameraInput.current?.click()}
          >
            Neem foto
          </button>
        </span>
        <input
          ref={pictureFileInput}
          className="picture-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={readPicture}
          tabIndex={-1}
          aria-hidden="true"
        />
        <input
          ref={pictureCameraInput}
          className="picture-input"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={readPicture}
          tabIndex={-1}
          aria-hidden="true"
        />
      </label>
      {pictureError && <p className="error">{pictureError}</p>}
      {picture && (
        <div className="senior-picture-preview">
          <img src={picture} alt="Voorbeeld van de profielfoto" />
          <button
            className="linkish"
            type="button"
            onClick={() => {
              setPicture(null)
              if (pictureFileInput.current) pictureFileInput.current.value = ''
              if (pictureCameraInput.current) pictureCameraInput.current.value = ''
            }}
          >
            Foto verwijderen
          </button>
        </div>
      )}
      {error && <p className="error">{error}</p>}
      <div className="senior-form-actions">
        <button className="btn" type="submit" disabled={busy || readingPicture}>
          {senior ? 'Opslaan' : 'Senior toevoegen'}
        </button>
        {onCancel && (
          <button className="linkish" type="button" onClick={onCancel}>
            Annuleren
          </button>
        )}
      </div>
    </form>
  )
}

/**
 * Upcoming = visits scheduled after now, plus the "volgend bezoek" each senior's latest visit
 * planned. [visits] arrive newest first. Only visits in [editable] get an edit button.
 */
function VisitList({
  visits,
  seniorName,
  seniorPicture,
  editable,
  editing,
  onEditingChange,
  onChanged,
  upcomingAction,
  showVisitor = false,
  compactCards = false,
}: {
  visits: AdminVisit[]
  seniorName?: (id: string) => string
  seniorPicture?: (id: string) => string | null
  editable: Set<string>
  editing: AdminVisit | null
  onEditingChange: (visit: AdminVisit | null) => void
  onChanged: () => void
  upcomingAction?: React.ReactNode
  compactCards?: boolean
  /** Show which admin did each visit — for overviews that mix visits of several admins. */
  showVisitor?: boolean
}) {
  const [openVisitId, setOpenVisitId] = useState<string | null>(null)

  if (editing) {
    return (
      <div className="card visit-edit-panel">
        <VisitForm
          visit={editing}
          onSaved={() => {
            onEditingChange(null)
            onChanged()
          }}
        />
      </div>
    )
  }

  const now = Date.now()
  const past = visits.filter((v) => Date.parse(v.scheduledAt) <= now)
  const latestPerSenior = visits.filter((v, i) => visits.findIndex((w) => w.seniorId === v.seniorId) === i)
  const upcoming = [
    ...visits.filter((v) => Date.parse(v.scheduledAt) > now).map((v) => ({ visit: v, at: v.scheduledAt })),
    ...latestPerSenior
      .filter((v) => v.nextVisitAt && Date.parse(v.nextVisitAt) > now)
      .map((v) => ({ visit: v, at: v.nextVisitAt as string })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at))

  const visitor = (visit: AdminVisit) =>
    showVisitor && visit.registeredBy && <span className="optional"> · {visit.registeredBy}</span>

  const editButton = (visit: AdminVisit) =>
    editable.has(visit.id) && (
      <EditActionButton label="Bewerken" onClick={() => onEditingChange(visit)} />
    )

  if (compactCards) {
    const upcomingVisits = visits
      .filter((visit) => Date.parse(visit.scheduledAt) > now)
      .sort((a, b) => Date.parse(a.scheduledAt) - Date.parse(b.scheduledAt))
    const pastVisits = visits
      .filter((visit) => Date.parse(visit.scheduledAt) <= now)
      .sort((a, b) => Date.parse(b.scheduledAt) - Date.parse(a.scheduledAt))
    const latestPerSenior = visits.filter((visit, index) =>
      visits.findIndex((other) => other.seniorId === visit.seniorId) === index,
    )
    const nextVisits = latestPerSenior
      .filter((visit) => visit.nextVisitAt && Date.parse(visit.nextVisitAt) > now)
      .sort((a, b) => Date.parse(a.nextVisitAt ?? '') - Date.parse(b.nextVisitAt ?? ''))

    const visitCard = (visit: AdminVisit, plannedVisitAt?: string) => {
      const cardId = plannedVisitAt ? `next-${visit.id}` : `visit-${visit.id}`
      const isOpen = openVisitId === cardId
      const picture = seniorPicture?.(visit.seniorId)
      return (
        <article className={`my-visit-card${isOpen ? ' is-open' : ''}`} key={cardId}>
          <div className="my-visit-card-heading">
            <button
              type="button"
              className="my-visit-card-summary"
              aria-expanded={isOpen}
              onClick={() => setOpenVisitId(isOpen ? null : cardId)}
            >
              {picture ? (
                <img src={picture} alt="" />
              ) : (
                <span className="my-visit-avatar" aria-hidden="true">
                  {(seniorName?.(visit.seniorId) ?? 'S').slice(0, 1).toUpperCase()}
                </span>
              )}
              <span className="my-visit-card-copy">
                <strong>{seniorName?.(visit.seniorId) ?? '—'}</strong>
                <span>{dateFormat.format(new Date(plannedVisitAt ?? visit.scheduledAt))}</span>
                {plannedVisitAt ? (
                  <span className="my-visit-status">Volgend bezoek</span>
                ) : (
                  <span className={`my-visit-status${visit.completed ? ' is-completed' : ' is-incomplete'}`}>
                    {visit.completed ? 'Bezoek voltooid' : 'Nog niet voltooid'}
                  </span>
                )}
              </span>
              <span className="my-visit-chevron" aria-hidden="true">{isOpen ? '−' : '+'}</span>
            </button>
            {editButton(visit)}
          </div>
          {isOpen && (
            <VisitDetails
              className="my-visit-details"
              visit={{
                id: visit.id,
                seniorName: seniorName?.(visit.seniorId) ?? '—',
                scheduledAt: visit.scheduledAt,
                completed: visit.completed,
                check: visit.check,
                familyMessage: visit.familyMessage,
                momentOfWeek: visit.momentOfWeek,
                internalNote: visit.internalNote,
                meals: visit.meals,
                picture: visit.picture,
                registeredBy: visit.registeredBy,
              }}
            />
          )}
        </article>
      )
    }

    return (
      <>
        <section className="card">
          <div className="visit-section-heading">
            <p className="eyebrow">Komende bezoeken</p>
            {upcomingAction}
          </div>
          {upcomingVisits.length === 0 ? (
            <p>Geen bezoeken gepland.</p>
          ) : (
            <div className="my-visit-cards">{upcomingVisits.map((visit) => visitCard(visit))}</div>
          )}
        </section>
        {nextVisits.length > 0 && (
          <section className="card">
            <p className="eyebrow">Volgende bezoek</p>
            <div className="my-visit-cards">
              {nextVisits.map((visit) => visitCard(visit, visit.nextVisitAt ?? undefined))}
            </div>
          </section>
        )}
        <section className="card">
          <p className="eyebrow">Vorige bezoeken</p>
          {pastVisits.length === 0 ? (
            <p>Nog geen bezoeken geregistreerd.</p>
          ) : (
            <div className="my-visit-cards">{pastVisits.map((visit) => visitCard(visit))}</div>
          )}
        </section>
      </>
    )
  }

  return (
    <>
      <section className="card">
        <div className="visit-section-heading">
          <p className="eyebrow">Komende bezoeken</p>
          {upcomingAction}
        </div>
        {upcoming.length === 0 ? (
          <p>Geen bezoeken gepland.</p>
        ) : (
          <ul className="meals">
            {upcoming.map((u) => (
              <li className="visit-entry" key={`${u.visit.id}-${u.at}`}>
                <div className="visit-entry__main">
                  <em className="visit-date">
                    {dateFormat.format(new Date(u.at))}
                    {visitor(u.visit)}
                  </em>
                  {seniorName && <strong>{seniorName(u.visit.seniorId)}</strong>}
                </div>
                <div className="visit-entry__action">{editButton(u.visit)}</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <p className="eyebrow">Vorige bezoeken</p>
        {past.length === 0 ? (
          <p>Nog geen bezoeken geregistreerd.</p>
        ) : (
          <ul className="meals">
            {past.map((v) => (
              <li className="visit-entry" key={v.id}>
                <div className="visit-entry__main">
                  {seniorName ? (
                    <>
                      <strong className="visit-entry__status">
                        {`${seniorName(v.seniorId)} ${v.completed ? '✓' : '— Nog niet voltooid'}`}
                      </strong>
                      <em className="visit-date">
                        {dateFormat.format(new Date(v.scheduledAt))}
                        {visitor(v)}
                      </em>
                    </>
                  ) : (
                    <>
                      <strong className="visit-date">
                        {dateFormat.format(new Date(v.scheduledAt))}
                        {visitor(v)}
                      </strong>
                      <em className="visit-entry__status">
                        {v.completed ? 'Voltooid ✓' : 'Nog niet voltooid'}
                      </em>
                    </>
                  )}
                  {v.internalNote && (
                    <div className="visit-internal-note">
                      <strong>Aandachtspunt</strong>
                      <p>{v.internalNote}</p>
                    </div>
                  )}
                  <div className="visit-family-update">
                    <span className="visit-family-update__label">Update voor familie</span>
                    <p className="message">{v.familyMessage}</p>
                  </div>
                </div>
                <div className="visit-entry__action">{editButton(v)}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
