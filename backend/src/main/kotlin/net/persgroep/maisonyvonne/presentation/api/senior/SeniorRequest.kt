package net.persgroep.maisonyvonne.presentation.api.senior

import net.persgroep.maisonyvonne.application.command.CreateSeniorCommand
import net.persgroep.maisonyvonne.application.command.UpdateSeniorCommand
import net.persgroep.maisonyvonne.application.domain.senior.SeniorAddress
import java.util.UUID

data class SeniorRequest(
    val preferredName: String?,
    val fullName: String,
    val picture: String? = null,
    val address: SeniorAddressRequest? = null,
) {
    fun toCreateSeniorCommand() =
        CreateSeniorCommand(
            preferredName = preferredName?.trim(),
            fullName = fullName.trim(),
            picture = picture,
            address = address(),
        )

    fun toUpdateSeniorCommand(seniorId: UUID) =
        UpdateSeniorCommand(
            seniorId = seniorId,
            preferredName = preferredName?.trim(),
            fullName = fullName.trim(),
            picture = picture,
            address = address(),
        )

    private fun address() = address?.let {
        SeniorAddress.normalized(it.street, it.houseNumber, it.box, it.postalCode, it.municipality)
    }
}

data class SeniorAddressRequest(
    val street: String?,
    val houseNumber: String?,
    val box: String?,
    val postalCode: String?,
    val municipality: String?,
)
