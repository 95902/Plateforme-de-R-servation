import mail from '@adonisjs/mail/services/main'
import Reservation from '#models/Reservation'
import Devis from '#models/Devis'

export default class EmailService {
  /**
   * Envoie email de confirmation de réservation
   */
  async sendReservationConfirmation(reservation: Reservation): Promise<void> {
    await reservation.load('user')
    await reservation.load('appartement')

    await mail.send((message) => {
      message
        .to(reservation.user.email)
        .from('noreply@ferme-enfer.com')
        .subject('Confirmation de votre réservation')
        .htmlView('emails/reservation_confirmation', {
          user: reservation.user,
          reservation: reservation,
          appartement: reservation.appartement,
        })
    })
  }

  /**
   * Envoie devis par email
   */
  async sendDevis(devis: Devis, pdfPath: string): Promise<void> {
    await devis.load('appartement')

    await mail.send((message) => {
      message
        .to(devis.clientEmail)
        .from('noreply@ferme-enfer.com')
        .subject(`Votre devis n°${devis.numero}`)
        .htmlView('emails/devis', {
          devis: devis,
          appartement: devis.appartement,
        })
        .attach(pdfPath, {
          filename: `devis_${devis.numero}.pdf`,
        })
    })
  }

  /**
   * Envoie email d'annulation
   */
  async sendCancellationEmail(reservation: Reservation): Promise<void> {
    await reservation.load('user')
    await reservation.load('appartement')

    await mail.send((message) => {
      message
        .to(reservation.user.email)
        .from('noreply@ferme-enfer.com')
        .subject('Annulation de votre réservation')
        .htmlView('emails/reservation_cancelled', {
          user: reservation.user,
          reservation: reservation,
          appartement: reservation.appartement,
        })
    })
  }

  /**
   * Envoie rappel de paiement
   */
  async sendPaymentReminder(reservation: Reservation): Promise<void> {
    await reservation.load('user')
    await reservation.load('appartement')

    await mail.send((message) => {
      message
        .to(reservation.user.email)
        .from('noreply@ferme-enfer.com')
        .subject('Rappel de paiement')
        .htmlView('emails/payment_reminder', {
          user: reservation.user,
          reservation: reservation,
        })
    })
  }
}
