package net.persgroep.maisonyvonne.presentation.api.visit

import net.persgroep.maisonyvonne.application.domain.visit.Meal
import net.persgroep.maisonyvonne.application.domain.visit.MealSlot

data class MealRequest(val slot: MealSlot, val dishName: String, val storageInfo: String) {
    fun toMeal() = Meal(slot = slot, dishName = dishName.trim(), storageInfo = storageInfo.trim())
}
