#!/bin/bash
# Script pour configurer PostgreSQL avec Cloudflare Hyperdrive

set -e

echo "🚀 Configuration WAHA avec Cloudflare Hyperdrive"
echo ""

# Vérifier si wrangler est installé
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI n'est pas installé"
    echo "📦 Installation de Wrangler..."
    npm install -g wrangler
fi

echo "✅ Wrangler détecté"
echo ""

# Se connecter à Cloudflare
echo "🔐 Connexion à Cloudflare..."
wrangler login

echo ""
echo "📝 Configuration de la base de données"
echo ""

# Demander l'URL PostgreSQL
read -p "Entrez l'URL PostgreSQL (Neon, Supabase, etc.): " POSTGRES_URL

if [ -z "$POSTGRES_URL" ]; then
    echo "❌ URL PostgreSQL requise"
    exit 1
fi

# Créer Hyperdrive
echo ""
echo "⚡ Création de la configuration Hyperdrive..."
HYPERDRIVE_OUTPUT=$(wrangler hyperdrive create waha-db --connection-string="$POSTGRES_URL" 2>&1)

echo "$HYPERDRIVE_OUTPUT"
echo ""

# Extraire l'ID Hyperdrive
HYPERDRIVE_ID=$(echo "$HYPERDRIVE_OUTPUT" | grep -oP 'Created Hyperdrive \K[a-f0-9-]+' || echo "")

if [ -z "$HYPERDRIVE_ID" ]; then
    # Essayer une autre méthode d'extraction
    HYPERDRIVE_ID=$(echo "$HYPERDRIVE_OUTPUT" | grep -oP 'id: \K[a-f0-9-]+' || echo "")
fi

if [ -z "$HYPERDRIVE_ID" ]; then
    echo "⚠️  Impossible d'extraire l'ID Hyperdrive automatiquement"
    echo "📋 Trouvez l'ID dans la sortie ci-dessus et construisez l'URL manuellement"
    echo ""
    echo "Format de l'URL Hyperdrive:"
    echo "postgresql://user:pass@<HYPERDRIVE_ID>.hyperdrive.database.cloudflare.com:5432/waha?sslmode=require"
    exit 0
fi

# Construire l'URL Hyperdrive
# Extraire les composants de l'URL PostgreSQL originale
USER=$(echo "$POSTGRES_URL" | grep -oP 'postgresql://\K[^:]+')
PASS=$(echo "$POSTGRES_URL" | grep -oP '://[^:]+:\K[^@]+')
DB=$(echo "$POSTGRES_URL" | grep -oP '/[^/?]+' | tail -1 | tr -d '/')

HYPERDRIVE_URL="postgresql://${USER}:${PASS}@${HYPERDRIVE_ID}.hyperdrive.database.cloudflare.com:5432/${DB}?sslmode=require"

echo "✅ Hyperdrive configuré avec succès !"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Configuration pour WAHA sur Render"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Variable d'environnement à ajouter dans Render:"
echo ""
echo "WHATSAPP_SESSIONS_POSTGRESQL_URL=$HYPERDRIVE_URL"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💡 Ajoutez cette variable dans:"
echo "   Render Dashboard → Service Settings → Environment → Add Environment Variable"
echo ""
echo "🔒 N'oubliez pas de marquer cette variable comme 'Secret'"
echo ""

# Sauvegarder dans un fichier
echo "$HYPERDRIVE_URL" > .hyperdrive_url
echo "💾 URL sauvegardée dans .hyperdrive_url"
echo ""
echo "✨ Configuration terminée !"
