import type { HttpContext } from '@adonisjs/core/http'
import Reservation from '#models/Reservation'
import Devis from '#models/Devis'
import User from '#models/User'
import Appartement from '#models/Appartement'
import { DateTime } from 'luxon'
import Database from '@adonisjs/lucid/services/db'

export default class AdminController {
  /**
   * Statistiques du dashboard
   */
  async dashboardStats({ response }: HttpContext) {
    try {
      const now = DateTime.now()
      const startOfMonth = now.startOf('month')
      const endOfMonth = now.endOf('month')
      const startOfYear = now.startOf('year')

      // Nombre total de réservations
      const totalReservations = await Reservation.query().count('* as total')
      const totalReservationsCount = totalReservations[0].$extras.total

      // Réservations du mois en cours
      const monthReservations = await Reservation.query()
        .whereBetween('created_at', [startOfMonth.toSQL()!, endOfMonth.toSQL()!])
        .count('* as total')
      const monthReservationsCount = monthReservations[0].$extras.total

      // Réservations confirmées
      const confirmedReservations = await Reservation.query()
        .where('status', 'confirmed')
        .count('* as total')
      const confirmedCount = confirmedReservations[0].$extras.total

      // Revenus totaux
      const totalRevenue = await Reservation.query()
        .where('payment_status', 'paid')
        .sum('total_price as total')
      const totalRevenueAmount = totalRevenue[0].$extras.total || 0

      // Revenus du mois
      const monthRevenue = await Reservation.query()
        .where('payment_status', 'paid')
        .whereBetween('created_at', [startOfMonth.toSQL()!, endOfMonth.toSQL()!])
        .sum('total_price as total')
      const monthRevenueAmount = monthRevenue[0].$extras.total || 0

      // Revenus de l'année
      const yearRevenue = await Reservation.query()
        .where('payment_status', 'paid')
        .whereBetween('created_at', [startOfYear.toSQL()!, now.toSQL()!])
        .sum('total_price as total')
      const yearRevenueAmount = yearRevenue[0].$extras.total || 0

      // Nombre de devis
      const totalDevis = await Devis.query().count('* as total')
      const totalDevisCount = totalDevis[0].$extras.total

      // Devis acceptés
      const acceptedDevis = await Devis.query().where('status', 'accepted').count('* as total')
      const acceptedDevisCount = acceptedDevis[0].$extras.total

      // Nombre d'utilisateurs
      const totalUsers = await User.query().count('* as total')
      const totalUsersCount = totalUsers[0].$extras.total

      // Nombre d'appartements
      const totalAppartements = await Appartement.query().count('* as total')
      const totalAppartementsCount = totalAppartements[0].$extras.total

      // Appartements actifs
      const activeAppartements = await Appartement.query()
        .where('active', true)
        .count('* as total')
      const activeAppartementsCount = activeAppartements[0].$extras.total

      // Taux d'occupation (estimation simplifiée)
      const totalNightsBooked = await Reservation.query()
        .where('status', 'confirmed')
        .whereBetween('checkin_date', [startOfMonth.toSQL()!, endOfMonth.toSQL()!])
        .sum('nights as total')
      const nightsBooked = totalNightsBooked[0].$extras.total || 0

      const daysInMonth = endOfMonth.diff(startOfMonth, 'days').days
      const totalAvailableNights = activeAppartementsCount * daysInMonth
      const occupancyRate =
        totalAvailableNights > 0 ? ((nightsBooked / totalAvailableNights) * 100).toFixed(1) : 0

      // Réservations récentes
      const recentReservations = await Reservation.query()
        .preload('user')
        .preload('appartement')
        .orderBy('created_at', 'desc')
        .limit(10)

      // Revenus par mois (derniers 6 mois)
      const monthlyRevenue = await Database.rawQuery(`
        SELECT
          DATE_TRUNC('month', created_at) as month,
          SUM(total_price) as revenue,
          COUNT(*) as count
        FROM reservations
        WHERE payment_status = 'paid'
          AND created_at >= NOW() - INTERVAL '6 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY month ASC
      `)

      return response.ok({
        stats: {
          reservations: {
            total: totalReservationsCount,
            month: monthReservationsCount,
            confirmed: confirmedCount,
          },
          revenue: {
            total: totalRevenueAmount,
            month: monthRevenueAmount,
            year: yearRevenueAmount,
          },
          devis: {
            total: totalDevisCount,
            accepted: acceptedDevisCount,
          },
          users: {
            total: totalUsersCount,
          },
          appartements: {
            total: totalAppartementsCount,
            active: activeAppartementsCount,
          },
          occupancy_rate: occupancyRate,
        },
        recent_reservations: recentReservations,
        monthly_revenue: monthlyRevenue.rows,
      })
    } catch (error: any) {
      return response.badRequest({
        message: 'Erreur lors de la récupération des statistiques',
        error: error.message,
      })
    }
  }
}
