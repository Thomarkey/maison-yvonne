package net.persgroep.maisonyvonne.infrastructure.adapter.out.mongo

import net.persgroep.maisonyvonne.application.domain.visit.Visit
import net.persgroep.maisonyvonne.application.port.out.FamilyDashboardRepository
import net.persgroep.maisonyvonne.application.readmodel.family.FamilyCalendarEntry
import net.persgroep.maisonyvonne.application.readmodel.family.FamilyDashboardEntry
import org.springframework.data.domain.Sort
import org.springframework.data.mongodb.core.MongoTemplate
import org.springframework.data.mongodb.core.query.Criteria.where
import org.springframework.data.mongodb.core.query.Query
import org.springframework.data.mongodb.core.query.Query.query
import org.springframework.stereotype.Repository
import java.util.UUID

@Repository
class MongoFamilyDashboardRepository(private val mongo: MongoTemplate) : FamilyDashboardRepository {

    override fun dashboardFor(userId: UUID): List<FamilyDashboardEntry> {
        val links = mongo.findById(userId.toString(), AccountDocument::class.java)?.links.orEmpty()
        if (links.isEmpty()) return emptyList()

        val seniorIds = links.map { it.seniorId }.toSet()
        val seniors = mongo.find(query(where("_id").`in`(seniorIds)), SeniorDocument::class.java)
            .associateBy { it.id }
        val latestVisits = latestPublishedVisits(seniorIds)

        return links.mapNotNull { link ->
            seniors[link.seniorId]?.let { senior ->
                FamilyDashboardEntry(
                    senior = senior.toDomain(),
                    relationLabel = link.relationLabel,
                    latestVisit = latestVisits[link.seniorId],
                )
            }
        }.sortedBy { it.senior.preferredName }
    }

    override fun calendarFor(userId: UUID): List<FamilyCalendarEntry> {
        val links = mongo.findById(userId.toString(), AccountDocument::class.java)?.links.orEmpty()
        if (links.isEmpty()) return emptyList()

        val seniorIds = links.map { it.seniorId }.toSet()
        val seniors = mongo.find(query(where("_id").`in`(seniorIds)), SeniorDocument::class.java)
            .associateBy { it.id }
        return mongo.find(
            Query(where("seniorId").`in`(seniorIds).and("publishedAt").ne(null))
                .with(Sort.by(Sort.Direction.ASC, "scheduledAt")),
            VisitDocument::class.java,
        ).mapNotNull { document ->
            val senior = seniors[document.seniorId] ?: return@mapNotNull null
            FamilyCalendarEntry(senior.toDomain(), document.toFamilyVisit())
        }
    }

    /**
     * Only the seniors from the caller's own links, and only published visits: a family
     * member cannot reach an unlinked senior or a draft, whatever the request asks for.
     */
    private fun latestPublishedVisits(seniorIds: Set<String>): Map<String, Visit> =
        mongo.find(
            Query(where("seniorId").`in`(seniorIds).and("publishedAt").ne(null))
                .with(Sort.by(Sort.Direction.DESC, "scheduledAt")),
            VisitDocument::class.java,
        )
            .groupBy { it.seniorId }
            .mapValues { (_, visits) -> visits.first().toFamilyVisit() }
}
