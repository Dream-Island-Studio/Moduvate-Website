FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce
COPY --chmod=0644 index.html impressum.html datenschutz.html agb.html favicon.svg style.css einsatzbereiche.js /usr/share/nginx/html/
COPY --chmod=0644 nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=a=rX assets/ /usr/share/nginx/html/assets/
# Decode the two email signature images for static hosting.
RUN cd /usr/share/nginx/html/assets && \
    for name in moduvate dream-island-studio; do \
      base64 -d "$name.png.b64" > "$name.png" && rm "$name.png.b64" || exit 1; \
    done
