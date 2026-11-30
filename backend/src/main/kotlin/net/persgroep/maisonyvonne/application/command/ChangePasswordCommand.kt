package net.persgroep.maisonyvonne.application.command

import java.util.UUID

data class ChangePasswordCommand(val accountId: UUID, val currentPassword: String, val newPassword: String)
