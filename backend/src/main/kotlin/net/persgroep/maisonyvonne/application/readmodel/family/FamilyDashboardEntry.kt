package net.persgroep.maisonyvonne.application.readmodel.family

import net.persgroep.maisonyvonne.application.domain.senior.Senior
import net.persgroep.maisonyvonne.application.domain.visit.Visit

/**
 * One linked senior and their latest published visit for the family dashboard.
 * [latestVisit] is null before the first visit is published.
 */
data class FamilyDashboardEntry(
    val senior: Senior,
    val relationLabel: String?,
    val latestVisit: Visit?,
)
