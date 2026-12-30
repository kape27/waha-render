# 🛠️ Configuration manuelle Render (Solution garantie)

## ⚠️ Oubliez le Blueprint - Faisons-le manuellement

Le Blueprint a des problèmes. Voici la méthode **garantie** de faire fonctionner WAHA.

---

## 📋 Configuration manuelle étape par étape

### 1. Créer le service Web

1. Allez sur https://render.com
2. Cliquez sur **New +** → **Web Service** (PAS Blueprint !)
3. **Connect a repository** → Sélectionnez `kape27/waha-render`
4. Configuration de base :

```
Name: waha-api
Environment: Docker
Branch: main
Root Directory: (laisser vide)
Dockerfile Path: ./Dockerfile
```

5. **Instance Type** : Standard (7$/mois minimum pour Docker)

**Ne cliquez PAS encore sur Create !** Continuez ci-dessous...

---

### 2. Variables d'environnement (CRITIQUE)

Cliquez sur **Advanced** et ajoutez ces variables **UNE PAR UNE** :

#### Variables obligatoires :

```env
PORT=10000
```
☝️ **TRÈS IMPORTANT** : Render utilise la variable `PORT`, pas `WAHA_API_PORT`

```env
WAHA_SESSION_STORE=POSTGRES
```

```env
WAHA_SESSION_STORE_URL=postgresql://neondb_owner:npg_btoYVpPLK0M7@ep-summer-cloud-bhwqs1z1-pooler.c-10.eu-central-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require
```
☝️ **COCHEZ "Secret"** ✅

```env
WAHA_API_KEY=VotreCleForteDe32CaracteresIci123
```
☝️ **COCHEZ "Secret"** ✅ | Générez une vraie clé forte !

```env
WHATSAPP_DEFAULT_ENGINE=NOWEB
```

```env
WAHA_DASHBOARD_ENABLED=true
```

```env
WAHA_SWAGGER_ENABLED=true
```

#### Variables optionnelles (recommandées) :

```env
WAHA_SWAGGER_USERNAME=admin
```

```env
WAHA_SWAGGER_PASSWORD=VotreMotDePasse123
```
☝️ **COCHEZ "Secret"** ✅

```env
WAHA_LOG_LEVEL=info
```

```env
WAHA_FILES_FOLDER=/app/files
```

---

### 3. Configuration avancée

Toujours dans **Advanced** :

**Health Check** :
- **Health Check Path** : `/health`
- **Initial Delay** : `90` secondes (important !)

**Docker Command** : (laisser vide)

**Auto-Deploy** : Yes (coché)

---

### 4. Disque persistant (optionnel)

Si vous voulez stocker des fichiers localement :

**Add Disk** :
- **Name** : `waha-files`
- **Mount Path** : `/app/files`
- **Size** : 10 GB

> 💡 Pas obligatoire pour commencer. Vous pouvez l'ajouter plus tard.

---

### 5. Créer le service

Maintenant cliquez sur **Create Web Service**

---

## ⏱️ Déploiement

**Durée** : 7-12 minutes

**Étapes** :
1. Building (3-5 min) - Construction de l'image Docker
2. Deploying (2-3 min) - Déploiement sur Render
3. Health check (1-2 min) - Vérification que `/health` répond

---

## 📊 Vérifier que ça marche

### Dans les logs Render

Vous devriez voir :

```
✅ SUCCÈS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
==> Starting service with 'docker run ...'
Starting WAHA...
Connecting to PostgreSQL...
✓ Connected to PostgreSQL
Server listening on port 10000
✓ Dashboard enabled at /dashboard
✓ Swagger enabled at /api
==> Health check passed
```

### Tester l'accès

Une fois le déploiement terminé :

```bash
# 1. Health check
curl https://votre-app.onrender.com/health

# Réponse attendue
{"status":"ok"}
```

**Dans le navigateur** :
- Dashboard : `https://votre-app.onrender.com/dashboard`
- API Docs : `https://votre-app.onrender.com/api`

---

## ❌ Dépannage

### Erreur : "Connection refused" ou "ECONNREFUSED"

**Cause** : Problème avec PostgreSQL

**Solutions** :

1. **Vérifiez la variable** `WAHA_SESSION_STORE_URL` :
   - Est-elle bien configurée dans Render ?
   - Contient-elle la bonne URL ?
   - Est-elle marquée comme Secret ?

2. **Testez la connexion PostgreSQL localement** :
   ```bash
   node scripts/test-postgres-connection.js "postgresql://neondb_owner:npg_btoYVpPLK0M7@ep-summer-cloud-bhwqs1z1-pooler.c-10.eu-central-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require"
   ```

3. **Vérifiez Neon** :
   - Console : https://console.neon.tech/app/projects/sparkling-math-06335951
   - Le projet est-il actif ?
   - Y a-t-il des restrictions IP ?

### Erreur : "Port 3000 already in use"

