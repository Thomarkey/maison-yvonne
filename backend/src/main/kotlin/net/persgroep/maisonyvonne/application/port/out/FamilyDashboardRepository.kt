package net.persgroep.maisonyvonne.application.port.out

import net.persgroep.maisonyvonne.application.readmodel.family.FamilyDashboardEntry
import net.persgroep.maisonyvonne.application.readmodel.family.FamilyCalendarEntry
import java.util.UUID

interface FamilyDashboardRepository {
    /**
     * The seniors [userId] is linked to, each with their latest published visit.
     * The link is part of the query: there is no way to ask for a senior you are
     * not linked to, and unpublished visits are never returned.
     */
    fun dashboardFor(userId: UUID): List<FamilyDashboardEntry>

    /** All published visits for seniors [userId] is linked to. */
    fun calendarFor(userId: UUID): List<FamilyCalendarEntry>
}
