import type { HttpContext } from '@adonisjs/core/http'
import AvailabilityService from '#services/AvailabilityService'

export default class AvailabilityController {
  private availabilityService: AvailabilityService

  constructor() {
    this.availabilityService = new AvailabilityService()
  }

  /**
   * Vérifie la disponibilité d'un appartement
   */
  async check({ request, response }: HttpContext) {
    try {
      const { appartement_id, checkin_date, checkout_date } = request.only([
        'appartement_id',
        'checkin_date',
        'checkout_date',
      ])

      if (!appartement_id || !checkin_date || !checkout_date) {
        return response.badRequest({
          message: 'Paramètres manquants (appartement_id, checkin_date, checkout_date)',
        })
      }

      const result = await this.availabilityService.checkAvailability(
        appartement_id,
        checkin_date,
        checkout_date
      )

      return response.ok(result)
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la vérification de disponibilité',
        error: error.message,
      })
    }
  }

  /**
   * Calcule le prix pour une période donnée
   */
  async calculatePrice({ request, response }: HttpContext) {
    try {
      const { appartement_id, checkin_date, checkout_date, guests } = request.only([
        'appartement_id',
        'checkin_date',
        'checkout_date',
        'guests',
      ])

      if (!appartement_id || !checkin_date || !checkout_date || !guests) {
        return response.badRequest({
          message:
            'Paramètres manquants (appartement_id, checkin_date, checkout_date, guests)',
        })
      }

      const result = await this.availabilityService.calculatePrice(
        appartement_id,
        checkin_date,
        checkout_date,
        parseInt(guests)
      )

      return response.ok(result)
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors du calcul du prix',
        error: error.message,
      })
    }
  }
}
