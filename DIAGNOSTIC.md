# 🔍 Diagnostic : erreur 401 ou déploiement Render

## ✅ Un 401 est normal sur la plupart des routes

WAHA protège ses routes par défaut. Sans identifiants :

| Route | Réponse normale sans identifiants |
|-------|-----------------------------------|
| `GET /ping` | `200 {"message":"pong"}` |
| `GET /health` | `200` (uniquement si `WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health`) |
| `GET /` (Swagger) | `401` (Basic Auth) |
| `GET /dashboard` | `401` (Basic Auth) |
| `GET/POST /api/...` | `401` (API Key) |

Si `/health` renvoie `401`, **le health check Render échoue et le déploiement
est marqué comme échoué**. C'était la cause principale du problème.

## 🔧 Correction appliquée dans `render.yaml`

```env
PORT=10000
WHATSAPP_API_PORT=10000
WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health
```

Points importants :

- Le nom exact de la variable est **`WHATSAPP_API_KEY_EXCLUDE_PATH`**
  (pas `WAHA_API_KEY_EXCLUDE_PATH`, qui est ignoré).
- La valeur ne doit pas contenir de slash initial : `ping,health`.
- Le port WAHA est `PORT` (prioritaire) ou `WHATSAPP_API_PORT` — pas
  `WAHA_API_PORT`.

## 🔐 S'identifier correctement

### Dashboard

- URL : `https://<service>.onrender.com/dashboard`
- Utilisateur : `admin` (`WAHA_DASHBOARD_USERNAME`)
- Mot de passe : valeur de `WAHA_DASHBOARD_PASSWORD`
- Puis saisir `WAHA_API_KEY` dans le dashboard pour qu'il appelle l'API.

### Swagger

- URL : `https://<service>.onrender.com/`
- Utilisateur : `admin` (`WHATSAPP_SWAGGER_USERNAME`)
- Mot de passe : valeur de `WHATSAPP_SWAGGER_PASSWORD`

Les variables `WAHA_SWAGGER_*` n'existent pas : le préfixe correct est
**`WHATSAPP_SWAGGER_*`**.

### API

```bash
curl https://<service>.onrender.com/api/sessions \
  -H "X-Api-Key: $WAHA_API_KEY"
```

## 🧪 Tests de vérification

```bash
# Doit répondre 200 sans clé
curl -i https://<service>.onrender.com/ping
curl -i https://<service>.onrender.com/health

# Doit répondre 401 sans clé
curl -i https://<service>.onrender.com/api/sessions

# Doit répondre 200 avec la clé
curl -i https://<service>.onrender.com/api/sessions \
  -H "X-Api-Key: $WAHA_API_KEY"
```

## 🚨 Autres causes d'échec de déploiement

1. **Plan invalide** : `plan: standard` est obsolète. Utilisez `1c-2g`
   (ou `0.5c-512mb`) dans `render.yaml`.
2. **Anciennes variables ignorées** : `WAHA_SESSION_STORE`,
   `WAHA_SESSION_STORE_URL`, `WAHA_FILES_FOLDER`, `WAHA_API_PORT` n'existent
   plus. Voir le tableau du `README.md`.
3. **URL PostgreSQL factice** : ne laissez jamais
   `YOUR_DATABASE_URL_HERE` dans les variables. Le Blueprint utilise le disque
   persistant local par défaut ; PostgreSQL est optionnel via
   `WHATSAPP_SESSIONS_POSTGRESQL_URL`.
4. **Health check** : laissez `healthCheckPath: /health` dans Render et
   vérifiez que `/health` répond `200` sans clé.

## ✅ Checklist

- [ ] `GET /ping` répond `200`
- [ ] `GET /health` répond `200` sans clé
- [ ] `WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health` est défini
- [ ] `PORT=10000` et `WHATSAPP_API_PORT=10000`
- [ ] Plan `1c-2g` (pas `standard`)
- [ ] Disque monté sur `/app/data`
- [ ] `WAHA_LOCAL_STORE_BASE_DIR=/app/data/sessions`
- [ ] `WHATSAPP_FILES_FOLDER=/app/data/media`
- [ ] Secrets récupérés dans l'onglet Environment de Render
