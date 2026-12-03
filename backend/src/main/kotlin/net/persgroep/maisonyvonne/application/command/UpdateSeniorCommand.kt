package net.persgroep.maisonyvonne.application.command

import java.util.UUID
import net.persgroep.maisonyvonne.application.domain.senior.SeniorAddress

data class UpdateSeniorCommand(
    val seniorId: UUID,
    val preferredName: String?,
    val fullName: String,
    val picture: String? = null,
    val address: SeniorAddress? = null,
)
