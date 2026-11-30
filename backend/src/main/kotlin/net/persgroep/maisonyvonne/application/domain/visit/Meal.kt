package net.persgroep.maisonyvonne.application.domain.visit

data class Meal(
    val slot: MealSlot,
    val dishName: String,
    val storageInfo: String,
)
