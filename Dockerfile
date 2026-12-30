# Utiliser l'image officielle WAHA
# Choisir entre WAHA Core (gratuit) ou WAHA Plus (fonctionnalités avancées)
FROM devlikeapro/waha:latest

# Alternative pour WAHA Plus :
# FROM devlikeapro/waha-plus:latest

# Exposer le port (Render utilise PORT ou 10000 par défaut)
EXPOSE 10000

# Le point d'entrée est déjà défini dans l'image officielle
# Pas besoin de CMD ou ENTRYPOINT supplémentaire
