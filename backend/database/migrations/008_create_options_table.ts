import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'options'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.integer('appartement_id').unsigned().notNullable()
      table.foreign('appartement_id').references('appartements.id').onDelete('CASCADE')

      table.string('name', 255).notNullable()
      table.text('description').nullable()

      table.decimal('price', 10, 2).notNullable()

      table.enum('type', ['per_stay', 'per_night', 'per_person']).defaultTo('per_stay')

      table.boolean('mandatory').defaultTo(false)
      table.boolean('active').defaultTo(true)

      table.integer('max_quantity').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['appartement_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
