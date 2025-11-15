import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'

/**
 * Admin middleware verifies the user is an admin
 */
export default class AdminMiddleware {
  async handle(ctx: HttpContext, next: NextFn) {
    const user = ctx.auth.user

    if (!user) {
      return ctx.response.unauthorized({ message: 'Non authentifié' })
    }

    if (user.role !== 'admin') {
      return ctx.response.forbidden({ message: 'Accès refusé. Droits administrateur requis.' })
    }

    return next()
  }
}
