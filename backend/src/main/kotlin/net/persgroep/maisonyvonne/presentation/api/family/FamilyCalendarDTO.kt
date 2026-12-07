package net.persgroep.maisonyvonne.presentation.api.family

import net.persgroep.maisonyvonne.application.readmodel.family.FamilyCalendarEntry
import java.util.UUID

data class FamilyCalendarDTO(
    val id: UUID,
    val senior: FamilySeniorDTO,
    val visit: FamilyVisitDTO,
) {
    companion object {
        fun from(entry: FamilyCalendarEntry) = FamilyCalendarDTO(
            id = entry.visit.id,
            senior = FamilySeniorDTO(
                id = entry.senior.id,
                preferredName = entry.senior.preferredName,
                picture = entry.senior.picture,
            ),
            visit = FamilyVisitDTO.from(entry.visit),
        )
    }
}
