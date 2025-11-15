import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'devis'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.string('numero', 50).notNullable().unique()

      table.integer('appartement_id').unsigned().notNullable()
      table.foreign('appartement_id').references('appartements.id').onDelete('CASCADE')

      table.string('client_nom', 100).notNullable()
      table.string('client_prenom', 100).notNullable()
      table.string('client_email', 255).notNullable()
      table.string('client_telephone', 20).nullable()

      table.date('checkin_date').notNullable()
      table.date('checkout_date').notNullable()

      table.integer('guests').notNullable().defaultTo(1)
      table.integer('nights').notNullable()

      table.decimal('price_per_night', 10, 2).notNullable()
      table.decimal('total_nights_price', 10, 2).notNullable()
      table.decimal('cleaning_fee', 10, 2).defaultTo(0)
      table.decimal('service_fee', 10, 2).defaultTo(0)
      table.decimal('total_price', 10, 2).notNullable()

      table.json('options').nullable()

      table.enum('status', ['draft', 'sent', 'accepted', 'rejected', 'expired']).defaultTo('draft')

      table.integer('validity_days').defaultTo(30)
      table.date('expires_at').notNullable()

      table.string('pdf_path', 500).nullable()

      table.integer('reservation_id').unsigned().nullable()
      table.foreign('reservation_id').references('reservations.id').onDelete('SET NULL')

      table.text('notes').nullable()

      table.timestamp('sent_at').nullable()
      table.timestamp('accepted_at').nullable()
      table.timestamp('rejected_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['numero'])
      table.index(['client_email'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
