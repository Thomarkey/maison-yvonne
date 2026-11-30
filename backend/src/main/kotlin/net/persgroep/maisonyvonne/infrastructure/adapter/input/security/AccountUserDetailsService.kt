package net.persgroep.maisonyvonne.infrastructure.adapter.input.security

import net.persgroep.maisonyvonne.application.port.out.AccountRepository
import net.persgroep.maisonyvonne.infrastructure.config.security.MaisonYvonnePrincipal
import org.springframework.security.core.userdetails.UserDetails
import org.springframework.security.core.userdetails.UserDetailsService
import org.springframework.security.core.userdetails.UsernameNotFoundException
import org.springframework.stereotype.Service

@Service
class AccountUserDetailsService(private val accounts: AccountRepository) : UserDetailsService {

    override fun loadUserByUsername(username: String): UserDetails =
        accounts.findByEmail(username)
            ?.let { MaisonYvonnePrincipal(it) }
            ?: throw UsernameNotFoundException("unknown account") // no e-mail in logs
}
