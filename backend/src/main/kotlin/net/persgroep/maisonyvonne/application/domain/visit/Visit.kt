package net.persgroep.maisonyvonne.application.domain.visit

import java.time.Instant
import java.util.UUID

data class Visit(
    val id: UUID,
    val seniorId: UUID,
    val scheduledAt: Instant,
    val completed: Boolean,
    val check: YvonneCheck,
    val familyMessage: String,
    val momentOfWeek: String?,
    /** Factual note for admin only — never exposed to family. */
    val internalNote: String?,
    val meals: List<Meal>,
    val nextVisitAt: Instant?,
    val createdBy: UUID,
    val publishedAt: Instant? = null,
    val picture: String? = null,
) {
    init {
        require(familyMessage.isNotBlank()) { "a visit needs an update for the family" }
    }

    fun publish(at: Instant) = copy(publishedAt = at)
}
