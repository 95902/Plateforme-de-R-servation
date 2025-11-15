import PDFDocument from 'pdfkit'
import { createWriteStream } from 'fs'
import { join } from 'path'
import Devis from '#models/Devis'
import env from '#start/env'

export default class DevisGeneratorService {
  /**
   * Génère PDF devis
   */
  async generateDevisPDF(devis: Devis): Promise<string> {
    await devis.load('appartement')

    const filename = `devis_${devis.numero}_${Date.now()}.pdf`
    const storagePath = env.get('STORAGE_PATH', './storage')
    const filepath = join(storagePath, 'devis', filename)

    const doc = new PDFDocument({ margin: 50 })
    const stream = createWriteStream(filepath)

    doc.pipe(stream)

    // En-tête
    doc
      .fontSize(20)
      .text('DEVIS', 50, 50)
      .fontSize(10)
      .text(`N° ${devis.numero}`, 50, 80)
      .text(`Date : ${devis.createdAt.toFormat('dd/MM/yyyy')}`, 50, 95)
      .text(`Validité : ${devis.validityDays} jours`, 50, 110)

    // Coordonnées propriétaire
    doc
      .fontSize(12)
      .text('Ferme d\'Enfer', 400, 50, { align: 'right' })
      .fontSize(10)
      .text('123 Rue de la Ferme', 400, 70, { align: 'right' })
      .text('12345 Ville', 400, 85, { align: 'right' })
      .text('contact@ferme-enfer.com', 400, 100, { align: 'right' })

    // Ligne de séparation
    doc.moveDown(2)
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke()
    doc.moveDown()

    // Informations client
    doc
      .fontSize(12)
      .text('Client', 50, doc.y)
      .fontSize(10)
      .text(`${devis.clientNom} ${devis.clientPrenom}`, 50, doc.y + 5)
      .text(devis.clientEmail, 50, doc.y + 5)

    if (devis.clientTelephone) {
      doc.text(devis.clientTelephone, 50, doc.y + 5)
    }

    doc.moveDown(2)

    // Détails séjour
    doc
      .fontSize(12)
      .text('Détails du séjour', 50, doc.y)
      .fontSize(10)
      .text(`Logement : ${devis.appartement.name}`, 50, doc.y + 5)
      .text(`Arrivée : ${devis.checkinDate.toFormat('dd/MM/yyyy')}`, 50, doc.y + 5)
      .text(`Départ : ${devis.checkoutDate.toFormat('dd/MM/yyyy')}`, 50, doc.y + 5)
      .text(`Nombre de nuits : ${devis.nights}`, 50, doc.y + 5)
      .text(`Voyageurs : ${devis.guests} personne(s)`, 50, doc.y + 5)

    doc.moveDown(2)

    // Tableau des prix
    const tableTop = doc.y

    doc
      .fontSize(12)
      .text('Désignation', 50, tableTop)
      .text('Montant', 400, tableTop, { align: 'right' })

    doc.moveTo(50, tableTop + 20).lineTo(550, tableTop + 20).stroke()

    let yPosition = tableTop + 30

    // Lignes
    doc
      .fontSize(10)
      .text(`${devis.nights} nuit(s) × ${devis.pricePerNight}€`, 50, yPosition)
      .text(`${devis.totalNightsPrice}€`, 400, yPosition, { align: 'right' })

    yPosition += 20

    doc
      .text('Frais de ménage', 50, yPosition)
      .text(`${devis.cleaningFee}€`, 400, yPosition, { align: 'right' })

    yPosition += 20

    doc
      .text('Frais de service', 50, yPosition)
      .text(`${devis.serviceFee}€`, 400, yPosition, { align: 'right' })

    // Options si présentes
    if (devis.options && devis.options.length > 0) {
      for (const option of devis.options) {
        yPosition += 20
        doc
          .text(option.name, 50, yPosition)
          .text(`${option.price}€`, 400, yPosition, { align: 'right' })
      }
    }

    // Ligne de séparation
    yPosition += 30
    doc.moveTo(50, yPosition).lineTo(550, yPosition).stroke()

    // Total
    yPosition += 10
    doc
      .fontSize(14)
      .text('TOTAL TTC', 50, yPosition)
      .text(`${devis.totalPrice}€`, 400, yPosition, { align: 'right' })

    // Conditions
    doc.moveDown(3)
    doc
      .fontSize(10)
      .text('Conditions de paiement :', 50, doc.y)
      .fontSize(9)
      .text('- Acompte de 30% à la réservation', 50, doc.y + 5)
      .text('- Solde 30 jours avant l\'arrivée', 50, doc.y + 5)
      .text('- Annulation gratuite jusqu\'à 14 jours avant l\'arrivée', 50, doc.y + 5)

    // Pied de page
    doc
      .fontSize(8)
      .text('Ferme d\'Enfer - SIRET : 123 456 789 00012', 50, 750, { align: 'center' })

    doc.end()

    // Attendre fin écriture
    await new Promise((resolve) => stream.on('finish', resolve))

    return filepath
  }

  /**
   * Génère numéro de devis unique
   */
  generateDevisNumber(): string {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    const random = Math.floor(Math.random() * 10000)
      .toString()
      .padStart(4, '0')

    return `DEV-${year}${month}${day}-${random}`
  }
}
