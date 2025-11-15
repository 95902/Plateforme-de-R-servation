import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'calendar_syncs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.integer('appartement_id').unsigned().notNullable()
      table.foreign('appartement_id').references('appartements.id').onDelete('CASCADE')

      table.enum('platform', ['airbnb', 'booking', 'google', 'custom']).notNullable()
      table.string('name', 255).notNullable()
      table.string('ical_url', 1000).notNullable()

      table.boolean('active').defaultTo(true)
      table.boolean('bidirectional').defaultTo(false)

      table.timestamp('last_sync_at').nullable()
      table.enum('last_sync_status', ['success', 'failed', 'pending']).nullable()
      table.text('last_sync_error').nullable()

      table.integer('sync_interval_minutes').defaultTo(60)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['appartement_id'])
      table.index(['platform'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
