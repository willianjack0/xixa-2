FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force
COPY server.js app.js migrate.js auth-stub.js ./
COPY lib ./lib
COPY routes ./routes
COPY economia ./economia
COPY auth ./auth
COPY perfil ./perfil
COPY conquistas ./conquistas
COPY jogos ./jogos
COPY retrospectiva ./retrospectiva
COPY mcp ./mcp
COPY migrations ./migrations
# histórico de mudanças do site (aba Mudanças do admin): gerado por scripts/gerar-mudancas.mjs
COPY data ./data
RUN for f in server.js app.js migrate.js auth-stub.js lib/*.js routes/*.js economia/*.js auth/*.js perfil/*.js conquistas/*.js mcp/*.js retrospectiva/*.js; do node --check "$f" || exit 1; done
# sobe o app de verdade (sem banco): falha aqui se algum import aponta para pasta que não foi copiada
RUN node -e "import('./app.js').catch((e) => { console.error(e.message); process.exit(1); })"
USER node
EXPOSE 3000
CMD ["node", "server.js"]
