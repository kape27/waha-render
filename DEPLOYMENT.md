# Guide de déploiement WAHA sur Render

## 🎯 Pré-requis

- Un compte Render (gratuit pour commencer)
- Un compte GitHub/GitLab (pour le déploiement automatique)
- Optionnel : Un compte S3 pour le stockage des fichiers

## 📋 Étapes de déploiement

### 1. Préparer le repository

```bash
# Initialisez Git si ce n'est pas déjà fait
git init

# Ajoutez tous les fichiers
git add .

# Commitez
git commit -m "Configuration initiale WAHA pour Render"

# Créez un repository sur GitHub/GitLab et pushez
git remote add origin https://github.com/votre-username/waha-render.git
git branch -M main
git push -u origin main
```

### 2. Créer la base de données PostgreSQL

**Option recommandée : PostgreSQL externe avec Cloudflare Hyperdrive**

Au lieu de créer PostgreSQL sur Render, utilisez un fournisseur externe optimisé :

#### A. Créer une base PostgreSQL (Neon - Recommandé)

1. Créez un compte sur [neon.tech](https://neon.tech) (gratuit)
2. Créez un nouveau projet : **"waha-db"**
3. Notez la **Connection String** :
   ```
   postgresql://user:pass@ep-xxx.us-east-2.aws.neon.tech/waha?sslmode=require
   ```
4. Plan gratuit : 0.5GB stockage, compute partagé

#### B. (Optionnel) Configurer Cloudflare Hyperdrive

Hyperdrive accélère les connexions PostgreSQL :

```bash
# Installer Wrangler
npm install -g wrangler

# Se connecter
wrangler login

# Créer Hyperdrive
wrangler hyperdrive create waha-db \
  --connection-string="postgresql://user:pass@host.neon.tech/waha?sslmode=require"
```

Vous obtiendrez une URL Hyperdrive :
```
postgresql://user:pass@abc123.hyperdrive.database.cloudflare.com/waha?sslmode=require
```

**💡 Alternatives à Neon** :
- **Supabase** : [supabase.com](https://supabase.com) - 500MB gratuit
- **Render PostgreSQL** : Si vous préférez tout au même endroit
- **Railway** : PostgreSQL serverless

📖 **Guide détaillé** : Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md)

### 3. Déployer via Blueprint (render.yaml)

#### Option A : Déploiement automatique avec render.yaml

1. Dans Render, cliquez sur **"New +"** → **"Blueprint"**
2. Cliquez sur **"Connect a repository"**
3. Autorisez Render à accéder à votre GitHub/GitLab
4. Sélectionnez votre repository `waha-render`
5. Render détectera automatiquement le fichier `render.yaml`
6. Vérifiez la configuration affichée
7. Configurez les variables d'environnement manquantes :
   - `WAHA_API_KEY` : Générez une clé secrète forte
   - `WHATSAPP_HOOK_URL` : URL de votre webhook (optionnel)
8. Cliquez sur **"Apply"**

Render va créer automatiquement :
- Le service Web WAHA
- La base de données PostgreSQL
- Le disque persistant pour les fichiers

#### Option B : Déploiement manuel

1. Cliquez sur **"New +"** → **"Web Service"**
2. Connectez votre repository GitHub/GitLab
3. Configurez :
   - **Name** : `waha-api`
   - **Environment** : Docker
   - **Region** : Même région que PostgreSQL
   - **Branch** : `main`
   - **Root Directory** : (laisser vide)
   - **Dockerfile Path** : `./Dockerfile`
   - **Plan** : Standard minimum (7$/mois)

4. **Variables d'environnement** (cliquez sur "Advanced" → "Add Environment Variable") :

   ```
   WAHA_API_PORT=10000
   WAHA_API_KEY=<votre-cle-secrete>
   WAHA_SESSION_STORE=POSTGRES
   WAHA_SESSION_STORE_URL=<URL-PostgreSQL-de-etape-2>
   WHATSAPP_DEFAULT_ENGINE=NOWEB
   WAHA_DASHBOARD_ENABLED=true
   WAHA_SWAGGER_ENABLED=true
   WAHA_SWAGGER_USERNAME=admin
   WAHA_SWAGGER_PASSWORD=<mot-de-passe-fort>
   WAHA_FILES_FOLDER=/app/files
   WHATSAPP_FILES_LIFETIME=180
   WAHA_LOG_LEVEL=info
   WAHA_CLIENT_DEVICE_NAME=WAHA on Render
   ```

   **⚠️ Important - Port Render** : Utilisez `WAHA_API_PORT=10000` (Render attend le port 10000 par défaut)

   **⚠️ Important** : Pour `WAHA_SESSION_STORE_URL`, utilisez l'URL complète de votre base PostgreSQL :
   - **Neon** : `postgresql://user:pass@ep-xxx.neon.tech/waha?sslmode=require`
   - **Hyperdrive** : `postgresql://user:pass@xxx.hyperdrive.database.cloudflare.com/waha?sslmode=require`
   - **Supabase** : `postgresql://postgres:pass@db.xxx.supabase.co:6543/postgres?sslmode=require`

   Activez le mode **"Secret"** pour cette variable.

5. **Ajouter un disque persistant** :
   - Dans "Advanced" → "Add Disk"
   - **Name** : `waha-files`
   - **Mount Path** : `/app/files`
   - **Size** : 10 GB (1$/mois)

6. **Health Check** :
   - **Health Check Path** : `/health`

7. Cliquez sur **"Create Web Service"**

### 4. Configuration post-déploiement

#### A. Vérifier le déploiement

1. Attendez que le déploiement se termine (5-10 minutes)
2. Votre service sera disponible à : `https://waha-api.onrender.com`
3. Vérifiez le health check : `https://waha-api.onrender.com/health`

#### B. Accéder au Dashboard

```
https://waha-api.onrender.com/dashboard
```

#### C. Accéder à l'API (Swagger)

```
https://waha-api.onrender.com/api
```

Utilisez les identifiants configurés dans `WAHA_SWAGGER_USERNAME` et `WAHA_SWAGGER_PASSWORD`.

### 5. Tester l'API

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
# Format image
curl https://waha-api.onrender.com/api/default/auth/qr \
  -H "X-Api-Key: votre-cle-api" \
  --output qr.png

# Format JSON (avec le QR en base64)
curl https://waha-api.onrender.com/api/default/auth/qr \
  -H "X-Api-Key: votre-cle-api" \
  -H "Accept: application/json"
```

Scannez le QR Code avec WhatsApp :
1. Ouvrez WhatsApp sur votre téléphone
2. Allez dans **Paramètres** → **Appareils connectés**
3. Cliquez sur **Connecter un appareil**
4. Scannez le QR Code

#### Vérifier l'état de la session

```bash
curl https://waha-api.onrender.com/api/sessions/default \
  -H "X-Api-Key: votre-cle-api"
```

Statut attendu : `WORKING`

#### Envoyer un message de test

```bash
curl -X POST https://waha-api.onrender.com/api/sendText \
  -H "X-Api-Key: votre-cle-api" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "default",
    "chatId": "33612345678@c.us",
    "text": "Message de test depuis WAHA!"
  }'
