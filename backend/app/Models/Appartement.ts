import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Reservation from './Reservation.js'
import Devis from './Devis.js'
import CalendarSync from './CalendarSync.js'
import Tarif from './Tarif.js'
import Option from './Option.js'

export default class Appartement extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare name: string

  @column()
  declare description: string

  @column()
  declare shortDescription: string | null

  @column()
  declare capacity: number

  @column()
  declare bedrooms: number

  @column()
  declare bathrooms: number

  @column()
  declare beds: number

  @column()
  declare surface: number | null

  @column()
  declare address: string

  @column()
  declare city: string

  @column()
  declare postalCode: string

  @column()
  declare country: string

  @column()
  declare latitude: number | null

  @column()
  declare longitude: number | null

  @column()
  declare basePrice: number

  @column()
  declare cleaningFee: number

  @column()
  declare serviceFeePercentage: number

  @column()
  declare minNights: number

  @column()
  declare maxNights: number | null

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: string) => JSON.parse(value),
  })
  declare amenities: string[] | null

  @column({
    prepare: (value: any) => JSON.stringify(value),
    consume: (value: string) => JSON.parse(value),
  })
  declare images: string[] | null

  @column()
  declare mainImageUrl: string | null

  @column()
  declare active: boolean

  @column()
  declare instantBooking: boolean

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @hasMany(() => Reservation)
  declare reservations: HasMany<typeof Reservation>

  @hasMany(() => Devis)
  declare devis: HasMany<typeof Devis>

  @hasMany(() => CalendarSync)
  declare calendarSyncs: HasMany<typeof CalendarSync>

  @hasMany(() => Tarif)
  declare tarifs: HasMany<typeof Tarif>

  @hasMany(() => Option)
  declare options: HasMany<typeof Option>

  // Méthodes
  get fullAddress(): string {
    return `${this.address}, ${this.postalCode} ${this.city}, ${this.country}`
  }
}