**Cause** : La variable `PORT` n'est pas prise en compte

**Solution** : Ajoutez explicitement `PORT=10000` dans les variables d'environnement

### Erreur : "Health check timeout"

**Cause** : WAHA met plus de 90 secondes à démarrer

**Solutions** :

1. **Augmentez le délai** :
   - Settings → Health Check → Initial Delay : `120` secondes

2. **Utilisez un moteur plus léger** :
   ```env
   WHATSAPP_DEFAULT_ENGINE=NOWEB
   ```
   (déjà configuré normalement)

3. **Vérifiez les ressources** :
   - Plan : Standard minimum
   - RAM : 512 MB minimum

### Erreur : "Build failed"

**Cause** : Problème avec le Dockerfile

**Solution** : Vérifiez que le repository GitHub est bien à jour :
```bash
cd waha-render
git pull origin main
git log --oneline -5
```

Dernier commit doit être : `20e5776 - Ajout guide de correction rapide Render`

---

## 🔄 Redémarrage manuel

Si le service est déployé mais ne répond pas :

1. Render Dashboard → Votre service
2. **Manual Deploy** → **Clear build cache & deploy**

Ou :

**Shell** (onglet Shell dans Render) :
```bash
# Vérifier les processus
ps aux

# Vérifier les ports
netstat -tulpn | grep 10000
```

---

## 🆘 Si rien ne fonctionne encore

### Option 1 : Mode minimal

Créez le service avec **seulement** ces variables :

```env
PORT=10000
WAHA_SESSION_STORE=FILE
WAHA_API_KEY=test123
WHATSAPP_DEFAULT_ENGINE=NOWEB
```

Cela démarre WAHA sans PostgreSQL pour tester.

Une fois que ça fonctionne, ajoutez PostgreSQL :
```env
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=<votre-url-neon>
```

### Option 2 : Support Render

Ouvrez un ticket de support Render :
- https://render.com/support

Incluez :
- Logs (100 dernières lignes)
- Capture d'écran de vos variables d'environnement
- URL du repository : https://github.com/kape27/waha-render

### Option 3 : Alternative à Render

Si Render ne fonctionne vraiment pas, alternatives :

1. **Railway** : https://railway.app
   - Similaire à Render
   - Souvent plus simple
   - 5$ de crédit gratuit

2. **Fly.io** : https://fly.io
   - Gratuit pour petits projets
   - Bon support Docker

3. **DigitalOcean App Platform** : https://www.digitalocean.com/products/app-platform
   - 200$ de crédit gratuit (nouveaux comptes)

---

## ✅ Checklist finale

Avant de créer le service, vérifiez :

- [ ] Repository GitHub à jour (commit `20e5776`)
- [ ] Méthode manuelle (pas Blueprint)
- [ ] Variable `PORT=10000` (pas WAHA_API_PORT)
- [ ] Variable `WAHA_SESSION_STORE_URL` avec l'URL Neon complète
- [ ] Variables secrètes marquées comme Secret
- [ ] Health check path : `/health`
- [ ] Initial delay : 90 secondes minimum
- [ ] Plan : Standard (pas Free/Starter)

---

## 💡 Variables d'environnement - Copier/Coller

Pour faciliter, voici toutes les variables à copier :

```
PORT=10000
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=postgresql://neondb_owner:npg_btoYVpPLK0M7@ep-summer-cloud-bhwqs1z1-pooler.c-10.eu-central-1.aws.neon.tech/neondb?channel_binding=require&sslmode=require
WAHA_API_KEY=GenerezUneCleForteIci32Cars123
WHATSAPP_DEFAULT_ENGINE=NOWEB
WAHA_DASHBOARD_ENABLED=true
WAHA_SWAGGER_ENABLED=true
WAHA_SWAGGER_USERNAME=admin
WAHA_SWAGGER_PASSWORD=VotreMotDePasse123
WAHA_LOG_LEVEL=info
WAHA_FILES_FOLDER=/app/files
```

**⚠️ Remplacez** :
- `GenerezUneCleForteIci32Cars123` par une vraie clé API
- `VotreMotDePasse123` par un vrai mot de passe

---

## 🎯 Résumé

**Ce qui ne fonctionne PAS** :
- ❌ Blueprint (render.yaml a des problèmes)
- ❌ Variable `WAHA_API_PORT` (Render utilise `PORT`)

**Ce qui fonctionne** :
- ✅ Configuration manuelle du Web Service
- ✅ Variable `PORT=10000`
- ✅ Ajout manuel des variables d'environnement
- ✅ Health check avec 90 secondes de délai

**Suivez ce guide pas à pas et ça devrait fonctionner.**

Si ça échoue encore, envoyez-moi les logs et je vous aiderai davantage.

---

*Guide créé le : ${new Date().toLocaleDateString('fr-FR', { 
  year: 'numeric', 
  month: 'long', 
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})}*
