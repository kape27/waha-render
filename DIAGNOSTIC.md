# 🔍 Diagnostic : Erreur 401 Unauthorized

## ❌ Problème

```
https://waha-render-hbpd.onrender.com
→ 401 Unauthorized sur toutes les routes
```

## ✅ Bonne nouvelle

Le service est **bien déployé** et **répond** ! Le problème est seulement l'authentification.

---

## 🔧 Solutions

### Solution 1 : Vérifier les variables d'environnement dans Render

1. **Allez dans Render Dashboard** → Votre service `waha-render-hbpd`
2. **Onglet Environment**
3. **Vérifiez ces variables** :

#### Variables critiques :

```
WAHA_API_KEY=<doit être définie>
WAHA_DASHBOARD_ENABLED=true
WAHA_SWAGGER_ENABLED=true
```

#### Problème possible :

Si `WAHA_API_KEY` est vide ou mal configurée, WAHA peut bloquer tous les accès.

---

### Solution 2 : Vérifier les logs Render

1. **Render Dashboard** → Votre service
2. **Onglet Logs**
3. **Cherchez** :

```
❌ ERREURS possibles :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Error: WAHA_API_KEY is not set
Error: Authentication failed
Error: Invalid API key configuration
```

```
✅ SUCCÈS attendu :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Server listening on port 10000
✓ Dashboard enabled at /dashboard
✓ Swagger enabled at /api
✓ Connected to PostgreSQL
```

---

### Solution 3 : Tester avec votre API Key

Si vous avez configuré `WAHA_API_KEY`, testez avec :

```bash
# PowerShell
$apiKey = "VOTRE_CLE_API"
curl https://waha-render-hbpd.onrender.com/health -Headers @{"X-Api-Key"=$apiKey}

# Ou dans le navigateur, ajoutez en query parameter
https://waha-render-hbpd.onrender.com/dashboard?x-api-key=VOTRE_CLE_API
```

---

### Solution 4 : Désactiver temporairement l'API Key

**Pour tester si le problème vient de là** :

1. Dans Render Environment, **supprimez** ou **commentez** :
   ```
   WAHA_API_KEY
   ```
2. Ou définissez-la vide (mais ce n'est pas recommandé en production)
3. **Save Changes** → Render redéploie
4. Testez : `https://waha-render-hbpd.onrender.com/health`

**⚠️ Attention** : Sans API Key, votre service est **ouvert à tous**. Utilisez cette méthode seulement pour tester.

---

### Solution 5 : Vérifier la configuration WAHA

Le problème peut venir d'une configuration qui force l'authentification partout.

**Dans Render Environment, ajoutez** :

```
WAHA_API_KEY_EXCLUDE_PATH=/health,/ping,/dashboard,/api
```

Cela exclut ces routes de l'authentification.

---

## 🎯 Configuration recommandée

**Variables Render à vérifier** :

```env
PORT=10000
WAHA_API_KEY=<votre-cle-32-caracteres>
WAHA_API_KEY_EXCLUDE_PATH=/health,/ping,/dashboard,/api
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=<votre-database-url>
WHATSAPP_DEFAULT_ENGINE=NOWEB
WAHA_DASHBOARD_ENABLED=true
WAHA_SWAGGER_ENABLED=true
WAHA_SWAGGER_USERNAME=admin
WAHA_SWAGGER_PASSWORD=<votre-mot-de-passe>
WAHA_LOG_LEVEL=info
DEBUG=0
```

**Variables à marquer "Secret"** :
- `WAHA_SESSION_STORE_URL`
- `WAHA_API_KEY`
- `WAHA_SWAGGER_PASSWORD`

---

## 📊 Checklist de diagnostic

Vérifiez dans cet ordre :

1. [ ] Service déployé et actif dans Render (statut "Live")
2. [ ] Logs montrent "Server listening on port 10000"
3. [ ] `WAHA_API_KEY` est définie dans Environment
4. [ ] `WAHA_DASHBOARD_ENABLED=true`
5. [ ] `WAHA_SWAGGER_ENABLED=true`
6. [ ] Pas d'erreurs dans les logs Render
7. [ ] PostgreSQL connecté (logs : "Connected to PostgreSQL")

---

## 🔍 Tests de diagnostic

### Test 1 : Service actif ?

```bash
curl -I https://waha-render-hbpd.onrender.com/
```

**Résultat attendu** : Code 200, 301, 302, ou 401 (pas 500, pas timeout)

### Test 2 : Health check avec API Key

```bash
curl https://waha-render-hbpd.onrender.com/health \
  -H "X-Api-Key: VOTRE_CLE_API"
```

**Résultat attendu** : `{"status":"ok"}`

### Test 3 : Dashboard

Ouvrez dans le navigateur :
```
https://waha-render-hbpd.onrender.com/dashboard
```

**Résultat attendu** :
- Page de login Swagger (si authentification activée)
- Ou dashboard WAHA directement

### Test 4 : API Docs

```
https://waha-render-hbpd.onrender.com/api
```

**Résultat attendu** : Documentation Swagger UI

---

## 💡 Causes probables du 401

### Cause 1 : WAHA_API_KEY mal configurée (90%)

**Symptôme** : 401 partout, même sur /health et /dashboard

**Solution** : Ajoutez `WAHA_API_KEY_EXCLUDE_PATH=/health,/ping,/dashboard,/api`

### Cause 2 : WAHA_API_KEY vide ou invalide

**Symptôme** : Service démarre mais refuse toutes les connexions

**Solution** : Générez une vraie clé et configurez-la

### Cause 3 : Configuration d'authentification trop stricte

**Symptôme** : Même les routes publiques demandent l'API key

**Solution** : Vérifiez la documentation WAHA pour la version utilisée

---

## 🆘 Si rien ne fonctionne

### Option 1 : Redéployer avec configuration minimale

Dans Render Environment, utilisez **seulement** ces variables :

```env
PORT=10000
WAHA_SESSION_STORE=FILE
WHATSAPP_DEFAULT_ENGINE=NOWEB
WAHA_DASHBOARD_ENABLED=true
```

Pas d'API Key, pas de PostgreSQL, juste le minimum pour tester.

Une fois que ça fonctionne, ajoutez progressivement :
1. API Key
2. PostgreSQL
3. Autres variables

### Option 2 : Vérifier la version de WAHA

Le Dockerfile utilise `:latest`. Peut-être qu'une nouvelle version a changé le comportement.

**Dans Dockerfile, essayez une version stable** :

```dockerfile
FROM devlikeapro/waha:2026.11.1
```

Au lieu de :
```dockerfile
FROM devlikeapro/waha:latest
```

### Option 3 : Support

1. **Logs Render** : Copiez les 100 dernières lignes
2. **Variables** : Listez toutes vos variables (masquez les secrets)
3. **Issue GitHub WAHA** : https://github.com/devlikeapro/waha/issues

---

## 📞 Informations à collecter

Pour obtenir de l'aide, préparez :

1. **URL** : https://waha-render-hbpd.onrender.com
2. **Logs Render** (100 dernières lignes)
3. **Variables d'environnement** (liste, secrets masqués)
4. **Version WAHA** : Regardez dans les logs au démarrage
5. **Comportement** : 401 sur toutes les routes ou seulement certaines ?

---

## ✅ Résolution rapide

**Dans 90% des cas, le problème est résolu avec** :

```env
WAHA_API_KEY_EXCLUDE_PATH=/health,/ping,/dashboard,/api
```

Ajoutez cette variable dans Render Environment et Save.

---

*Date : ${new Date().toLocaleDateString('fr-FR')}*
