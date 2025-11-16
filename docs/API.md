# Documentation API - Ferme d'Enfer

Documentation complète de l'API REST de la plateforme de réservation.

## 📋 Base URL

```
Développement: http://localhost:3333
Production: https://api.votre-domaine.com
```

## 🔐 Authentification

L'API utilise deux modes d'authentification :

### Session-based (recommandé pour l'app web)
```http
POST /api/auth/login
Cookie: adonis-session=xxx
```

### Token-based (pour applications tierces)
```http
Authorization: Bearer YOUR_TOKEN
```

---

## 🔓 Routes Publiques

### Authentication

#### POST /api/auth/register
Créer un nouveau compte utilisateur.

**Request:**
```json
{
  "email": "client@example.com",
  "password": "motdepasse123",
  "nom": "Dupont",
  "prenom": "Jean",
  "telephone": "+33 6 12 34 56 78",
  "adresse": "123 Rue Example, Paris"
}
```

**Response:** `201 Created`
```json
{
  "message": "Compte créé avec succès",
  "user": {
    "id": 1,
    "email": "client@example.com",
    "nom": "Dupont",
    "prenom": "Jean",
    "role": "user"
  }
}
```

#### POST /api/auth/login
Se connecter avec email et mot de passe.

**Request:**
```json
{
  "email": "client@example.com",
  "password": "motdepasse123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Connexion réussie",
  "user": {
    "id": 1,
    "email": "client@example.com",
    "nom": "Dupont",
    "prenom": "Jean",
    "role": "user"
  }
}
```

#### POST /api/auth/logout
Se déconnecter (nécessite authentification).

**Response:** `200 OK`
```json
{
  "message": "Déconnexion réussie"
}
```

#### GET /api/auth/me
Récupérer les informations de l'utilisateur connecté.

**Response:** `200 OK`
```json
{
  "user": {
    "id": 1,
    "email": "client@example.com",
    "nom": "Dupont",
    "prenom": "Jean",
    "telephone": "+33 6 12 34 56 78",
    "adresse": "123 Rue Example, Paris",
    "role": "user"
  }
}
```

---

### Appartements

#### GET /api/appartements
Liste tous les appartements actifs.

**Query Parameters:**
- `active_only` (boolean): Filtrer uniquement les appartements actifs (défaut: true)

**Response:** `200 OK`
```json
{
  "appartements": [
    {
      "id": 1,
      "name": "Le Cottage Rustique",
      "description": "Magnifique cottage...",
      "shortDescription": "Cottage authentique...",
      "capacity": 4,
      "bedrooms": 2,
      "bathrooms": 1,
      "beds": 2,
      "surface": 65.0,
      "basePrice": 120.0,
      "cleaningFee": 80.0,
      "serviceFeePercentage": 5.0,
      "minNights": 2,
      "maxNights": 30,
      "amenities": ["WiFi", "Cuisine équipée", "Jardin"],
      "images": ["url1", "url2"],
      "mainImageUrl": "url",
      "active": true,
      "tarifs": [...]
    }
  ]
}
```

#### GET /api/appartements/:id
Récupérer un appartement spécifique avec ses tarifs et options.

**Response:** `200 OK`
```json
{
  "appartement": {
    "id": 1,
    "name": "Le Cottage Rustique",
    ...
    "tarifs": [...],
    "options": [...]
  }
}
```

---

### Disponibilité et Prix

#### POST /api/availability/check
Vérifier la disponibilité d'un appartement.

**Request:**
```json
{
  "appartement_id": 1,
  "checkin_date": "2025-07-01",
  "checkout_date": "2025-07-07"
}
```

**Response:** `200 OK`
```json
{
  "available": true
}
```

**Response (Non disponible):** `200 OK`
```json
{
  "available": false,
  "reason": "Déjà réservé pour ces dates",
  "blockedDates": ["2025-07-01", "2025-07-02", "2025-07-03"]
}
```

#### POST /api/availability/price
Calculer le prix pour une période donnée.

**Request:**
```json
{
  "appartement_id": 1,
  "checkin_date": "2025-07-01",
  "checkout_date": "2025-07-07",
  "guests": 4
}
```

**Response:** `200 OK`
```json
{
  "total": 820,
  "breakdown": {
    "nights": 6,
    "pricePerNight": 120,
    "totalNightsPrice": 720,
    "cleaningFee": 80,
    "serviceFee": 20,
    "options": []
  }
}
```

---

### Réservations

#### POST /api/reservations
Créer une nouvelle réservation.

**Request:**
```json
{
  "appartement_id": 1,
  "checkin_date": "2025-07-01",
  "checkout_date": "2025-07-07",
  "guests": 4,
  "client_info": {
    "nom": "Dupont",
    "prenom": "Jean",
    "email": "client@example.com",
    "telephone": "+33 6 12 34 56 78"
  }
}
```

