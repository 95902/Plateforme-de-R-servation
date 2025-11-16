#!/bin/bash

# Script de déploiement automatique - Ferme d'Enfer
# Usage: ./scripts/deploy.sh [dev|prod]

set -e  # Exit on error

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Environment
ENV=${1:-dev}

echo -e "${GREEN}=== Déploiement Ferme d'Enfer (${ENV}) ===${NC}"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Docker n'est pas installé. Veuillez installer Docker.${NC}"
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo -e "${RED}Docker Compose n'est pas installé.${NC}"
    exit 1
fi

# Go to project root
cd "$(dirname "$0")/.."

# Check environment file
if [ "$ENV" = "prod" ]; then
    ENV_FILE="docker/.env"
    COMPOSE_FILE="docker/docker-compose.prod.yml"
else
    ENV_FILE="docker/.env"
    COMPOSE_FILE="docker/docker-compose.yml"
fi

if [ ! -f "$ENV_FILE" ]; then
    echo -e "${YELLOW}Fichier .env non trouvé. Copie depuis .env.example...${NC}"
    cp docker/.env.example "$ENV_FILE"
    echo -e "${RED}ATTENTION: Configurez les variables dans $ENV_FILE avant de continuer${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Fichier d'environnement trouvé${NC}"

# Pull latest changes (production only)
if [ "$ENV" = "prod" ]; then
    echo -e "${YELLOW}Mise à jour du code depuis Git...${NC}"
    git pull origin main
    echo -e "${GREEN}✓ Code mis à jour${NC}"
fi

# Create network for production
if [ "$ENV" = "prod" ]; then
    if ! docker network inspect web &> /dev/null; then
        echo -e "${YELLOW}Création du réseau Docker 'web'...${NC}"
        docker network create web
        echo -e "${GREEN}✓ Réseau créé${NC}"
    fi
fi

# Build and start services
echo -e "${YELLOW}Build et démarrage des services...${NC}"
cd docker
docker compose -f $(basename "$COMPOSE_FILE") up -d --build

# Wait for database to be ready
echo -e "${YELLOW}Attente de la base de données...${NC}"
sleep 10

# Run migrations
echo -e "${YELLOW}Exécution des migrations...${NC}"
docker compose -f $(basename "$COMPOSE_FILE") exec -T backend node ace migration:run

# Seed data (dev only)
if [ "$ENV" = "dev" ]; then
    echo -e "${YELLOW}Chargement des données de test...${NC}"
    docker compose -f $(basename "$COMPOSE_FILE") exec -T backend node ace db:seed
fi

# Check services health
echo -e "${YELLOW}Vérification des services...${NC}"
sleep 5

if docker compose -f $(basename "$COMPOSE_FILE") ps | grep -q "unhealthy"; then
    echo -e "${RED}Certains services ne sont pas healthy. Vérifiez les logs.${NC}"
    docker compose -f $(basename "$COMPOSE_FILE") ps
    exit 1
fi

echo -e "${GREEN}✓ Tous les services sont opérationnels${NC}"

# Display service URLs
echo -e "\n${GREEN}=== Services disponibles ===${NC}"

if [ "$ENV" = "dev" ]; then
    echo -e "Frontend:  ${GREEN}http://localhost:3000${NC}"
    echo -e "Backend:   ${GREEN}http://localhost:3333${NC}"
    echo -e "n8n:       ${GREEN}http://localhost:5678${NC}"
    echo -e "PostgreSQL: ${GREEN}localhost:5432${NC}"
else
    echo -e "Frontend:  ${GREEN}https://votre-domaine.com${NC}"
    echo -e "Backend:   ${GREEN}https://api.votre-domaine.com${NC}"
    echo -e "n8n:       ${GREEN}https://n8n.votre-domaine.com${NC}"
fi

echo -e "\n${GREEN}=== Déploiement terminé avec succès ! ===${NC}"

# Show logs option
echo -e "\n${YELLOW}Pour voir les logs:${NC}"
echo -e "docker compose -f $COMPOSE_FILE logs -f"

echo -e "\n${YELLOW}Pour arrêter les services:${NC}"
echo -e "docker compose -f $COMPOSE_FILE down"
