import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tarifs'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.integer('appartement_id').unsigned().notNullable()
      table.foreign('appartement_id').references('appartements.id').onDelete('CASCADE')

      table.string('name', 255).notNullable()
      table.text('description').nullable()

      table.decimal('price', 10, 2).notNullable()

      table.date('start_date').notNullable()
      table.date('end_date').notNullable()

      table.enum('type', ['base', 'weekend', 'holiday', 'special', 'season']).defaultTo('base')

      table.integer('min_nights').nullable()
      table.integer('max_nights').nullable()

      table.boolean('active').defaultTo(true)

      table.integer('priority').defaultTo(0)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['appartement_id', 'start_date', 'end_date'])
      table.index(['type'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
