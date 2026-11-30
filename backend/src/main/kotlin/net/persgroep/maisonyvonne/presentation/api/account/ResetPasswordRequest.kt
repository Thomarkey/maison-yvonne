package net.persgroep.maisonyvonne.presentation.api.account

import net.persgroep.maisonyvonne.application.command.ResetPasswordCommand
import java.util.UUID

data class ResetPasswordRequest(val newPassword: String) {
    fun toResetPasswordCommand(accountId: UUID) = ResetPasswordCommand(accountId = accountId, newPassword = newPassword)
}
