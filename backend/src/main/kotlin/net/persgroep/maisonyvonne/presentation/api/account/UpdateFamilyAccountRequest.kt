package net.persgroep.maisonyvonne.presentation.api.account

import net.persgroep.maisonyvonne.application.command.UpdateFamilyAccountCommand
import net.persgroep.maisonyvonne.application.domain.account.FamilyLink
import java.util.UUID

data class UpdateFamilyAccountRequest(
    val email: String,
    val displayName: String,
    val phoneNumber: String?,
    val seniorId: UUID,
    val relationLabel: String?,
) {
    fun toCommand(accountId: UUID) = UpdateFamilyAccountCommand(
        accountId = accountId,
        email = email.trim(),
        displayName = displayName.trim(),
        phoneNumber = phoneNumber?.trim()?.ifBlank { null },
        link = FamilyLink(seniorId, relationLabel?.trim()?.ifBlank { null }),
    )
}
