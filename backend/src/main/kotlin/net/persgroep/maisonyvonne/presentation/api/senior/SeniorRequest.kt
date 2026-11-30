package net.persgroep.maisonyvonne.presentation.api.senior

import net.persgroep.maisonyvonne.application.command.CreateSeniorCommand
import net.persgroep.maisonyvonne.application.command.UpdateSeniorCommand
import java.util.UUID

data class SeniorRequest(val preferredName: String?, val fullName: String) {
    fun toCreateSeniorCommand() =
        CreateSeniorCommand(preferredName = preferredName?.trim(), fullName = fullName.trim())

    fun toUpdateSeniorCommand(seniorId: UUID) =
        UpdateSeniorCommand(seniorId = seniorId, preferredName = preferredName?.trim(), fullName = fullName.trim())
}
