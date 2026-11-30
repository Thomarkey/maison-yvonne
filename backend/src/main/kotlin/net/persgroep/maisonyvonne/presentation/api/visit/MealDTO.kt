package net.persgroep.maisonyvonne.presentation.api.visit

import net.persgroep.maisonyvonne.application.domain.visit.Meal
import net.persgroep.maisonyvonne.application.domain.visit.MealSlot

data class MealDTO(val slot: MealSlot, val label: String, val dishName: String, val storageInfo: String) {
    companion object {
        fun from(meal: Meal) = MealDTO(
            slot = meal.slot,
            label = meal.slot.label,
            dishName = meal.dishName,
            storageInfo = meal.storageInfo,
        )
    }
}
