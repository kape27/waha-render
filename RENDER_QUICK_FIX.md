# ⚡ Correction rapide Health Check Render

## ✅ Problème résolu : Port incorrect

Le port a été corrigé de **3000** → **10000**

Les changements ont été poussés sur GitHub et Render va redéployer automatiquement.

---

## 🔍 Vérifications à faire maintenant

### 1. ✅ Attendre le redéploiement automatique

Render détecte les changements GitHub et redéploie automatiquement.

**Durée** : 5-10 minutes

**Dans Render** :
- Allez dans votre service `waha-api`
- Onglet **Logs**
- Vous devriez voir "Building..."

### 2. ⚠️ IMPORTANT : Configurer DATABASE_URL

Le déploiement va échouer si `WAHA_SESSION_STORE_URL` n'est pas configurée.

**Obtenir votre DATABASE_URL** :

```bash
# Dans le répertoire du projet
cat .env.local | grep DATABASE_URL=
```

**Exemple** :
```
DATABASE_URL="postgresql://neondb_owner:npg_...@ep-summer-cloud-bhwqs1z1-pooler.c-10.eu-central-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
```

**Configurer dans Render** :

1. Dans votre service Render, allez dans **Environment**
2. Trouvez `WAHA_SESSION_STORE_URL`
3. **Collez** la valeur complète (tout ce qui est entre guillemets)
4. Cochez **Secret** ✅
5. Cliquez sur **Save Changes**

**Render va redéployer automatiquement.**

---

## 📊 Vérifier que ça fonctionne

### Dans les logs Render

Cherchez ces lignes :

```
✅ SUCCÈS - Logs attendus :
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Starting WAHA...
✓ Connected to PostgreSQL
Server listening on port 10000
✓ Dashboard enabled at /dashboard
✓ Swagger enabled at /api
Health check passed
```

### Tester le service

Une fois déployé :

```bash
# 1. Health check
curl https://waha-api-whkf.onrender.com/health

# Réponse attendue
{"status":"ok"}

# 2. Dashboard (dans le navigateur)
https://waha-api-whkf.onrender.com/dashboard

# 3. API Docs (dans le navigateur)
https://waha-api-whkf.onrender.com/api
```

---

## ❌ Si ça échoue encore

### Erreur 1 : Connection refused

**Logs** :
```
Error: connect ECONNREFUSED
```

**Cause** : `WAHA_SESSION_STORE_URL` manquante ou incorrecte

**Solution** :
1. Vérifiez que vous avez bien collé DATABASE_URL dans Render
2. Vérifiez qu'il y a `?channel_binding=require&sslmode=require` à la fin
3. Testez la connexion localement :
   ```bash
   node scripts/test-postgres-connection.js "$DATABASE_URL"
   ```

### Erreur 2 : Port still 3000

**Logs** :
```
Server listening on port 3000
```

**Cause** : Ancienne image Docker en cache

**Solution** :
1. Dans Render → **Manual Deploy** → **Clear build cache & deploy**

### Erreur 3 : Timeout encore

**Logs** :
```
Health check timeout
```

**Cause** : WAHA prend trop de temps à démarrer

**Solution** :
1. Dans Render → **Settings**
2. Cherchez **Health Check**
3. Augmentez **Initial Delay** à **90 secondes**
4. Cliquez sur **Save Changes**

---

## 🆘 Support d'urgence

Si le problème persiste après 2 tentatives :

### Option 1 : Créer le service manuellement

Au lieu d'utiliser Blueprint, créez le service manuellement :

1. **New +** → **Web Service** (pas Blueprint)
2. Connectez GitHub : `kape27/waha-render`
3. **Runtime** : Docker
4. **Plan** : Standard

Puis ajoutez les variables **une par une** dans l'interface.

### Option 2 : Envoyer les logs

Copiez les 100 dernières lignes des logs et créez une issue GitHub :
https://github.com/kape27/waha-render/issues

---

## ✅ Checklist de vérification

Avant de contacter le support, vérifiez :

- [ ] Le code a été poussé sur GitHub (commit `36041f7`)
- [ ] Render a détecté les changements et redéploie
- [ ] `WAHA_SESSION_STORE_URL` est configurée dans Render
- [ ] `WAHA_SESSION_STORE_URL` est marquée comme **Secret**
- [ ] La valeur contient bien `postgresql://...` (pas vide)
- [ ] La valeur se termine par `?channel_binding=require&sslmode=require`
- [ ] Les logs montrent "Server listening on port 10000"
- [ ] Le health check `/health` répond `{"status":"ok"}`

---

## 📞 Informations pour le support

Si vous devez demander de l'aide, incluez :

**1. Logs Render (50 dernières lignes)** :
```
(Copiez depuis Render → Logs)
```

**2. Variables d'environnement configurées** :
```
WAHA_API_PORT=10000
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=<configurée?>
(etc.)
```

**3. Test health check** :
```bash
curl -v https://waha-api-whkf.onrender.com/health
```

---

## 💡 Résumé

**Ce qui a été fait** :
- ✅ Port corrigé : 3000 → 10000
- ✅ Dockerfile mis à jour
- ✅ render.yaml mis à jour
- ✅ Documentation mise à jour
- ✅ Poussé sur GitHub

**Ce qu'il reste à faire** :
1. ⏳ Attendre le redéploiement automatique Render (5-10 min)
2. ⚠️ **Configurer `WAHA_SESSION_STORE_URL`** dans Render (depuis .env.local)
3. ✅ Vérifier les logs : "Server listening on port 10000"
4. 🎉 Tester : https://waha-api-whkf.onrender.com/health

**Le problème devrait être résolu dans 5-10 minutes** après configuration de DATABASE_URL.

---

*Guide créé le : ${new Date().toLocaleDateString('fr-FR', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}*
