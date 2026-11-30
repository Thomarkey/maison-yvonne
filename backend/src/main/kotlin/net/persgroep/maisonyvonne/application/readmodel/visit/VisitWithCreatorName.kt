package net.persgroep.maisonyvonne.application.readmodel.visit

import net.persgroep.maisonyvonne.application.domain.visit.Visit

/** Admin-list data: the visit plus the creator's current display name, if the account still exists. */
data class VisitWithCreatorName(
    val visit: Visit,
    val creatorName: String?,
)
