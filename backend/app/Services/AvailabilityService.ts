import { DateTime } from 'luxon'
import Reservation from '#models/Reservation'
import CalendarSync from '#models/CalendarSync'
import Appartement from '#models/Appartement'
import Tarif from '#models/Tarif'
import axios from 'axios'

interface AvailabilityResult {
  available: boolean
  reason?: string
  blockedDates?: string[]
}

interface PriceBreakdown {
  total: number
  breakdown: {
    nights: number
    pricePerNight: number
    totalNightsPrice: number
    cleaningFee: number
    serviceFee: number
    options: Array<{ name: string; price: number }>
  }
}

export default class AvailabilityService {
  /**
   * Vérifie si appartement disponible pour dates données
   */
  async checkAvailability(
    appartementId: number,
    checkinDate: string,
    checkoutDate: string
  ): Promise<AvailabilityResult> {
    const checkin = DateTime.fromISO(checkinDate)
    const checkout = DateTime.fromISO(checkoutDate)

    // Vérifier validité des dates
    if (checkin >= checkout) {
      return {
        available: false,
        reason: 'La date de départ doit être après la date d\'arrivée',
      }
    }

    if (checkin < DateTime.now().startOf('day')) {
      return {
        available: false,
        reason: 'La date d\'arrivée ne peut pas être dans le passé',
      }
    }

    // Récupérer l'appartement
    const appartement = await Appartement.find(appartementId)
    if (!appartement || !appartement.active) {
      return {
        available: false,
        reason: 'Appartement non disponible',
      }
    }

    // Vérifier durée min/max
    const nights = checkout.diff(checkin, 'days').days
    if (nights < appartement.minNights) {
      return {
        available: false,
        reason: `Durée minimum de ${appartement.minNights} nuit(s) requise`,
      }
    }

    if (appartement.maxNights && nights > appartement.maxNights) {
      return {
        available: false,
        reason: `Durée maximum de ${appartement.maxNights} nuit(s)`,
      }
    }

    // 1. Vérifier réservations internes (DB)
    const conflictingReservations = await Reservation.query()
      .where('appartement_id', appartementId)
      .whereIn('status', ['pending', 'confirmed'])
      .where((query) => {
        query
          .whereBetween('checkin_date', [checkinDate, checkoutDate])
          .orWhereBetween('checkout_date', [checkinDate, checkoutDate])
          .orWhere((subQuery) => {
            subQuery
              .where('checkin_date', '<=', checkinDate)
              .where('checkout_date', '>=', checkoutDate)
          })
      })

    if (conflictingReservations.length > 0) {
      return {
        available: false,
        reason: 'Déjà réservé pour ces dates',
        blockedDates: this.extractBlockedDates(conflictingReservations),
      }
    }

    // 2. Vérifier calendriers externes (Airbnb, Booking)
    const externalConflicts = await this.checkExternalCalendars(appartementId, checkin, checkout)

    if (externalConflicts.length > 0) {
      return {
        available: false,
        reason: 'Réservé sur plateforme externe',
        blockedDates: externalConflicts,
      }
    }

    return { available: true }
  }

  /**
   * Vérifie calendriers externes (iCal Airbnb/Booking)
   */
  private async checkExternalCalendars(
    appartementId: number,
    checkin: DateTime,
    checkout: DateTime
  ): Promise<string[]> {
    const calendarSyncs = await CalendarSync.query()
      .where('appartement_id', appartementId)
      .where('active', true)

    const blockedDates: string[] = []

    for (const sync of calendarSyncs) {
      try {
        // Fetch iCal
        const response = await axios.get(sync.icalUrl, { timeout: 5000 })
        const icalData = response.data

        // Parse simple iCal (basique - à améliorer avec node-ical)
        const events = this.parseICalSimple(icalData)

        // Vérifier conflits
        for (const event of events) {
          const eventStart = DateTime.fromISO(event.start)
          const eventEnd = DateTime.fromISO(event.end)

          // Check overlap
          if (
            (eventStart >= checkin && eventStart < checkout) ||
            (eventEnd > checkin && eventEnd <= checkout) ||
            (eventStart <= checkin && eventEnd >= checkout)
          ) {
            // Conflit détecté
            let current = eventStart
            while (current < eventEnd) {
              blockedDates.push(current.toISODate()!)
              current = current.plus({ days: 1 })
            }
          }
        }
      } catch (error) {
        console.error(`Error syncing calendar ${sync.id}:`, error)
      }
    }

    return [...new Set(blockedDates)]
  }