```

**Note** : Format du `chatId` :
- Numéro individuel : `33612345678@c.us` (sans le +)
- Groupe : `123456789-987654321@g.us`

## 🔧 Configuration avancée

### A. Configurer les Webhooks

Les webhooks permettent de recevoir les messages en temps réel.

1. Configurez un endpoint sur votre serveur pour recevoir les webhooks
2. Ajoutez/modifiez les variables d'environnement :
   ```
   WHATSAPP_HOOK_URL=https://votre-backend.com/webhook
   WHATSAPP_HOOK_EVENTS=message,message.any,state.change,group.join,message.ack
   ```
3. Redéployez le service

Exemple de payload webhook :
```json
{
  "event": "message",
  "session": "default",
  "payload": {
    "id": "...",
    "timestamp": 1234567890,
    "from": "33612345678@c.us",
    "body": "Hello!",
    "hasMedia": false,
    ...
  }
}
```

### B. Utiliser S3 pour les fichiers

Pour éviter de payer le disque Render, utilisez S3 (ou compatible) :

1. Créez un bucket S3
2. Ajoutez les variables d'environnement :
   ```
   WAHA_FILES_STORAGE=S3
   WAHA_S3_BUCKET=mon-bucket-waha
   WAHA_S3_REGION=us-east-1
   WAHA_S3_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
   WAHA_S3_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
   WAHA_S3_ENDPOINT=https://s3.amazonaws.com
   ```
3. Supprimez le disque persistant dans les paramètres du service
4. Redéployez

Alternatives S3-compatibles :
- **Cloudflare R2** (pas de frais de sortie)
- **DigitalOcean Spaces**
- **Backblaze B2**

### C. Activer Redis pour les Apps

Pour utiliser ChatWoot et autres apps :

1. Ajoutez un service Redis sur Render ou utilisez un service externe
2. Configurez les variables :
   ```
   WAHA_APPS_ON=chatwoot,reject-calls
   WAHA_REDIS_URL=redis://:password@redis-host:6379
   ```

### D. Configuration multi-sessions

WAHA supporte plusieurs sessions WhatsApp simultanées :

```bash
# Session 1
curl -X POST https://waha-api.onrender.com/api/sessions/start \
  -H "X-Api-Key: votre-cle-api" \
  -d '{"name": "support"}'

