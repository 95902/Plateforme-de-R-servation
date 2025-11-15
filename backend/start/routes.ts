/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
*/

import router from '@adonisjs/core/services/router'
import { middleware } from './kernel.js'

// Health check
router.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() }
})

// Public routes
router.group(() => {
  // Authentication
  router.post('/auth/register', '#controllers/AuthController.register')
  router.post('/auth/login', '#controllers/AuthController.login')
  router.post('/auth/logout', '#controllers/AuthController.logout').use(middleware.auth())
  router.get('/auth/me', '#controllers/AuthController.me').use(middleware.auth())

  // Appartements (public)
  router.get('/appartements', '#controllers/AppartementsController.index')
  router.get('/appartements/:id', '#controllers/AppartementsController.show')

  // Availability
  router.post('/availability/check', '#controllers/AvailabilityController.check')
  router.post('/availability/price', '#controllers/AvailabilityController.calculatePrice')

  // Reservations
  router.post('/reservations', '#controllers/ReservationsController.create')
  router.get('/reservations/:id', '#controllers/ReservationsController.show')
  router.get('/reservations/:id/status', '#controllers/ReservationsController.status')

  // Devis
  router.post('/devis', '#controllers/DevisController.create')
  router.get('/devis/:id', '#controllers/DevisController.show')
  router.get('/devis/:id/pdf', '#controllers/DevisController.downloadPDF')

  // Payments (Stripe)
  router.post('/payments/create-checkout-session', '#controllers/PaymentsController.createCheckoutSession')
  router.post('/payments/webhook', '#controllers/PaymentsController.webhook')

  // Chat (public access for clients)
  router.get('/chat/conversations/:id', '#controllers/ChatController.getConversation')
  router.post('/chat/conversations/:id/messages', '#controllers/ChatController.sendMessage')
  router.get('/chat/conversations/:id/messages', '#controllers/ChatController.getMessages')
}).prefix('/api')

// Admin routes (protected)
router.group(() => {
  // Dashboard
  router.get('/dashboard/stats', '#controllers/AdminController.dashboardStats')

  // Reservations management
  router.get('/reservations', '#controllers/ReservationsController.index')
  router.patch('/reservations/:id/status', '#controllers/ReservationsController.updateStatus')
  router.delete('/reservations/:id', '#controllers/ReservationsController.cancel')

  // Devis management
  router.get('/devis', '#controllers/DevisController.index')
  router.patch('/devis/:id/status', '#controllers/DevisController.updateStatus')

  // Calendar sync
  router.get('/calendar/sync', '#controllers/CalendarSyncController.index')
  router.post('/calendar/sync', '#controllers/CalendarSyncController.create')
  router.patch('/calendar/sync/:id', '#controllers/CalendarSyncController.update')
  router.delete('/calendar/sync/:id', '#controllers/CalendarSyncController.delete')
  router.post('/calendar/sync/trigger', '#controllers/CalendarSyncController.triggerSync')

  // Tarifs
  router.get('/tarifs', '#controllers/TarifsController.index')
  router.post('/tarifs', '#controllers/TarifsController.create')
  router.patch('/tarifs/:id', '#controllers/TarifsController.update')
  router.delete('/tarifs/:id', '#controllers/TarifsController.delete')

  // Messages
  router.get('/messages', '#controllers/ChatController.getAllConversations')
  router.patch('/messages/:id/read', '#controllers/ChatController.markAsRead')

  // Appartements management
  router.post('/appartements', '#controllers/AppartementsController.create')
  router.patch('/appartements/:id', '#controllers/AppartementsController.update')
  router.delete('/appartements/:id', '#controllers/AppartementsController.delete')
})
  .prefix('/api/admin')
  .use(middleware.auth())
  .use(middleware.admin())
