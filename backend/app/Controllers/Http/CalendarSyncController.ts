import type { HttpContext } from '@adonisjs/core/http'
import CalendarSync from '#models/CalendarSync'
import CalendarService from '#services/CalendarService'

export default class CalendarSyncController {
  private calendarService = new CalendarService()

  /**
   * Liste toutes les synchronisations de calendrier
   */
  async index({ request, response }: HttpContext) {
    try {
      const { appartement_id } = request.qs()

      let query = CalendarSync.query().preload('appartement')

      if (appartement_id) {
        query = query.where('appartement_id', appartement_id)
      }

      const syncs = await query.orderBy('created_at', 'desc')

      return response.ok({ calendar_syncs: syncs })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des synchronisations',
        error: error.message,
      })
    }
  }

  /**
   * Créer une synchronisation de calendrier
   */
  async create({ request, response }: HttpContext) {
    try {
      const data = request.only([
        'appartement_id',
        'platform',
        'name',
        'ical_url',
        'active',
        'bidirectional',
        'sync_interval_minutes',
      ])

      const sync = await CalendarSync.create(data)

      return response.created({ calendar_sync: sync })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création de la synchronisation',
        error: error.message,
      })
    }
  }

  /**
   * Mettre à jour une synchronisation
   */
  async update({ params, request, response }: HttpContext) {
    try {
      const sync = await CalendarSync.findOrFail(params.id)

      const data = request.only([
        'platform',
        'name',
        'ical_url',
        'active',
        'bidirectional',
        'sync_interval_minutes',
      ])

      sync.merge(data)
      await sync.save()

      return response.ok({ calendar_sync: sync })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }

  /**
   * Supprimer une synchronisation
   */
  async delete({ params, response }: HttpContext) {
    try {
      const sync = await CalendarSync.findOrFail(params.id)
      await sync.delete()

      return response.ok({ message: 'Synchronisation supprimée' })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la suppression',
        error: error.message,
      })
    }
  }

  /**
   * Déclencher une synchronisation manuelle
   */
  async triggerSync({ request, response }: HttpContext) {
    try {
      const { appartement_id } = request.only(['appartement_id'])

      await this.calendarService.syncExternalCalendars(appartement_id)

      return response.ok({ message: 'Synchronisation déclenchée' })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la synchronisation',
        error: error.message,
      })
    }
  }
}
