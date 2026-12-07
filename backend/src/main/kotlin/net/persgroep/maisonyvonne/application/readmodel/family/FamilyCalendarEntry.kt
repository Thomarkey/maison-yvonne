package net.persgroep.maisonyvonne.application.readmodel.family

import net.persgroep.maisonyvonne.application.domain.senior.Senior
import net.persgroep.maisonyvonne.application.domain.visit.Visit

data class FamilyCalendarEntry(val senior: Senior, val visit: Visit)
