# WAHA - WhatsApp HTTP API

API REST pour WhatsApp avec support multi-sessions.

## 🚀 Déploiement sur Render

### 1. Configuration

**Repository** : https://github.com/kape27/waha-render

**Stack** :
- Docker (image officielle WAHA)
- PostgreSQL Neon (base de données)
- Render (hébergement)

### 2. Déploiement manuel

1. **Render.com** → **New +** → **Web Service**
2. Connectez le repository GitHub
3. **Runtime** : Docker
4. **Plan** : Standard (minimum)

### 3. Variables d'environnement

Copiez les variables de `render.env` dans Render Environment.

**⚠️ Marquez comme "Secret"** :
- `WAHA_SESSION_STORE_URL`
- `WAHA_API_KEY`
- `WAHA_SWAGGER_PASSWORD`

### 4. Configuration avancée

- **Health Check Path** : `/health`
- **Initial Delay** : 90 secondes

## 📚 Documentation

- [Documentation WAHA](https://waha.devlike.pro/)
- [GitHub WAHA](https://github.com/devlikeapro/waha)

## 📄 Licence

MIT

## 🚀 Déploiement rapide sur Render

### Option 1 : Via l'interface Render (recommandé)

1. **Créer un compte Render** : [render.com](https://render.com)

2. **Créer une base de données PostgreSQL** :
   - Dans le dashboard Render, cliquez sur "New +" → "PostgreSQL"
   - Nom : `waha-postgres`
   - Plan : Starter (gratuit) ou supérieur
   - Notez l'URL de connexion générée

3. **Créer un Web Service** :
   - Cliquez sur "New +" → "Web Service"
   - Connectez votre repository GitHub/GitLab
   - Ou utilisez "Deploy an existing image from a registry"
   - Configuration :
     - **Name** : `waha-api`
     - **Runtime** : Docker
     - **Plan** : Standard minimum (requis pour Docker)
     - **Docker Command** : (laisser vide, utilise le défaut)

4. **Configurer les variables d'environnement** :
   ```
   WAHA_API_PORT=3000
   WAHA_API_KEY=<générer une clé secrète>
   WAHA_SESSION_STORE=POSTGRES
   WAHA_SESSION_STORE_URL=<URL PostgreSQL de l'étape 2>
   WHATSAPP_DEFAULT_ENGINE=NOWEB
   WAHA_DASHBOARD_ENABLED=true
   WAHA_SWAGGER_ENABLED=true
   ```

5. **Ajouter un disque persistant** (optionnel) :
   - Dans les paramètres du service → "Disks"
   - Nom : `waha-files`
   - Mount Path : `/app/files`
   - Taille : 10 GB

6. **Déployer** : Cliquez sur "Create Web Service"

### Option 2 : Via render.yaml (Infrastructure as Code)

1. Pushez ce repository sur GitHub/GitLab
2. Dans Render, cliquez sur "New +" → "Blueprint"
3. Connectez votre repository
4. Render détectera automatiquement le fichier `render.yaml`
5. Configurez les variables manquantes si nécessaire
6. Déployez !

## 📋 Configuration

### Variables d'environnement essentielles

| Variable | Description | Valeur par défaut |
|----------|-------------|-------------------|
| `WAHA_API_KEY` | Clé API pour sécuriser l'accès | *Requis* |
| `WAHA_SESSION_STORE` | Type de stockage des sessions | `FILE` |
| `WAHA_SESSION_STORE_URL` | URL PostgreSQL (Cloudflare/Neon/Supabase) | - |
| `WHATSAPP_DEFAULT_ENGINE` | Moteur WhatsApp | `NOWEB` |
| `WHATSAPP_HOOK_URL` | URL pour recevoir les webhooks | - |
| `WAHA_DASHBOARD_ENABLED` | Activer le dashboard web | `true` |

> **💡 Base de données** : Ce projet utilise PostgreSQL hébergé sur Cloudflare Hyperdrive ou un fournisseur externe (Neon, Supabase). Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md) pour la configuration.

### Moteurs WhatsApp disponibles

- **NOWEB** (recommandé) : Léger, stable, pas de navigateur
- **WEBJS** : Basé sur Chrome, plus de fonctionnalités mais plus lourd
- **GOWS** : Implémentation Go, performant
- **WPP** : Alternative à WEBJS

## 🔧 Utilisation

### Accéder à l'API

Une fois déployé, votre API sera disponible à :
```
https://votre-app.onrender.com
```

### Dashboard

Accédez au dashboard pour gérer vos sessions :
```
https://votre-app.onrender.com/dashboard
```

### Documentation API (Swagger)

```
https://votre-app.onrender.com/api
```

### Créer une session WhatsApp

```bash
curl -X POST https://votre-app.onrender.com/api/sessions/start \
  -H "X-Api-Key: votre-cle-api" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "default",
    "config": {
      "engine": "NOWEB"
    }
  }'
```

### Obtenir le QR Code

```bash
curl https://votre-app.onrender.com/api/default/auth/qr \
  -H "X-Api-Key: votre-cle-api"
```

### Envoyer un message

```bash
curl -X POST https://votre-app.onrender.com/api/sendText \
  -H "X-Api-Key: votre-cle-api" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "default",
    "chatId": "33612345678@c.us",
    "text": "Bonjour depuis WAHA!"
  }'
```

## 💾 Stockage et persistance

### Sessions

Les sessions WhatsApp sont stockées dans PostgreSQL hébergé sur Cloudflare ou un fournisseur externe (Neon, Supabase, etc.).

**Configuration** :
```
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=postgresql://user:pass@host/waha?sslmode=require
```

Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md) pour :
- Configuration de Cloudflare Hyperdrive (proxy PostgreSQL optimisé)
- Options de fournisseurs PostgreSQL (Neon, Supabase, Render)
- Instructions de configuration détaillées
- Dépannage des connexions

Avantages :
- ✅ Persistance garantie lors des redémarrages
- ✅ Pas de perte de session
- ✅ Scalabilité possible
- ✅ Accélération avec Cloudflare Hyperdrive

### Fichiers média

Les fichiers (images, vidéos, documents) peuvent être stockés :

1. **Disque local** (défaut) : Via le disque persistant Render
2. **S3** : Configurez AWS S3 ou compatible
   ```
   WAHA_FILES_STORAGE=S3
   WAHA_S3_BUCKET=mon-bucket
   WAHA_S3_REGION=us-east-1
   WAHA_S3_ACCESS_KEY_ID=...
   WAHA_S3_SECRET_ACCESS_KEY=...
   ```

## 🔒 Sécurité

### Clé API

**Important** : Générez une clé API forte et gardez-la secrète !

```bash
# Générer une clé aléatoire
openssl rand -base64 32
```

### HTTPS

Render fournit automatiquement des certificats SSL gratuits pour tous les services.

### Authentification Swagger

Protégez la documentation API avec :
```
WAHA_SWAGGER_USERNAME=admin
WAHA_SWAGGER_PASSWORD=votre-mot-de-passe-fort
```

## 📊 Monitoring

### Health Check

Render vérifie automatiquement `/health` pour s'assurer que le service fonctionne.

### Logs

Consultez les logs en temps réel dans le dashboard Render.

### Métriques Prometheus (optionnel)

Activez les métriques :
```
WAHA_PROMETHEUS_ENABLED=true
```

Accès : `https://votre-app.onrender.com/metrics`

## 🧩 Intégrations

### ChatWoot

Pour intégrer avec ChatWoot :

1. Ajoutez Redis sur Render (ou utilisez un service externe)
2. Configurez les variables :
   ```
   WAHA_APPS_ON=chatwoot
   WAHA_REDIS_URL=redis://...
   ```
3. Configurez via l'API Apps

### Webhooks

Configurez les webhooks pour recevoir les messages :
```
WHATSAPP_HOOK_URL=https://votre-backend.com/webhook
WHATSAPP_HOOK_EVENTS=message,message.any,state.change
```

## 💰 Coûts estimés sur Render

**Avec PostgreSQL Cloudflare/Externe :**
- **PostgreSQL Neon (Serverless)** : Gratuit jusqu'à 0.5GB
- **Cloudflare Hyperdrive** : Gratuit jusqu'à 1M requêtes/mois
- **Web Service Standard (Render)** : ~7$/mois
- **Disque 10GB (Render)** : ~1$/mois

**Total minimum** : ~8$/mois (ou ~0$/mois si plans gratuits suffisent)

**Alternative sans base externe :**
- **PostgreSQL sur Render (Starter)** : 7$/mois (256MB)
- **Web Service Standard** : 7$/mois
- **Disque 10GB** : 1$/mois

**Total avec BDD Render** : ~15$/mois

> 💡 **Recommandation** : Neon gratuit + Cloudflare Hyperdrive gratuit = coût minimal !

## 🆘 Dépannage

### Le service ne démarre pas

1. Vérifiez les logs dans le dashboard Render
2. Assurez-vous que `WAHA_SESSION_STORE_URL` est correctement configuré
3. Vérifiez que vous utilisez au moins le plan Standard

### Session WhatsApp perdue

1. Vérifiez que PostgreSQL externe (Cloudflare/Neon/Supabase) est accessible
2. Testez la connexion : `psql "votre-url-postgresql"`
3. Consultez les logs Render pour des erreurs de connexion BDD
4. Vérifiez que `?sslmode=require` est présent dans l'URL
5. Consultez [CLOUDFLARE_DATABASE.md](./CLOUDFLARE_DATABASE.md) pour le dépannage détaillé

### Pas de messages reçus

1. Vérifiez que la session est en état `WORKING`
2. Testez le webhook avec un service comme webhook.site
3. Vérifiez les événements configurés dans `WHATSAPP_HOOK_EVENTS`

## 📚 Documentation

- [Documentation officielle WAHA](https://waha.devlike.pro/)
- [API Reference](https://waha.devlike.pro/docs/how-to/engines/)
- [GitHub](https://github.com/devlikeapro/waha)

## 🔄 Mise à jour

Render peut automatiquement redéployer lors de nouvelles versions :

1. Dans les paramètres du service, activez "Auto-Deploy"
2. Ou manuellement : "Manual Deploy" → "Deploy latest commit"

Pour mettre à jour l'image Docker :
```yaml
# Dans render.yaml ou les paramètres
dockerImage: devlikeapro/waha:latest
# ou une version spécifique
dockerImage: devlikeapro/waha:2026.11.1
```

## 📝 Licence

WAHA est disponible en deux versions :
- **WAHA Core** : Open source, fonctionnalités de base
- **WAHA Plus** : Version commerciale avec fonctionnalités avancées

Consultez la [documentation officielle](https://waha.devlike.pro/) pour plus de détails.
