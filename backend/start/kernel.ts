import router from '@adonisjs/core/services/router'
import server from '@adonisjs/core/services/server'

/**
 * Global middleware
 */
export const middleware = router.named({
  auth: () => import('#middleware/Auth'),
  admin: () => import('#middleware/Admin'),
  rateLimiter: () => import('#middleware/RateLimiter'),
})

/**
 * Server middleware
 */
server.use([
  () => import('@adonisjs/cors/cors_middleware'),
  () => import('@adonisjs/shield/shield_middleware'),
])
