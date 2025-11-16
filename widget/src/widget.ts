/**
 * Widget de réservation pour Ferme d'Enfer
 * À intégrer via <script> tag sur n'importe quel site
 */

import './styles.css'

interface WidgetConfig {
  apiUrl: string
  appartementId: string
  theme?: 'light' | 'dark'
  language?: 'fr' | 'en'
  primaryColor?: string
}

interface AvailabilityResponse {
  available: boolean
  reason?: string
}

interface PriceResponse {
  total: number
  breakdown: {
    nights: number
    pricePerNight: number
    totalNightsPrice: number
    cleaningFee: number
    serviceFee: number
  }
}

class BookingWidget {
  private config: WidgetConfig
  private container: HTMLElement
  private checkinDate: string = ''
  private checkoutDate: string = ''
  private guests: number = 2

  constructor(containerId: string, config: WidgetConfig) {
    this.config = {
      theme: 'light',
      language: 'fr',
      primaryColor: '#22c55e',
      ...config,
    }

    const container = document.getElementById(containerId)
    if (!container) {
      throw new Error(`Container #${containerId} not found`)
    }

    this.container = container
    this.render()
    this.attachEventListeners()
  }

  private render() {
    const { theme, primaryColor } = this.config

    this.container.innerHTML = `
      <div class="ferme-enfer-widget" data-theme="${theme}" style="--primary-color: ${primaryColor}">
        <div class="widget-header">
          <h3 class="widget-title">Réserver votre séjour</h3>
        </div>

        <div class="widget-body">
          <!-- Date d'arrivée -->
          <div class="form-group">
            <label for="checkin-date" class="form-label">Date d'arrivée</label>
            <input
              type="date"
              id="checkin-date"
              class="form-input"
              min="${this.getTodayDate()}"
            />
          </div>

          <!-- Date de départ -->
          <div class="form-group">
            <label for="checkout-date" class="form-label">Date de départ</label>
            <input
              type="date"
              id="checkout-date"
              class="form-input"
              min="${this.getTodayDate()}"
            />
          </div>

          <!-- Nombre de personnes -->
          <div class="form-group">
            <label for="guests-count" class="form-label">Voyageurs</label>
            <select id="guests-count" class="form-input">
              <option value="1">1 personne</option>
              <option value="2" selected>2 personnes</option>
              <option value="3">3 personnes</option>
              <option value="4">4 personnes</option>
              <option value="5">5 personnes</option>
              <option value="6">6 personnes</option>
            </select>
          </div>

          <!-- Status disponibilité -->
          <div id="availability-status" class="status-box"></div>

          <!-- Prix estimé -->
          <div id="price-estimate" class="price-box"></div>

          <!-- Bouton réserver -->
          <button id="book-now-btn" class="btn-primary" disabled>
            Vérifier disponibilité
          </button>
        </div>
      </div>
    `
  }

  private attachEventListeners() {
    const checkinInput = document.getElementById('checkin-date') as HTMLInputElement
    const checkoutInput = document.getElementById('checkout-date') as HTMLInputElement
    const guestsSelect = document.getElementById('guests-count') as HTMLSelectElement
    const bookBtn = document.getElementById('book-now-btn') as HTMLButtonElement

    checkinInput?.addEventListener('change', () => {
      this.checkinDate = checkinInput.value
      this.updateCheckoutMin()
      this.checkAvailability()
    })

    checkoutInput?.addEventListener('change', () => {
      this.checkoutDate = checkoutInput.value
      this.checkAvailability()
    })

    guestsSelect?.addEventListener('change', () => {
      this.guests = parseInt(guestsSelect.value)
      this.checkAvailability()
    })

    bookBtn?.addEventListener('click', () => this.redirectToBooking())
  }

  private updateCheckoutMin() {
    const checkoutInput = document.getElementById('checkout-date') as HTMLInputElement
    if (checkoutInput && this.checkinDate) {
      const nextDay = new Date(this.checkinDate)
      nextDay.setDate(nextDay.getDate() + 1)
      checkoutInput.min = nextDay.toISOString().split('T')[0]
    }
  }

  private async checkAvailability() {
    if (!this.checkinDate || !this.checkoutDate) {
      return
    }

    const statusBox = document.getElementById('availability-status')!
    const priceBox = document.getElementById('price-estimate')!
    const bookBtn = document.getElementById('book-now-btn') as HTMLButtonElement

    // Afficher loading
    statusBox.innerHTML = '<div class="loading">Vérification...</div>'
    priceBox.innerHTML = ''
    bookBtn.disabled = true
    bookBtn.textContent = 'Vérification...'

    try {
      // Vérifier disponibilité
      const availabilityRes = await fetch(`${this.config.apiUrl}/api/availability/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appartement_id: this.config.appartementId,
          checkin_date: this.checkinDate,
          checkout_date: this.checkoutDate,
        }),
      })

      const availability: AvailabilityResponse = await availabilityRes.json()

      if (!availability.available) {
        statusBox.innerHTML = `
          <div class="status-unavailable">
            ❌ Non disponible
            ${availability.reason ? `<div class="status-reason">${availability.reason}</div>` : ''}
          </div>
        `
        bookBtn.disabled = true
        bookBtn.textContent = 'Non disponible'
        return
      }

      // Calculer prix
      const priceRes = await fetch(`${this.config.apiUrl}/api/availability/price`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appartement_id: this.config.appartementId,
          checkin_date: this.checkinDate,
          checkout_date: this.checkoutDate,
          guests: this.guests,
        }),
      })

      const pricing: PriceResponse = await priceRes.json()

      statusBox.innerHTML = '<div class="status-available">✅ Disponible</div>'

      priceBox.innerHTML = `
        <div class="price-breakdown">
          <div class="price-line">
            <span>${pricing.breakdown.nights} nuit(s) × ${pricing.breakdown.pricePerNight}€</span>
            <span>${pricing.breakdown.totalNightsPrice}€</span>
          </div>
          <div class="price-line">
            <span>Frais de ménage</span>
            <span>${pricing.breakdown.cleaningFee}€</span>
          </div>
          <div class="price-line">
            <span>Frais de service</span>
            <span>${pricing.breakdown.serviceFee}€</span>
          </div>
          <div class="price-total">
            <strong>Total</strong>
            <strong>${pricing.total}€</strong>
          </div>
        </div>
      `

      bookBtn.disabled = false
      bookBtn.textContent = 'Réserver maintenant'
      bookBtn.classList.add('available')
    } catch (error) {
      console.error('Widget error:', error)
      statusBox.innerHTML = '<div class="status-error">⚠️ Erreur de vérification</div>'
      bookBtn.disabled = true
      bookBtn.textContent = 'Erreur'
    }
  }

  private redirectToBooking() {
    const bookingUrl = new URL('/reservation', window.location.origin)
    bookingUrl.searchParams.set('appartement', this.config.appartementId)
    bookingUrl.searchParams.set('checkin', this.checkinDate)
    bookingUrl.searchParams.set('checkout', this.checkoutDate)
    bookingUrl.searchParams.set('guests', this.guests.toString())

    window.location.href = bookingUrl.toString()
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0]
  }
}

// Export pour usage global
;(window as any).BookingWidget = BookingWidget

export default BookingWidget
