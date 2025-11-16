#!/bin/bash

# Script pour charger les données de test
# Usage: ./scripts/seed-data.sh

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${GREEN}=== Chargement des données de test ===${NC}"

# Vérifier que Docker tourne
if ! docker compose -f docker/docker-compose.yml ps | grep -q "backend"; then
    echo -e "${YELLOW}Le backend n'est pas démarré. Lancement...${NC}"
    cd docker && docker compose up -d backend
    sleep 10
    cd ..
fi

echo -e "${YELLOW}Exécution du seeder...${NC}"
docker compose -f docker/docker-compose.yml exec backend node ace db:seed

echo -e "${GREEN}✓ Données chargées avec succès!${NC}"
echo -e "\n${YELLOW}Comptes de test créés:${NC}"
echo -e "Admin:     admin@ferme-enfer.com / admin123"
echo -e "Client 1:  client1@example.com / client123"
echo -e "Client 2:  client2@example.com / client123"
echo -e "\n${YELLOW}Appartements créés:${NC}"
echo -e "- Le Cottage Rustique (ID: 1)"
echo -e "- La Grange Moderne (ID: 2)"
