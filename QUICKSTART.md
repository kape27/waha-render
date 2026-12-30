# 🚀 Démarrage rapide WAHA

## 📦 Projet déployé sur GitHub

**Repository** : https://github.com/mbongo-dev/waha-render

## 🎯 Déployer sur Render en 3 étapes

### 1️⃣ Créer PostgreSQL (Neon - Gratuit)

1. Allez sur [neon.tech](https://neon.tech)
2. Créez un compte (GitHub login)
3. **New Project** → Nom : `waha-db`
4. **Copiez** la **Connection String** :
   ```
   postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/waha?sslmode=require
   ```

### 2️⃣ Déployer sur Render

**Option A : Avec le bouton (plus simple)**

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/mbongo-dev/waha-render)

1. Cliquez sur le bouton ci-dessus
2. Connectez votre compte Render
3. Configurez les variables :
   - `WAHA_SESSION_STORE_URL` : Collez votre URL Neon
   - Les autres valeurs sont pré-remplies
4. Cliquez sur **Deploy**

**Option B : Blueprint manuel**

1. Sur [render.com](https://render.com)
2. **New +** → **Blueprint**
3. Connectez le repository : `https://github.com/mbongo-dev/waha-render`
4. Render détecte automatiquement `render.yaml`
5. Configurez `WAHA_SESSION_STORE_URL` avec votre URL Neon
6. **Apply**

**Option C : Service manuel**

1. **New +** → **Web Service**
2. Connectez le repository GitHub
3. Configurez :
   - **Name** : `waha-api`
   - **Runtime** : Docker
   - **Plan** : Standard (7$/mois)
4. Ajoutez les variables d'environnement (voir `.env.example`)
5. **Create Web Service**

### 3️⃣ Utiliser l'API

Une fois déployé (5-10 minutes) :

```bash
# Votre API est disponible à :
https://waha-api.onrender.com

# Dashboard
https://waha-api.onrender.com/dashboard

# API Documentation
https://waha-api.onrender.com/api
```

#### Créer une session WhatsApp

```bash
curl -X POST https://waha-api.onrender.com/api/sessions/start \
  -H "X-Api-Key: votre-cle-api" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "default",
    "config": {
      "engine": "NOWEB"
    }
  }'
```

#### Obtenir le QR Code

```bash
curl https://waha-api.onrender.com/api/default/auth/qr \
  -H "X-Api-Key: votre-cle-api" \
  --output qr.png
```

**Scannez** avec WhatsApp → Paramètres → Appareils connectés → Connecter un appareil

#### Envoyer un message

```bash
curl -X POST https://waha-api.onrender.com/api/sendText \
  -H "X-Api-Key: votre-cle-api" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "default",
    "chatId": "33612345678@c.us",
    "text": "Hello depuis WAHA!"
  }'
```

## ⚡ Bonus : Cloudflare Hyperdrive (Accélération)

Pour accélérer PostgreSQL avec Cloudflare :

```bash
# Installer Wrangler CLI
npm install -g wrangler

# Exécuter le script de configuration
bash scripts/setup-cloudflare-db.sh
```

Le script va :
1. Se connecter à Cloudflare
2. Créer une configuration Hyperdrive
3. Générer l'URL optimisée
4. Vous afficher la nouvelle `WAHA_SESSION_STORE_URL`

Mettez à jour la variable dans Render avec l'URL Hyperdrive.

## 📊 Coûts

| Service | Plan | Coût |
|---------|------|------|
| **Neon PostgreSQL** | Free | 0$ |
| **Cloudflare Hyperdrive** | Free | 0$ |
| **Render Web Service** | Standard | 7$/mois |
| **Render Disk** (10GB) | Optionnel | 1$/mois |
| **Total** | | **~8$/mois** |

## 📚 Documentation complète

- **[README.md](./README.md)** - Vue d'ensemble du projet
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Guide de déploiement détaillé
- **[CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md)** - Configuration PostgreSQL & Hyperdrive
- **[scripts/README.md](./scripts/README.md)** - Utilisation des scripts

## 🛠️ Développement local

```bash
# Cloner le repository
git clone https://github.com/mbongo-dev/waha-render.git
cd waha-render

# Copier les variables d'environnement
cp .env.example .env
# Éditez .env avec vos valeurs

# Lancer avec Docker Compose
docker-compose up -d

# Accéder à WAHA
open http://localhost:3000/dashboard
```

## 🆘 Besoin d'aide ?

- **Documentation WAHA** : https://waha.devlike.pro/
- **Issues GitHub** : https://github.com/mbongo-dev/waha-render/issues
- **WAHA GitHub** : https://github.com/devlikeapro/waha

## ⭐ Fonctionnalités

- ✅ Multi-sessions WhatsApp
- ✅ Envoi/réception de messages
- ✅ Support médias (images, vidéos, documents, audio)
- ✅ Groupes (créer, gérer, envoyer)
- ✅ Webhooks pour événements temps réel
- ✅ Channels WhatsApp
- ✅ Statuts (stories)
- ✅ Polls (sondages)
- ✅ Boutons et listes
- ✅ Dashboard web intégré
- ✅ API REST complète
- ✅ Documentation Swagger
- ✅ Stockage persistant (PostgreSQL)
- ✅ Accélération Cloudflare

## 🔄 Mise à jour

```bash
# Mettre à jour l'image WAHA dans Dockerfile
# FROM devlikeapro/waha:latest
# vers
# FROM devlikeapro/waha:2026.12.1

git add Dockerfile
git commit -m "⬆️ Mise à jour WAHA vers 2026.12.1"
git push

# Render redéploie automatiquement
```

## 🎉 C'est parti !

Vous êtes prêt à utiliser WAHA sur Render avec PostgreSQL Cloudflare !

Bon développement ! 🚀
