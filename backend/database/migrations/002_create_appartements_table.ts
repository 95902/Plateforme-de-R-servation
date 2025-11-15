import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'appartements'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.string('name', 255).notNullable()
      table.text('description').notNullable()
      table.text('short_description').nullable()

      table.integer('capacity').notNullable().defaultTo(1)
      table.integer('bedrooms').notNullable().defaultTo(1)
      table.integer('bathrooms').notNullable().defaultTo(1)
      table.integer('beds').notNullable().defaultTo(1)

      table.decimal('surface', 8, 2).nullable()

      table.string('address', 255).notNullable()
      table.string('city', 100).notNullable()
      table.string('postal_code', 10).notNullable()
      table.string('country', 100).defaultTo('France')

      table.decimal('latitude', 10, 8).nullable()
      table.decimal('longitude', 11, 8).nullable()

      table.decimal('base_price', 10, 2).notNullable()
      table.decimal('cleaning_fee', 10, 2).defaultTo(0)
      table.decimal('service_fee_percentage', 5, 2).defaultTo(5.0)

      table.integer('min_nights').defaultTo(1)
      table.integer('max_nights').nullable()

      table.json('amenities').nullable()
      table.json('images').nullable()
      table.string('main_image_url', 500).nullable()

      table.boolean('active').defaultTo(true)
      table.boolean('instant_booking').defaultTo(false)

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
