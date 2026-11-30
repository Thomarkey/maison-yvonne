package net.persgroep.maisonyvonne.presentation.api.session

import net.persgroep.maisonyvonne.application.domain.account.UserRole

data class SessionDTO(val displayName: String, val email: String, val role: UserRole)
