package net.persgroep.maisonyvonne.presentation.api.senior

import net.persgroep.maisonyvonne.application.domain.senior.Senior
import java.util.UUID

data class SeniorDTO(val id: UUID, val preferredName: String, val fullName: String) {
    companion object {
        fun from(senior: Senior) = SeniorDTO(
            id = senior.id,
            preferredName = senior.preferredName,
            fullName = senior.fullName,
        )
    }
}
