package net.persgroep.maisonyvonne.application.domain.senior

data class SeniorAddress(
    val street: String?,
    val houseNumber: String?,
    val box: String?,
    val postalCode: String?,
    val municipality: String?,
) {
    val isEmpty: Boolean
        get() = listOf(street, houseNumber, box, postalCode, municipality).all { it.isNullOrBlank() }

    companion object {
        fun normalized(
            street: String?,
            houseNumber: String?,
            box: String?,
            postalCode: String?,
            municipality: String?,
        ): SeniorAddress? {
            val address = SeniorAddress(
                street = street?.trim()?.takeIf(String::isNotEmpty),
                houseNumber = houseNumber?.trim()?.takeIf(String::isNotEmpty),
                box = box?.trim()?.takeIf(String::isNotEmpty),
                postalCode = postalCode?.trim()?.takeIf(String::isNotEmpty),
                municipality = municipality?.trim()?.takeIf(String::isNotEmpty),
            )
            require(address.postalCode == null || address.postalCode.matches(Regex("\\d{4}"))) {
                "Belgian postal codes must contain four digits"
            }
            return address.takeUnless(SeniorAddress::isEmpty)
        }
    }
}
