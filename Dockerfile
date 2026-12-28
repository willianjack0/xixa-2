# 1) otimiza a cópia do site: minifica JS/CSS e gera as miniaturas WebP (scripts/build/otimizar.mjs)
FROM node:22-alpine AS otimizar
WORKDIR /ferramenta
COPY scripts/build/package.json scripts/build/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY scripts/build/otimizar.mjs scripts/build/versao.mjs ./
COPY . /site
RUN rm -rf /site/scripts && node otimizar.mjs /site

# 2) o site no nginx
FROM nginx:alpine
COPY --from=otimizar /site /usr/share/nginx/html
# versão publicada (o deployer passa os --build-arg; sem eles o rodapé não mostra a tarja)
ARG BUILD_BRANCH=
ARG BUILD_SHA=
ARG BUILD_PR=
ARG BUILD_AT=
RUN mv /usr/share/nginx/html/deploy/nginx.conf /etc/nginx/conf.d/default.conf \
 && rm -rf /usr/share/nginx/html/deploy \
 && if [ -n "$BUILD_SHA" ]; then printf '{"ramo":"%s","sha":"%s","pr":"%s","em":"%s"}\n' "$BUILD_BRANCH" "$BUILD_SHA" "$BUILD_PR" "$BUILD_AT" > /usr/share/nginx/html/versao.json; fi
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
