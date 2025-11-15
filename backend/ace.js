#!/usr/bin/env node

/*
|--------------------------------------------------------------------------
| Ace binary file
|--------------------------------------------------------------------------
|
| The "ace.js" file is the entry point for running Ace commands.
|
*/

import { Ignitor } from '@adonisjs/core'
import { fileURLToPath } from 'url'

const APP_ROOT = new URL('./', import.meta.url)

new Ignitor(fileURLToPath(APP_ROOT)).ace().handle(process.argv.splice(2))
