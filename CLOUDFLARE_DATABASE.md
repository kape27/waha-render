# Configuration PostgreSQL avec Cloudflare

WAHA nécessite PostgreSQL pour stocker les sessions WhatsApp de manière persistante. Voici comment utiliser PostgreSQL avec Cloudflare.

## 🎯 Options disponibles

### Option 1 : Cloudflare Hyperdrive (Recommandé)

Cloudflare Hyperdrive est un proxy de connexion PostgreSQL qui accélère les requêtes et gère le pooling de connexions.

**Avantages** :
- ✅ Accélération automatique des requêtes
- ✅ Pooling de connexions intelligent
- ✅ Cache intégré
- ✅ Gratuit jusqu'à 1M de requêtes/mois

**Note** : Hyperdrive nécessite une base PostgreSQL existante (Neon, Supabase, etc.)

#### Étape 1 : Créer une base PostgreSQL

Choisissez un fournisseur PostgreSQL compatible :

**A. Neon (Recommandé - Serverless PostgreSQL)**
1. Créez un compte sur [neon.tech](https://neon.tech)
2. Créez un nouveau projet
3. Notez la **Connection String** : `postgresql://user:pass@host/waha`
4. Plan gratuit : 0.5GB stockage, compute partagé

**B. Supabase**
1. Créez un projet sur [supabase.com](https://supabase.com)
2. Allez dans Settings → Database
3. Copiez la **Connection string** (mode Session ou Transaction)
4. Plan gratuit : 500MB stockage, 2GB transfert

**C. Render PostgreSQL**
1. Sur Render, créez une PostgreSQL (si vous préférez centraliser)
2. Utilisez l'**External Database URL**

**D. Autres options**
- **Railway** : PostgreSQL serverless
- **Fly.io** : PostgreSQL managé
- **Amazon RDS** : Pour production
- **DigitalOcean Managed Database**

#### Étape 2 : Configurer Cloudflare Hyperdrive

```bash
# Installer Wrangler CLI
npm install -g wrangler

# Se connecter à Cloudflare
wrangler login

# Créer une configuration Hyperdrive
wrangler hyperdrive create waha-db \
  --connection-string="postgresql://user:password@host.neon.tech/waha?sslmode=require"
```

Vous obtiendrez un **Hyperdrive ID** : `abc123def456...`

#### Étape 3 : Obtenir l'URL Hyperdrive

L'URL Hyperdrive a ce format :
```
postgresql://user:password@<HYPERDRIVE_ID>.hyperdrive.local/waha
```

Ou utilisez le endpoint public :
```
<HYPERDRIVE_ID>.hyperdrive.database.cloudflare.com
```

**URL complète pour WAHA** :
```
postgresql://user:password@abc123def456.hyperdrive.database.cloudflare.com:5432/waha?sslmode=require
```

### Option 2 : PostgreSQL direct (Sans Hyperdrive)

Vous pouvez connecter WAHA directement à n'importe quelle base PostgreSQL.

**Fournisseurs recommandés** :

#### A. Neon (Serverless PostgreSQL)
```
postgresql://user:pass@ep-cool-name-123456.us-east-2.aws.neon.tech/waha?sslmode=require
```

**Avantages** :
- Gratuit : 0.5GB stockage, compute partagé
- Scale to zero (pas de charge quand inactif)
- Branches de base de données pour dev/staging

#### B. Supabase
```
postgresql://postgres.projectref:password@aws-0-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require
```

**Avantages** :
- Gratuit : 500MB stockage
- Interface admin complète
- API REST auto-générée (bonus)

#### C. Render PostgreSQL
```
postgresql://user:pass@dpg-xxxxx-a.oregon-postgres.render.com/waha_xxxx
```

**Avantages** :
- Tout au même endroit (app + BDD)
- Plan Free : 1GB stockage (expire après 90 jours d'inactivité)

## 🔧 Configuration WAHA

### Dans render.yaml

```yaml
envVars:
  - key: WAHA_SESSION_STORE
    value: POSTGRES
  
  - key: WAHA_SESSION_STORE_URL
    value: postgresql://user:pass@host.com:5432/waha?sslmode=require
```

### Variables d'environnement Render

Dans le dashboard Render, ajoutez :

```
WAHA_SESSION_STORE=POSTGRES
WAHA_SESSION_STORE_URL=postgresql://user:pass@host/waha?sslmode=require
```

**⚠️ Important** : Utilisez le mode **"Secret"** pour `WAHA_SESSION_STORE_URL` dans Render.

## 🔒 Sécurité de la connexion

### SSL/TLS

Ajoutez toujours `?sslmode=require` ou `?sslmode=verify-full` :

```
postgresql://user:pass@host/waha?sslmode=require
```

### IP Whitelisting

Si votre fournisseur PostgreSQL le supporte :

**Neon** :
1. Project → Settings → IP Allow
2. Ajoutez les IPs de Render (ou désactivez pour autoriser toutes)

**Supabase** :
1. Project Settings → Database → Connection Pooling
2. Utilisez le pooler (port 6543) pour les connexions externes

**Render** :
- Pas de restriction IP nécessaire avec l'Internal URL
- Pour External URL, activez SSL

### Authentification

Utilisez des mots de passe forts :

```bash
# Générer un mot de passe fort
openssl rand -base64 24
```

## 📊 Schéma de la base de données

WAHA crée automatiquement les tables nécessaires au premier démarrage :

```sql
-- Sessions WhatsApp
CREATE TABLE sessions (
  id VARCHAR(255) PRIMARY KEY,
  data TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Messages (si stockage activé)
CREATE TABLE messages (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255),
  chat_id VARCHAR(255),
  body TEXT,
  timestamp BIGINT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Contacts
CREATE TABLE contacts (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255),
  name VARCHAR(255),
  number VARCHAR(255)
);
```

Vous pouvez créer manuellement la base `waha` si nécessaire :

```sql
CREATE DATABASE waha;
```

## 🧪 Test de connexion

### Depuis votre machine locale

```bash
# Installer psql
# Ubuntu/Debian
sudo apt install postgresql-client

# macOS
brew install postgresql

# Windows (PowerShell)
# Téléchargez depuis https://www.postgresql.org/download/windows/

# Tester la connexion
psql "postgresql://user:pass@host/waha?sslmode=require"
```

### Depuis Node.js

Créez un fichier `test-db.js` :

```javascript
const { Client } = require('pg');

const client = new Client({
  connectionString: 'postgresql://user:pass@host/waha?sslmode=require'
});

async function testConnection() {
  try {
    await client.connect();
    console.log('✅ Connexion PostgreSQL réussie !');
    
    const res = await client.query('SELECT NOW()');
    console.log('Timestamp serveur:', res.rows[0].now);
    
    await client.end();
  } catch (err) {
    console.error('❌ Erreur de connexion:', err.message);
  }
}

testConnection();
```

```bash
npm install pg
node test-db.js
```

## 💰 Comparaison des coûts

| Fournisseur | Plan Gratuit | Plan Payant | Hyperdrive |
|-------------|--------------|-------------|------------|
| **Neon** | 0.5GB, compute partagé | À partir de 19$/mois | ✅ Oui |
| **Supabase** | 500MB, 2GB transfert | 25$/mois (Pro) | ✅ Oui |
| **Render** | 1GB, expire après 90j | 7$/mois (Starter) | ⚠️ Externe |
| **Railway** | 5$ de crédit/mois | Pay-as-you-go | ✅ Oui |

**Recommandation pour production** : Neon + Cloudflare Hyperdrive

## 🔄 Migration des données

Si vous changez de base de données :

### Export depuis ancienne BDD

```bash
pg_dump -h old-host -U user -d waha > waha_backup.sql
```

### Import vers nouvelle BDD

```bash
psql "postgresql://user:pass@new-host/waha?sslmode=require" < waha_backup.sql
```

### Via l'interface WAHA

WAHA stocke les sessions de manière sérialisée. Vous pouvez :

1. Exporter les sessions via l'API
2. Changer la `WAHA_SESSION_STORE_URL`
3. Réimporter les sessions

## 🛠️ Alternative : SQLite (fichier local)

Si vous ne voulez pas de PostgreSQL externe :

```yaml
envVars:
  - key: WAHA_SESSION_STORE
    value: FILE
  
  # Utilisez le disque persistant Render
  - key: WAHA_FILES_FOLDER
    value: /app/data
```

**⚠️ Limitations** :
- Pas de scalabilité horizontale
- Dépend du disque Render
- Backups manuels nécessaires

## 📚 Ressources

- [Cloudflare Hyperdrive](https://developers.cloudflare.com/hyperdrive/)
- [Neon Documentation](https://neon.tech/docs)
- [Supabase Database](https://supabase.com/docs/guides/database)
- [PostgreSQL sur Render](https://render.com/docs/databases)
- [WAHA Storages](https://waha.devlike.pro/docs/how-to/storages/)

## 🆘 Dépannage

### Erreur : `connect ECONNREFUSED`

**Cause** : WAHA ne peut pas atteindre PostgreSQL

**Solutions** :
1. Vérifiez que l'URL est correcte
2. Assurez-vous que SSL est activé (`?sslmode=require`)
3. Vérifiez les restrictions IP du fournisseur
4. Testez la connexion avec `psql` d'abord

### Erreur : `password authentication failed`

**Solutions** :
1. Vérifiez le mot de passe
2. URL-encodez les caractères spéciaux dans le mot de passe
   ```
   # @ devient %40
   # : devient %3A
   # / devient %2F
   ```
3. Exemple : `pass@word` → `pass%40word`

### Erreur : `SSL connection required`

**Solution** : Ajoutez `?sslmode=require` à l'URL

```
postgresql://user:pass@host/waha?sslmode=require
```

### Erreur : `no pg_hba.conf entry for host`

**Cause** : Votre IP n'est pas autorisée

**Solutions** :
- Neon : Désactivez IP restrictions ou ajoutez les IPs Render
- Supabase : Utilisez le Connection Pooler (port 6543)
- Render : Utilisez l'Internal URL pour PostgreSQL Render

### Performances lentes

**Solutions** :
1. Utilisez Cloudflare Hyperdrive
2. Choisissez une région proche (database et Render dans la même région)
3. Activez le pooling de connexions
4. Utilisez Neon pour le scale-to-zero

## ✅ Checklist de configuration

- [ ] Base PostgreSQL créée (Neon, Supabase, ou autre)
- [ ] Database `waha` créée
- [ ] SSL/TLS activé
- [ ] URL de connexion testée avec `psql`
- [ ] Variable `WAHA_SESSION_STORE_URL` configurée dans Render
- [ ] Mode "Secret" activé pour l'URL dans Render
- [ ] (Optionnel) Cloudflare Hyperdrive configuré
- [ ] Service WAHA déployé et démarré
- [ ] Logs vérifiés : `✅ Connected to PostgreSQL`
