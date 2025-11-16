import type { HttpContext } from '@adonisjs/core/http'
import Devis from '#models/Devis'
import { DateTime } from 'luxon'
import AvailabilityService from '#services/AvailabilityService'
import DevisGeneratorService from '#services/DevisGeneratorService'
import EmailService from '#services/EmailService'
import N8nWebhookService from '#services/N8nWebhookService'

export default class DevisController {
  private availabilityService = new AvailabilityService()
  private devisGenerator = new DevisGeneratorService()
  private emailService = new EmailService()
  private n8nService = new N8nWebhookService()

  /**
   * Liste tous les devis (admin)
   */
  async index({ response }: HttpContext) {
    try {
      const devis = await Devis.query()
        .preload('appartement')
        .orderBy('created_at', 'desc')

      return response.ok({ devis })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des devis',
        error: error.message,
      })
    }
  }

  /**
   * Créer un nouveau devis
   */
  async create({ request, response }: HttpContext) {
    try {
      const data = request.only([
        'appartement_id',
        'checkin_date',
        'checkout_date',
        'guests',
        'client_nom',
        'client_prenom',
        'client_email',
        'client_telephone',
        'notes',
      ])

      // Vérifier disponibilité
      const availability = await this.availabilityService.checkAvailability(
        data.appartement_id,
        data.checkin_date,
        data.checkout_date
      )

      if (!availability.available) {
        return response.conflict({
          message: 'Appartement non disponible pour ces dates',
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

      // Générer numéro de devis
      const numero = this.devisGenerator.generateDevisNumber()

      // Créer devis
      const devis = await Devis.create({
        numero,
        appartementId: data.appartement_id,
        clientNom: data.client_nom,
        clientPrenom: data.client_prenom,
        clientEmail: data.client_email,
        clientTelephone: data.client_telephone,
        checkinDate: DateTime.fromISO(data.checkin_date),
        checkoutDate: DateTime.fromISO(data.checkout_date),
        guests: data.guests,
        nights: pricing.breakdown.nights,
        pricePerNight: pricing.breakdown.pricePerNight,
        totalNightsPrice: pricing.breakdown.totalNightsPrice,
        cleaningFee: pricing.breakdown.cleaningFee,
        serviceFee: pricing.breakdown.serviceFee,
        totalPrice: pricing.total,
        validityDays: 30,
        expiresAt: DateTime.now().plus({ days: 30 }),
        status: 'draft',
        notes: data.notes,
      })

      await devis.load('appartement')

      // Générer PDF
      const pdfPath = await this.devisGenerator.generateDevisPDF(devis)
      devis.pdfPath = pdfPath
      await devis.save()

      return response.created({ devis })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la création du devis',
        error: error.message,
      })
    }
  }

  /**
   * Afficher un devis
   */
  async show({ params, response }: HttpContext) {
    try {
      const devis = await Devis.query()
        .where('id', params.id)
        .preload('appartement')
        .firstOrFail()

      return response.ok({ devis })
    } catch (error: any) {
      return response.notFound({ message: 'Devis non trouvé' })
    }
  }

  /**
   * Télécharger le PDF d'un devis
   */
  async downloadPDF({ params, response }: HttpContext) {
    try {
      const devis = await Devis.findOrFail(params.id)

      if (!devis.pdfPath) {
        return response.notFound({ message: 'PDF non disponible' })
      }

      return response.download(devis.pdfPath)
    } catch (error: any) {
      return response.notFound({ message: 'Devis non trouvé' })
    }
  }

  /**
   * Mettre à jour le statut d'un devis (admin)
   */
  async updateStatus({ params, request, response }: HttpContext) {
    try {
      const devis = await Devis.findOrFail(params.id)
      const { status } = request.only(['status'])

      const oldStatus = devis.status
      devis.status = status

      // Mettre à jour les timestamps selon le statut
      if (status === 'sent' && oldStatus === 'draft') {
        devis.sentAt = DateTime.now()

        // Envoyer par email
        await devis.load('appartement')
        if (devis.pdfPath) {
          await this.emailService.sendDevis(devis, devis.pdfPath)
        }
        await this.n8nService.notifyDevisGenerated(devis)
      } else if (status === 'accepted') {
        devis.acceptedAt = DateTime.now()
      } else if (status === 'rejected') {
        devis.rejectedAt = DateTime.now()
      }

      await devis.save()

      return response.ok({ devis })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la mise à jour',
        error: error.message,
      })
    }
  }
}
