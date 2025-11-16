#!/bin/bash

# Script de backup automatique de la base de données
# Usage: ./scripts/backup-db.sh

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Configuration
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

echo -e "${GREEN}=== Backup de la base de données ===${NC}"

# Créer le dossier de backup
mkdir -p $BACKUP_DIR

# Backup PostgreSQL
echo -e "${YELLOW}Sauvegarde de PostgreSQL...${NC}"
docker compose -f docker/docker-compose.yml exec -T postgres \
  pg_dump -U postgres ferme_enfer | gzip > $BACKUP_DIR/db_$DATE.sql.gz

# Backup volumes
echo -e "${YELLOW}Sauvegarde du storage backend...${NC}"
docker run --rm \
  -v ferme-enfer_backend_storage:/data \
  -v $(pwd)/$BACKUP_DIR:/backup \
  alpine tar czf /backup/storage_$DATE.tar.gz -C /data .

echo -e "${YELLOW}Sauvegarde des données n8n...${NC}"
docker run --rm \
  -v ferme-enfer_n8n_data:/data \
  -v $(pwd)/$BACKUP_DIR:/backup \
  alpine tar czf /backup/n8n_$DATE.tar.gz -C /data .

# Supprimer les backups > RETENTION_DAYS
echo -e "${YELLOW}Nettoyage des anciens backups (> ${RETENTION_DAYS} jours)...${NC}"
find $BACKUP_DIR -name "*.gz" -mtime +$RETENTION_DAYS -delete

# Afficher la taille
TOTAL_SIZE=$(du -sh $BACKUP_DIR | cut -f1)

echo -e "${GREEN}✓ Backup terminé avec succès!${NC}"
echo -e "Date: $DATE"
echo -e "Localisation: $BACKUP_DIR"
echo -e "Taille totale: $TOTAL_SIZE"
echo -e "\n${YELLOW}Fichiers créés:${NC}"
ls -lh $BACKUP_DIR/*_$DATE.*
