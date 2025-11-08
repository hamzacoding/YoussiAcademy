#!/bin/bash

# ================================
# Aesthetic Academy - Quick Start Demo
# ================================

set -e

echo "╔════════════════════════════════════════╗"
echo "║   🎨 AESTHETIC ACADEMY - DEMO SETUP   ║"
echo "╚════════════════════════════════════════╝"
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé"
    echo "📥 Télécharger: https://www.docker.com/products/docker-desktop"
    exit 1
fi

echo "✅ Docker est installé"

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo ""
    echo "📝 Création du fichier .env.production..."
    cp .env.docker .env.production

    # Generate NEXTAUTH_SECRET
    if command -v openssl &> /dev/null; then
        SECRET=$(openssl rand -base64 32)
        sed -i.bak "s/GENERATE_WITH_openssl_rand_base64_32/$SECRET/" .env.production
        rm .env.production.bak 2>/dev/null || true
        echo "✅ NEXTAUTH_SECRET généré automatiquement"
    fi

    echo ""
    echo "⚠️  IMPORTANT: Éditer .env.production avec vos credentials Stripe"
    echo "    Minimum requis:"
    echo "    - STRIPE_PUBLIC_KEY=pk_test_..."
    echo "    - STRIPE_SECRET_KEY=sk_test_..."
    echo "    - STRIPE_WEBHOOK_SECRET=whsec_..."
    echo ""
    read -p "Appuyez sur Entrée quand c'est fait..."
fi

echo ""
echo "🏗️  Construction des images Docker..."
docker-compose --env-file .env.production build

echo ""
echo "🚀 Démarrage des conteneurs..."
docker-compose --env-file .env.production up -d

echo ""
echo "⏳ Attente du démarrage complet (~30 secondes)..."
sleep 10

echo ""
echo "╔════════════════════════════════════════╗"
echo "║            ✅ DÉMO PRÊTE !             ║"
echo "╚════════════════════════════════════════╝"
echo ""
echo "🌐 URL: http://localhost:3000"
echo ""
echo "📊 Voir les logs:"
echo "   docker-compose logs -f"
echo ""
echo "🛑 Arrêter la démo:"
echo "   docker-compose down"
echo ""
echo "🗑️  Tout supprimer (données incluses):"
echo "   docker-compose down -v"
echo ""
echo "🎉 Bon test !"
