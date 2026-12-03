package net.persgroep.maisonyvonne.application.port.out

import net.persgroep.maisonyvonne.application.domain.account.Account
import java.util.UUID

interface AccountRepository {
    fun find(id: UUID): Account?

    fun findAll(): List<Account>

    fun findByEmail(email: String): Account?

    /** Display names by account id; accounts that no longer exist are omitted. */
    fun displayNames(ids: Set<UUID>): Map<UUID, String>

    fun create(account: Account)

    fun update(account: Account)

    fun updatePasswordHash(id: UUID, passwordHash: String)
}
