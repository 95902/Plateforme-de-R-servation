import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Appartement from './Appartement.js'

export default class CalendarSync extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare appartementId: number

  @column()
  declare platform: 'airbnb' | 'booking' | 'google' | 'custom'

  @column()
  declare name: string

  @column()
  declare icalUrl: string

  @column()
  declare active: boolean

  @column()
  declare bidirectional: boolean

  @column.dateTime()
  declare lastSyncAt: DateTime | null

  @column()
  declare lastSyncStatus: 'success' | 'failed' | 'pending' | null

  @column()
  declare lastSyncError: string | null

  @column()
  declare syncIntervalMinutes: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => Appartement)
  declare appartement: BelongsTo<typeof Appartement>

  // Méthodes
  needsSync(): boolean {
    if (!this.active) return false
    if (!this.lastSyncAt) return true

    const minutesSinceLastSync = DateTime.now().diff(this.lastSyncAt, 'minutes').minutes
    return minutesSinceLastSync >= this.syncIntervalMinutes
  }

  markSyncSuccess() {
    this.lastSyncAt = DateTime.now()
    this.lastSyncStatus = 'success'
    this.lastSyncError = null
  }

  markSyncFailed(error: string) {
    this.lastSyncAt = DateTime.now()
    this.lastSyncStatus = 'failed'
    this.lastSyncError = error
  }
}
