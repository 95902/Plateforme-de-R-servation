import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Appartement from './Appartement.js'

export default class Tarif extends BaseModel {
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

  @column.date()
  declare startDate: DateTime

  @column.date()
  declare endDate: DateTime

  @column()
  declare type: 'base' | 'weekend' | 'holiday' | 'special' | 'season'

  @column()
  declare minNights: number | null

  @column()
  declare maxNights: number | null

  @column()
  declare active: boolean

  @column()
  declare priority: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => Appartement)
  declare appartement: BelongsTo<typeof Appartement>

  // Méthodes
  isValidForDate(date: DateTime): boolean {
    return date >= this.startDate && date <= this.endDate && this.active
  }

  isValidForPeriod(startDate: DateTime, endDate: DateTime): boolean {
    return (
      this.active &&
      ((startDate >= this.startDate && startDate <= this.endDate) ||
        (endDate >= this.startDate && endDate <= this.endDate) ||
        (startDate <= this.startDate && endDate >= this.endDate))
    )
  }
}
