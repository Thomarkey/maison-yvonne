package net.persgroep.maisonyvonne.application.service

import net.persgroep.maisonyvonne.application.port.out.FamilyDashboardRepository
import net.persgroep.maisonyvonne.application.readmodel.family.FamilyCalendarEntry
import net.persgroep.maisonyvonne.application.readmodel.family.FamilyDashboardEntry
import org.springframework.stereotype.Service
import java.util.UUID

@Service
class FamilyService(private val dashboards: FamilyDashboardRepository) {

    /**
     * [userId] comes from the authenticated principal, never from the request, so a
     * family member can only ever read the seniors they are linked to.
     */
    fun dashboardFor(userId: UUID): List<FamilyDashboardEntry> = dashboards.dashboardFor(userId)

    fun calendarFor(userId: UUID): List<FamilyCalendarEntry> = dashboards.calendarFor(userId)
}
