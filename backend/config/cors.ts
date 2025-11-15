import env from '#start/env'
import { defineConfig } from '@adonisjs/cors'

const corsConfig = defineConfig({
  enabled: true,

  origin: (origin) => {
    const allowedOrigins = env.get('CORS_ORIGIN', 'http://localhost:3000').split(',')
    return allowedOrigins.includes(origin) || origin === undefined
  },

  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],

  headers: true,

  exposeHeaders: [],

  credentials: env.get('CORS_CREDENTIALS', true),

  maxAge: 90,
})

export default corsConfig
