# Workflows n8n - Ferme d'Enfer

Ce dossier contient les workflows d'automatisation n8n pour la plateforme de réservation.

## 📋 Workflows disponibles

### 1. `reservation-confirmed.json`
**Déclenché lorsqu'une réservation est confirmée (paiement réussi)**

Actions :
- ✉️ Envoie un email de confirmation au client avec tous les détails
- 📧 Notifie l'administrateur de la nouvelle réservation
- 📊 Retourne une réponse au webhook

**Webhook URL** : `http://votre-n8n.com/webhook/reservation-confirmed`

### 2. `calendar-sync.json`
**Exécuté toutes les heures automatiquement**

Actions :
- 🔄 Synchronise les calendriers externes (Airbnb, Booking, Google)
- ⚠️ Envoie un email en cas d'erreur de synchronisation

**Fréquence** : Toutes les heures

## 🚀 Installation

### Prérequis
- n8n installé (self-hosted ou cloud)
- Accès à l'interface n8n

### Méthode 1 : Import via l'interface n8n

1. Ouvrez votre instance n8n
2. Cliquez sur "Workflows" dans le menu
3. Cliquez sur le bouton "Import from file"
4. Sélectionnez le fichier JSON du workflow
5. Le workflow sera importé avec tous ses nodes configurés

### Méthode 2 : Installation Docker

```bash
# Lancer n8n avec docker
docker run -it --rm \
  --name n8n \
  -p 5678:5678 \
  -v ~/.n8n:/home/node/.n8n \
  n8nio/n8n
```

Puis importez les workflows via l'interface web : `http://localhost:5678`

### Méthode 3 : n8n Cloud

1. Créez un compte sur [n8n.cloud](https://n8n.cloud)
2. Importez les workflows via l'interface
3. Configurez les credentials

## ⚙️ Configuration

### Configuration des emails

Pour que les emails fonctionnent, vous devez configurer les credentials SMTP dans n8n :

1. Allez dans "Credentials" dans n8n
2. Créez un nouveau credential "SMTP"
3. Configurez avec vos paramètres :
   - **Host** : smtp.gmail.com (ou votre fournisseur)
   - **Port** : 587
   - **Username** : votre-email@gmail.com
   - **Password** : votre-mot-de-passe-app
   - **SSL/TLS** : Activé

### Configuration du backend

Dans votre `.env` backend, configurez l'URL des webhooks n8n :

```env
N8N_WEBHOOK_URL=http://localhost:5678/webhook
```

En production :
```env
N8N_WEBHOOK_URL=https://votre-n8n.com/webhook
```

## 🔗 Intégration avec le backend

Les workflows sont appelés automatiquement depuis le backend via le service `N8nWebhookService` :

```typescript
// backend/app/Services/N8nWebhookService.ts
await this.n8nService.notifyReservationConfirmed(reservation)
```

## 📝 Personnalisation des workflows

### Modifier le template d'email

1. Ouvrez le workflow dans n8n
2. Cliquez sur le node "Send Confirmation Email to Client"
3. Modifiez le HTML dans le champ "HTML"
4. Sauvegardez le workflow

### Ajouter des actions supplémentaires

Exemples d'actions que vous pouvez ajouter :

#### Notification Slack
```json
{
  "name": "Send Slack Notification",
  "type": "n8n-nodes-base.slack",
  "parameters": {
    "channel": "#reservations",
    "text": "Nouvelle réservation : {{$node[\"Extract Data\"].json[\"user_name\"]}}"
  }
}
```

#### Ajout à Google Calendar
```json
{
  "name": "Add to Google Calendar",
  "type": "n8n-nodes-base.googleCalendar",
  "parameters": {
    "calendar": "primary",
    "summary": "Réservation {{$node[\"Extract Data\"].json[\"appartement_name\"]}}",
    "start": "={{$node[\"Extract Data\"].json[\"checkin_date\"]}}",
    "end": "={{$node[\"Extract Data\"].json[\"checkout_date\"]}}"
  }
}
```

#### Enregistrement dans une base de données
```json
{
  "name": "Save to Database",
  "type": "n8n-nodes-base.postgres",
  "parameters": {
    "operation": "insert",
    "table": "reservations_log",
    "columns": "reservation_id, user_email, created_at"
  }
}
```

## 🔐 Sécurité

### Authentification des webhooks

Pour sécuriser vos webhooks, ajoutez une authentification :

1. Dans n8n, ouvrez le node "Webhook"
2. Activez l'option "Authentication"
3. Choisissez "Header Auth"
4. Configurez un token secret

Puis dans votre backend :

```typescript
await axios.post(`${this.baseUrl}/reservation-confirmed`, data, {
  headers: {
    'Authorization': 'Bearer votre-token-secret'
  }
})
```

## 📊 Monitoring

### Logs des exécutions

Dans n8n, vous pouvez voir toutes les exécutions :

1. Allez dans "Executions"
2. Filtrez par workflow
3. Consultez les détails de chaque exécution

### Alertes en cas d'erreur

Le workflow de synchronisation calendrier envoie automatiquement un email en cas d'erreur.

Pour ajouter des alertes sur d'autres workflows :

1. Ajoutez un node "IF" pour détecter les erreurs
2. Ajoutez un node "Email" ou "Slack" pour notifier
3. Connectez-le à la branche "error" du node précédent

## 🆘 Dépannage

### Les emails ne partent pas

1. Vérifiez les credentials SMTP dans n8n
2. Testez l'envoi d'un email de test
3. Vérifiez les logs dans n8n → Executions

### Le webhook ne reçoit pas les données

1. Vérifiez l'URL du webhook dans le backend
2. Testez manuellement avec curl :

```bash
curl -X POST http://localhost:5678/webhook/reservation-confirmed \
  -H "Content-Type: application/json" \
  -d '{
    "event": "reservation.confirmed",
    "data": {
      "reservation_id": 1,
      "user": {
        "email": "test@example.com",
        "nom": "Test",
        "prenom": "User"
      }
    }
  }'
```

### La synchronisation calendrier échoue

1. Vérifiez que l'API backend est accessible depuis n8n
2. Vérifiez les logs du backend
3. Testez manuellement l'endpoint `/api/admin/calendar/sync/trigger`

## 📚 Workflows additionnels suggérés

Vous pouvez créer d'autres workflows pour :

- **Rappel de paiement** : Envoi automatique avant l'échéance
- **Rappel d'arrivée** : Email 2 jours avant le check-in avec instructions
- **Demande d'avis** : Email après le départ pour demander un avis
- **Nettoyage des données** : Suppression des devis expirés
- **Rapports mensuels** : Statistiques envoyées à l'admin
- **Notifications WhatsApp/SMS** : Via Twilio

## 🔄 Backup des workflows

Pour sauvegarder vos workflows :

1. Exportez-les via l'interface n8n
2. Versionnez-les dans Git
3. Documentez les changements

## 📞 Support

Pour toute question sur les workflows n8n : contact@ferme-enfer.com

## 📖 Documentation n8n

- [Documentation officielle n8n](https://docs.n8n.io/)
- [Nodes disponibles](https://docs.n8n.io/integrations/builtin/)
- [Community](https://community.n8n.io/)
