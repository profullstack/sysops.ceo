FROM nginx:1.31-alpine-slim
# The deploy account's umask is 007, so the checkout is not world-readable;
# set modes here or nginx (user nginx) answers 403.
COPY --chmod=644 nginx.conf /etc/nginx/conf.d/default.conf
# The site lives in web/ (shared with the PWA target); serve it as the root.
COPY web/ /usr/share/nginx/html/
COPY --chmod=644 sitemap.xml robots.txt /usr/share/nginx/html/
COPY --chmod=644 .well-known/openwebring.json /usr/share/nginx/html/.well-known/openwebring.json
RUN find /usr/share/nginx/html -type d -exec chmod 755 {} \; \
 && find /usr/share/nginx/html -type f -exec chmod 644 {} \;
EXPOSE 3000