**Response:** `201 Created`
```json
{
  "reservation": {
    "id": 1,
    "userId": 1,
    "appartementId": 1,
    "checkinDate": "2025-07-01",
    "checkoutDate": "2025-07-07",
    "guests": 4,
    "nights": 6,
    "totalPrice": 820,
    "status": "pending",
    "paymentStatus": "pending"
  },
  "stripe_checkout_url": "https://checkout.stripe.com/pay/xxx"
}
```

#### GET /api/reservations/:id
Récupérer une réservation spécifique.

**Response:** `200 OK`
```json
{
  "reservation": {
    "id": 1,
    ...
    "user": {...},
    "appartement": {...},
    "messages": [...]
  }
}
```

#### GET /api/reservations/:id/status
Obtenir le statut d'une réservation.

**Response:** `200 OK`
```json
{
  "status": "confirmed",
  "payment_status": "paid"
}
```

---

### Devis

#### POST /api/devis
Créer un devis (sans réservation immédiate).

**Request:**
```json
{
  "appartement_id": 1,
  "checkin_date": "2025-07-01",
  "checkout_date": "2025-07-07",
  "guests": 4,
  "client_nom": "Dupont",
  "client_prenom": "Jean",
  "client_email": "client@example.com",
  "client_telephone": "+33 6 12 34 56 78",
  "notes": "Demande spéciale..."
}
```

**Response:** `201 Created`
```json
{
  "devis": {
    "id": 1,
    "numero": "DEV-20250101-0001",
    "totalPrice": 820,
    "status": "draft",
    "validityDays": 30,
    "expiresAt": "2025-01-31",
    "pdfPath": "/storage/devis/devis_xxx.pdf"
  }
}
```

#### GET /api/devis/:id
Consulter un devis.

**Response:** `200 OK`
```json
{
  "devis": {
    "id": 1,
    "numero": "DEV-20250101-0001",
    ...
  }
}
```

#### GET /api/devis/:id/pdf
Télécharger le PDF d'un devis.

**Response:** `200 OK` (File download)

---

### Paiements

#### POST /api/payments/create-checkout-session
Créer une session de paiement Stripe.

**Request:**
```json
{
  "reservation_id": 1
}
```

**Response:** `200 OK`
```json
{
  "session_id": "cs_xxx",
  "checkout_url": "https://checkout.stripe.com/pay/xxx"
}
```

#### POST /api/payments/webhook
Webhook Stripe (géré automatiquement par Stripe).

**Headers:**
```
stripe-signature: xxx
```

---

### Chat

#### GET /api/chat/conversations/:id
Récupérer une conversation (réservation).

**Response:** `200 OK`
```json
{
  "reservation": {
    "id": 1,
    "user": {...},
    "appartement": {...}
  }
}
```

#### GET /api/chat/conversations/:id/messages
Récupérer les messages d'une conversation.

**Response:** `200 OK`
```json
{
  "messages": [
    {
      "id": 1,
      "reservationId": 1,
      "senderId": 1,
      "content": "Bonjour!",
      "isRead": true,
      "createdAt": "2025-01-01T10:00:00",
      "sender": {
        "id": 1,
        "nom": "Dupont",
        "prenom": "Jean"
      }
    }
  ]
}
```

#### POST /api/chat/conversations/:id/messages
Envoyer un message.

**Request:**
```json
{
  "content": "Bonjour, j'ai une question...",
  "attachments": [
    {
      "url": "https://...",
      "type": "image",
      "name": "photo.jpg"
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "message": {
    "id": 1,
    "content": "Bonjour, j'ai une question...",
    ...
  }
}
```

---

## 🔒 Routes Administrateur

Toutes ces routes nécessitent l'authentification avec un compte admin.

### Dashboard

#### GET /api/admin/dashboard/stats
Récupérer les statistiques du dashboard.

**Response:** `200 OK`
```json
{
  "stats": {
    "reservations": {
      "total": 150,
      "month": 12,
      "confirmed": 140
    },
    "revenue": {
      "total": 45000,
      "month": 3500,
      "year": 42000
    },
    "devis": {
      "total": 50,
      "accepted": 30
    },
    "occupancy_rate": "78.5"
  },
  "recent_reservations": [...],
  "monthly_revenue": [...]
}
```

---

### Gestion Réservations

#### GET /api/admin/reservations
Liste toutes les réservations.

**Response:** `200 OK`
```json
{
  "reservations": [...]
}
```

#### PATCH /api/admin/reservations/:id/status
Modifier le statut d'une réservation.

**Request:**
```json
{
  "status": "confirmed"
}
```

**Statuts possibles:** `pending`, `confirmed`, `cancelled`, `completed`, `refunded`

**Response:** `200 OK`
```json
{
  "reservation": {
    "id": 1,
    "status": "confirmed",
    ...
  }
}
```

#### DELETE /api/admin/reservations/:id
Annuler une réservation.

**Request:**
```json
{
  "reason": "Demande du client"
}
```

