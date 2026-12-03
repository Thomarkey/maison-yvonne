package net.persgroep.maisonyvonne.application.command

import net.persgroep.maisonyvonne.application.domain.account.FamilyLink
import java.util.UUID

data class UpdateFamilyAccountCommand(
    val accountId: UUID,
    val email: String,
    val displayName: String,
    val phoneNumber: String?,
    val link: FamilyLink,
)
