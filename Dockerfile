FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce
COPY --chmod=0644 index.html style.css app.js modules.js calculator.js /usr/share/nginx/html/
COPY --chmod=a=rX assets/ /usr/share/nginx/html/assets/
