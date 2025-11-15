/*
|--------------------------------------------------------------------------
| HTTP server entry point
|--------------------------------------------------------------------------
|
| The "server.ts" file is the entry point for starting the HTTP server.
|
*/

import 'reflect-metadata'
import { Ignitor } from '@adonisjs/core'
import { fileURLToPath } from 'url'

const APP_ROOT = new URL('../', import.meta.url)

new Ignitor(fileURLToPath(APP_ROOT))
  .tap((app) => {
    app.initiating(() => {
      app.useConfig({
        appUrl: process.env.APP_URL || 'http://localhost:3333',
        appKey: process.env.APP_KEY || 'secure_app_key_change_in_production',
        http: {
          port: Number(process.env.PORT) || 3333,
          host: process.env.HOST || '0.0.0.0',
          allowMethodSpoofing: false,
          subdomainOffset: 2,
          generateRequestId: true,
          trustProxy: false,
          cookie: {},
        },
      })
    })
  })
  .httpServer()
  .start()
