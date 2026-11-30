package net.persgroep.maisonyvonne.presentation.api.account

import net.persgroep.maisonyvonne.application.domain.account.FamilyLink
import java.util.UUID

data class FamilyLinkDTO(val seniorId: UUID, val relationLabel: String?) {
    companion object {
        fun from(link: FamilyLink) = FamilyLinkDTO(seniorId = link.seniorId, relationLabel = link.relationLabel)
    }
}
