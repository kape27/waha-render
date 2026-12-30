# 🚀 COMMENCEZ ICI - Guide ultra-simple

## ⚠️ NE TOUCHEZ PAS AU BLUEPRINT !

Le render.yaml a des problèmes. Faites-le **manuellement**.

---

## 📖 Guide étape par étape

### Ouvrez ce guide et suivez-le :

**[RENDER_MANUAL_SETUP.md](./RENDER_MANUAL_SETUP.md)**

C'est un guide **pas à pas** avec **toutes** les informations.

---

## ⚡ Version ultra-courte

Si vous êtes pressé :

### 1. Render.com

- **New +** → **Web Service** (PAS Blueprint !)
- Connectez : `kape27/waha-render`
- **Runtime** : Docker
- **Plan** : Standard

### 2. Variables d'environnement

Ouvrez **[.env.render](./.env.render)** et copiez TOUTES les variables dans Render (Environment → Add Environment Variable).

**⚠️ Changez** :
- `WAHA_API_KEY` : Générez une vraie clé forte
- `WAHA_SWAGGER_PASSWORD` : Mettez un vrai mot de passe

**✅ Marquez comme "Secret"** :
- `WAHA_SESSION_STORE_URL`
- `WAHA_API_KEY`
- `WAHA_SWAGGER_PASSWORD`

### 3. Health Check

- **Path** : `/health`
- **Initial Delay** : `90` secondes

### 4. Créer

Cliquez sur **Create Web Service**

---

## ⏱️ Délai

**7-12 minutes** pour le premier déploiement.

---

## ✅ Vérification

Une fois déployé, testez :

```bash
curl https://votre-app.onrender.com/health
```

Réponse attendue : `{"status":"ok"}`

---

## 📚 Documentation complète

| Fichier | Description |
|---------|-------------|
| **[RENDER_MANUAL_SETUP.md](./RENDER_MANUAL_SETUP.md)** | 📖 Guide détaillé pas à pas |
| **[.env.render](./.env.render)** | 📋 Toutes les variables en un seul fichier |
| **[RENDER_TROUBLESHOOTING.md](./RENDER_TROUBLESHOOTING.md)** | 🔧 Dépannage complet |
| **[RENDER_QUICK_FIX.md](./RENDER_QUICK_FIX.md)** | ⚡ Corrections rapides |
| **[NEON_SETUP.md](./NEON_SETUP.md)** | ✅ Configuration Neon (déjà fait) |
| **[QUICKSTART.md](./QUICKSTART.md)** | 🚀 Guide de démarrage général |

---

## 🆘 Si ça échoue

1. **Consultez les logs** dans Render
2. **Lisez** [RENDER_TROUBLESHOOTING.md](./RENDER_TROUBLESHOOTING.md)
3. **Ouvrez une issue** : https://github.com/kape27/waha-render/issues

---

## 💡 Points clés

✅ **Utilisez** : Configuration manuelle
❌ **N'utilisez PAS** : Blueprint (render.yaml)

✅ **Variable** : `PORT=10000`
❌ **Pas** : `WAHA_API_PORT`

✅ **Health Check Delay** : 90 secondes
❌ **Pas** : 30 secondes (trop court)

✅ **Plan** : Standard (minimum)
❌ **Pas** : Free/Starter (pas de Docker)

---

## 🎯 Checklist rapide

Avant de créer le service :

- [ ] Méthode manuelle (Web Service, pas Blueprint)
- [ ] Variables copiées de RENDER_ENV_VARS.txt
- [ ] `WAHA_API_KEY` changée (clé forte générée)
- [ ] `WAHA_SWAGGER_PASSWORD` changé
- [ ] Variables secrètes marquées "Secret"
- [ ] Health check : `/health`, 90 secondes
- [ ] Plan : Standard

---

**🎉 C'est parti ! Suivez [RENDER_MANUAL_SETUP.md](./RENDER_MANUAL_SETUP.md) et ça va marcher !**
