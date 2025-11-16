import type { HttpContext } from '@adonisjs/core/http'
import Reservation from '#models/Reservation'
import StripeService from '#services/StripeService'

export default class PaymentsController {
  private stripeService = new StripeService()

  /**
   * Créer une session de paiement Stripe Checkout
   */
  async createCheckoutSession({ request, response }: HttpContext) {
    try {
      const { reservation_id } = request.only(['reservation_id'])

      const reservation = await Reservation.query()
        .where('id', reservation_id)
        .preload('user')
        .preload('appartement')
        .firstOrFail()

      // Vérifier si déjà payé
      if (reservation.paymentStatus === 'paid') {
        return response.badRequest({ message: 'Cette réservation est déjà payée' })
      }

      const successUrl = `${process.env.APP_URL}/reservation/success?session_id={CHECKOUT_SESSION_ID}`
      const cancelUrl = `${process.env.APP_URL}/reservation?cancelled=true&reservation_id=${reservation_id}`

      const session = await this.stripeService.createCheckoutSession(
        reservation,
        successUrl,
        cancelUrl
      )

      return response.ok({
        session_id: session.id,
        checkout_url: session.url,
      })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création de la session de paiement',
        error: error.message,
      })
    }
  }

  /**
   * Webhook Stripe pour traiter les événements
   */
  async webhook({ request, response }: HttpContext) {
    try {
      const signature = request.header('stripe-signature')

      if (!signature) {
        return response.badRequest({ message: 'Signature manquante' })
      }

      // Récupérer le body brut (important pour la vérification de signature)
      const rawBody = request.raw()

      if (!rawBody) {
        return response.badRequest({ message: 'Body manquant' })
      }

      // Traiter le webhook
      await this.stripeService.handleWebhook(rawBody, signature)

      return response.ok({ received: true })
    } catch (error: any) {
      console.error('Webhook error:', error.message)
      return response.badRequest({
        message: 'Erreur lors du traitement du webhook',
        error: error.message,
      })
    }
  }

  /**
   * Vérifier le statut d'un paiement
   */
  async checkPaymentStatus({ request, response }: HttpContext) {
    try {
      const { session_id } = request.only(['session_id'])

      const session = await this.stripeService.getCheckoutSession(session_id)

      const reservation = await Reservation.query()
        .where('stripe_checkout_session_id', session_id)
        .firstOrFail()

      return response.ok({
        payment_status: session.payment_status,
        reservation_status: reservation.status,
        reservation_id: reservation.id,
      })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la vérification du paiement',
        error: error.message,
      })
    }
  }

  /**
   * Créer un remboursement (admin)
   */
  async createRefund({ request, response }: HttpContext) {
    try {
      const { reservation_id, amount, reason } = request.only([
        'reservation_id',
        'amount',
        'reason',
      ])

      const reservation = await Reservation.findOrFail(reservation_id)

      if (!reservation.stripePaymentId) {
        return response.badRequest({ message: 'Aucun paiement associé à cette réservation' })
      }

      const refund = await this.stripeService.createRefund(
        reservation.stripePaymentId,
        amount,
        reason
      )

      reservation.paymentStatus = 'refunded'
      await reservation.save()

      return response.ok({
        message: 'Remboursement créé',
        refund,
        reservation,
      })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors du remboursement',
        error: error.message,
      })
    }
  }
}
