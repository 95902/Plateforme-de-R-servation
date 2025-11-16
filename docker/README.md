# Docker Configuration - Ferme d'Enfer

Configuration Docker complète pour déployer la plateforme de réservation.

## 📦 Services inclus

- **PostgreSQL 15** : Base de données
- **Backend AdonisJS** : API et WebSocket
- **Frontend React** : Application web avec Nginx
- **n8n** : Automatisations et workflows
- **Redis** : Cache et queues (optionnel)
- **Traefik** : Reverse proxy avec SSL automatique (production)

## 🚀 Démarrage rapide

### Développement

```bash
# 1. Copier le fichier d'environnement
cp .env.example .env

# 2. Configurer les variables dans .env

# 3. Lancer tous les services
docker-compose up -d

# 4. Vérifier les logs
docker-compose logs -f

# 5. Accéder aux services
# Frontend: http://localhost:3000
# Backend: http://localhost:3333
# n8n: http://localhost:5678
# PostgreSQL: localhost:5432
```

### Production

```bash
# 1. Créer le réseau web pour Traefik
docker network create web

# 2. Copier et configurer les variables d'environnement
cp .env.example .env.prod
nano .env.prod

# 3. Lancer en mode production
docker-compose -f docker-compose.prod.yml up -d

# 4. Vérifier le statut
docker-compose -f docker-compose.prod.yml ps
```

## ⚙️ Configuration

### Variables d'environnement requises

```env
# Application
APP_KEY=votre-cle-secrete-32-caracteres-minimum
APP_URL=https://api.votre-domaine.com

# Database
DB_PASSWORD=mot-de-passe-securise

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=SG.xxx
MAIL_FROM_ADDRESS=noreply@votre-domaine.com

# n8n
N8N_USER=admin
N8N_PASSWORD=mot-de-passe-fort
N8N_HOST=n8n.votre-domaine.com

# Production
CORS_ORIGIN=https://votre-domaine.com
VITE_API_URL=https://api.votre-domaine.com
VITE_SOCKET_URL=wss://api.votre-domaine.com
LETSENCRYPT_EMAIL=admin@votre-domaine.com
REDIS_PASSWORD=mot-de-passe-redis
```

## 🔧 Commandes utiles

### Gestion des containers

```bash
# Démarrer les services
docker-compose up -d

# Arrêter les services
docker-compose down

# Redémarrer un service
docker-compose restart backend

# Voir les logs
docker-compose logs -f backend

# Voir le statut
docker-compose ps
```

### Base de données

```bash
# Se connecter à PostgreSQL
docker-compose exec postgres psql -U postgres -d ferme_enfer

# Backup de la base de données
docker-compose exec postgres pg_dump -U postgres ferme_enfer > backup.sql

# Restore de la base de données
cat backup.sql | docker-compose exec -T postgres psql -U postgres ferme_enfer

# Exécuter les migrations
docker-compose exec backend node ace migration:run

# Exécuter les seeders
docker-compose exec backend node ace db:seed
```

### Maintenance

```bash
# Nettoyer les volumes (ATTENTION: supprime les données)
docker-compose down -v

# Nettoyer les images inutilisées
docker system prune -a

# Voir l'utilisation disque
docker system df

# Rebuild complet
docker-compose build --no-cache
docker-compose up -d
```

## 📊 Monitoring

### Logs

```bash
# Logs de tous les services
docker-compose logs -f

# Logs d'un service spécifique
docker-compose logs -f backend

# Logs avec timestamps
docker-compose logs -f -t backend

# Dernières 100 lignes
docker-compose logs --tail=100 backend
```

### Health checks

```bash
# Vérifier la santé des services
docker-compose ps

# Status détaillé
docker inspect ferme-enfer-backend | grep Health -A 10

# Tester manuellement
curl http://localhost:3333/health
curl http://localhost:3000/health
```

## 🔐 Sécurité

### Production

1. **Changer tous les mots de passe par défaut**
2. **Utiliser des secrets Docker** (recommandé)
3. **Activer le firewall**
4. **Mettre à jour régulièrement les images**
5. **Sauvegarder la base de données régulièrement**

