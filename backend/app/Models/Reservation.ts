import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from './User.js'
import Appartement from './Appartement.js'
import Message from './Message.js'

export default class Reservation extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare appartementId: number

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
  declare status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'refunded'

  @column()
  declare paymentStatus: 'pending' | 'paid' | 'partially_paid' | 'refunded' | 'failed'

  @column()
  declare stripePaymentId: string | null

  @column()
  declare stripeCheckoutSessionId: string | null

  @column()
  declare notes: string | null

  @column()
  declare cancellationReason: string | null

  @column.dateTime()
  declare cancelledAt: DateTime | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Appartement)
  declare appartement: BelongsTo<typeof Appartement>

  @hasMany(() => Message)
  declare messages: HasMany<typeof Message>

  // Méthodes
  get isConfirmed(): boolean {
    return this.status === 'confirmed'
  }

  get isPaid(): boolean {
    return this.paymentStatus === 'paid'
  }

  get canBeCancelled(): boolean {
    return ['pending', 'confirmed'].includes(this.status)
  }

  getDaysUntilCheckin(): number {
    const now = DateTime.now()
    return Math.floor(this.checkinDate.diff(now, 'days').days)
  }
}
