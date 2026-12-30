# WAHA - WhatsApp HTTP API sur Render

Déploiement clé en main de [WAHA](https://waha.devlike.pro/) sur **Render** :
image Docker officielle `devlikeapro/waha:noweb`, disque persistant pour les
sessions et les médias, et PostgreSQL optionnel.

Depuis WAHA `2026.6.1`, toutes les fonctionnalités (multi-sessions, stockages
PostgreSQL/S3, sécurité, health check) sont incluses dans l'image gratuite
`devlikeapro/waha`.

## 🚀 Déploiement sur Render (recommandé : Blueprint)

1. Poussez ce dépôt sur GitHub.
2. Dans Render : **New +** → **Blueprint**, puis sélectionnez le dépôt.
3. Render lit `render.yaml` et crée le service `waha-api` avec :
   - **Runtime** : Docker (`Dockerfile`)
   - **Plan** : `1c-2g` (plan actuel ; Docker et disque persistant nécessitent un plan payant)
   - **Disque persistant** : `/app/data` (1 Go)
   - **Health check** : `/health`
   - **Variables sensibles générées automatiquement** par Render
4. Attendez la fin du déploiement (statut **Live**).
   > Le Blueprint crée un nouveau service nommé `waha-api`. Si un ancien
   > service existe déjà (par exemple `waha-render-hbpd`), supprimez-le ou
   > mettez à jour manuellement sa configuration (voir la section suivante)
   > avant de synchroniser le Blueprint.
5. Dans **Environment**, copiez les secrets générés :
   - `WAHA_API_KEY` → clé pour appeler l'API (`X-Api-Key`)
   - `WAHA_DASHBOARD_PASSWORD` → mot de passe du dashboard (utilisateur `admin`)
   - `WHATSAPP_SWAGGER_PASSWORD` → mot de passe Swagger (utilisateur `admin`)

### Accès

| Ressource | URL | Identifiants |
|-----------|-----|--------------|
| Dashboard | `https://<service>.onrender.com/dashboard` | `admin` + `WAHA_DASHBOARD_PASSWORD` (puis renseigner `WAHA_API_KEY` dans le dashboard) |
| Swagger (OpenAPI) | `https://<service>.onrender.com/` | `admin` + `WHATSAPP_SWAGGER_PASSWORD` |
| API | `https://<service>.onrender.com/api/...` | Header `X-Api-Key: <WAHA_API_KEY>` |
| Ping public | `/ping` | aucune (pour Render) |
| Santé publique | `/health` | aucune (pour Render) |

> **Un `401 Unauthorized` sur `/`, `/dashboard` ou `/api/...` est normal sans
> identifiants.** Ce n'est pas une erreur de déploiement. Seul `/health` doit
> répondre `200` sans clé pour que Render valide le service.

## 🛠️ Déploiement manuel sur Render

1. **New +** → **Web Service**, connectez le dépôt.
2. **Runtime** : Docker, **Plan** : `1c-2g`.
3. **Health Check Path** : `/health`.
4. **Disque persistant** : mount path `/app/data`, taille 1 Go minimum.
5. Ajoutez les variables de `render.env` dans **Environment** (remplacez les
   valeurs `<...>` par des secrets générés avec `openssl rand -hex 32` et
   l'URL par celle de votre service).
6. Déployez.

## 📋 Variables d'environnement importantes

| Variable | Valeur recommandée | Rôle |
|----------|--------------------|------|
| `PORT` | `10000` | Port HTTP imposé par Render |
| `WHATSAPP_API_PORT` | `10000` | Port HTTP lu par WAHA |
| `WHATSAPP_DEFAULT_ENGINE` | `NOWEB` | Moteur léger sans navigateur |
| `WAHA_NAMESPACE` | `all` | Namespace commun de stockage |
| `WAHA_LOCAL_STORE_BASE_DIR` | `/app/data/sessions` | Sessions locales sur le disque Render |
| `WHATSAPP_FILES_FOLDER` | `/app/data/media` | Médias sur le disque Render |
| `WHATSAPP_FILES_LIFETIME` | `180` | Durée de conservation des médias (secondes, `0` = illimité) |
| `WAHA_API_KEY` | secret | Clé API (`X-Api-Key`) |
| `WHATSAPP_API_KEY_EXCLUDE_PATH` | `ping,health` | Autorise `/ping` et `/health` sans clé API |
| `WAHA_DASHBOARD_USERNAME` / `WAHA_DASHBOARD_PASSWORD` | `admin` / secret | Connexion au dashboard |
| `WHATSAPP_SWAGGER_ENABLED` | `true` | Active Swagger |
| `WHATSAPP_SWAGGER_USERNAME` / `WHATSAPP_SWAGGER_PASSWORD` | `admin` / secret | Connexion à Swagger |
| `WAHA_BASE_URL` / `WAHA_PUBLIC_URL` | `https://<service>.onrender.com` | URL publique pour les médias/webhooks |
| `WAHA_LOG_FORMAT` | `JSON` | Logs lisibles dans Render |
| `WAHA_CLIENT_DEVICE_NAME` | `WAHA on Render` | Nom affiché dans « Appareils liés » |
| `WAHA_CLIENT_BROWSER_NAME` | `Chrome` | Nom du navigateur associé |

### ⚠️ Noms de variables à ne pas utiliser

Ces anciens noms sont ignorés par les versions actuelles de WAHA et étaient
la cause de plusieurs dysfonctionnements du déploiement :

- `WAHA_API_PORT` → utiliser `PORT` ou `WHATSAPP_API_PORT`
- `WAHA_SESSION_STORE` / `WAHA_SESSION_STORE_URL` → utiliser
  `WHATSAPP_SESSIONS_POSTGRESQL_URL` (ou le stockage local)
- `WAHA_FILES_FOLDER` → utiliser `WHATSAPP_FILES_FOLDER`
- `WAHA_SWAGGER_ENABLED` / `WAHA_SWAGGER_USERNAME` / `WAHA_SWAGGER_PASSWORD`
  → utiliser `WHATSAPP_SWAGGER_*`
- `WAHA_API_KEY_EXCLUDE_PATH` → utiliser `WHATSAPP_API_KEY_EXCLUDE_PATH`
- `WAHA_CLIENT_PLATFORM_TYPE` → utiliser `WAHA_CLIENT_BROWSER_NAME`

## 💾 Stockage et persistance

Par défaut, tout est stocké sur le **disque persistant Render** monté sur
`/app/data` :

- Sessions WhatsApp : `/app/data/sessions`
- Médias : `/app/data/media`

Les données survivent aux redéploiements et redémarrages. Un disque Render
n'est accessible qu'à une seule instance : ne scalez pas le service à plusieurs
instances avec un disque.

### PostgreSQL optionnel (Neon, Supabase, Render Postgres...)

Pour stocker les sessions dans PostgreSQL à la place du disque :

```env
WHATSAPP_SESSIONS_POSTGRESQL_URL=postgresql://user:password@host:5432/db?sslmode=require
```

Notes :

- WAHA crée plusieurs bases (`waha_<namespace>`, `waha_<session>`...) : le rôle
  PostgreSQL doit avoir le droit `CREATEDB` et pouvoir créer/supprimer des bases.
- Avec Neon, utilisez la chaîne de connexion directe avec `?sslmode=require`.
- N'utilisez pas Cloudflare Hyperdrive depuis Render : il est destiné aux
  Workers Cloudflare.
- Vous pouvez tester la connexion avant de déployer :
  `npm run test:db -- "postgresql://user:password@host:5432/db?sslmode=require"`

## 🔧 Utilisation de l'API

### Créer et démarrer une session

```bash
curl -X POST https://<service>.onrender.com/api/sessions \
  -H "X-Api-Key: $WAHA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"name": "default", "start": true}'
```

### Récupérer le QR Code

```bash
curl https://<service>.onrender.com/api/default/auth/qr \
  -H "X-Api-Key: $WAHA_API_KEY" \
  -o qr.png
```

### Envoyer un message

```bash
curl -X POST https://<service>.onrender.com/api/sendText \
  -H "X-Api-Key: $WAHA_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "session": "default",
    "chatId": "33612345678@c.us",
    "text": "Bonjour depuis WAHA !"
  }'
```

### Vérifier le service

```bash
curl https://<service>.onrender.com/ping
# {"message":"pong"}

curl https://<service>.onrender.com/health
# {"status":"ok", ...}
```

## 🧪 Développement local

```bash
docker compose up
```

- Dashboard : http://localhost:3000/dashboard (`admin` / `admin`)
- Swagger : http://localhost:3000/ (`admin` / `admin`)
- API : `X-Api-Key: dev-api-key`
- Données locales : dossier `./data` (ignoré par Git)

Pour arrêter : `docker compose down`.

## 🔐 Sécurité

- Tous les secrets sont générés par Render (`generateValue: true`) avec le
  Blueprint, ou à générer manuellement avec `openssl rand -hex 32`.
- `WAHA_API_KEY` protège toutes les routes `/api/...` via le header `X-Api-Key`.
- Seuls `/ping` et `/health` sont volontairement publics pour le health check
  Render (`WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health`).
- Le dashboard et Swagger sont protégés par leurs identifiants respectifs.
- Render fournit HTTPS automatiquement sur `*.onrender.com`.

## 🆘 Dépannage

### Le déploiement Render échoue

1. **Health check en échec (401)** : vérifiez que
   `WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health` est bien défini (nom exact) et
   que `GET /health` répond `200` sans clé.
2. **Plan invalide** : `standard` n'existe plus ; utilisez `1c-2g` (ou
   `0.5c-512mb`).
3. **Port introuvable** : `PORT=10000` et `WHATSAPP_API_PORT=10000` doivent être
   définis ; le conteneur écoute sur `10000`.
4. **Erreur PostgreSQL au démarrage** : supprimez
   `WHATSAPP_SESSIONS_POSTGRESQL_URL` pour revenir au stockage local, puis
   vérifiez l'URL et les droits `CREATEDB`.
5. Consultez les logs du service dans Render et cherchez `Failed to start WAHA`
   ou `EADDRINUSE`.

### 401 Unauthorized

- `/`, `/dashboard`, `/api/...` sans identifiants → comportement normal.
- Dashboard : utilisateur `admin` + `WAHA_DASHBOARD_PASSWORD`.
- Swagger : utilisateur `admin` + `WHATSAPP_SWAGGER_PASSWORD`.
- API : header `X-Api-Key: <WAHA_API_KEY>` (ou paramètre `?x-api-key=...`).
- Vérifiez que les variables utilisent les bons préfixes (`WAHA_DASHBOARD_*`,
  `WHATSAPP_SWAGGER_*`).

### Session WhatsApp perdue après redéploiement

- Vérifiez que le disque est monté sur `/app/data` et que
  `WAHA_LOCAL_STORE_BASE_DIR=/app/data/sessions`.
- Sans disque (ou si le chemin est hors `/app/data`), le système de fichiers
  Render est éphémère et les sessions sont perdues.

## 🔄 Mise à jour de WAHA

Le `Dockerfile` épingle `devlikeapro/waha:noweb-2026.12.1`. Pour mettre à jour,
changez le tag (par exemple `devlikeapro/waha:noweb` pour suivre la dernière
version), puis redéployez.

## 📚 Documentation

- [Documentation officielle WAHA](https://waha.devlike.pro/)
- [Configuration WAHA](https://waha.devlike.pro/docs/how-to/config/)
- [Stockages WAHA](https://waha.devlike.pro/docs/how-to/storages/)
- [Sécurité WAHA](https://waha.devlike.pro/docs/how-to/security/)
- [Dépannage Render](https://render.com/docs/troubleshooting-deploys)
- [GitHub WAHA](https://github.com/devlikeapro/waha)

## 📝 Licence

MIT
