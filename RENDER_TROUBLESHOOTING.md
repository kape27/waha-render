# 🔧 Dépannage Render - Health Check Timeout

## ❌ Problème rencontré

```
Timed out after waiting for internal health check to return 
a successful response code at: waha-api-whkf.onrender.com:10000/health
```

## 🔍 Causes possibles

### 1. Port incorrect (Résolu ✅)

**Problème** : Render attend sur le port 10000, mais WAHA écoutait sur 3000.

**Solution** : Configuration mise à jour avec `WAHA_API_PORT=10000`

### 2. DATABASE_URL manquante ou incorrecte

**Symptôme** : WAHA ne démarre pas si PostgreSQL est mal configuré.

**Solution** : Vérifiez `WAHA_SESSION_STORE_URL` dans Render.

### 3. Health check trop rapide

**Symptôme** : WAHA n'a pas le temps de démarrer avant le premier check.

**Solution** : Augmentez le délai initial du health check.

---

## ✅ Solutions appliquées

### 1. Port corrigé

```yaml
# render.yaml
envVars:
  - key: WAHA_API_PORT
    value: 10000  # Au lieu de 3000
```

```dockerfile
# Dockerfile
EXPOSE 10000  # Au lieu de 3000
```

### 2. Configuration de la base de données

Assurez-vous que `WAHA_SESSION_STORE_URL` est configurée dans Render avec votre `DATABASE_URL` Neon.

**Obtenir DATABASE_URL** :
```bash
cat .env.local | grep DATABASE_URL=
```

**Dans Render** :
1. Allez dans **Environment**
2. Trouvez `WAHA_SESSION_STORE_URL`
3. Collez la valeur complète de DATABASE_URL
4. Marquez comme **Secret**
5. **Save Changes**

---

## 🔧 Configuration manuelle recommandée

Si le déploiement échoue encore, créez le service manuellement :

### 1. Créer le Web Service

1. **New +** → **Web Service**
2. Connectez le repository GitHub : `kape27/waha-render`
3. Configuration :
   - **Name** : `waha-api`
   - **Runtime** : Docker
   - **Branch** : main
   - **Dockerfile Path** : `./Dockerfile`
   - **Plan** : Standard (minimum)

### 2. Variables d'environnement

Ajoutez ces variables dans **Environment** :

```env
# Port (IMPORTANT)
WAHA_API_PORT=10000

# API Key (générez une clé forte)
WAHA_API_KEY=<votre-cle-secrete-32-caracteres>

# PostgreSQL Neon
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=<DATABASE_URL-depuis-.env.local>

# Engine
WHATSAPP_DEFAULT_ENGINE=NOWEB

# Dashboard
WAHA_DASHBOARD_ENABLED=true

# Swagger
WAHA_SWAGGER_ENABLED=true
WAHA_SWAGGER_USERNAME=admin
WAHA_SWAGGER_PASSWORD=<mot-de-passe-fort>

# Fichiers
WAHA_FILES_FOLDER=/app/files
WHATSAPP_FILES_LIFETIME=180

# Logging
WAHA_LOG_LEVEL=info
DEBUG=0

# Device
WAHA_CLIENT_DEVICE_NAME=WAHA on Render
```

**⚠️ Variables à marquer comme Secret** :
- `WAHA_API_KEY`
- `WAHA_SESSION_STORE_URL`
- `WAHA_SWAGGER_PASSWORD`

### 3. Advanced Settings

**Health Check** :
- **Health Check Path** : `/health`
- **Initial Delay** : 60 secondes (au lieu de 30)

**Disque persistant (optionnel)** :
- **Name** : `waha-files`
- **Mount Path** : `/app/files`
- **Size** : 10 GB

### 4. Déployer

Cliquez sur **Create Web Service**.

---

## 📊 Vérification du déploiement

### 1. Consulter les logs

Dans Render :
1. Sélectionnez votre service `waha-api`
2. Cliquez sur **Logs**

