import { useEffect, useMemo, useState } from 'react'
import { getJson, type AdminVisit, type FamilyCalendarVisit, type Senior } from './api'
import { VisitDetails, type VisitDetailData } from './VisitDetails'
import { VisitForm } from './VisitForm'
import type { Role } from './api'

type CalendarEvent = VisitDetailData & {
  seniorId: string
  seniorPicture: string | null
}

const monthFormat = new Intl.DateTimeFormat('nl-BE', { month: 'long', year: 'numeric' })
const dayFormat = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const timeFormat = new Intl.DateTimeFormat('nl-BE', { hour: '2-digit', minute: '2-digit' })
const weekdays = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo']

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function eventsForAdmin(visits: AdminVisit[], seniors: Senior[]): CalendarEvent[] {
  const seniorById = new Map(seniors.map((senior) => [senior.id, senior]))
  return visits.map((visit) => {
    const senior = seniorById.get(visit.seniorId)
    return {
      id: visit.id,
      seniorId: visit.seniorId,
      seniorName: senior?.preferredName ?? 'Senior',
      seniorPicture: senior?.picture ?? null,
      scheduledAt: visit.scheduledAt,
      completed: visit.completed,
      check: visit.check,
      familyMessage: visit.familyMessage,
      momentOfWeek: visit.momentOfWeek,
      internalNote: visit.internalNote,
      meals: visit.meals,
      picture: visit.picture,
      registeredBy: visit.registeredBy,
    }
  })
}

function eventsForFamily(visits: FamilyCalendarVisit[]): CalendarEvent[] {
  return visits.map(({ id, senior, visit }) => ({
    id,
    seniorId: senior.id,
    seniorName: senior.preferredName,
    seniorPicture: senior.picture,
    scheduledAt: visit.visitedAt,
    completed: visit.completed,
    check: visit.check,
    familyMessage: visit.familyMessage,
    momentOfWeek: visit.momentOfWeek,
    internalNote: null,
    meals: visit.meals,
    picture: visit.picture,
    registeredBy: null,
  }))
}

export function CalendarView({ role }: { role: Role }) {
  const [events, setEvents] = useState<CalendarEvent[] | null>(null)
  const [editableVisits, setEditableVisits] = useState<AdminVisit[]>([])
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const [month, setMonth] = useState(() => {
    const today = new Date()
    return new Date(today.getFullYear(), today.getMonth(), 1)
  })
  const [selected, setSelected] = useState<CalendarEvent | null>(null)
  const [editingVisit, setEditingVisit] = useState<AdminVisit | null>(null)

  useEffect(() => {
    setError(null)
    setEvents(null)
    if (role === 'ADMIN') {
      Promise.all([
        getJson<AdminVisit[]>('/api/admin/visits'),
        getJson<Senior[]>('/api/admin/seniors'),
        getJson<AdminVisit[]>('/api/admin/visits/mine'),
      ])
        .then(([visits, seniors, mine]) => {
          setEvents(eventsForAdmin(visits, seniors))
          setEditableVisits(mine)
        })
        .catch((e: Error) => setError(e.message))
    } else {
      getJson<FamilyCalendarVisit[]>('/api/family/calendar')
        .then((visits) => {
          setEvents(eventsForFamily(visits))
          setEditableVisits([])
        })
        .catch((e: Error) => setError(e.message))
    }
  }, [role, version])

  const calendarDays = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const last = new Date(month.getFullYear(), month.getMonth() + 1, 0)
    const start = new Date(first)
    start.setDate(first.getDate() - ((first.getDay() + 6) % 7))
    const end = new Date(last)
    end.setDate(last.getDate() + ((7 - end.getDay()) % 7))
    const days: Date[] = []
    for (const day = new Date(start); day <= end; day.setDate(day.getDate() + 1)) {
      days.push(new Date(day))
    }
    return days
  }, [month])

  const eventsByDate = useMemo(() => {
    const grouped = new Map<string, CalendarEvent[]>()
    for (const event of events ?? []) {
      const key = dateKey(new Date(event.scheduledAt))
      grouped.set(key, [...(grouped.get(key) ?? []), event])
    }
    return grouped
  }, [events])

  if (error) return <p className="error">{error}</p>
  if (!events) return null

  const todayKey = dateKey(new Date())
  return (
    <section className="calendar-view">
      <div className="section-toolbar">
        <div className="section-toolbar__heading">
          <h1>Bezoekkalender</h1>
        </div>
      </div>
      <section className="card calendar-card" aria-label="Bezoekkalender">
        <div className="calendar-toolbar">
          <button
            type="button"
            className="calendar-nav"
            aria-label="Vorige maand"
            onClick={() => {
              setSelected(null)
              setMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))
            }}
          >
            ‹
          </button>
          <h2>{monthFormat.format(month)}</h2>
          <button
            type="button"
            className="calendar-nav"
            aria-label="Volgende maand"
            onClick={() => {
              setSelected(null)
              setMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))
            }}
          >
            ›
          </button>
          <button
            type="button"
            className="calendar-today"
            onClick={() => {
              const today = new Date()
              setSelected(null)
              setMonth(new Date(today.getFullYear(), today.getMonth(), 1))
            }}
          >
            Vandaag
          </button>
        </div>
        <div className="calendar-scroll">
          <div className="calendar-grid" role="group" aria-label={monthFormat.format(month)}>
            {weekdays.map((day) => (
              <div className="calendar-weekday" key={day}>{day}</div>
            ))}
            {calendarDays.map((day) => {
              const key = dateKey(day)
              const outsideMonth = day.getMonth() !== month.getMonth()
              return (
                <div
                  className={`calendar-day${outsideMonth ? ' calendar-day--outside' : ''}${key === todayKey ? ' calendar-day--today' : ''}`}
                  aria-label={dayFormat.format(day)}
                  key={key}
                >
                  <span className="calendar-day-number">{day.getDate()}</span>
                  <div className="calendar-day-events">
                    {(eventsByDate.get(key) ?? []).map((event) => (
                      <button
                        type="button"
                        className={`calendar-event${selected?.id === event.id ? ' is-selected' : ''}`}
                        key={event.id}
                        title={`${event.seniorName} · ${timeFormat.format(new Date(event.scheduledAt))}`}
                        aria-label={`${event.seniorName}, ${timeFormat.format(new Date(event.scheduledAt))}`}
                        onClick={() => setSelected(event)}
                      >
                        {event.seniorPicture ? (
                          <img src={event.seniorPicture} alt="" />
                        ) : (
                          <span aria-hidden="true">{event.seniorName.slice(0, 1).toUpperCase()}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        {events.length === 0 && <p className="calendar-empty">Er zijn nog geen bezoeken om te tonen.</p>}
      </section>
      {selected && (
        editingVisit ? (
          <section className="card calendar-detail visit-edit-panel">
            <VisitForm
              key={editingVisit.id}
              visit={editingVisit}
              onSaved={() => {
                setEditingVisit(null)
                setSelected(null)
                setVersion((current) => current + 1)
              }}
            />
          </section>
        ) : (
          <VisitDetails
            visit={selected}
            className="calendar-detail"
            onEdit={role === 'ADMIN' && editableVisits.some((visit) => visit.id === selected.id)
              ? () => {
                  const visit = editableVisits.find((candidate) => candidate.id === selected.id)
                  if (visit) setEditingVisit(visit)
                }
              : undefined}
            onClose={role === 'FAMILY' || !editableVisits.some((visit) => visit.id === selected.id)
              ? () => setSelected(null)
              : undefined}
          />
        )
      )}
    </section>
  )
}
