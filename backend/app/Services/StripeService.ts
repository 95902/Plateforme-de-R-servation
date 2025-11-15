import Stripe from 'stripe'
import env from '#start/env'
import Reservation from '#models/Reservation'
import N8nWebhookService from './N8nWebhookService.js'

export default class StripeService {
  private stripe: Stripe

  constructor() {
    this.stripe = new Stripe(env.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2023-10-16',
    })
  }

  /**
   * Crée session de paiement Stripe Checkout
   */
  async createCheckoutSession(
    reservation: Reservation,
    successUrl: string,
    cancelUrl: string
  ): Promise<Stripe.Checkout.Session> {
    await reservation.load('appartement')
    await reservation.load('user')

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: `Réservation - ${reservation.appartement.name}`,
              description: `Du ${reservation.checkinDate.toFormat('dd/MM/yyyy')} au ${reservation.checkoutDate.toFormat('dd/MM/yyyy')}`,
              images: reservation.appartement.mainImageUrl
                ? [reservation.appartement.mainImageUrl]
                : [],
            },
            unit_amount: Math.round(reservation.totalPrice * 100), // centimes
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: reservation.id.toString(),
      customer_email: reservation.user.email,
      metadata: {
        reservation_id: reservation.id.toString(),
        appartement_id: reservation.appartementId.toString(),
        checkin_date: reservation.checkinDate.toFormat('yyyy-MM-dd'),
        checkout_date: reservation.checkoutDate.toFormat('yyyy-MM-dd'),
      },
      payment_intent_data: {
        metadata: {
          reservation_id: reservation.id.toString(),
        },
      },
    })

    // Sauvegarder l'ID de session
    reservation.stripeCheckoutSessionId = session.id
    await reservation.save()

    return session
  }

  /**
   * Traite webhook Stripe
   */
  async handleWebhook(rawBody: string, signature: string): Promise<void> {
    const webhookSecret = env.get('STRIPE_WEBHOOK_SECRET')

    let event: Stripe.Event

    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
    } catch (err: any) {
      throw new Error(`Webhook signature verification failed: ${err.message}`)
    }

    // Traiter événements
    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session)
        break

      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object as Stripe.PaymentIntent)
        break

      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object as Stripe.PaymentIntent)
        break
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    const reservationId = parseInt(session.client_reference_id!)

    // Mettre à jour réservation
    const reservation = await Reservation.findOrFail(reservationId)

    reservation.status = 'confirmed'
    reservation.paymentStatus = 'paid'
    reservation.stripePaymentId = session.payment_intent as string
    await reservation.save()

    // Trigger événement via n8n
    const n8nService = new N8nWebhookService()
    await n8nService.notifyReservationConfirmed(reservation)
  }

  private async handlePaymentSucceeded(paymentIntent: Stripe.PaymentIntent) {
    const reservationId = parseInt(paymentIntent.metadata.reservation_id!)

    const reservation = await Reservation.find(reservationId)
    if (reservation) {
      reservation.paymentStatus = 'paid'
      await reservation.save()
    }
  }

  private async handlePaymentFailed(paymentIntent: Stripe.PaymentIntent) {
    const reservationId = parseInt(paymentIntent.metadata.reservation_id!)

    const reservation = await Reservation.find(reservationId)
    if (reservation) {
      reservation.paymentStatus = 'failed'
      await reservation.save()
    }
  }

  /**
   * Crée remboursement
   */
  async createRefund(
    paymentIntentId: string,
    amount?: number,
    reason?: string
  ): Promise<Stripe.Refund> {
    return await this.stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined,
      reason: reason as Stripe.RefundCreateParams.Reason,
    })
  }

  /**
   * Récupère une session Checkout
   */
  async getCheckoutSession(sessionId: string): Promise<Stripe.Checkout.Session> {
    return await this.stripe.checkout.sessions.retrieve(sessionId)
  }

  /**
   * Récupère un Payment Intent
   */
  async getPaymentIntent(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
    return await this.stripe.paymentIntents.retrieve(paymentIntentId)
  }
}
