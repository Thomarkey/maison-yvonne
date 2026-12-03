package net.persgroep.maisonyvonne.presentation.api.senior

import net.persgroep.maisonyvonne.application.domain.senior.Senior
import net.persgroep.maisonyvonne.application.domain.senior.SeniorAddress
import java.util.UUID

data class SeniorDTO(
    val id: UUID,
    val preferredName: String,
    val fullName: String,
    val picture: String?,
    val address: SeniorAddress?,
) {
    companion object {
        fun from(senior: Senior) = SeniorDTO(
            id = senior.id,
            preferredName = senior.preferredName,
            fullName = senior.fullName,
            picture = senior.picture,
            address = senior.address,
        )
    }
}