**Logs attendus (succès)** :
```
Starting WAHA...
✓ Connected to PostgreSQL
Server listening on port 10000
✓ Dashboard enabled at /dashboard
✓ Swagger enabled at /api
```

**Erreurs courantes** :

#### Port déjà utilisé
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution** : Vérifiez que `WAHA_API_PORT=10000`

#### Connexion PostgreSQL échouée
```
Error: connect ECONNREFUSED
```
**Solution** : Vérifiez `WAHA_SESSION_STORE_URL`

#### Timeout
```
Error: Connection timeout
```
**Solution** : Vérifiez que l'URL Neon contient `?sslmode=require`

### 2. Tester le health check manuellement

Une fois le service déployé :

```bash
# Health check
curl https://waha-api-whkf.onrender.com/health

# Réponse attendue
{"status":"ok"}
```

### 3. Accéder au dashboard

```
https://waha-api-whkf.onrender.com/dashboard
```

---

## 🐛 Debug avancé

### Activer les logs détaillés

Ajoutez temporairement :

```env
WAHA_LOG_LEVEL=debug
DEBUG=1
```

Puis consultez les logs pour plus de détails.

### Tester la connexion PostgreSQL depuis Render

Dans **Shell** (Render) :

```bash
# Installer psql
apt-get update && apt-get install -y postgresql-client

# Tester la connexion
psql "$WAHA_SESSION_STORE_URL"
```

### Vérifier que le port est correct

Dans les logs, cherchez :

```
Server listening on port 10000
```

Si vous voyez `port 3000`, la variable d'environnement n'est pas prise en compte.

---

## 🔄 Redéploiement après correction

### Option 1 : Via GitHub

```bash
cd waha-render
git pull origin main
# Render redéploie automatiquement
```

### Option 2 : Manual Deploy

Dans Render :
1. **Manual Deploy** → **Deploy latest commit**

---

## ✅ Checklist de vérification

Avant de redéployer, vérifiez :

- [x] `WAHA_API_PORT=10000` dans render.yaml
- [x] `EXPOSE 10000` dans Dockerfile
- [ ] `WAHA_SESSION_STORE_URL` configurée dans Render (depuis .env.local)
- [ ] `WAHA_API_KEY` générée et configurée
- [ ] Variables secrètes marquées comme **Secret**
- [ ] Health check path : `/health`
- [ ] Plan : Standard (minimum pour Docker)

---

## 💡 Configuration alternative sans render.yaml

Si le Blueprint ne fonctionne pas, créez le service manuellement :

1. **Ignorer render.yaml** : Ne pas utiliser Blueprint
2. **New Web Service** : Configuration manuelle
3. **Variables** : Ajouter une par une dans l'interface
4. **Health Check** : Configurer dans Advanced Settings

Cette approche donne plus de contrôle et évite les problèmes de parsing du YAML.

---

## 📞 Support supplémentaire

### Logs à partager

Si le problème persiste, partagez :

1. **Les 50 dernières lignes des logs** :
   ```
   Render → Logs → Copy
   ```

2. **La configuration des variables** :
   ```
   Render → Environment → (liste des variables)
   ```

3. **La réponse du health check** :
   ```bash
   curl -v https://waha-api-whkf.onrender.com/health
   ```

### Ressources

- **WAHA Docs** : https://waha.devlike.pro/
- **Render Docs** : https://render.com/docs/docker
- **Neon Status** : https://neon.tech/docs/introduction/status

---

## 🎯 Prochaines étapes

1. ✅ **Corrections appliquées** : Port 10000, configuration mise à jour
2. 🔄 **Pusher sur GitHub** : Les changements seront déployés automatiquement
3. ⏳ **Attendre le redéploiement** : 5-10 minutes
4. ✅ **Vérifier les logs** : Chercher "Server listening on port 10000"
5. 🎉 **Tester l'accès** : Dashboard et API

---

*Guide créé le : ${new Date().toLocaleDateString('fr-FR', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}*
