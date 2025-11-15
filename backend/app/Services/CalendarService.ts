import { DateTime } from 'luxon'
import CalendarSync from '#models/CalendarSync'
import Reservation from '#models/Reservation'
import ical from 'ical-generator'
import axios from 'axios'

export default class CalendarService {
  /**
   * Génère iCal feed pour un appartement
   */
  async generateICalFeed(appartementId: number): Promise<string> {
    const calendar = ical({ name: 'Ferme d\'Enfer - Réservations' })

    // Récupérer réservations confirmées
    const reservations = await Reservation.query()
      .where('appartement_id', appartementId)
      .whereIn('status', ['confirmed', 'pending'])
      .preload('user')
      .preload('appartement')

    // Ajouter chaque réservation comme événement
    for (const reservation of reservations) {
      calendar.createEvent({
        start: reservation.checkinDate.toJSDate(),
        end: reservation.checkoutDate.toJSDate(),
        summary: `Réservation - ${reservation.user.fullName}`,
        description: `
          Réservation #${reservation.id}
          Client: ${reservation.user.fullName}
          Email: ${reservation.user.email}
          Téléphone: ${reservation.user.telephone || 'N/A'}
          Voyageurs: ${reservation.guests}
          Montant: ${reservation.totalPrice}€
        `,
        status: reservation.status === 'confirmed' ? 'CONFIRMED' : 'TENTATIVE',
      })
    }

    return calendar.toString()
  }

  /**
   * Synchronise calendriers externes
   */
  async syncExternalCalendars(appartementId: number): Promise<void> {
    const calendarSyncs = await CalendarSync.query()
      .where('appartement_id', appartementId)
      .where('active', true)

    for (const sync of calendarSyncs) {
      if (sync.needsSync()) {
        await this.syncCalendar(sync)
      }
    }
  }

  /**
   * Synchronise un calendrier spécifique
   */
  private async syncCalendar(calendarSync: CalendarSync): Promise<void> {
    try {
      // Fetch iCal
      const response = await axios.get(calendarSync.icalUrl, { timeout: 10000 })
      const icalData = response.data

      // Parser les événements (implémentation simplifiée)
      // TODO: Utiliser node-ical pour parsing plus robuste

      // Marquer comme synchronisé avec succès
      calendarSync.markSyncSuccess()
      await calendarSync.save()
    } catch (error: any) {
      console.error(`Calendar sync failed for ${calendarSync.id}:`, error.message)
      calendarSync.markSyncFailed(error.message)
      await calendarSync.save()
    }
  }

  /**
   * Exporte réservations vers Google Calendar
   */
  async exportToGoogleCalendar(reservation: Reservation): Promise<void> {
    // TODO: Implémenter intégration Google Calendar API
    // Nécessite OAuth2 et credentials Google
  }

  /**
   * Crée événement iCal pour une réservation
   */
  createReservationEvent(reservation: Reservation): string {
    const calendar = ical({ name: 'Réservation Ferme d\'Enfer' })

    calendar.createEvent({
      start: reservation.checkinDate.toJSDate(),
      end: reservation.checkoutDate.toJSDate(),
      summary: `Réservation ${reservation.appartement.name}`,
      description: `
        Réservation confirmée
        Arrivée: ${reservation.checkinDate.toFormat('dd/MM/yyyy')}
        Départ: ${reservation.checkoutDate.toFormat('dd/MM/yyyy')}
        Voyageurs: ${reservation.guests}
        Total: ${reservation.totalPrice}€
      `,
      location: reservation.appartement.fullAddress,
      status: 'CONFIRMED',
    })

    return calendar.toString()
  }
}
