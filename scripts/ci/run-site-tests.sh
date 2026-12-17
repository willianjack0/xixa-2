#!/usr/bin/env bash
# node:test do site (tests/*.test.js): a maioria abre as páginas num Chromium de verdade (Playwright) com a API simulada.
# Uso: run-site-tests.sh [parte] [total]  → roda só uma fatia dos arquivos (o CI divide em partes paralelas).
# Precisa do Playwright instalado (o CI instala; sem ele esses testes são pulados, não falham).
set -u
cd "$(dirname "$0")/../.."
parte="${1:-1}"; total="${2:-1}"
mapfile -t arquivos < <(find tests -maxdepth 1 -type f -name '*.test.js' -print | sort)
echo "run-site-tests: parte $parte de $total (${#arquivos[@]} arquivos no total)"
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"
exec node --test --test-concurrency=1 --test-shard="$parte/$total" "${arquivos[@]}"
