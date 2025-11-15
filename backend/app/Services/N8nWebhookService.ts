import axios from 'axios'
import env from '#start/env'
import Reservation from '#models/Reservation'
import Devis from '#models/Devis'

export default class N8nWebhookService {
  private baseUrl: string

  constructor() {
    this.baseUrl = env.get('N8N_WEBHOOK_URL', 'http://localhost:5678/webhook')
  }

  /**
   * Notifie n8n qu'une réservation a été confirmée
   */
  async notifyReservationConfirmed(reservation: Reservation): Promise<void> {
    await reservation.load('user')
    await reservation.load('appartement')

    try {
      await axios.post(`${this.baseUrl}/reservation-confirmed`, {
        event: 'reservation.confirmed',
        data: {
          reservation_id: reservation.id,
          user: {
            id: reservation.user.id,
            email: reservation.user.email,
            nom: reservation.user.nom,
            prenom: reservation.user.prenom,
            telephone: reservation.user.telephone,
          },
          appartement: {
            id: reservation.appartement.id,
            name: reservation.appartement.name,
            address: reservation.appartement.fullAddress,
          },
          checkin_date: reservation.checkinDate.toFormat('yyyy-MM-dd'),
          checkout_date: reservation.checkoutDate.toFormat('yyyy-MM-dd'),
          guests: reservation.guests,
          nights: reservation.nights,
          total_price: reservation.totalPrice,
        },
      })
    } catch (error) {
      console.error('Error notifying n8n reservation confirmed:', error)
    }
  }

  /**
   * Notifie n8n qu'un devis a été généré
   */
  async notifyDevisGenerated(devis: Devis): Promise<void> {
    await devis.load('appartement')

    try {
      await axios.post(`${this.baseUrl}/devis-generated`, {
        event: 'devis.generated',
        data: {
          devis_id: devis.id,
          numero: devis.numero,
          client: {
            nom: devis.clientNom,
            prenom: devis.clientPrenom,
            email: devis.clientEmail,
            telephone: devis.clientTelephone,
          },
          appartement: {
            id: devis.appartement.id,
            name: devis.appartement.name,
          },
          checkin_date: devis.checkinDate.toFormat('yyyy-MM-dd'),
          checkout_date: devis.checkoutDate.toFormat('yyyy-MM-dd'),
          total_price: devis.totalPrice,
          pdf_path: devis.pdfPath,
        },
      })
    } catch (error) {
      console.error('Error notifying n8n devis generated:', error)
    }
  }

  /**
   * Notifie n8n qu'un paiement a été reçu
   */
  async notifyPaymentReceived(reservation: Reservation): Promise<void> {
    await reservation.load('user')

    try {
      await axios.post(`${this.baseUrl}/payment-received`, {
        event: 'payment.received',
        data: {
          reservation_id: reservation.id,
          user_email: reservation.user.email,
          amount: reservation.totalPrice,
          payment_id: reservation.stripePaymentId,
        },
      })
    } catch (error) {
      console.error('Error notifying n8n payment received:', error)
    }
  }

  /**
   * Notifie n8n qu'une réservation a été annulée
   */
  async notifyReservationCancelled(reservation: Reservation): Promise<void> {
    await reservation.load('user')

    try {
      await axios.post(`${this.baseUrl}/reservation-cancelled`, {
        event: 'reservation.cancelled',
        data: {
          reservation_id: reservation.id,
          user_email: reservation.user.email,
          checkin_date: reservation.checkinDate.toFormat('yyyy-MM-dd'),
          cancellation_reason: reservation.cancellationReason,
        },
      })
    } catch (error) {
      console.error('Error notifying n8n reservation cancelled:', error)
    }
  }

  /**
   * Trigger synchronisation calendriers
   */
  async triggerCalendarSync(appartementId: number): Promise<void> {
    try {
      await axios.post(`${this.baseUrl}/calendar-sync`, {
        event: 'calendar.sync',
        data: {
          appartement_id: appartementId,
        },
      })
    } catch (error) {
      console.error('Error triggering calendar sync:', error)
    }
  }
}
