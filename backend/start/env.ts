import { Env } from '@adonisjs/core/env'

export default await Env.create(new URL('../', import.meta.url), {
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  APP_KEY: Env.schema.string(),
  APP_URL: Env.schema.string({ format: 'url' }),

  // Database
  DB_CONNECTION: Env.schema.string(),
  DB_HOST: Env.schema.string({ format: 'host' }),
  DB_PORT: Env.schema.number(),
  DB_USER: Env.schema.string(),
  DB_PASSWORD: Env.schema.string.optional(),
  DB_DATABASE: Env.schema.string(),

  // Authentication
  SESSION_DRIVER: Env.schema.string(),
  JWT_SECRET: Env.schema.string.optional(),

  // Stripe
  STRIPE_SECRET_KEY: Env.schema.string(),
  STRIPE_PUBLISHABLE_KEY: Env.schema.string(),
  STRIPE_WEBHOOK_SECRET: Env.schema.string(),

  // Email
  MAIL_DRIVER: Env.schema.string(),
  SMTP_HOST: Env.schema.string.optional(),
  SMTP_PORT: Env.schema.number.optional(),
  SMTP_USERNAME: Env.schema.string.optional(),
  SMTP_PASSWORD: Env.schema.string.optional(),
  MAIL_FROM_ADDRESS: Env.schema.string(),
  MAIL_FROM_NAME: Env.schema.string(),

  // n8n
  N8N_WEBHOOK_URL: Env.schema.string.optional(),

  // CORS
  CORS_ORIGIN: Env.schema.string(),
  CORS_CREDENTIALS: Env.schema.boolean(),

  // Storage
  STORAGE_PATH: Env.schema.string(),

  // Socket
  SOCKET_PORT: Env.schema.number.optional(),
  SOCKET_CORS_ORIGIN: Env.schema.string.optional(),
})
