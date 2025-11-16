import type { HttpContext } from '@adonisjs/core/http'
import Appartement from '#models/Appartement'

export default class AppartementsController {
  /**
   * Liste tous les appartements
   */
  async index({ request, response }: HttpContext) {
    try {
      const { active_only = true } = request.qs()

      let query = Appartement.query().preload('tarifs', (q) => q.where('active', true))

      if (active_only === 'true' || active_only === true) {
        query = query.where('active', true)
      }

      const appartements = await query.orderBy('created_at', 'desc')

      return response.ok({ appartements })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des appartements',
        error: error.message,
      })
    }
  }

  /**
   * Afficher un appartement
   */
  async show({ params, response }: HttpContext) {
    try {
      const appartement = await Appartement.query()
        .where('id', params.id)
        .preload('tarifs', (q) => q.where('active', true))
        .preload('options', (q) => q.where('active', true))
        .firstOrFail()

      return response.ok({ appartement })
    } catch (error: any) {
      return response.notFound({ message: 'Appartement non trouvé' })
    }
  }

  /**
   * Créer un appartement (admin)
   */
  async create({ request, response }: HttpContext) {
    try {
      const data = request.only([
        'name',
        'description',
        'short_description',
        'capacity',
        'bedrooms',
        'bathrooms',
        'beds',
        'surface',
        'address',
        'city',
        'postal_code',
        'country',
        'latitude',
        'longitude',
        'base_price',
        'cleaning_fee',
        'service_fee_percentage',
        'min_nights',
        'max_nights',
        'amenities',
        'images',
        'main_image_url',
        'active',
        'instant_booking',
      ])

      const appartement = await Appartement.create(data)

      return response.created({ appartement })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création de l\'appartement',
        error: error.message,
      })
    }
  }

  /**
   * Mettre à jour un appartement (admin)
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const appartement = await Appartement.findOrFail(params.id)

      const data = request.only([
        'name',
        'description',
        'short_description',
        'capacity',
        'bedrooms',
        'bathrooms',
        'beds',
        'surface',
        'address',
        'city',
        'postal_code',
        'country',
        'latitude',
        'longitude',
        'base_price',
        'cleaning_fee',
        'service_fee_percentage',
        'min_nights',
        'max_nights',
        'amenities',
        'images',
        'main_image_url',
        'active',
        'instant_booking',
      ])

      appartement.merge(data)
      await appartement.save()

      return response.ok({ appartement })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer un appartement (admin)
   */
  async delete({ params, response }: HttpContext) {
    try {
      const appartement = await Appartement.findOrFail(params.id)

      // Plutôt que de supprimer, on désactive
      appartement.active = false
      await appartement.save()

      return response.ok({ message: 'Appartement désactivé' })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la suppression',
        error: error.message,
      })
    }
  }
}
