package net.persgroep.maisonyvonne.presentation.api.family

import net.persgroep.maisonyvonne.application.domain.visit.Visit
import net.persgroep.maisonyvonne.application.domain.visit.YvonneCheck
import net.persgroep.maisonyvonne.presentation.api.visit.MealDTO
import java.time.Instant

/** What family receives. There is no field for the internal note — by design. */
data class FamilyVisitDTO(
    val visitedAt: Instant,
    val completed: Boolean,
    val check: YvonneCheck,
    val familyMessage: String,
    val momentOfWeek: String?,
    val meals: List<MealDTO>,
    val nextVisitAt: Instant?,
    val picture: String?,
) {
    companion object {
        fun from(visit: Visit) = FamilyVisitDTO(
            visitedAt = visit.scheduledAt,
            completed = visit.completed,
            check = visit.check,
            familyMessage = visit.familyMessage,
            momentOfWeek = visit.momentOfWeek,
            meals = visit.meals.map { MealDTO.from(it) },
            nextVisitAt = visit.nextVisitAt,
            picture = visit.picture,
        )
    }
}
