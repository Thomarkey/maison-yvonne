package net.persgroep.maisonyvonne.infrastructure.adapter.out.security

import net.persgroep.maisonyvonne.application.port.out.PasswordHasher
import org.springframework.security.crypto.password.PasswordEncoder
import org.springframework.stereotype.Component

@Component
class PasswordHasher(private val encoder: PasswordEncoder) : PasswordHasher {
    override fun hash(password: String): String =
        checkNotNull(encoder.encode(password)) { "encoder returned no hash" }

    override fun matches(password: String, hash: String): Boolean = encoder.matches(password, hash)
}
