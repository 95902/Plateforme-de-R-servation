import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Appartement from './Appartement.js'

export default class Option extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare appartementId: number

  @column()
  declare name: string

  @column()
  declare description: string | null

  @column()
  declare price: number

  @column()
  declare type: 'per_stay' | 'per_night' | 'per_person'

  @column()
  declare mandatory: boolean

  @column()
  declare active: boolean

  @column()
  declare maxQuantity: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => Appartement)
  declare appartement: BelongsTo<typeof Appartement>

  // Méthodes
  calculatePrice(nights: number, guests: number, quantity: number = 1): number {
    switch (this.type) {
      case 'per_night':
        return this.price * nights * quantity
      case 'per_person':
        return this.price * guests * quantity
      case 'per_stay':
      default:
        return this.price * quantity
    }
  }
}
