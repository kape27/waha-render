# Utiliser l'image officielle WAHA
FROM devlikeapro/waha:latest

# Exposer le port que Render va utiliser
# Render injecte automatiquement la variable PORT
EXPOSE 10000

# WAHA lit la variable PORT automatiquement
# Pas besoin de CMD supplémentaire
