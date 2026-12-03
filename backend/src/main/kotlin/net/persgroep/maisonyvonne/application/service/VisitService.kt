package net.persgroep.maisonyvonne.application.service

import net.persgroep.maisonyvonne.application.command.RegisterVisitCommand
import net.persgroep.maisonyvonne.application.command.UpdateVisitCommand
import net.persgroep.maisonyvonne.application.domain.visit.MealSlot
import net.persgroep.maisonyvonne.application.domain.visit.NotYourVisitException
import net.persgroep.maisonyvonne.application.domain.visit.Visit
import net.persgroep.maisonyvonne.application.domain.visit.YvonneCheck
import net.persgroep.maisonyvonne.application.port.out.AccountRepository
import net.persgroep.maisonyvonne.application.port.out.SeniorRepository
import net.persgroep.maisonyvonne.application.port.out.VisitRepository
import net.persgroep.maisonyvonne.application.readmodel.visit.VisitWithCreatorName
import org.springframework.stereotype.Service
import java.time.Clock
import java.util.UUID

@Service
class VisitService(
    private val visits: VisitRepository,
    private val seniors: SeniorRepository,
    private val accounts: AccountRepository,
    private val clock: Clock,
) {

    /**
     * The admin form posts once and the visit goes live immediately: for the pilot
     * there is no draft step. A visit only becomes visible to family once published.
     */
    fun registerAndPublish(command: RegisterVisitCommand): Visit {
        return validated(
            Visit(
                id = UUID.randomUUID(),
                seniorId = command.seniorId,
                scheduledAt = command.scheduledAt,
                completed = command.completed,
                check = command.check,
                familyMessage = command.familyMessage,
                momentOfWeek = command.momentOfWeek?.takeIf { it.isNotBlank() },
                internalNote = command.internalNote?.takeIf { it.isNotBlank() },
                meals = command.meals,
                nextVisitAt = command.nextVisitAt,
                createdBy = command.registeredBy,
                publishedAt = null,
                picture = command.picture,
            ),
        )
            .publish(clock.instant())
            .also { visits.add(it) }
    }

    /** Only whoever registered a visit may correct it; who that was and when it went live stay as they were. */
    fun update(command: UpdateVisitCommand): Visit {
        val existing = visits.find(command.visitId) ?: throw NoSuchElementException("unknown visit ${command.visitId}")
        if (existing.createdBy != command.editedBy) throw NotYourVisitException(command.visitId)
        return validated(
            Visit(
                id = existing.id,
                seniorId = command.seniorId,
                scheduledAt = command.scheduledAt,
                completed = command.completed,
                check = command.check,
                familyMessage = command.familyMessage,
                momentOfWeek = command.momentOfWeek?.takeIf { it.isNotBlank() },
                internalNote = command.internalNote?.takeIf { it.isNotBlank() },
                meals = command.meals,
                nextVisitAt = command.nextVisitAt,
                createdBy = existing.createdBy,
                publishedAt = existing.publishedAt,
                picture = command.picture,
            ),
        )
            .also { visits.replace(it) }
    }

    private fun validated(visit: Visit): Visit {
        requireNotNull(seniors.find(visit.seniorId)) { "unknown senior ${visit.seniorId}" }
        ImageDataUrlValidator.validate(visit.picture)
        require(visit.check != YvonneCheck.ATTENTION || !visit.internalNote.isNullOrBlank()) {
            "an attention point needs a short internal note"
        }
        require(!visit.completed || visit.meals.map { it.slot }.toSet() == MealSlot.entries.toSet()) {
            "a completed visit carries all three meals"
        }
        return visit
    }

    fun visits() = withCreatorNames(visits.findAll())

    fun visitsBy(userId: UUID) = withCreatorNames(visits.findByCreatedBy(userId))

    private fun withCreatorNames(visits: List<Visit>): List<VisitWithCreatorName> {
        val names = accounts.displayNames(visits.map { it.createdBy }.toSet())
        return visits.map { VisitWithCreatorName(it, names[it.createdBy]) }
    }

    fun recentDishNames() = visits.recentDishNames(limit = 50)
}
