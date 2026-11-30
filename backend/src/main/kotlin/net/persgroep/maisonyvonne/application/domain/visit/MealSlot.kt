package net.persgroep.maisonyvonne.application.domain.visit

enum class MealSlot(val slot: Int, val label: String) {
    FIRST(1, "Eerst van genieten"),
    SECOND(2, "Daarna"),
    LAST(3, "Bewaar mij voor het laatst"),
    ;

    companion object {
        fun from(slot: Int) = entries.first { it.slot == slot }
    }
}
