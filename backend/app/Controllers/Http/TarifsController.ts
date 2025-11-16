import type { HttpContext } from '@adonisjs/core/http'
import Tarif from '#models/Tarif'
import { DateTime } from 'luxon'

export default class TarifsController {
  /**
   * Liste tous les tarifs
   */
  async index({ request, response }: HttpContext) {
    try {
      const { appartement_id } = request.qs()

      let query = Tarif.query().preload('appartement')

      if (appartement_id) {
        query = query.where('appartement_id', appartement_id)
      }

      const tarifs = await query.orderBy('start_date', 'asc')

      return response.ok({ tarifs })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des tarifs',
        error: error.message,
      })
    }
  }

  /**
   * Créer un tarif
   */
  async create({ request, response }: HttpContext) {
    try {
      const data = request.only([
        'appartement_id',
        'name',
        'description',
        'price',
        'start_date',
        'end_date',
        'type',
        'min_nights',
        'max_nights',
        'active',
        'priority',
      ])

      const tarif = await Tarif.create({
        ...data,
        startDate: DateTime.fromISO(data.start_date),
        endDate: DateTime.fromISO(data.end_date),
      })

      return response.created({ tarif })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création du tarif',
        error: error.message,
      })
    }
  }

  /**
   * Mettre à jour un tarif
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const tarif = await Tarif.findOrFail(params.id)

      const data = request.only([
        'name',
        'description',
        'price',
        'start_date',
        'end_date',
        'type',
        'min_nights',
        'max_nights',
        'active',
        'priority',
      ])

      tarif.merge({
        ...data,
        startDate: data.start_date ? DateTime.fromISO(data.start_date) : tarif.startDate,
        endDate: data.end_date ? DateTime.fromISO(data.end_date) : tarif.endDate,
      })

      await tarif.save()

      return response.ok({ tarif })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer un tarif
   */
  async delete({ params, response }: HttpContext) {
    try {
      const tarif = await Tarif.findOrFail(params.id)
      await tarif.delete()

      return response.ok({ message: 'Tarif supprimé' })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la suppression',
        error: error.message,
      })
    }
  }
}
