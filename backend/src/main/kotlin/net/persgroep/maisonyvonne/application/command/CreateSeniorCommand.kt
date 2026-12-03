package net.persgroep.maisonyvonne.application.command

import net.persgroep.maisonyvonne.application.domain.senior.SeniorAddress

data class CreateSeniorCommand(
    val preferredName: String?,
    val fullName: String,
    val picture: String? = null,
    val address: SeniorAddress? = null,
)
