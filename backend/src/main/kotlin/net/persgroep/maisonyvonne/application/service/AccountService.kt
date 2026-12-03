package net.persgroep.maisonyvonne.application.service

import net.persgroep.maisonyvonne.application.command.ChangePasswordCommand
import net.persgroep.maisonyvonne.application.command.CreateAccountCommand
import net.persgroep.maisonyvonne.application.command.ResetPasswordCommand
import net.persgroep.maisonyvonne.application.command.UpdateFamilyAccountCommand
import net.persgroep.maisonyvonne.application.domain.account.Account
import net.persgroep.maisonyvonne.application.domain.account.UserRole
import net.persgroep.maisonyvonne.application.port.out.AccountRepository
import net.persgroep.maisonyvonne.application.port.out.PasswordHasher
import net.persgroep.maisonyvonne.application.port.out.SeniorRepository
import org.springframework.stereotype.Service
import java.util.UUID

@Service
class AccountService(
    private val accounts: AccountRepository,
    private val seniors: SeniorRepository,
    private val passwords: PasswordHasher,
) {

    fun accounts() = accounts.findAll()

    fun create(command: CreateAccountCommand): Account {
        require(command.email.isNotBlank() && command.displayName.isNotBlank()) { "E-mailadres en naam zijn verplicht." }
        require(accounts.findByEmail(command.email) == null) { "Er bestaat al een account met dit e-mailadres." }
        val link = command.link?.takeIf { command.role == UserRole.FAMILY }
        require(command.role != UserRole.FAMILY || link != null) { "Kies de senior die dit familielid mag volgen." }
        link?.let { seniors.find(it.seniorId) ?: throw NoSuchElementException("unknown senior ${it.seniorId}") }

        return Account(
            id = UUID.randomUUID(),
            email = command.email.lowercase(),
            passwordHash = hash(command.password),
            role = command.role,
            displayName = command.displayName,
            links = listOfNotNull(link),
            phoneNumber = command.phoneNumber?.trim()?.takeIf(String::isNotEmpty),
        ).also { accounts.create(it) }
    }

    fun updateFamily(command: UpdateFamilyAccountCommand): Account {
        val existing = accounts.find(command.accountId) ?: throw NoSuchElementException("unknown account ${command.accountId}")
        require(existing.role == UserRole.FAMILY) { "only family accounts can be edited here" }
        require(command.email.isNotBlank() && command.displayName.isNotBlank()) { "E-mailadres en naam zijn verplicht." }
        val email = command.email.trim().lowercase()
        val emailOwner = accounts.findByEmail(email)
        require(emailOwner == null || emailOwner.id == existing.id) { "Er bestaat al een account met dit e-mailadres." }
        requireNotNull(seniors.find(command.link.seniorId)) { "unknown senior ${command.link.seniorId}" }

        val updatedLink = command.link.copy(relationLabel = command.link.relationLabel?.trim()?.ifBlank { null })
        val remainingLinks = existing.links.drop(1).filterNot { it.seniorId == updatedLink.seniorId }
        return existing.copy(
            email = email,
            displayName = command.displayName.trim(),
            phoneNumber = command.phoneNumber?.trim()?.takeIf(String::isNotEmpty),
            links = listOf(updatedLink) + remainingLinks,
        ).also(accounts::update)
    }

    fun changePassword(command: ChangePasswordCommand) {
        val account = accounts.find(command.accountId) ?: throw NoSuchElementException("unknown account")
        require(passwords.matches(command.currentPassword, account.passwordHash)) { "Je huidige wachtwoord klopt niet." }
        accounts.updatePasswordHash(account.id, hash(command.newPassword))
    }

    fun resetPassword(command: ResetPasswordCommand) {
        val account = accounts.find(command.accountId) ?: throw NoSuchElementException("unknown account ${command.accountId}")
        accounts.updatePasswordHash(account.id, hash(command.newPassword))
    }

    private fun hash(password: String): String {
        require(password.length >= MIN_PASSWORD_LENGTH) { "Een wachtwoord moet minstens $MIN_PASSWORD_LENGTH tekens hebben." }
        return checkNotNull(passwords.hash(password)) { "password hasher returned no hash" }
    }

    private companion object {
        const val MIN_PASSWORD_LENGTH = 8
    }
}
