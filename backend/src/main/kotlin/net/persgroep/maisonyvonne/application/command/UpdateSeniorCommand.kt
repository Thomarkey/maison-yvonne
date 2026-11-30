package net.persgroep.maisonyvonne.application.command

import java.util.UUID

data class UpdateSeniorCommand(val seniorId: UUID, val preferredName: String?, val fullName: String)