**Response:** `200 OK`
```json
{
  "message": "Réservation annulée",
  "reservation": {...}
}
```

---

### Gestion Devis

#### GET /api/admin/devis
Liste tous les devis.

**Response:** `200 OK`
```json
{
  "devis": [...]
}
```

#### PATCH /api/admin/devis/:id/status
Modifier le statut d'un devis.

**Request:**
```json
{
  "status": "sent"
}
```

**Statuts possibles:** `draft`, `sent`, `accepted`, `rejected`, `expired`

---

### Gestion Appartements

#### POST /api/admin/appartements
Créer un nouvel appartement.

**Request:**
```json
{
  "name": "Nouvel appartement",
  "description": "Description complète...",
  "capacity": 6,
  "bedrooms": 3,
  "base_price": 180.0,
  ...
}
```

#### PATCH /api/admin/appartements/:id
Mettre à jour un appartement.

#### DELETE /api/admin/appartements/:id
Désactiver un appartement.

---

### Synchronisation Calendrier

#### GET /api/admin/calendar/sync
Liste les synchronisations de calendrier.

**Query Parameters:**
- `appartement_id` (number): Filtrer par appartement

**Response:** `200 OK`
```json
{
  "calendar_syncs": [
    {
      "id": 1,
      "appartementId": 1,
      "platform": "airbnb",
      "name": "Airbnb Calendar",
      "icalUrl": "https://...",
      "active": true,
      "lastSyncAt": "2025-01-01T10:00:00",
      "lastSyncStatus": "success"
    }
  ]
}
```

#### POST /api/admin/calendar/sync
Ajouter une synchronisation.

**Request:**
```json
{
  "appartement_id": 1,
  "platform": "airbnb",
  "name": "Airbnb Calendar",
  "ical_url": "https://airbnb.com/calendar/ical/xxx",
  "active": true,
  "sync_interval_minutes": 60
}
```

#### PATCH /api/admin/calendar/sync/:id
Modifier une synchronisation.

#### DELETE /api/admin/calendar/sync/:id
Supprimer une synchronisation.

#### POST /api/admin/calendar/sync/trigger
Déclencher une synchronisation manuelle.

**Request:**
```json
{
  "appartement_id": 1
}
```

---

### Gestion Tarifs

#### GET /api/admin/tarifs
Liste tous les tarifs.

**Query Parameters:**
- `appartement_id` (number): Filtrer par appartement

#### POST /api/admin/tarifs
Créer un tarif.

**Request:**
```json
{
  "appartement_id": 1,
  "name": "Haute saison été 2025",
  "description": "Tarif juillet-août",
  "price": 150.0,
  "start_date": "2025-07-01",
  "end_date": "2025-08-31",
  "type": "season",
  "priority": 10
}
```

#### PATCH /api/admin/tarifs/:id
Mettre à jour un tarif.

#### DELETE /api/admin/tarifs/:id
Supprimer un tarif.

---

### Gestion Messages

#### GET /api/admin/messages
Liste toutes les conversations avec messages.

**Response:** `200 OK`
```json
{
  "conversations": [...]
}
```

#### PATCH /api/admin/messages/:id/read
Marquer un message comme lu.

---

## ⚠️ Codes d'erreur

| Code | Description |
|------|-------------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 500 | Internal Server Error |

### Format des erreurs

```json
{
  "message": "Description de l'erreur",
  "error": "Détails techniques (dev uniquement)"
}
```

---

## 🔌 WebSocket (Socket.io)

### Connexion

```javascript
import io from 'socket.io-client'

const socket = io('http://localhost:3334')
```

### Événements

#### join-conversation
```javascript
socket.emit('join-conversation', '1') // reservation_id
```

#### send-message
```javascript
socket.emit('send-message', {
  conversationId: '1',
  message: {
    content: 'Hello!',
    senderId: 1
  }
})
```

#### Écouter les nouveaux messages
```javascript
socket.on('new-message', (message) => {
  console.log('New message:', message)
})
```

---

## 📚 Exemples d'utilisation

### JavaScript/Fetch

```javascript
// Vérifier disponibilité
const response = await fetch('http://localhost:3333/api/availability/check', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    appartement_id: 1,
    checkin_date: '2025-07-01',
    checkout_date: '2025-07-07'
  })
})

const data = await response.json()
console.log(data.available)
```

### cURL

```bash
# Créer une réservation
curl -X POST http://localhost:3333/api/reservations \
  -H "Content-Type: application/json" \
  -d '{
    "appartement_id": 1,
    "checkin_date": "2025-07-01",
    "checkout_date": "2025-07-07",
    "guests": 4,
    "client_info": {
      "nom": "Dupont",
      "prenom": "Jean",
      "email": "client@example.com",
      "telephone": "+33 6 12 34 56 78"
    }
  }'
```

---

## 📞 Support

Pour toute question sur l'API : contact@ferme-enfer.com

## 🔄 Changelog

- **v1.0.0** (2025-01-01) : Version initiale
