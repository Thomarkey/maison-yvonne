package net.persgroep.maisonyvonne.presentation.api.visit

import net.persgroep.maisonyvonne.application.domain.visit.Visit
import net.persgroep.maisonyvonne.application.domain.visit.YvonneCheck
import net.persgroep.maisonyvonne.application.readmodel.visit.VisitWithCreatorName
import java.time.Instant
import java.util.UUID

/** What admins see in their visit overview, internal note included. */
data class AdminVisitDTO(
    val id: UUID,
    val seniorId: UUID,
    val scheduledAt: Instant,
    val completed: Boolean,
    val check: YvonneCheck,
    val familyMessage: String,
    val momentOfWeek: String?,
    val internalNote: String?,
    val meals: List<MealDTO>,
    val nextVisitAt: Instant?,
    val publishedAt: Instant?,
    val picture: String?,
    val registeredBy: String?,
) {
    companion object {
        fun from(withCreatorName: VisitWithCreatorName) =
            from(withCreatorName.visit, withCreatorName.creatorName)

        fun from(visit: Visit, registeredBy: String?) = AdminVisitDTO(
            id = visit.id,
            seniorId = visit.seniorId,
            scheduledAt = visit.scheduledAt,
            completed = visit.completed,
            check = visit.check,
            familyMessage = visit.familyMessage,
            momentOfWeek = visit.momentOfWeek,
            internalNote = visit.internalNote,
            meals = visit.meals.map { MealDTO.from(it) },
            nextVisitAt = visit.nextVisitAt,
            publishedAt = visit.publishedAt,
            picture = visit.picture,
            registeredBy = registeredBy,
        )
    }
}
