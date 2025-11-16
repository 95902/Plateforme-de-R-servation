# Plateforme de Réservation "Ferme d'Enfer"

Plateforme de réservation complète et autonome pour remplacer Airbnb/Booking/Lodgify, avec widget personnalisé, paiement Stripe, synchronisation calendriers, devis automatiques, chat en temps réel, et automatisations n8n.

## 🎯 Fonctionnalités

- ✅ Widget embarqué sur site Hostinger
- ✅ Tunnel de réservation avec paiement Stripe
- ✅ Synchronisation calendriers (Airbnb, Booking, Google)
- ✅ Génération devis PDF automatique
- ✅ Chat temps réel propriétaire-client
- ✅ Dashboard administrateur complet
- ✅ Automatisations n8n (emails, calendriers, notifications)

## 📦 Stack Technique

### Backend (AdonisJS 6)
- **Framework**: AdonisJS 6 (Node.js, TypeScript)
- **Database**: PostgreSQL 15+
- **ORM**: Lucid (intégré AdonisJS)
- **Auth**: @adonisjs/auth (sessions + JWT)
- **WebSocket**: Socket.io pour chat temps réel
- **Validation**: Vine validator
- **Email**: @adonisjs/mail
- **PDF**: pdfkit
- **Stripe**: stripe-node SDK
- **iCal**: ical-generator, node-ical

### Frontend (React + Vite)
- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **UI**: Tailwind CSS + shadcn/ui
- **Forms**: React Hook Form + Zod
- **State**: Zustand
- **API calls**: TanStack Query (React Query)
- **Date picker**: react-day-picker
- **Calendar**: FullCalendar
- **Socket**: Socket.io client
- **Stripe**: @stripe/stripe-js

### Widget
- **Vanilla JS** (pas de framework)
- **Build**: Vite
- **CSS**: Inline ou module
- **API calls**: Fetch API

### Automation (n8n)
- **Plateforme**: n8n (self-hosted)
- **Nodes**: HTTP Request, Google Calendar, Webhook, Email Send, PostgreSQL

### Paiement
- **Stripe Checkout** (hosted)
- **Webhooks Stripe**
- **Payment Intents**
- **Refunds API**

## 🏗️ Structure du Projet

```
ferme-enfer-booking/
├── backend/                    # API AdonisJS 6
│   ├── app/
│   │   ├── Controllers/Http/   # Contrôleurs API
│   │   ├── Models/             # Modèles de données
│   │   ├── Services/           # Services métier
│   │   ├── Middleware/         # Middlewares
│   │   └── Events/             # Événements
│   ├── database/
│   │   ├── migrations/         # Migrations DB
│   │   └── seeders/            # Seeders
│   ├── start/
│   │   ├── routes.ts           # Définition routes API
│   │   ├── kernel.ts           # Middlewares globaux
│   │   └── socket.ts           # Configuration Socket.io
│   └── config/                 # Configuration
├── frontend/                   # Application React
│   ├── src/
│   │   ├── pages/              # Pages de l'application
│   │   ├── components/         # Composants réutilisables
│   │   ├── hooks/              # Custom hooks
│   │   ├── stores/             # Zustand stores
│   │   └── lib/                # Utilitaires
│   └── public/
├── widget/                     # Widget embarqué
│   ├── src/
│   └── dist/
├── n8n/                        # Workflows d'automatisation
│   └── workflows/
├── docs/                       # Documentation
├── docker/                     # Configuration Docker
└── scripts/                    # Scripts utilitaires
```

## 🚀 Installation

### Prérequis

- Node.js >= 20.0.0
- PostgreSQL >= 15
- npm >= 10.0.0

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Configurer les variables d'environnement dans .env
node ace migration:run
node ace db:seed
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Configurer les variables d'environnement dans .env
npm run dev
```

### Widget

```bash
cd widget
npm install
npm run build
```

## 🔧 Configuration

### Variables d'Environnement Backend

```env
# Application
PORT=3333
HOST=0.0.0.0
NODE_ENV=development
APP_KEY=<générer-avec-node-ace-generate-key>
APP_URL=http://localhost:3333

# Database
DB_CONNECTION=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=votre_password
DB_DATABASE=ferme_enfer

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# n8n
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

## 📊 Base de Données

### Modèles Principaux

- **User**: Utilisateurs (clients + admins)
- **Appartement**: Logements disponibles à la réservation
- **Reservation**: Réservations clients
- **Devis**: Devis générés
- **Message**: Messages du chat
- **CalendarSync**: Synchronisation calendriers externes
- **Tarif**: Tarifs personnalisés par période
- **Option**: Options additionnelles (linge, etc.)

## 🔗 API Endpoints

### Public
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `GET /api/appartements` - Liste appartements
- `POST /api/availability/check` - Vérifier disponibilité
- `POST /api/reservations` - Créer réservation
- `POST /api/payments/create-checkout-session` - Créer session Stripe

### Admin (Protected)
- `GET /api/admin/dashboard/stats` - Statistiques dashboard
- `GET /api/admin/reservations` - Liste réservations
- `PATCH /api/admin/reservations/:id/status` - Modifier statut
- `GET /api/admin/devis` - Liste devis
- `POST /api/admin/calendar/sync` - Ajouter sync calendrier

## 🎨 Widget Embarqué

### Intégration sur Hostinger

```html
<!-- Ajouter dans votre page HTML -->
<div id="booking-widget-container"></div>

<script src="https://votre-domaine.com/widget/booking-widget.min.js"></script>
<script>
  new BookingWidget('booking-widget-container', {
    apiUrl: 'https://api.votre-domaine.com',
    appartementId: '1',
    theme: 'light',
    language: 'fr'
  })
</script>
```

## 🔄 Automatisations n8n

Les workflows n8n gèrent :
- Envoi emails de confirmation
- Synchronisation calendriers
- Génération et envoi devis PDF
- Notifications Telegram/Slack
- Rappels de paiement

## 📝 Développement

### Lancer les tests

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

### Build production

```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build

# Widget
cd widget
npm run build
```

## 🚢 Déploiement

### Déploiement rapide avec Docker

```bash
# Déploiement développement
./scripts/deploy.sh dev

# Déploiement production
./scripts/deploy.sh prod
```

### Scripts disponibles

```bash
# Déployer l'application
./scripts/deploy.sh [dev|prod]

# Sauvegarder la base de données
./scripts/backup-db.sh

# Charger des données de test
./scripts/seed-data.sh
```

### Options de déploiement recommandées

- **Backend**: Render, Railway, VPS Hostinger
- **Frontend**: Vercel, Netlify
- **Database**: Supabase, NeonDB, Railway
- **n8n**: Docker VPS ou n8n Cloud

### Docker manuel

```bash
# Développement
cd docker
docker compose up -d

# Production
docker compose -f docker-compose.prod.yml up -d
```

## 📚 Documentation Complète

- [API Documentation](./docs/API.md)
- [Widget Integration](./docs/WIDGET.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [n8n Setup](./docs/N8N_SETUP.md)

## 🤝 Contribution

Ce projet est privé et destiné à la Ferme d'Enfer.

## 📄 Licence

Tous droits réservés - Ferme d'Enfer © 2025

## 🔐 Sécurité

- CSRF Protection (Shield)
- XSS Protection
- Rate Limiting
- SQL Injection Prevention (ORM)
- Password Hashing (Bcrypt)
- Stripe Webhook Signature Verification

## 📞 Support

Pour toute question ou support : contact@ferme-enfer.com
