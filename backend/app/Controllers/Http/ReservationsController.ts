import type { HttpContext } from '@adonisjs/core/http'
import Reservation from '#models/Reservation'
import User from '#models/User'
import { DateTime } from 'luxon'
import AvailabilityService from '#services/AvailabilityService'
import StripeService from '#services/StripeService'
import EmailService from '#services/EmailService'
import N8nWebhookService from '#services/N8nWebhookService'

export default class ReservationsController {
  private availabilityService = new AvailabilityService()
  private stripeService = new StripeService()
  private emailService = new EmailService()
  private n8nService = new N8nWebhookService()

  /**
   * Liste toutes les réservations (admin)
   */
  async index({ response, auth }: HttpContext) {
    try {
      const user = auth.user!

      let query = Reservation.query()
        .preload('user')
        .preload('appartement')
        .orderBy('created_at', 'desc')

      // Si utilisateur normal, ne montrer que ses réservations
      if (user.role !== 'admin') {
        query = query.where('user_id', user.id)
      }

      const reservations = await query

      return response.ok({ reservations })
    } catch (error: any) {
      return response.badRequest({ message: 'Erreur lors de la récupération des réservations', error: error.message })
    }
  }

  /**
   * Créer une nouvelle réservation
   */
  async create({ request, response, auth }: HttpContext) {
    try {
      const data = request.only([
        'appartement_id',
        'checkin_date',
        'checkout_date',
        'guests',
        'client_info',
      ])

      // Vérifier disponibilité
      const availability = await this.availabilityService.checkAvailability(
        data.appartement_id,
        data.checkin_date,
        data.checkout_date
      )

      if (!availability.available) {
        return response.conflict({
          message: 'Appartement non disponible',
          reason: availability.reason,
        })
      }

      // Calculer prix
      const pricing = await this.availabilityService.calculatePrice(
        data.appartement_id,
        data.checkin_date,
        data.checkout_date,
        data.guests
      )

      // Créer ou récupérer utilisateur
      let user = auth.user
      if (!user) {
        // Créer compte utilisateur
        const existingUser = await User.findBy('email', data.client_info.email)
        if (existingUser) {
          user = existingUser
        } else {
          user = await User.create({
            email: data.client_info.email,
            password: Math.random().toString(36).slice(-8), // Mot de passe temporaire
            nom: data.client_info.nom,
            prenom: data.client_info.prenom,
            telephone: data.client_info.telephone,
            role: 'user',
          })
        }
      }

      // Créer réservation
      const reservation = await Reservation.create({
        userId: user.id,
        appartementId: data.appartement_id,
        checkinDate: DateTime.fromISO(data.checkin_date),
        checkoutDate: DateTime.fromISO(data.checkout_date),
        guests: data.guests,
        nights: pricing.breakdown.nights,
        pricePerNight: pricing.breakdown.pricePerNight,
        totalNightsPrice: pricing.breakdown.totalNightsPrice,
        cleaningFee: pricing.breakdown.cleaningFee,
        serviceFee: pricing.breakdown.serviceFee,
        totalPrice: pricing.total,
        status: 'pending',
        paymentStatus: 'pending',
      })

      await reservation.load('user')
      await reservation.load('appartement')

      // Créer session Stripe
      const successUrl = `${process.env.APP_URL}/reservation/success?session_id={CHECKOUT_SESSION_ID}`
      const cancelUrl = `${process.env.APP_URL}/reservation?cancelled=true`

      const stripeSession = await this.stripeService.createCheckoutSession(
        reservation,
        successUrl,
        cancelUrl
      )

      return response.created({
        reservation,
        stripe_checkout_url: stripeSession.url,
      })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création de la réservation',
        error: error.message,
      })
    }
  }

  /**
   * Afficher une réservation
   */
  async show({ params, response, auth }: HttpContext) {
    try {
      const reservation = await Reservation.query()
        .where('id', params.id)
        .preload('user')
        .preload('appartement')
        .preload('messages', (query) => {
          query.preload('sender').orderBy('created_at', 'asc')
        })
        .firstOrFail()

      // Vérifier autorisation
      const user = auth.user
      if (user && user.role !== 'admin' && reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      return response.ok({ reservation })
    } catch (error: any) {
      return response.notFound({ message: 'Réservation non trouvée' })
    }
  }

  /**
   * Obtenir le statut d'une réservation
   */
  async status({ params, response }: HttpContext) {
    try {
      const reservation = await Reservation.findOrFail(params.id)

      return response.ok({
        status: reservation.status,
        payment_status: reservation.paymentStatus,
      })
    } catch (error: any) {
      return response.notFound({ message: 'Réservation non trouvée' })
    }
  }

  /**
   * Mettre à jour le statut d'une réservation (admin)
   */
  async updateStatus({ params, request, response }: HttpContext) {
    try {
      const reservation = await Reservation.findOrFail(params.id)
      const { status } = request.only(['status'])

      reservation.status = status
      await reservation.save()

      await reservation.load('user')
      await reservation.load('appartement')

      // Envoyer notification
      if (status === 'confirmed') {
        await this.emailService.sendReservationConfirmation(reservation)
        await this.n8nService.notifyReservationConfirmed(reservation)
      } else if (status === 'cancelled') {
        await this.emailService.sendCancellationEmail(reservation)
        await this.n8nService.notifyReservationCancelled(reservation)
      }

      return response.ok({ reservation })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }

  /**
   * Annuler une réservation
   */
  async cancel({ params, request, response, auth }: HttpContext) {
    try {
      const reservation = await Reservation.findOrFail(params.id)

      // Vérifier autorisation
      const user = auth.user!
      if (user.role !== 'admin' && reservation.userId !== user.id) {
        return response.forbidden({ message: 'Accès refusé' })
      }

      // Vérifier si annulation possible
      if (!reservation.canBeCancelled) {
        return response.badRequest({ message: 'Cette réservation ne peut pas être annulée' })
      }

      const { reason } = request.only(['reason'])

      reservation.status = 'cancelled'
      reservation.cancellationReason = reason
      reservation.cancelledAt = DateTime.now()
      await reservation.save()

      // Rembourser si payé
      if (reservation.isPaid && reservation.stripePaymentId) {
        await this.stripeService.createRefund(reservation.stripePaymentId)
        reservation.paymentStatus = 'refunded'
        await reservation.save()
      }

      await reservation.load('user')
      await this.emailService.sendCancellationEmail(reservation)
      await this.n8nService.notifyReservationCancelled(reservation)

      return response.ok({ message: 'Réservation annulée', reservation })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de l\'annulation',
        error: error.message,
      })
    }
  }
}
