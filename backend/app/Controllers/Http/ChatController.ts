import type { HttpContext } from '@adonisjs/core/http'
import Message from '#models/Message'
import Reservation from '#models/Reservation'
import { getIO } from '#start/socket'

export default class ChatController {
  /**
   * Récupérer une conversation (messages d'une réservation)
   */
  async getConversation({ params, response, auth }: HttpContext) {
    try {
      const reservation = await Reservation.query()
        .where('id', params.id)
        .preload('user')
        .preload('appartement')
        .firstOrFail()

      // Vérifier autorisation
      const user = auth.user
      if (user && user.role !== 'admin' && reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      return response.ok({ reservation })
    } catch (error: any) {
      return response.notFound({ message: 'Conversation non trouvée' })
    }
  }

  /**
   * Récupérer les messages d'une conversation
   */
  async getMessages({ params, response, auth }: HttpContext) {
    try {
      const reservation = await Reservation.findOrFail(params.id)

      // Vérifier autorisation
      const user = auth.user
      if (user && user.role !== 'admin' && reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      const messages = await Message.query()
        .where('reservation_id', params.id)
        .preload('sender')
        .orderBy('created_at', 'asc')

      return response.ok({ messages })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des messages',
        error: error.message,
      })
    }
  }

  /**
   * Envoyer un message
   */
  async sendMessage({ params, request, response, auth }: HttpContext) {
    try {
      const user = auth.user!
      const { content, attachments } = request.only(['content', 'attachments'])

      const reservation = await Reservation.findOrFail(params.id)

      // Vérifier autorisation
      if (user.role !== 'admin' && reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      const message = await Message.create({
        reservationId: reservation.id,
        senderId: user.id,
        content,
        attachments: attachments || null,
        isRead: false,
      })

      await message.load('sender')

      // Émettre événement Socket.io
      const io = getIO()
      io.to(`conversation:${reservation.id}`).emit('new-message', message)

      return response.created({ message })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de l\'envoi du message',
        error: error.message,
      })
    }
  }

  /**
   * Marquer un message comme lu
   */
  async markAsRead({ params, response, auth }: HttpContext) {
    try {
      const message = await Message.query()
        .where('id', params.id)
        .preload('reservation')
        .firstOrFail()

      const user = auth.user!

      // Vérifier autorisation
      if (user.role !== 'admin' && message.reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      message.markAsRead()
      await message.save()

      return response.ok({ message })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }

  /**
   * Récupérer toutes les conversations (admin)
   */
  async getAllConversations({ response }: HttpContext) {
    try {
      const reservations = await Reservation.query()
        .preload('user')
        .preload('appartement')
        .preload('messages', (query) => {
          query.orderBy('created_at', 'desc').limit(1)
        })
        .whereHas('messages', (query) => {
          query
        })
        .orderBy('updated_at', 'desc')

      return response.ok({ conversations: reservations })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des conversations',
        error: error.message,
      })
    }
  }
}