  /**
   * Parse iCal simple (version basique)
   */
  private parseICalSimple(icalData: string): Array<{ start: string; end: string }> {
    const events: Array<{ start: string; end: string }> = []
    const lines = icalData.split('\n')

    let inEvent = false
    let currentEvent: any = {}

    for (const line of lines) {
      const trimmed = line.trim()

      if (trimmed === 'BEGIN:VEVENT') {
        inEvent = true
        currentEvent = {}
      } else if (trimmed === 'END:VEVENT') {
        inEvent = false
        if (currentEvent.start && currentEvent.end) {
          events.push(currentEvent)
        }
      } else if (inEvent) {
        if (trimmed.startsWith('DTSTART')) {
          const date = trimmed.split(':')[1]
          currentEvent.start = this.icalDateToISO(date)
        } else if (trimmed.startsWith('DTEND')) {
          const date = trimmed.split(':')[1]
          currentEvent.end = this.icalDateToISO(date)
        }
      }
    }

    return events
  }

  /**
   * Convertit date iCal en ISO
   */
  private icalDateToISO(icalDate: string): string {
    // Format: 20231225 ou 20231225T120000Z
    const cleaned = icalDate.replace(/[TZ]/g, '')
    const year = cleaned.substring(0, 4)
    const month = cleaned.substring(4, 6)
    const day = cleaned.substring(6, 8)
    return `${year}-${month}-${day}`
  }

  /**
   * Calcule prix pour période donnée
   */
  async calculatePrice(
    appartementId: number,
    checkinDate: string,
    checkoutDate: string,
    guests: number
  ): Promise<PriceBreakdown> {
    const checkin = DateTime.fromISO(checkinDate)
    const checkout = DateTime.fromISO(checkoutDate)
    const nights = checkout.diff(checkin, 'days').days

    const appartement = await Appartement.findOrFail(appartementId)

    // Récupérer tarifs applicables
    const tarifs = await Tarif.query()
      .where('appartement_id', appartementId)
      .where('active', true)
      .where((query) => {
        query
          .where((q) => {
            q.where('start_date', '<=', checkoutDate).where('end_date', '>=', checkinDate)
          })
      })
      .orderBy('priority', 'desc')

    // Calculer prix par nuit (moyenne pondérée si variations)
    let totalNightsPrice = 0
    let current = checkin

    while (current < checkout) {
      // Trouver tarif applicable pour cette date
      const applicableTarif = tarifs.find((t) => t.isValidForDate(current))
      const priceForNight = applicableTarif ? applicableTarif.price : appartement.basePrice

      totalNightsPrice += priceForNight
      current = current.plus({ days: 1 })
    }

    const avgPricePerNight = Math.round(totalNightsPrice / nights)

    // Frais de ménage
    const cleaningFee = appartement.cleaningFee

    // Frais de service (pourcentage)
    const serviceFee = Math.round((totalNightsPrice + cleaningFee) * (appartement.serviceFeePercentage / 100))

    // Options (à implémenter selon besoins)
    const options: Array<{ name: string; price: number }> = []

    const total = totalNightsPrice + cleaningFee + serviceFee

    return {
      total,
      breakdown: {
        nights,
        pricePerNight: avgPricePerNight,
        totalNightsPrice,
        cleaningFee,
        serviceFee,
        options,
      },
    }
  }

  /**
   * Extrait dates bloquées des réservations
   */
  private extractBlockedDates(reservations: Reservation[]): string[] {
    const blockedDates: string[] = []

    for (const reservation of reservations) {
      let current = reservation.checkinDate
      while (current <= reservation.checkoutDate) {
        blockedDates.push(current.toISODate()!)
        current = current.plus({ days: 1 })
      }
    }

    return [...new Set(blockedDates)]
  }
}
