package net.persgroep.maisonyvonne.presentation.api.session

import net.persgroep.maisonyvonne.application.command.ChangePasswordCommand
import java.util.UUID

data class ChangePasswordRequest(val currentPassword: String, val newPassword: String) {
    fun toChangePasswordCommand(accountId: UUID) =
        ChangePasswordCommand(accountId = accountId, currentPassword = currentPassword, newPassword = newPassword)
}
