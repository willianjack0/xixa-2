#!/usr/bin/env bash
# node:test da api (api/**/*.test.js). Com TEST_DB_NAME definido (o CI sobe um Postgres descartável) roda também os
# testes que usam banco (cada arquivo num schema próprio). Sem banco, esses testes são pulados.
# Os testes do site (tests/) rodam em outro job: scripts/ci/run-site-tests.sh.
set -u
cd "$(dirname "$0")/../.."
mapfile -t arquivos < <(find api \( -path '*/node_modules' -prune \) -o \
  -type f \( -name '*.test.js' -o -name '*.test.mjs' -o -name '*.test.cjs' \) -print 2>/dev/null | sort)
if [ "${#arquivos[@]}" -eq 0 ]; then echo "run-api-tests: nenhum teste ainda, passando vazio"; exit 0; fi
if [ ! -d api/node_modules ] && [ -f api/package.json ]; then
  (cd api && npm install --omit=dev --no-audit --no-fund) || exit 1
fi
echo "run-api-tests: ${#arquivos[@]} arquivo(s)${TEST_DB_NAME:+ (com banco: $TEST_DB_NAME)}"
exec node --test "${arquivos[@]}"
