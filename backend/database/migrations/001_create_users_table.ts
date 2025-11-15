import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'users'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      table.string('email', 255).notNullable().unique()
      table.string('password', 255).notNullable()

      table.string('nom', 100).notNullable()
      table.string('prenom', 100).notNullable()
      table.string('telephone', 20).nullable()
      table.text('adresse').nullable()

      table.enum('role', ['user', 'admin']).defaultTo('user')

      table.boolean('email_verified').defaultTo(false)
      table.timestamp('email_verified_at').nullable()

      table.string('remember_me_token', 255).nullable()

      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').notNullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