# Session 2
curl -X POST https://waha-api.onrender.com/api/sessions/start \
  -H "X-Api-Key: votre-cle-api" \
  -d '{"name": "sales"}'
```

## 🛡️ Sécurité

### Générer une clé API forte

```bash
# Linux/Mac
openssl rand -base64 32

# PowerShell Windows
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Ou utilisez un gestionnaire de mots de passe
```

### Restreindre l'accès à l'API

Utilisez des clés API spécifiques par scope (disponible depuis 2026.1.4) :

```bash
# Créer une clé avec scope limité
curl -X POST https://waha-api.onrender.com/api/keys \
  -H "X-Api-Key: votre-cle-api-master" \
  -d '{
    "name": "frontend-read-only",
    "scopes": ["sessions:read", "messages:read"]
  }'
```

### Activer HTTPS uniquement

Render fournit automatiquement des certificats SSL gratuits. Pas de configuration nécessaire !

### Limiter les IP autorisées

Render ne supporte pas nativement le filtrage IP, mais vous pouvez :
1. Utiliser Cloudflare devant Render
2. Implémenter la vérification IP dans vos webhooks

## 📊 Monitoring et logs

### Consulter les logs

Dans le dashboard Render :
1. Sélectionnez votre service `waha-api`
2. Cliquez sur l'onglet **"Logs"**
3. Les logs s'affichent en temps réel

### Augmenter le niveau de log

Pour plus de détails en cas de problème :
```
WAHA_LOG_LEVEL=debug
```

### Métriques Prometheus

Activez les métriques :
```
WAHA_PROMETHEUS_ENABLED=true
```

Accès : `https://waha-api.onrender.com/metrics`

Intégrez avec Grafana Cloud ou autre solution de monitoring.

## 🔄 Mises à jour

### Automatique

Avec `autoDeploy: true` dans `render.yaml`, Render redéploie automatiquement lors des pushs sur `main`.

### Manuelle

1. Dans le dashboard Render, sélectionnez votre service
2. Cliquez sur **"Manual Deploy"** → **"Deploy latest commit"**

### Changer de version

Dans le `Dockerfile`, changez le tag :
```dockerfile
FROM devlikeapro/waha:2026.11.1
```

Puis commitez et pushez.

## 🆘 Dépannage

### Le service ne démarre pas

**Erreur** : `Error: connect ECONNREFUSED`

**Solution** :
- Vérifiez que `WAHA_SESSION_STORE_URL` est correctement configuré
- Assurez-vous que PostgreSQL externe est accessible depuis Render
- Testez la connexion : `psql "votre-url-postgresql"`
- Ajoutez `?sslmode=require` à l'URL
- Vérifiez les restrictions IP du fournisseur PostgreSQL
- Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md) pour plus de détails

### Session perdue après redémarrage

