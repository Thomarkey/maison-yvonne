package net.persgroep.maisonyvonne.presentation.api.visit

import net.persgroep.maisonyvonne.application.domain.visit.Visit
import java.time.Instant
import java.util.UUID

data class PublishedVisitDTO(val id: UUID, val publishedAt: Instant?) {
    companion object {
        fun from(visit: Visit) = PublishedVisitDTO(id = visit.id, publishedAt = visit.publishedAt)
    }
}
