import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Appartement from './Appartement.js'
import Reservation from './Reservation.js'

export default class Devis extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare numero: string

  @column()
  declare appartementId: number

  @column()
  declare clientNom: string

  @column()
  declare clientPrenom: string

  @column()
  declare clientEmail: string

  @column()
  declare clientTelephone: string | null

  @column.date()
  declare checkinDate: DateTime

  @column.date()
  declare checkoutDate: DateTime

  @column()
  declare guests: number

  @column()
  declare nights: number

  @column()
  declare pricePerNight: number

  @column()
  declare totalNightsPrice: number

  @column()
  declare cleaningFee: number

  @column()
  declare serviceFee: number

  @column()
  declare totalPrice: number

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: string) => (value ? JSON.parse(value) : null),
  })
  declare options: Array<{ name: string; price: number }> | null

  @column()
  declare status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired'

  @column()
  declare validityDays: number

  @column.date()
  declare expiresAt: DateTime

  @column()
  declare pdfPath: string | null

  @column()
  declare reservationId: number | null

  @column()
  declare notes: string | null

  @column.dateTime()
  declare sentAt: DateTime | null

  @column.dateTime()
  declare acceptedAt: DateTime | null

  @column.dateTime()
  declare rejectedAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => Appartement)
  declare appartement: BelongsTo<typeof Appartement>

  @belongsTo(() => Reservation)
  declare reservation: BelongsTo<typeof Reservation>

  // Méthodes
  get isExpired(): boolean {
    return DateTime.now() > this.expiresAt
  }

  get isAccepted(): boolean {
    return this.status === 'accepted'
  }

  get clientFullName(): string {
    return `${this.clientPrenom} ${this.clientNom}`
  }

  canBeConverted(): boolean {
    return this.status === 'accepted' && !this.isExpired && !this.reservationId
  }
}
