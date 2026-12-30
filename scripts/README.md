# Scripts utilitaires WAHA

## 📋 Liste des scripts

### 1. setup-cloudflare-db.sh

Configure automatiquement Cloudflare Hyperdrive pour votre base PostgreSQL.

**Usage :**
```bash
# Rendre le script exécutable (Linux/Mac)
chmod +x scripts/setup-cloudflare-db.sh

# Exécuter
./scripts/setup-cloudflare-db.sh
```

**Le script va :**
1. Vérifier que Wrangler CLI est installé
2. Vous connecter à Cloudflare
3. Demander votre URL PostgreSQL (Neon, Supabase, etc.)
4. Créer une configuration Hyperdrive (Cloudflare Workers uniquement)
5. Générer l'URL Hyperdrive pour WAHA
6. Sauvegarder l'URL dans `.hyperdrive_url`

> ⚠️ Pour un déploiement WAHA sur **Render**, n'utilisez pas Hyperdrive :
> utilisez directement l'URL PostgreSQL (Neon, Supabase, Render Postgres)
> dans `WHATSAPP_SESSIONS_POSTGRESQL_URL`.

**Exemple :**
```bash
./scripts/setup-cloudflare-db.sh

# Entrée demandée:
Entrez l'URL PostgreSQL: postgresql://user:pass@ep-xxx.neon.tech/waha?sslmode=require

# Sortie:
✅ Hyperdrive configuré avec succès !
WHATSAPP_SESSIONS_POSTGRESQL_URL=postgresql://user:pass@host:5432/waha?sslmode=require
```

---

### 2. test-postgres-connection.js

Teste la connexion à votre base PostgreSQL avant de déployer WAHA.

**Installation :**
```bash
npm install pg
```

**Usage :**
```bash
# Avec URL en argument
node scripts/test-postgres-connection.js "postgresql://user:pass@host/waha?sslmode=require"

# Ou avec variable d'environnement
export WHATSAPP_SESSIONS_POSTGRESQL_URL="postgresql://user:pass@host/waha?sslmode=require"
node scripts/test-postgres-connection.js
```

**Le script va :**
1. ✅ Tester la connexion au serveur
2. ✅ Exécuter une requête SELECT
3. ✅ Vérifier les permissions (CREATE TABLE, INSERT)
4. ✅ Afficher les informations du serveur
5. ❌ Diagnostiquer les erreurs avec suggestions de correction

**Exemple de sortie réussie :**
```
═══════════════════════════════════════════════════════════
  Test de connexion PostgreSQL pour WAHA
═══════════════════════════════════════════════════════════

🔍 Test de connexion PostgreSQL...
URL: postgresql://user:***@host/waha

✅ Connexion établie !
✅ Requête réussie !

📊 Informations du serveur:
   Timestamp: 2024-01-15 10:30:45
   Version: PostgreSQL 15.3

✅ Permissions OK (1 entrées de test)

🎉 Tous les tests ont réussi !
💡 Cette connexion est prête pour WAHA
```

**Exemple d'erreur diagnostiquée :**
```
❌ Erreur de connexion

🔧 Problème: Authentification échouée
   • Vérifiez le nom d'utilisateur et le mot de passe
   • Encodez les caractères spéciaux dans l'URL
```

---

## 🚀 Workflow complet

### 1. Créer la base PostgreSQL

```bash
# Option A : Neon (recommandé)
# 1. Allez sur neon.tech
# 2. Créez un projet "waha-db"
# 3. Copiez la Connection String

# Option B : Supabase
# 1. Allez sur supabase.com
# 2. Créez un projet
# 3. Settings → Database → Connection String
```

### 2. (Optionnel) Configurer Hyperdrive

```bash
./scripts/setup-cloudflare-db.sh
# Suivez les instructions
```

### 3. Tester la connexion

```bash
npm install pg

# Testez avec l'URL PostgreSQL directe
node scripts/test-postgres-connection.js "postgresql://user:pass@host/waha?sslmode=require"

# Ou testez avec l'URL Hyperdrive
node scripts/test-postgres-connection.js "$(cat .hyperdrive_url)"
```

### 4. Déployer sur Render

```bash
# Ajoutez la variable d'environnement dans Render:
WHATSAPP_SESSIONS_POSTGRESQL_URL=<votre-url-postgresql>

# Déployez
git push
```

---

## 🛠️ Dépannage

### Script bash ne fonctionne pas sur Windows

**Utilisez Git Bash ou WSL :**
```bash
# Git Bash (inclus avec Git pour Windows)
bash scripts/setup-cloudflare-db.sh

# Ou WSL
wsl bash scripts/setup-cloudflare-db.sh
```

**Alternative manuelle :**
```powershell
# Installer Wrangler
npm install -g wrangler

# Se connecter
wrangler login

# Créer Hyperdrive
wrangler hyperdrive create waha-db --connection-string="postgresql://..."
```

### Module 'pg' introuvable

```bash
npm install pg
```

### Wrangler non trouvé

```bash
npm install -g wrangler

# Vérifier l'installation
wrangler --version
```

### Erreur de permissions sur le script

```bash
chmod +x scripts/*.sh
```

---

## 📚 Ressources

- [Cloudflare Hyperdrive](https://developers.cloudflare.com/hyperdrive/)
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)
- [Node.js pg driver](https://node-postgres.com/)
- [Neon Documentation](https://neon.tech/docs)
- [Supabase Database](https://supabase.com/docs/guides/database)

---

## 💡 Conseils

### Encodage des caractères spéciaux dans l'URL

Si votre mot de passe contient des caractères spéciaux, encodez-les :

| Caractère | Encodé |
|-----------|--------|
| `@` | `%40` |
| `:` | `%3A` |
| `/` | `%2F` |
| `?` | `%3F` |
| `#` | `%23` |
| `&` | `%26` |
| `=` | `%3D` |

**Exemple :**
```
Mot de passe: p@ss:word/123
Encodé: p%40ss%3Aword%2F123

URL: postgresql://user:p%40ss%3Aword%2F123@host/waha
```

### Tester depuis Render

Une fois déployé, vous pouvez tester la connexion depuis Render :

```bash
# Dans Render Shell
psql "$WHATSAPP_SESSIONS_POSTGRESQL_URL"

# Vérifier les tables WAHA
\dt

# Vérifier les sessions
SELECT * FROM sessions;
```

### Automatiser les tests

Ajoutez au `package.json` :

```json
{
  "scripts": {
    "test:db": "node scripts/test-postgres-connection.js"
  }
}
```

Puis :
```bash
npm run test:db
```
