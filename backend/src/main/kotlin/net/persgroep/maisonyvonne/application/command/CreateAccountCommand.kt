package net.persgroep.maisonyvonne.application.command

import net.persgroep.maisonyvonne.application.domain.account.FamilyLink
import net.persgroep.maisonyvonne.application.domain.account.UserRole

/** [link] is only kept for [UserRole.FAMILY]; admins see every senior. */
data class CreateAccountCommand(
    val email: String,
    val displayName: String,
    val role: UserRole,
    val password: String,
    val link: FamilyLink?,
    val phoneNumber: String? = null,
)
