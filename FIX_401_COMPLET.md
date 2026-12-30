# 🔧 Guide de dépannage du déploiement Render

## 1. Vérifier les logs Render

Dans Render : **votre service → Logs**. Cherchez au démarrage :

```
WhatsApp HTTP API is running on: http://[::]:10000
Environment ...
```

Erreurs fréquentes :

| Log | Cause | Correction |
|-----|-------|------------|
| `Port scan timeout` / pas de port détecté | Mauvaise variable de port | `PORT=10000` et `WHATSAPP_API_PORT=10000` |
| Health check `401` sur `/health` | `/health` protégé par API key | `WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health` |
| `Invalid postgresql url` / connexion refusée | Mauvaise URL PostgreSQL | Supprimer `WHATSAPP_SESSIONS_POSTGRESQL_URL` ou corriger l'URL |
| `Invalid plan` | `plan: standard` obsolète | Utiliser `plan: 1c-2g` |
| Crash au démarrage | Anciennes variables ou image incompatible | Utiliser `render.yaml` à jour et l'image épinglée du `Dockerfile` |

## 2. Utiliser la configuration corrigée

### Blueprint (recommandé)

Poussez le dépôt puis dans Render : **New + → Blueprint**.
Le fichier `render.yaml` configure automatiquement :

- image Docker NOWEB épinglée ;
- port `10000` ;
- health check `/health` public (`ping,health` exclus de l'API key) ;
- disque persistant `/app/data` ;
- stockage local des sessions et médias ;
- secrets générés par Render (`WAHA_API_KEY`, `WAHA_DASHBOARD_PASSWORD`,
  `WHATSAPP_SWAGGER_PASSWORD`) ;
- URL publique `WAHA_BASE_URL` / `WAHA_PUBLIC_URL` via
  `RENDER_EXTERNAL_URL` ;
- noms de variables WAHA corrects.

### Service existant

Si vous modifiez un service Render déjà créé :

1. **Settings** : plan `1c-2g`, health check `/health`.
2. **Disks** : disque monté sur `/app/data`.
3. **Environment** : corrigez les noms de variables et supprimez les
   anciennes :
   - supprimer `WAHA_API_PORT`, `WAHA_SESSION_STORE`,
     `WAHA_SESSION_STORE_URL`, `WAHA_FILES_FOLDER`, `WAHA_SWAGGER_*`,
     `WAHA_API_KEY_EXCLUDE_PATH`, `WAHA_CLIENT_PLATFORM_TYPE` ;
   - ajouter `PORT=10000`, `WHATSAPP_API_PORT=10000`,
     `WAHA_LOCAL_STORE_BASE_DIR=/app/data/sessions`,
     `WHATSAPP_FILES_FOLDER=/app/data/media`,
     `WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health`,
     `WHATSAPP_SWAGGER_ENABLED=true`,
     `WHATSAPP_SWAGGER_USERNAME=admin`,
     `WHATSAPP_SWAGGER_PASSWORD=<secret>`,
     `WAHA_DASHBOARD_USERNAME=admin`,
     `WAHA_DASHBOARD_PASSWORD=<secret>`,
     `WAHA_BASE_URL=https://<service>.onrender.com`,
     `WAHA_PUBLIC_URL=https://<service>.onrender.com` ;
   - supprimer toute URL PostgreSQL factice (`YOUR_DATABASE_URL_HERE`).
4. **Manual Deploy → Clear build cache & deploy**.

## 3. Tester après déploiement

```bash
# 200 sans clé (indispensable pour Render)
curl -i https://<service>.onrender.com/health
curl -i https://<service>.onrender.com/ping

# 401 sans clé, 200 avec la clé
curl -i https://<service>.onrender.com/api/sessions
curl -i https://<service>.onrender.com/api/sessions \
  -H "X-Api-Key: $WAHA_API_KEY"
```

Accès :

- Dashboard : `/dashboard` — `admin` / `WAHA_DASHBOARD_PASSWORD`
- Swagger : `/` — `admin` / `WHATSAPP_SWAGGER_PASSWORD`

## 4. PostgreSQL optionnel

Ne l'activez que si nécessaire :

```env
WHATSAPP_SESSIONS_POSTGRESQL_URL=postgresql://user:password@host:5432/db?sslmode=require
```

- Le rôle doit pouvoir créer/supprimer des bases (WAHA crée `waha_*`).
- Testez avant avec :
  `npm run test:db -- "postgresql://user:password@host:5432/db?sslmode=require"`
- Depuis Render, utilisez l'URL directe Neon/Supabase/Render Postgres, pas
  Cloudflare Hyperdrive.

## 5. Sessions perdues au redéploiement

Vérifiez :

- disque Render monté sur `/app/data` ;
- `WAHA_LOCAL_STORE_BASE_DIR=/app/data/sessions` ;
- `WHATSAPP_FILES_FOLDER=/app/data/media` ;
- une seule instance (un disque Render ne peut pas être partagé entre
  instances).
