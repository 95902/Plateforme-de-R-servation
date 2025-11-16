# Guide de Déploiement - Ferme d'Enfer

Guide complet pour déployer la plateforme de réservation en production.

## 📋 Table des matières

1. [Prérequis](#prérequis)
2. [Options de déploiement](#options-de-déploiement)
3. [Déploiement avec Docker](#déploiement-avec-docker)
4. [Déploiement sur VPS](#déploiement-sur-vps)
5. [Configuration DNS](#configuration-dns)
6. [SSL/HTTPS](#sslhttps)
7. [Sauvegardes](#sauvegardes)
8. [Monitoring](#monitoring)
9. [Mise à jour](#mise-à-jour)

---

## 🔧 Prérequis

### Serveur

- **OS**: Ubuntu 22.04 LTS ou Debian 11 (recommandé)
- **RAM**: Minimum 4 GB (8 GB recommandé)
- **CPU**: 2 cores minimum (4 cores recommandé)
- **Stockage**: 50 GB minimum SSD
- **Bande passante**: 100 Mbps minimum

### Logiciels requis

- Docker 24+ et Docker Compose 2+
- Git
- Nginx (si déploiement sans Docker)
- PostgreSQL 15+ (si déploiement sans Docker)
- Node.js 20+ (si déploiement sans Docker)

### Services externes

- **Stripe**: Compte avec API keys
- **SMTP**: Service d'envoi email (SendGrid, Mailgun, Gmail)
- **Domaine**: Nom de domaine configuré

---

## 🚀 Options de déploiement

### Option 1: VPS avec Docker (Recommandé)

**Avantages:**
- ✅ Déploiement simple et rapide
- ✅ Isolation des services
- ✅ Facile à maintenir et mettre à jour
- ✅ Configuration par environnement

**Fournisseurs recommandés:**
- DigitalOcean (Droplet 8GB RAM: ~$48/mois)
- Hetzner (CX31: ~€11/mois)
- OVH
- Hostinger VPS

### Option 2: Services PaaS

**Backend:**
- Railway ($5-20/mois)
- Render ($7-25/mois)
- Fly.io

**Frontend:**
- Vercel (gratuit - hobby)
- Netlify (gratuit - hobby)
- Cloudflare Pages (gratuit)

**Base de données:**
- Supabase (gratuit jusqu'à 500 MB)
- NeonDB (gratuit jusqu'à 3 GB)
- Railway Postgres ($5+/mois)

### Option 3: Auto-hébergement complet

Sans Docker, installation manuelle de tous les services.

---

## 🐳 Déploiement avec Docker

### 1. Préparer le serveur

```bash
# Se connecter au serveur
ssh root@votre-serveur.com

# Mettre à jour le système
apt update && apt upgrade -y

# Installer Docker
curl -fsSL https://get.docker.com | sh

# Installer Docker Compose
apt install docker-compose-plugin -y

# Vérifier l'installation
docker --version
docker compose version

# Créer un utilisateur non-root
adduser deploy
usermod -aG docker deploy
usermod -aG sudo deploy

# Se connecter avec le nouvel utilisateur
su - deploy
```

### 2. Cloner le projet

```bash
# Cloner le repository
git clone https://github.com/votre-compte/ferme-enfer-booking.git
cd ferme-enfer-booking

# Aller dans le dossier docker
cd docker
```

### 3. Configurer les variables d'environnement

```bash
# Copier le fichier d'exemple
cp .env.example .env

# Éditer avec vos valeurs
nano .env
```

**Variables critiques à configurer:**

```env
# Application
APP_KEY=$(openssl rand -base64 32)
APP_URL=https://api.votre-domaine.com

# Database - CHANGER LE MOT DE PASSE
DB_PASSWORD=un-mot-de-passe-tres-securise

# Stripe - Utiliser les clés LIVE
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Email - Configurer votre service SMTP
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USERNAME=apikey
SMTP_PASSWORD=SG.xxxxxxxxxxxxx
MAIL_FROM_ADDRESS=noreply@votre-domaine.com

# n8n
N8N_USER=admin
N8N_PASSWORD=un-mot-de-passe-fort

# Production URLs
CORS_ORIGIN=https://votre-domaine.com
VITE_API_URL=https://api.votre-domaine.com
VITE_SOCKET_URL=wss://api.votre-domaine.com

# SSL
LETSENCRYPT_EMAIL=admin@votre-domaine.com

# Redis
REDIS_PASSWORD=un-mot-de-passe-redis
```

### 4. Créer le réseau Docker

```bash
docker network create web
```

### 5. Lancer les services

```bash
# Build et démarrage
docker compose -f docker-compose.prod.yml up -d --build

# Vérifier les logs
docker compose -f docker-compose.prod.yml logs -f

# Vérifier le statut
docker compose -f docker-compose.prod.yml ps
```

### 6. Initialiser la base de données

```bash
# Exécuter les migrations
docker compose -f docker-compose.prod.yml exec backend node ace migration:run

# Charger les données de test (optionnel)
docker compose -f docker-compose.prod.yml exec backend node ace db:seed
```

### 7. Vérifier le déploiement

```bash
# Tester le backend
curl https://api.votre-domaine.com/health

# Tester le frontend
curl https://votre-domaine.com

# Tester n8n
curl https://n8n.votre-domaine.com/healthz
```

---

## 🌐 Configuration DNS

Configurer les enregistrements DNS chez votre registraire (Cloudflare, OVH, etc.):

```
Type    Nom                    Valeur              TTL
A       votre-domaine.com      IP_DU_SERVEUR       300
A       api                    IP_DU_SERVEUR       300
A       n8n                    IP_DU_SERVEUR       300
A       traefik                IP_DU_SERVEUR       300
CNAME   www                    votre-domaine.com   300
```

**Vérification DNS:**

```bash
# Vérifier la propagation DNS
dig votre-domaine.com
dig api.votre-domaine.com
dig n8n.votre-domaine.com

# Ou utiliser
nslookup votre-domaine.com
```

---

## 🔒 SSL/HTTPS

Traefik génère automatiquement les certificats SSL via Let's Encrypt.

### Vérification SSL

```bash
# Vérifier le certificat
openssl s_client -connect votre-domaine.com:443 -servername votre-domaine.com

# Vérifier les logs Traefik
docker compose -f docker-compose.prod.yml logs traefik | grep acme

# Forcer le renouvellement
docker compose -f docker-compose.prod.yml restart traefik
```

### Certificats manuels (si besoin)

```bash
# Avec Certbot
apt install certbot
certbot certonly --standalone -d votre-domaine.com -d api.votre-domaine.com
```

---

## 📦 Sauvegardes

### Script de sauvegarde automatique

Créer `/home/deploy/backup.sh`:

```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/home/deploy/backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

# Créer le dossier de backup
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
docker compose -f /home/deploy/ferme-enfer-booking/docker/docker-compose.prod.yml exec -T postgres \
  pg_dump -U postgres ferme_enfer | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup volumes
docker run --rm \
  -v ferme-enfer_backend_storage:/data \
  -v $BACKUP_DIR:/backup \
  alpine tar czf /backup/storage_$DATE.tar.gz -C /data .

docker run --rm \
  -v ferme-enfer_n8n_data:/data \
  -v $BACKUP_DIR:/backup \
  alpine tar czf /backup/n8n_$DATE.tar.gz -C /data .

# Supprimer les backups > 7 jours
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $DATE"
```

### Automatiser avec cron

```bash
# Rendre le script exécutable
chmod +x /home/deploy/backup.sh

# Ajouter au crontab
crontab -e

# Ajouter cette ligne (backup quotidien à 2h du matin)
0 2 * * * /home/deploy/backup.sh >> /home/deploy/backup.log 2>&1
```

### Sauvegarde vers S3/Backblaze

```bash
# Installer rclone
curl https://rclone.org/install.sh | sudo bash

# Configurer rclone
rclone config

# Modifier backup.sh pour upload
rclone copy $BACKUP_DIR remote:ferme-enfer-backups/
```

---

## 📊 Monitoring

### Logs

```bash
# Tous les logs
docker compose -f docker-compose.prod.yml logs -f

# Logs d'un service spécifique
docker compose -f docker-compose.prod.yml logs -f backend

# Logs avec timestamps
docker compose -f docker-compose.prod.yml logs -f -t
```

### Monitoring avec Uptime Kuma

```yaml
# Ajouter à docker-compose.prod.yml
uptime-kuma:
  image: louislam/uptime-kuma:1
  container_name: uptime-kuma
  restart: always
  ports:
    - "3001:3001"
  volumes:
    - uptime_kuma_data:/app/data
```

### Alertes email

Configurer n8n pour envoyer des alertes en cas d'erreur ou de service down.

### Métriques avec Prometheus + Grafana (Avancé)

```yaml
# Ajouter à docker-compose.prod.yml
prometheus:
  image: prom/prometheus
  volumes:
    - ./prometheus.yml:/etc/prometheus/prometheus.yml
  ports:
    - "9090:9090"

grafana:
  image: grafana/grafana
  ports:
    - "3002:3000"
  environment:
    - GF_SECURITY_ADMIN_PASSWORD=admin
```

---

## 🔄 Mise à jour

### Mise à jour avec Docker

```bash
# Se connecter au serveur
ssh deploy@votre-serveur.com

# Aller dans le projet
cd ferme-enfer-booking

# Pull des dernières modifications
git pull origin main

# Rebuild et restart
cd docker
docker compose -f docker-compose.prod.yml up -d --build

# Exécuter les nouvelles migrations
docker compose -f docker-compose.prod.yml exec backend node ace migration:run

# Vérifier les logs
docker compose -f docker-compose.prod.yml logs -f backend
```

### Rollback en cas de problème

```bash
# Revenir à la version précédente
git checkout <commit-precedent>

# Rebuild
docker compose -f docker-compose.prod.yml up -d --build

# Rollback migrations si nécessaire
docker compose -f docker-compose.prod.yml exec backend node ace migration:rollback
```

### Zero-downtime deployment

```bash
# Mettre à jour un service sans arrêter les autres
docker compose -f docker-compose.prod.yml up -d --no-deps --build backend

# Attendre que le nouveau container soit healthy
docker compose -f docker-compose.prod.yml ps

# Le service reste accessible pendant la mise à jour
```

---

## 🛡️ Sécurité

### Firewall

```bash
# Installer ufw
apt install ufw

# Autoriser SSH
ufw allow 22/tcp

# Autoriser HTTP/HTTPS
ufw allow 80/tcp
ufw allow 443/tcp

# Activer le firewall
ufw enable

# Vérifier le statut
ufw status
```

### Fail2ban

```bash
# Installer fail2ban
apt install fail2ban

# Configurer
cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
systemctl enable fail2ban
systemctl start fail2ban
```

### Mises à jour de sécurité automatiques

```bash
# Installer unattended-upgrades
apt install unattended-upgrades

# Activer
dpkg-reconfigure -plow unattended-upgrades
```

---

## 🐛 Troubleshooting

### Le site est inaccessible

```bash
# Vérifier que les containers tournent
docker compose ps

# Vérifier les logs Traefik
docker compose logs traefik

# Vérifier DNS
dig votre-domaine.com

# Vérifier le firewall
ufw status
```

### Erreur 502 Bad Gateway

```bash
# Vérifier que le backend répond
docker compose exec backend wget -O- http://localhost:3333/health

# Redémarrer le backend
docker compose restart backend

# Vérifier les logs
docker compose logs backend
```

### Base de données corrompue

```bash
# Restaurer depuis backup
cat backup.sql.gz | gunzip | docker compose exec -T postgres psql -U postgres ferme_enfer
```

---

## 📞 Support

Pour toute assistance : contact@ferme-enfer.com

---

## ✅ Checklist de déploiement

- [ ] Serveur provisionné (4GB RAM minimum)
- [ ] Docker et Docker Compose installés
- [ ] DNS configuré
- [ ] Variables d'environnement configurées
- [ ] Clés Stripe LIVE configurées
- [ ] SMTP configuré
- [ ] Services lancés avec docker-compose
- [ ] Migrations exécutées
- [ ] SSL/HTTPS actif
- [ ] Backups automatiques configurés
- [ ] Monitoring en place
- [ ] Test complet du parcours de réservation
- [ ] Webhook Stripe configuré
- [ ] n8n workflows importés et actifs
- [ ] Firewall configuré
- [ ] Fail2ban actif
