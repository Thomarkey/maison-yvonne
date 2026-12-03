package net.persgroep.maisonyvonne.presentation.api.account

import net.persgroep.maisonyvonne.application.domain.account.Account
import net.persgroep.maisonyvonne.application.domain.account.UserRole
import java.util.UUID

data class AccountDTO(
    val id: UUID,
    val email: String,
    val displayName: String,
    val role: UserRole,
    val links: List<FamilyLinkDTO>,
    val phoneNumber: String?,
) {
    companion object {
        fun from(account: Account) = AccountDTO(
            id = account.id,
            email = account.email,
            displayName = account.displayName,
            role = account.role,
            links = account.links.map { FamilyLinkDTO.from(it) },
            phoneNumber = account.phoneNumber,
        )
    }
}
