package net.persgroep.maisonyvonne.presentation.api.account

import net.persgroep.maisonyvonne.application.command.CreateAccountCommand
import net.persgroep.maisonyvonne.application.domain.account.FamilyLink
import net.persgroep.maisonyvonne.application.domain.account.UserRole
import java.util.UUID

data class CreateAccountRequest(
    val email: String,
    val displayName: String,
    val role: UserRole,
    val password: String,
    /** Family accounts only: the senior they may follow. */
    val seniorId: UUID?,
    val relationLabel: String?,
    val phoneNumber: String? = null,
) {
    fun toCreateAccountCommand() = CreateAccountCommand(
        email = email.trim(),
        displayName = displayName.trim(),
        role = role,
        password = password,
        link = seniorId?.let { FamilyLink(it, relationLabel?.trim()?.ifBlank { null }) },
        phoneNumber = phoneNumber?.trim()?.ifBlank { null },
    )
}