### Secrets Docker

```bash
# Créer un secret
echo "mot-de-passe" | docker secret create db_password -

# Utiliser dans docker-compose
secrets:
  db_password:
    external: true
```

## 📦 Volumes

### Sauvegarde des volumes

```bash
# Backup du volume PostgreSQL
docker run --rm -v ferme-enfer_postgres_data:/data -v $(pwd):/backup \
  alpine tar czf /backup/postgres_backup.tar.gz -C /data .

# Backup du volume backend storage
docker run --rm -v ferme-enfer_backend_storage:/data -v $(pwd):/backup \
  alpine tar czf /backup/storage_backup.tar.gz -C /data .

# Backup du volume n8n
docker run --rm -v ferme-enfer_n8n_data:/data -v $(pwd):/backup \
  alpine tar czf /backup/n8n_backup.tar.gz -C /data .
```

### Restauration des volumes

```bash
# Restore PostgreSQL
docker run --rm -v ferme-enfer_postgres_data:/data -v $(pwd):/backup \
  alpine sh -c "cd /data && tar xzf /backup/postgres_backup.tar.gz"

# Restore backend storage
docker run --rm -v ferme-enfer_backend_storage:/data -v $(pwd):/backup \
  alpine sh -c "cd /data && tar xzf /backup/storage_backup.tar.gz"
```

## 🌐 DNS et domaines (Production)

### Configuration DNS requise

```
A    votre-domaine.com           → IP_SERVEUR
A    api.votre-domaine.com       → IP_SERVEUR
A    n8n.votre-domaine.com       → IP_SERVEUR
A    traefik.votre-domaine.com   → IP_SERVEUR
```

### Vérification SSL

```bash
# Vérifier le certificat SSL
openssl s_client -connect votre-domaine.com:443 -servername votre-domaine.com

# Vérifier Let's Encrypt
docker-compose -f docker-compose.prod.yml logs traefik | grep acme
```

## 🚨 Troubleshooting

### Le backend ne démarre pas

```bash
# Vérifier les logs
docker-compose logs backend

# Vérifier que PostgreSQL est prêt
docker-compose exec postgres pg_isready

# Recréer le container
docker-compose up -d --force-recreate backend
```

### Le frontend ne se connecte pas au backend

1. Vérifier les variables VITE_API_URL
2. Vérifier la configuration CORS backend
3. Vérifier le réseau Docker

```bash
docker network inspect ferme-enfer-network
```

### n8n ne reçoit pas les webhooks

1. Vérifier que n8n est accessible
2. Vérifier l'URL N8N_WEBHOOK_URL dans le backend
3. Tester manuellement :

```bash
curl -X POST http://localhost:5678/webhook/test \
  -H "Content-Type: application/json" \
  -d '{"test": "data"}'
```

### Problèmes de permissions

```bash
# Donner les bonnes permissions au storage
docker-compose exec backend chown -R adonisjs:nodejs storage

# Vérifier les permissions
docker-compose exec backend ls -la storage
```

## 📈 Performance

### Optimisation

```yaml
# Dans docker-compose.yml
deploy:
  resources:
    limits:
      cpus: '2'
      memory: 2G
    reservations:
      cpus: '1'
      memory: 1G
```

### Scaling

```bash
# Augmenter le nombre de workers backend
docker-compose up -d --scale backend=3
```

## 🔄 Mise à jour

### Mise à jour des services

```bash
# Pull des nouvelles images
docker-compose pull

# Reconstruire et redémarrer
docker-compose up -d --build

# OU mise à jour rolling (zero downtime)
docker-compose up -d --no-deps --build backend
```

### Mise à jour de la base de données

```bash
# Exécuter les nouvelles migrations
docker-compose exec backend node ace migration:run
```

## 📞 Support

Pour toute question : contact@ferme-enfer.com

## 📚 Documentation Docker

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Traefik Documentation](https://doc.traefik.io/traefik/)
