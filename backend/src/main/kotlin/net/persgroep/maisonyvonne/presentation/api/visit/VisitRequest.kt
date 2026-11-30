package net.persgroep.maisonyvonne.presentation.api.visit

import net.persgroep.maisonyvonne.application.command.RegisterVisitCommand
import net.persgroep.maisonyvonne.application.command.UpdateVisitCommand
import net.persgroep.maisonyvonne.application.domain.visit.YvonneCheck
import java.time.Instant
import java.util.UUID

/** The visit form's body, for registering a visit as well as for editing one. */
data class VisitRequest(
    val seniorId: UUID,
    val scheduledAt: Instant,
    val completed: Boolean,
    val check: YvonneCheck,
    val familyMessage: String,
    val momentOfWeek: String?,
    val internalNote: String?,
    val meals: List<MealRequest>,
    val nextVisitAt: Instant?,
    val picture: String? = null,
) {
    /** [registeredBy] comes from the principal, never from the request body. */
    fun toRegisterVisitCommand(registeredBy: UUID) =
        RegisterVisitCommand(
            seniorId = seniorId,
            scheduledAt = scheduledAt,
            completed = completed,
            check = check,
            familyMessage = familyMessage.trim(),
            momentOfWeek = momentOfWeek?.trim(),
            internalNote = internalNote?.trim(),
            meals = meals.map { it.toMeal() },
            nextVisitAt = nextVisitAt,
            registeredBy = registeredBy,
            picture = picture,
        )

    /** [editedBy] comes from the principal, never from the request body. */
    fun toUpdateVisitCommand(visitId: UUID, editedBy: UUID) =
        UpdateVisitCommand(
            visitId = visitId,
            seniorId = seniorId,
            scheduledAt = scheduledAt,
            completed = completed,
            check = check,
            familyMessage = familyMessage.trim(),
            momentOfWeek = momentOfWeek?.trim(),
            internalNote = internalNote?.trim(),
            meals = meals.map { it.toMeal() },
            nextVisitAt = nextVisitAt,
            editedBy = editedBy,
            picture = picture,
        )
}
