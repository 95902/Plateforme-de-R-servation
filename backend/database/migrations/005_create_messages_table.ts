import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'messages'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.integer('reservation_id').unsigned().notNullable()
      table.foreign('reservation_id').references('reservations.id').onDelete('CASCADE')

      table.integer('sender_id').unsigned().notNullable()
      table.foreign('sender_id').references('users.id').onDelete('CASCADE')

      table.text('content').notNullable()

      table.boolean('is_read').defaultTo(false)
      table.timestamp('read_at').nullable()

      table.json('attachments').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['reservation_id', 'created_at'])
      table.index(['sender_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
