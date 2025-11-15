import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'reservations'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.integer('user_id').unsigned().notNullable()
      table.foreign('user_id').references('users.id').onDelete('CASCADE')

      table.integer('appartement_id').unsigned().notNullable()
      table.foreign('appartement_id').references('appartements.id').onDelete('CASCADE')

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

      table.enum('status', [
        'pending',
        'confirmed',
        'cancelled',
        'completed',
        'refunded',
      ]).defaultTo('pending')

      table.enum('payment_status', [
        'pending',
        'paid',
        'partially_paid',
        'refunded',
        'failed',
      ]).defaultTo('pending')

      table.string('stripe_payment_id', 255).nullable()
      table.string('stripe_checkout_session_id', 255).nullable()

      table.text('notes').nullable()
      table.text('cancellation_reason').nullable()
      table.timestamp('cancelled_at').nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()

      table.index(['appartement_id', 'checkin_date', 'checkout_date'])
      table.index(['user_id'])
      table.index(['status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
