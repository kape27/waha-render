# Image officielle WAHA, variante NOWEB (sans Chromium : plus légère et plus stable sur Render).
# Version épinglée pour éviter les régressions liées à ":latest".
# Pour passer à la dernière version : devlikeapro/waha:noweb
FROM devlikeapro/waha:noweb-2026.12.1

# WAHA lit PORT (prioritaire) ou WHATSAPP_API_PORT.
# Render injecte PORT=10000 ; on fixe les deux valeurs par cohérence.
ENV PORT=10000 \
    WHATSAPP_API_PORT=10000 \
    WHATSAPP_DEFAULT_ENGINE=NOWEB \
    WHATSAPP_API_KEY_EXCLUDE_PATH=ping,health

EXPOSE 10000

# Le CMD/ENTRYPOINT officiel de l'image WAHA est conservé.
