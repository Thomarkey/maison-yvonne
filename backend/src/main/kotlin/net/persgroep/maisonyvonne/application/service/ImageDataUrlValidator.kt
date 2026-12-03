package net.persgroep.maisonyvonne.application.service

import java.util.Base64

object ImageDataUrlValidator {
    private const val MAX_PICTURE_BYTES = 5 * 1024 * 1024
    private const val MAX_ENCODED_PICTURE_LENGTH = ((MAX_PICTURE_BYTES + 2) / 3) * 4
    private val PICTURE_PATTERN = Regex("""data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/]*={0,2})""")
    private val PNG_SIGNATURE = listOf(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a).map { it.toByte() }

    fun validate(picture: String?) {
        if (picture == null) return

        val match = PICTURE_PATTERN.matchEntire(picture)
            ?: throw IllegalArgumentException("picture must be a JPEG, PNG, or WebP image")
        require(match.groupValues[2].length <= MAX_ENCODED_PICTURE_LENGTH) { "picture must be no larger than 5 MB" }
        val bytes = try {
            Base64.getDecoder().decode(match.groupValues[2])
        } catch (e: IllegalArgumentException) {
            throw IllegalArgumentException("picture is not valid base64", e)
        }
        require(bytes.size <= MAX_PICTURE_BYTES) { "picture must be no larger than 5 MB" }

        val validSignature = when (match.groupValues[1]) {
            "jpeg" -> bytes.size >= 3 && bytes[0] == 0xff.toByte() && bytes[1] == 0xd8.toByte() && bytes[2] == 0xff.toByte()
            "png" -> bytes.size >= 8 && bytes.take(8) == PNG_SIGNATURE
            "webp" -> bytes.size >= 12 &&
                bytes.copyOfRange(0, 4).contentEquals("RIFF".toByteArray()) &&
                bytes.copyOfRange(8, 12).contentEquals("WEBP".toByteArray())
            else -> false
        }
        require(validSignature) { "picture content does not match its image type" }
    }
}
