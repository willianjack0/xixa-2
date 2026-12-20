// Cache do HTML: o navegador sempre confere a página com o servidor (no-cache), para não seguir com o HTML velho depois
// de um deploy. JS e CSS com ?v= continuam com 1 ano (immutable).
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const ng = fs.readFileSync(path.join(__dirname, "..", "deploy/nginx.conf"), "utf8");

test("nginx: HTML com Cache-Control no-cache em todo lugar que serve página", () => {
  assert.match(ng, /map \$sent_http_content_type \$cache_html \{[^}]*"~\*\^text\/html"\s+"no-cache";[^}]*default\s+"";/);
  // no server e em cada location de página que tem add_header próprio (add_header de location apaga os do server)
  const server = ng.slice(ng.indexOf("server {"), ng.indexOf("location"));
  assert.match(server, /add_header Cache-Control \$cache_html always;/, "server");
  const bloco = (re) => { const i = ng.search(re); assert.ok(i >= 0, String(re)); return ng.slice(i, ng.indexOf("}", i)); };
  const idx = ng.slice(ng.search(/location ~ "\^\/\(index\\.html\)\?\$"/), ng.indexOf("try_files /index.html"));
  assert.match(idx, /add_header Cache-Control \$cache_html always;/, "index");
  assert.match(bloco(/location \/seppzone\//), /add_header Cache-Control \$cache_html always;/, "seppzone");
  assert.match(bloco(/location \/dashboard\//), /add_header Cache-Control \$cache_html always;/, "dashboard");
});

test("nginx: JS e CSS com ?v= seguem imutáveis por 1 ano; sem ?v=, 5 minutos", () => {
  assert.match(ng, /map \$arg_v \$cache_asset \{\s*""\s+"public, max-age=300, must-revalidate";\s*default "public, max-age=31536000, immutable";/);
  assert.match(ng, /location ~\* \\\.\(css\|js\)\$ \{\s*add_header Cache-Control \$cache_asset always;/);
});
