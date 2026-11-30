package net.persgroep.maisonyvonne.presentation.api.family

import net.persgroep.maisonyvonne.application.readmodel.family.FamilyDashboardEntry
import net.persgroep.maisonyvonne.presentation.api.senior.SeniorDTO

data class FamilyDashboardDTO(
    val senior: SeniorDTO,
    val relationLabel: String?,
    val lastVisit: FamilyVisitDTO?,
) {
    companion object {
        fun from(update: FamilyDashboardEntry) = FamilyDashboardDTO(
            senior = SeniorDTO.from(update.senior),
            relationLabel = update.relationLabel,
            lastVisit = update.latestVisit?.let { FamilyVisitDTO.from(it) },
        )
    }
}