**Solution** :
- Vérifiez que `WAHA_SESSION_STORE=POSTGRES` est configuré
- Testez la connexion PostgreSQL : `psql "votre-url"`
- Consultez les logs PostgreSQL pour des erreurs de connexion
- Vérifiez que l'URL contient `?sslmode=require`
- Si vous utilisez Neon Free, vérifiez qu'il n'est pas en sommeil
- Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md) pour le dépannage

### Mémoire insuffisante

**Erreur** : `JavaScript heap out of memory`

**Solutions** :
1. Passez à un plan supérieur (Standard → Professional)
2. Utilisez `NOWEB` au lieu de `WEBJS` (plus léger)
3. Limitez le nombre de sessions simultanées

### QR Code ne s'affiche pas

**Solutions** :
1. Vérifiez que la session est en état `SCAN_QR_CODE` :
   ```bash
   curl https://waha-api.onrender.com/api/sessions/default \
     -H "X-Api-Key: votre-cle-api"
   ```
2. Redémarrez la session :
   ```bash
   curl -X POST https://waha-api.onrender.com/api/sessions/default/stop \
     -H "X-Api-Key: votre-cle-api"
   curl -X POST https://waha-api.onrender.com/api/sessions/start \
     -H "X-Api-Key: votre-cle-api" \
     -d '{"name": "default"}'
   ```

### Webhooks ne fonctionnent pas

**Solutions** :
1. Testez votre URL webhook avec [webhook.site](https://webhook.site)
2. Vérifiez que `WHATSAPP_HOOK_URL` est accessible publiquement
3. Consultez les logs pour voir si les webhooks sont envoyés
4. Vérifiez que les événements sont correctement configurés dans `WHATSAPP_HOOK_EVENTS`

### Problème avec le moteur WEBJS

**Erreur** : `Chrome failed to start`

**Solution** :
Utilisez `NOWEB` à la place, plus stable sur Render :
```
WHATSAPP_DEFAULT_ENGINE=NOWEB
```

## 💰 Estimation des coûts

### Configuration minimale (développement/test)
- **PostgreSQL Neon (Serverless)** : 0$ (gratuit jusqu'à 0.5GB)
- **Cloudflare Hyperdrive** : 0$ (gratuit jusqu'à 1M requêtes/mois)
- **Web Service Standard (Render)** : 7$/mois
- **Disque 10GB** : 1$/mois
- **Total** : **~8$/mois** (ou ~0$/mois avec plans gratuits)

### Configuration production
- **PostgreSQL Neon Scale** : 19$/mois (ou Supabase Pro 25$/mois)
- **Cloudflare Hyperdrive** : 0$ (ou ~5$/mois si > 1M requêtes)
- **Web Service Standard (Render)** : 7$/mois
- **S3/R2 stockage** : ~2$/mois (ou disque Render)
- **Total** : **~33$/mois**

### Configuration avec Render PostgreSQL (alternative)
- **PostgreSQL Starter (Render)** : 7$/mois
- **Web Service Standard** : 7$/mois
- **Disque 10GB** : 1$/mois
- **Total** : **~15$/mois**

### Optimisations
- ✅ Utilisez Neon gratuit pour dev/test (0.5GB suffit pour ~10 sessions)
- ✅ Cloudflare Hyperdrive gratuit accélère les requêtes
- ✅ R2 pour les fichiers (moins cher que les disques Render)
- ✅ Neon Scale-to-Zero : payez uniquement quand actif
- ✅ Supabase gratuit : 500MB, bon pour débuter

## 📚 Ressources

- [Documentation WAHA](https://waha.devlike.pro/)
- [Documentation Render](https://render.com/docs)
- [GitHub WAHA](https://github.com/devlikeapro/waha)
- [Render Community](https://community.render.com/)

## 🎉 Prochaines étapes

1. ✅ Déployer WAHA sur Render
2. ✅ Créer une session WhatsApp
3. ✅ Envoyer votre premier message
4. 🔧 Configurer les webhooks pour recevoir les messages
5. 🧩 Intégrer avec votre application
6. 📊 Mettre en place le monitoring
7. 🚀 Passer en production !

Besoin d'aide ? Ouvrez une issue sur le [GitHub WAHA](https://github.com/devlikeapro/waha/issues).
