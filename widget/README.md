# Widget de Réservation Ferme d'Enfer

Widget embarqué standalone pour intégrer la fonctionnalité de réservation sur n'importe quel site web (y compris Hostinger).

## 🚀 Installation

### Option 1 : CDN (Recommandé)

```html
<!-- Ajouter dans votre page HTML -->
<div id="booking-widget-container"></div>

<script src="https://votre-domaine.com/widget/booking-widget.iife.js"></script>
<script>
  new BookingWidget('booking-widget-container', {
    apiUrl: 'https://api.votre-domaine.com',
    appartementId: '1',
    theme: 'light', // 'light' ou 'dark'
    language: 'fr', // 'fr' ou 'en'
    primaryColor: '#22c55e' // Couleur personnalisée
  })
</script>
```

### Option 2 : Build local

```bash
npm install
npm run build
```

Le fichier compilé sera disponible dans `dist/booking-widget.iife.js`.

## 📋 Configuration

### Paramètres requis

- `apiUrl` (string) : URL de votre API backend
- `appartementId` (string) : ID de l'appartement à afficher

### Paramètres optionnels

- `theme` ('light' | 'dark') : Thème du widget (défaut: 'light')
- `language` ('fr' | 'en') : Langue du widget (défaut: 'fr')
- `primaryColor` (string) : Couleur primaire en hexadécimal (défaut: '#22c55e')

## 📖 Exemples

### Exemple basique

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Réservation</title>
</head>
<body>
  <h1>Réservez votre séjour</h1>

  <!-- Container du widget -->
  <div id="booking-widget"></div>

  <!-- Script du widget -->
  <script src="https://votre-domaine.com/widget/booking-widget.iife.js"></script>
  <script>
    new BookingWidget('booking-widget', {
      apiUrl: 'https://api.ferme-enfer.com',
      appartementId: '1'
    })
  </script>
</body>
</html>
```

### Exemple avec thème sombre

```html
<div id="booking-widget-dark"></div>

<script src="https://votre-domaine.com/widget/booking-widget.iife.js"></script>
<script>
  new BookingWidget('booking-widget-dark', {
    apiUrl: 'https://api.ferme-enfer.com',
    appartementId: '1',
    theme: 'dark',
    primaryColor: '#3b82f6'
  })
</script>
```

### Exemple avec plusieurs appartements

```html
<div class="container">
  <h2>Le Cottage Rustique</h2>
  <div id="widget-cottage"></div>

  <h2>La Grange Moderne</h2>
  <div id="widget-grange"></div>
</div>

<script src="https://votre-domaine.com/widget/booking-widget.iife.js"></script>
<script>
  // Widget pour le cottage
  new BookingWidget('widget-cottage', {
    apiUrl: 'https://api.ferme-enfer.com',
    appartementId: '1'
  })

  // Widget pour la grange
  new BookingWidget('widget-grange', {
    apiUrl: 'https://api.ferme-enfer.com',
    appartementId: '2'
  })
</script>
```

## 🎨 Personnalisation CSS

Le widget utilise des variables CSS qui peuvent être surchargées :

```css
.ferme-enfer-widget {
  --primary-color: #22c55e;
  --text-color: #1f2937;
  --border-color: #e5e7eb;
  --bg-color: #ffffff;
  --bg-secondary: #f9fafb;
}
```

Exemple de personnalisation :

```html
<style>
  .ferme-enfer-widget {
    --primary-color: #8b5cf6 !important;
    max-width: 500px !important;
    font-family: 'Georgia', serif !important;
  }
</style>
```

## 🔌 Intégration sur Hostinger

1. Connectez-vous à votre panneau Hostinger
2. Accédez au gestionnaire de fichiers
3. Ouvrez le fichier HTML où vous voulez intégrer le widget
4. Ajoutez le code suivant :

```html
<!-- Avant la fermeture de </body> -->
<div id="booking-widget"></div>

<script src="https://votre-domaine.com/widget/booking-widget.iife.js"></script>
<script>
  new BookingWidget('booking-widget', {
    apiUrl: 'https://api.ferme-enfer.com',
    appartementId: '1'
  })
</script>
```

5. Sauvegardez et publiez

## 📱 Responsive

Le widget est entièrement responsive et s'adapte automatiquement aux écrans mobiles, tablettes et desktop.

## 🌐 Compatibilité navigateurs

- Chrome (dernières versions)
- Firefox (dernières versions)
- Safari (dernières versions)
- Edge (dernières versions)
- Mobiles (iOS Safari, Chrome Mobile)

## 🐛 Résolution de problèmes

### Le widget ne s'affiche pas

1. Vérifiez que le container existe : `document.getElementById('votre-container-id')`
2. Vérifiez la console pour les erreurs
3. Vérifiez que l'URL du script est correcte

### Erreur CORS

Assurez-vous que votre backend autorise les requêtes depuis votre domaine :

```typescript
// backend/config/cors.ts
origin: ['https://votre-site.com']
```

### Le bouton reste désactivé

1. Vérifiez que l'API backend est accessible
2. Vérifiez les paramètres `apiUrl` et `appartementId`
3. Consultez la console navigateur pour les erreurs réseau

## 📞 Support

Pour toute question ou problème : contact@ferme-enfer.com

## 📄 Licence

Tous droits réservés - Ferme d'Enfer © 2025
