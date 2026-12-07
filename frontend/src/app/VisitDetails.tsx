import type { Meal } from './api'
import { EditActionButton } from './EditActionButton'

export type VisitDetailData = {
  id: string
  seniorName: string
  scheduledAt: string
  completed: boolean
  check: 'ALL_AS_USUAL' | 'ATTENTION'
  familyMessage: string
  momentOfWeek: string | null
  internalNote: string | null
  meals: Meal[]
  picture: string | null
  registeredBy: string | null
}

const dayFormat = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const timeFormat = new Intl.DateTimeFormat('nl-BE', { hour: '2-digit', minute: '2-digit' })

export function VisitDetails({
  visit,
  className = '',
  onClose,
  onEdit,
}: {
  visit: VisitDetailData
  className?: string
  onClose?: () => void
  onEdit?: () => void
}) {
  return (
    <section className={`card visit-details ${className}`} aria-live="polite">
      <div className="calendar-detail-heading">
        <div>
          <p className="eyebrow">Bezoekdetails</p>
          <h2>{visit.seniorName}</h2>
          <p className="calendar-detail-date">
            {dayFormat.format(new Date(visit.scheduledAt))} om {timeFormat.format(new Date(visit.scheduledAt))}
          </p>
        </div>
        {onEdit ? (
          <EditActionButton label="Bewerken" onClick={onEdit} />
        ) : onClose ? (
          <button type="button" className="linkish" onClick={onClose}>Sluiten</button>
        ) : null}
      </div>
      <p className={`calendar-visit-status${visit.completed ? ' is-completed' : ''}`}>
        {visit.completed ? 'Bezoek voltooid' : 'Bezoek nog niet voltooid'}
      </p>
      {visit.check === 'ATTENTION' && (
        <p className="check check--attention">Aandachtspunt — we nemen contact op</p>
      )}
      {visit.internalNote && (
        <div className="visit-internal-note">
          <strong>Aandachtspunt voor Maison Yvonne</strong>
          <p>{visit.internalNote}</p>
        </div>
      )}
      <div className="calendar-family-update">
        <p className="calendar-family-update__label">Update voor de familie</p>
        <p className="message">{visit.familyMessage}</p>
      </div>
      {visit.momentOfWeek && (
        <>
          <p className="eyebrow">Moment van de week</p>
          <p>{visit.momentOfWeek}</p>
        </>
      )}
      {visit.picture && (
        <img className="visit-picture" src={visit.picture} alt={`Foto van het bezoek bij ${visit.seniorName}`} />
      )}
      {visit.meals.length > 0 && (
        <>
          <p className="eyebrow">Maaltijden</p>
          <ul className="meals">
            {visit.meals.map((meal) => (
              <li className="calendar-meal-item" key={meal.slot}>
                <span className="calendar-meal-label">{meal.label}</span>
                <span className="calendar-meal-details">
                  {meal.dishName && <strong>{meal.dishName}</strong>}
                  <em>{meal.storageInfo}</em>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {visit.registeredBy && (
        <p className="calendar-registered-by">Geregistreerd door {visit.registeredBy}</p>
      )}
    </section>
  )
}
