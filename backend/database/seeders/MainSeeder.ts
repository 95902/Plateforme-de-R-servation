import { BaseSeeder } from '@adonisjs/lucid/seeders'
import User from '#models/User'
import Appartement from '#models/Appartement'
import Tarif from '#models/Tarif'
import Option from '#models/Option'
import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'

export default class extends BaseSeeder {
  async run() {
    // Créer utilisateurs
    const admin = await User.firstOrCreate(
      { email: 'admin@ferme-enfer.com' },
      {
        email: 'admin@ferme-enfer.com',
        password: await hash.make('admin123'),
        nom: 'Admin',
        prenom: 'Ferme',
        telephone: '+33 1 23 45 67 89',
        role: 'admin',
        emailVerified: true,
      }
    )

    const client1 = await User.firstOrCreate(
      { email: 'client1@example.com' },
      {
        email: 'client1@example.com',
        password: await hash.make('client123'),
        nom: 'Dupont',
        prenom: 'Jean',
        telephone: '+33 6 12 34 56 78',
        role: 'user',
        emailVerified: true,
      }
    )

    const client2 = await User.firstOrCreate(
      { email: 'client2@example.com' },
      {
        email: 'client2@example.com',
        password: await hash.make('client123'),
        nom: 'Martin',
        prenom: 'Marie',
        telephone: '+33 6 98 76 54 32',
        role: 'user',
        emailVerified: true,
      }
    )

    console.log('✅ Utilisateurs créés')

    // Créer appartements
    const appart1 = await Appartement.firstOrCreate(
      { name: 'Le Cottage Rustique' },
      {
        name: 'Le Cottage Rustique',
        description: `Magnifique cottage de charme au cœur de la campagne française.

Profitez d'un séjour authentique dans ce logement entièrement rénové qui allie confort moderne et charme rustique. Le cottage dispose de poutres apparentes, d'une cheminée en pierre et d'un jardin privé avec vue sur les champs.

Parfait pour une escapade romantique ou des vacances en famille, le cottage offre tout le confort nécessaire : cuisine équipée, salle de bain moderne, wifi haut débit et chauffage au sol.

Les environs regorgent d'activités : randonnées, cyclisme, visite de vignobles et marchés locaux.`,
        shortDescription: 'Cottage authentique avec jardin privé et vue sur la campagne',
        capacity: 4,
        bedrooms: 2,
        bathrooms: 1,
        beds: 2,
        surface: 65.0,
        address: '123 Chemin de la Ferme',
        city: 'Saint-Émilion',
        postalCode: '33330',
        country: 'France',
        latitude: 44.894,
        longitude: -0.156,
        basePrice: 120.0,
        cleaningFee: 80.0,
        serviceFeePercentage: 5.0,
        minNights: 2,
        maxNights: 30,
        amenities: [
          'WiFi',
          'Cuisine équipée',
          'Cheminée',
          'Jardin privé',
          'Parking gratuit',
          'Chauffage',
          'Lave-linge',
          'Barbecue',
        ],
        images: [
          'https://images.unsplash.com/photo-1568605114967-8130f3a36994',
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c',
        ],
        mainImageUrl: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994',
        active: true,
        instantBooking: true,
      }
    )

    const appart2 = await Appartement.firstOrCreate(
      { name: 'La Grange Moderne' },
      {
        name: 'La Grange Moderne',
        description: `Ancienne grange rénovée avec goût, transformée en un loft spacieux et lumineux.

Cette grange du 19ème siècle a été entièrement rénovée pour offrir un espace de vie contemporain tout en conservant son caractère authentique. Les hauts plafonds avec poutres apparentes, les grandes fenêtres et la mezzanine créent un espace unique et chaleureux.

Idéal pour les groupes ou familles, le loft peut accueillir jusqu'à 6 personnes confortablement. La cuisine ouverte est entièrement équipée, le salon dispose d'une cheminée et d'un coin lecture, et la mezzanine offre un espace nuit supplémentaire.

À proximité : caves à vin, restaurants gastronomiques, sentiers de randonnée et villages médiévaux.`,
        shortDescription: 'Loft spacieux dans une grange rénovée, idéal pour groupes',
        capacity: 6,
        bedrooms: 3,
        bathrooms: 2,
        beds: 4,
        surface: 120.0,
        address: '456 Route des Vignes',
        city: 'Bordeaux',
        postalCode: '33000',
        country: 'France',
        latitude: 44.837,
        longitude: -0.579,
        basePrice: 180.0,
        cleaningFee: 100.0,
        serviceFeePercentage: 5.0,
        minNights: 3,
        maxNights: 60,
        amenities: [
          'WiFi',
          'Cuisine équipée',
          'Cheminée',
          'Jardin',
          'Parking gratuit',
          'Chauffage',
          'Lave-linge',
          'Lave-vaisselle',
          'Climatisation',
          'Télévision',
        ],
        images: [
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
          'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3',
          'https://images.unsplash.com/photo-1600573472592-401b489a3cdc',
        ],
        mainImageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c',
        active: true,
        instantBooking: false,
      }
    )

    console.log('✅ Appartements créés')

    // Créer tarifs saisonniers
    const now = DateTime.now()

    // Tarif haute saison (été)
    await Tarif.firstOrCreate(
      {
        appartementId: appart1.id,
        type: 'season',
        name: 'Haute saison été 2025',
      },
      {
        appartementId: appart1.id,
        name: 'Haute saison été 2025',
        description: 'Tarif juillet-août',
        price: 150.0,
        startDate: DateTime.fromObject({ year: 2025, month: 7, day: 1 }),
        endDate: DateTime.fromObject({ year: 2025, month: 8, day: 31 }),
        type: 'season',
        active: true,
        priority: 10,
      }
    )

    // Tarif week-end
    await Tarif.firstOrCreate(
      {
        appartementId: appart1.id,
        type: 'weekend',
        name: 'Week-end',
      },
      {
        appartementId: appart1.id,
        name: 'Week-end',
        description: 'Supplément week-end',
        price: 140.0,
        startDate: now.startOf('year'),
        endDate: now.endOf('year'),
        type: 'weekend',
        minNights: 2,
        active: true,
        priority: 5,
      }
    )

    // Tarif haute saison pour appart 2
    await Tarif.firstOrCreate(
      {
        appartementId: appart2.id,
        type: 'season',
        name: 'Haute saison été 2025',
      },
      {
        appartementId: appart2.id,
        name: 'Haute saison été 2025',
        description: 'Tarif juillet-août',
        price: 220.0,
        startDate: DateTime.fromObject({ year: 2025, month: 7, day: 1 }),
        endDate: DateTime.fromObject({ year: 2025, month: 8, day: 31 }),
        type: 'season',
        active: true,
        priority: 10,
      }
    )

    console.log('✅ Tarifs créés')

    // Créer options
    await Option.firstOrCreate(
      {
        appartementId: appart1.id,
        name: 'Linge de maison',
      },
      {
        appartementId: appart1.id,
        name: 'Linge de maison',
        description: 'Draps, serviettes et linge de toilette fournis',
        price: 25.0,
        type: 'per_stay',
        mandatory: false,
        active: true,
      }
    )

    await Option.firstOrCreate(
      {
        appartementId: appart1.id,
        name: 'Petit déjeuner',
      },
      {
        appartementId: appart1.id,
        name: 'Petit déjeuner',
        description: 'Panier petit déjeuner avec produits locaux',
        price: 15.0,
        type: 'per_person',
        mandatory: false,
        active: true,
        maxQuantity: 4,
      }
    )

    await Option.firstOrCreate(
      {
        appartementId: appart2.id,
        name: 'Linge de maison',
      },
      {
        appartementId: appart2.id,
        name: 'Linge de maison',
        description: 'Draps, serviettes et linge de toilette fournis',
        price: 35.0,
        type: 'per_stay',
        mandatory: false,
        active: true,
      }
    )

    console.log('✅ Options créées')

    console.log('')
    console.log('🎉 Seeding terminé avec succès!')
    console.log('')
    console.log('📝 Comptes de test créés:')
    console.log('   Admin: admin@ferme-enfer.com / admin123')
    console.log('   Client 1: client1@example.com / client123')
    console.log('   Client 2: client2@example.com / client123')
  }
}
