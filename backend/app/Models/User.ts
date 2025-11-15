import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Reservation from './Reservation.js'
import Message from './Message.js'
import hash from '@adonisjs/core/services/hash'

export default class User extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare nom: string

  @column()
  declare prenom: string

  @column()
  declare telephone: string | null

  @column()
  declare adresse: string | null

  @column()
  declare role: 'user' | 'admin'

  @column()
  declare emailVerified: boolean

  @column.dateTime()
  declare emailVerifiedAt: DateTime | null

  @column({ serializeAs: null })
  declare rememberMeToken: string | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @hasMany(() => Reservation)
  declare reservations: HasMany<typeof Reservation>

  @hasMany(() => Message, {
    foreignKey: 'senderId',
  })
  declare messages: HasMany<typeof Message>

  // Méthodes
  async verifyPassword(plainPassword: string): Promise<boolean> {
    return await hash.verify(this.password, plainPassword)
  }

  get fullName(): string {
    return `${this.prenom} ${this.nom}`
  }
}
