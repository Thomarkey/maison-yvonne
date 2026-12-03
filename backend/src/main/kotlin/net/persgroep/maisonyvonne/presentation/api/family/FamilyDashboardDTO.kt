package net.persgroep.maisonyvonne.presentation.api.family

import net.persgroep.maisonyvonne.application.readmodel.family.FamilyDashboardEntry

data class FamilyDashboardDTO(
    val senior: FamilySeniorDTO,
    val relationLabel: String?,
    val lastVisit: FamilyVisitDTO?,
) {
    companion object {
        fun from(update: FamilyDashboardEntry) = FamilyDashboardDTO(
            senior = FamilySeniorDTO(
                id = update.senior.id,
                preferredName = update.senior.preferredName,
                picture = update.senior.picture,
            ),
            relationLabel = update.relationLabel,
            lastVisit = update.latestVisit?.let { FamilyVisitDTO.from(it) },
        )
    }
}

data class FamilySeniorDTO(val id: java.util.UUID, val preferredName: String, val picture: String?)
