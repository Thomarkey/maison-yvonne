package net.persgroep.maisonyvonne.application.command

import java.util.UUID

/** An admin sets a new starting password for someone who forgot theirs. */
data class ResetPasswordCommand(val accountId: UUID, val newPassword: String)
