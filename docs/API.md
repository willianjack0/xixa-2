# API

Node puro + Postgres (`api/`). Rotas por assunto em `api/routes/`, roteador em `api/lib/router.js`, montagem em `api/app.js`. Respostas em JSON; erros em `{ erro }` (rotas novas e comunidade) ou `{ error }` (formulário de contribuidores e admin, formato antigo mantido).

## Saúde

| Rota | Resposta |
|---|---|
| `GET /api/health` | `200 { ok: true, banco: "ok" }`; `503 { ok: false, banco: "falha" }` se o banco não responder em 2 s |

## Acervo (público, cache de 60 s)

Só memes com `status = 'publicado'`. Fonte da verdade: Postgres (carga inicial em `api/seed/acervo.js`).

| Rota | Descrição |
|---|---|
| `GET /api/memes` | `{ total, itens[] }`. Filtros: `ano`, `categoria`, `raridade`, `limite` (máx. 500), `offset`. Ordem: ano, data, id |
| `GET /api/memes/:id` | Um meme (`400` id inválido, `404` inexistente ou não publicado) |
| `GET /api/eras` | `{ itens[] }` com `ano`, `ano_fim` (`null` na era aberta "2020+"), `rotulo`, `lema`, `texto` |
| `GET /api/categorias` | `{ itens[] }` com `nome`, `icone`, `emoji`, `total` de memes publicados |
| `GET /api/og/meme/:id` | Pré-visualização de link (HTML, não JSON): `og:*`, `twitter:*`, `canonical` com título, descrição e imagem do meme, e `meta refresh` para `memepedia.html#:id`. `404` (texto) para id inválido, inexistente, `oculto` ou `removido`, sem dizer qual. Texto do banco escapado; `Cache-Control: public, max-age=300`; CSP `default-src 'none'`. Origem do site: `SITE_ORIGIN` (ou a origem do `DISCORD_REDIRECT_URI`); sem nenhum dos dois, `https://naosalvo.fishlab.com.br` |
| `GET /api/og/memepedia/:id/imagem.jpg` | Imagem da prévia do verbete (meme, personalidade ou programa): JPEG 1200×630 com a imagem na moldura da Memepédia (`api/data/og/moldura-memepedia.png`). Selo de cuidado ou sem imagem: `302` para `/og/memepedia-verbete.jpg`. Se não der para montar: `302` para a imagem original. `404` para inexistente ou não publicado. `429` acima de 60 imagens novas por minuto por IP. |

Cada meme: `id, titulo, ano, data, categoria, tipo, raridade, emoji, descricao, autor, duracao, youtube_id, inicio, fim, adicionado_em, versao_de, versao_tipo, midias[]` (`inicio` e `fim` são os segundos em que o meme começa e acaba no vídeo do YouTube; `versao_de` é o `id` do meme original quando este é uma versão dele, como um funk ou remix, e `versao_tipo` é `funk`, `remix`, `parodia`, `dublagem`, `cover`, `montagem` ou `outra`); cada mídia: `tipo` (`imagem` ou `video_arquivo`), `nome` (nome da versão, quando o meme de imagem tem mais de uma: a primeira é a original), `caminho`, `origem_url`, `credito_por`, `credito_url`, `largura`, `altura`.

## Economia (servidor é a autoridade)

Moedas, XP e cartas só mudam por chamadas da API, dentro de uma transação que trava a linha do usuário. Saldo e XP são a **soma do razão** (`movimentos_moeda`, `eventos_xp`); `usuarios.moedas` e `usuarios.xp` são cache atualizado na mesma transação. Valores de recompensa, limites e raridades da troca vêm de `regras_economia`; preço, chances e garantia de cada pacote vêm de `pacotes_tipo`. Regras de negócio: `docs/subversivo011/economia-e-escassez.md`.

Sem o acervo carregado (seed não rodou) ou sem as regras de economia, `abrir` e a carteira respondem `503 { erro: "serviço indisponível, tente mais tarde" }`; o detalhe (o que falta e o que rodar) vai só para o log do servidor. Nada é gravado.

Rotas marcadas com 🔒 exigem usuário (ver **Login com Discord e sessão**). Erros de regra: `{ erro }` com 400, 402 (moedas insuficientes), 404 ou 409. Até 60 ações de escrita por usuário a cada 10 min (429).

| Rota | Descrição |
|---|---|
| 🔒 `GET /api/carteira` | `moedas`, `xp` (do razão), `patente` e `proxima_patente`, `pacotes` no estoque e resumo das `cartas` (`distintas`, `quantidade_total`, `repetidas`) |
| 🔒 `GET /api/album` | Coleções com todas as cartas e a `quantidade` que o usuário tem; cada carta traz também `reservada` (quantas cópias estão em ofertas de troca abertas); `tenho`, `total`, `completa` |
| 🔒 `POST /api/visita` | Visita do dia (fuso de `regras_economia.limites`): +XP, pacote diário (acumula até 7), **login diário (+5 moedas)**, **sequência** (+15 aos 7 dias, +50 aos 30, com 1 dia de tolerância) e liquida os **comentários pendentes**. **Não dá o pacote de boas-vindas** (vem ao salvar o gato: `PATCH /api/eu`). Idempotente por dia. Resposta: `{ dia, primeira_visita_do_dia, xp_ganho, moedas_ganhas, pacotes_ganhos, login: { pago, moedas, sequencia, bonus_sequencia: { dias, moedas } \| null }, comentarios_pagos, carteira }` |
| 🔒 `GET /api/pacotes/tipos` | Catálogo para a loja (só tipos ativos, na ordem de `pacotes_tipo.ordem`). `{ itens: [{ id, nome, descricao, preco, cartas, chances, garantia, escopo, gratis, comprar, icone, gradiente }] }`. `chances` = peso por raridade (`{ "Comum": 44, "Relevante": 26, … }`, soma 100; raridade ausente = 0); `garantia` = raridade mínima garantida ou `null`; `escopo` = `"todas"` (qualquer coleção) ou `"colecao"` (o comprador escolhe a coleção em `colecao_id` ao comprar); `gratis` = `preco === 0` (diário e boas-vindas: vêm do estoque, não se compram); `comprar` = `true` só se estiver à venda (`preco > 0`). Sem seed: `503` genérico |
| 🔒 `POST /api/pacotes/comprar` | `{ tipo, colecao_id? }` (`colecao_id` só no pacote da coleção). Cobra no razão e guarda no estoque. `402` sem moedas; pacote grátis não se compra |
| 🔒 `POST /api/pacotes/abrir` | `{ estoque_id }` ou `{ tipo, colecao_id? }` (abre o mais antigo). Sorteia no servidor, grava em `pacotes_abertos` (com a `semente`, que reproduz o sorteio) e credita cartas, XP e o bônus de coleção completa numa só transação. Devolve `cartas[]` (com `nova`), `xp_ganho`, `moedas_ganhas`, `colecoes_completas`, `carteira` |
| 🔒 `POST /api/album/reciclar` | **Desligada (410 `{ erro, codigo: "reciclar_desativado" }`).** Repetida não vira mais moeda: serve para trocar (ver **Troca de figurinhas**). A rota existe só para clientes em cache |
| `GET /api/ranking?metrica=xp\|cartas&limite=50` | Público. `xp` soma os eventos do razão; `cartas` conta cartas distintas. Banidos ficam de fora. Cada item: `{ posicao, apelido, avatar_gato, valor, patente }`; a foto do Discord não é exposta (o avatar é sempre o gato) |

Idempotência do razão: visita do dia, carta nova, coleção completa, login diário, sequência, comentário (ref = meme), voto (ref = meme) e troca (ref = id da troca) têm índice único por usuário e referência, então retry ou corrida nunca pagam duas vezes.

### Moeda por participação (issue #159)

Todo ganho tem teto diário (dia no fuso de `regras_economia.limites`), calculado por um único helper (`ganharComTeto`, `api/economia/servico.js`). Números em `regras_economia.moedas_atividade`:

| Ação | Moedas | Teto e anti-abuso |
|---|---|---|
| Login diário | 5 | 1 por dia, pago em `POST /api/visita` |
| Sequência | +15 (7 dias), +50 (30 dias) | conta dias de login; 1 dia sem entrar não quebra (2 seguidos quebram); repete a cada múltiplo de 7 / 30 |
| Comentário | 2 | 3 por dia; texto com 20+ caracteres; 1 por meme; **paga na visita seguinte**, 12 h depois e só se não foi ocultado (sem estorno) |
| Voto em meme | 1 | 5 por dia; só o **primeiro** voto do meme (trocar voto ou estrelas depois não paga). `POST /api/votos` devolve `moedas_ganhas` |
| Troca concluída | 2 / 3 / 5 / 8 / 12 por lado (Comum / Relevante / Raro / Relíquia / Lendário) | só dentro das 3 trocas do dia |

Pontos de política: `comentarios.usuario_id` agora é gravado pela rota (antes ficava nulo), e só comentários com `usuario_id` pagam.

### Troca de figurinhas (issue #159)

Só as **repetidas**, 1 por 1, **mesma raridade**. Regras, todas em `regras_economia.troca` e `troca_moedas` (ajustáveis sem deploy):

- Elegível para oferecer: `quantidade - 1 - reservada` (carta única nunca sai). Cartas **Mítico** ficam fora (`raridades_bloqueadas`).
- Quem recebe **não pode ter** a carta que vai receber (nos dois lados), então a troca dá carta nova para ambos.
- Até **3 trocas concluídas por dia** por pessoa, **5 ofertas abertas**, oferta vale **48 h** (expira na leitura e libera a reserva), mesmo par: **1 por dia e 3 por semana** (7 dias corridos).
- Conta apta: 3 dias de idade, gato salvo (`cadastro_completo_em`), sem banimento nem exclusão. Vale para quem propõe e para quem aceita.
- Modos: proposta direta (`destinatario` = apelido) e mural (sem destinatário; qualquer conta apta aceita).
- Aceitar é uma transação: trava os dois usuários em ordem de id, trava as linhas de `inventario_cartas`, **revalida tudo**, troca as cartas e paga pelo razão (moeda por raridade, +5 XP, XP de carta nova e bônus de coleção completa). Fica em `log_auditoria` (`troca.aceitar`).

Erros de regra saem como `{ erro, codigo }` (o `codigo` é estável): `conta_inapta`, `carta_unica`, `sem_a_carta`, `carta_reservada`, `ja_tem_a_carta`, `raridade_bloqueada`, `raridade_diferente`, `mesma_carta`, `carta_inexistente`, `limite_ofertas`, `limite_diario`, `limite_diario_outro`, `limite_par`, `destinatario_invalido`, `destinatario_inapto`, `destinatario_sem_a_carta`, `destinatario_carta_unica`, `destinatario_ja_tem`, `oferta_inexistente`, `oferta_encerrada`, `oferta_expirada`, `propria_oferta`, `proponente_sem_repetida`, `proponente_ja_tem`, `proponente_inapto`, `troca_desativada`, `dados_invalidos`.

| Rota | Descrição |
|---|---|
| 🔒 `POST /api/trocas` | `{ carta_oferecida, carta_pedida, destinatario? }`. Cria a oferta e reserva a carta. `201 { troca }` |
| 🔒 `GET /api/trocas?vista=minhas\|mural\|recebidas` | `minhas` (padrão): minhas ofertas e trocas, qualquer status, até 60. `mural`: ofertas abertas de outras pessoas sem destinatário. `recebidas`: propostas diretas abertas para mim. `{ vista, itens: [troca] }`; em `mural` e `recebidas` cada item traz `pode_aceitar` e `bloqueio: { codigo, erro } \| null` |
| 🔒 `POST /api/trocas/:id/aceitar` | `200 { troca, recebeu, entregou, moedas_ganhas, xp_ganho, colecoes_completas, carteira }` |
| 🔒 `POST /api/trocas/:id/recusar` | Só o destinatário. `200 { troca }` |
| 🔒 `POST /api/trocas/:id/cancelar` | Só quem fez a oferta; libera a reserva. `200 { troca }` |
| 🔒 `GET /api/trocas/limites` | Contador do dia: `{ dia, fuso, ativa, trocas: { feitas_hoje, max_por_dia, restantes }, ofertas_abertas: { usadas, max }, validade_horas, par: { por_dia, por_semana }, raridades_bloqueadas, moedas_por_troca, conta_apta: { apta, motivos, idade_minima_dias }, reservadas: { carta_id: n }, moedas_hoje: { total, por_motivo, comentario: { max, restantes }, voto: { max, restantes } }, sequencia: { dias, proximo_bonus: { em_dias, moedas } } }` |

Formato de `troca`: `{ id, status (aberta\|aceita\|recusada\|cancelada\|expirada), criado_em, expira_em, decidido_em, minha, para_mim, mural, proponente, destinatario, aceito_por, oferecida: carta, pedida: carta, moedas_por_lado }` com `carta = { id, nome, emoji, raridade, colecao_id, meme_id }`. `oferecida` é a carta de quem propôs; `pedida` é a que ele quer receber.

Exclusão de conta (LGPD): as ofertas abertas da pessoa e as propostas diretas para ela são canceladas; as trocas já feitas ficam (só ids).

### Bafo (disputa de repetidas)

O outro jeito de usar as repetidas, no álbum expandido (`album-bafo.js`; `album.html?bafo` abre direto). Não é ao vivo: quem **chama** casa 1, 3 ou 5 repetidas e joga primeiro; quem **encara** casa as mesmas raridades e bate no mesmo monte, vendo uma batida gravada do outro depois de cada batida sua. Mais pontos ganha e leva as figurinhas do outro **que virou**; o resto volta. Regras em `api/economia/bafo.js`, números em `regras_economia.bafo` (ajustáveis sem deploy; `"ativa": false` desliga).

- **O servidor decide.** A tela manda só onde a pessoa soltou em cada batida (`pc`, 0 a 100% da volta). A partida é refeita com `api/economia/bafo-regras.js`, cópia idêntica do `bafo-regras.js` do site (um teste confere: mudou um, copie para o outro).
- Só entra repetida livre (`quantidade - 1 - reservada`), nunca **Mítico**. O que foi casado fica reservado até o fim (view `cartas_reservadas`, a mesma conta das trocas).
- Batida gravada não volta. Saiu no meio (`desistir`) ou ficou `minutos_parado` (10) sem bater: as que faltam contam como erradas. Quem não chegou a bater nenhuma não perde nada (a mesa volta a ficar aberta, ou é cancelada). Dá para continuar de onde parou (`no_meio`).
- As batidas de quem chamou só saem do servidor conforme quem encara vai batendo; os pontos, só no fim.
- Empate nos pontos: ganha quem bateu mais perto do meio. Ninguém virou nada, ou tudo igual: cada um fica com as suas.
- Limites: 3 por dia (chamar e encarar contam), 2 por dia e 5 por semana com a mesma pessoa, mesa vale 48 h, conta apta como nas trocas. Recusado e cancelado não gastam o dia.
- Não paga moeda nem XP. Figurinha **nova** no álbum vale o XP de carta nova (e o bônus de coleção completa), como no pacote e na troca. Fica em `log_auditoria` (`bafo.decidir`).
- Nenhum cron: o que venceu ou parou fecha na leitura seguinte.

| Rota | Descrição |
|---|---|
| 🔒 `GET /api/bafo` | O painel: `{ ativo, hoje, max, validade_horas, par, raridades_bloqueadas, conta_apta, chamados, mesas, meus, resultados, no_meio }`. `chamados` e `mesas`: `{ id, quem, gato, cartas, raridades, horas }`. `meus`: as minhas abertas, com `pontos`. `resultados`: placares que quem chamou ainda não viu. `no_meio`: partida para continuar, ou `null` |
| 🔒 `POST /api/bafo` | `{ cartas: [ids], para? }` (`para` = apelido; sem ele, mesa aberta). `201 { id, semente }` |
| 🔒 `POST /api/bafo/:id/encarar` | `{ cartas: [ids] }`. `200 { id, semente, minhas, dele }`. Se dois encaram juntos, o segundo recebe `409 bafo_ocupado` |
| 🔒 `POST /api/bafo/:id/bater` | `{ n, pc }` (`n` = qual batida, de 0; o reenvio da mesma responde igual). Quem chama: `{ fim, pontos? }`. Quem encara: `{ fim, dele: [batidas já liberadas], resultado? }` |
| 🔒 `POST /api/bafo/:id/desistir` | As batidas que faltam contam como erradas. Mesma resposta de `bater` com `fim: true` |
| 🔒 `POST /api/bafo/:id/recusar` | Só quem foi chamado. `200 { ok: true }` |
| 🔒 `GET /api/bafo/:id` | Placar, só para quem jogou: `{ id, semente, segundo, minhas, dele, jogada, jogada_dele, quem, gato, venci (1, 0 ou -1), decidido_em }`. Marca como visto para quem chamou |

Erros `{ erro, codigo }`: `conta_inapta`, `ja_jogando`, `limite_diario`, `limite_par`, `tamanho_invalido`, `carta_repetida`, `carta_inexistente`, `carta_unica`, `sem_a_carta`, `carta_reservada`, `raridade_bloqueada`, `raridade_diferente`, `pessoa_invalida`, `pessoa_inapta`, `pessoa_sem_repetidas`, `bafo_inexistente`, `bafo_ocupado`, `bafo_encerrado`, `proprio_bafo`, `batida_gravada`, `batida_fora_de_ordem`, `bafo_desativado`.

Exclusão de conta (LGPD): os bafos que não acabaram são cancelados e as figurinhas dos dois lados voltam; os decididos ficam (só ids).

## Login com Discord e sessão

OAuth2 do Discord (scope `identify`). Quem usa: o site abre `/api/auth/discord?voltar=/album.html`, o usuário autoriza no Discord e volta para a página de origem já logado.

| Rota | Descrição |
|---|---|
| `GET /api/auth/discord?voltar=/caminho` | Gera um `state` aleatório, guarda no cookie `ns_oauth` (httpOnly, 10 min, só viaja para `/api/auth`) e redireciona (302) ao Discord. `voltar` só aceita **caminho relativo do próprio site**; qualquer outra coisa (`https://…`, `//…`, `/\\…`, `javascript:`) vira `/` |
| `GET /api/auth/discord/callback` | Confere o `state` com o cookie (`400` se faltar ou divergir), troca o `code`, lê `/users/@me`, cria ou atualiza `usuarios` + `contas_oauth`, abre a sessão e redireciona para `voltar` (revalidado). Falhas voltam para a mesma página com `?login=` **`negado`** (cancelou no Discord), **`erro`** (Discord recusou o code), **`banido`** (conta suspensa: não abre sessão), **`nao_membro`** (só se `DISCORD_EXIGIR_MEMBRO=1`) |
| `POST /api/auth/sair` | Apaga a sessão no banco e limpa o cookie. Exige `X-CSRF`. Sem sessão, só limpa o cookie |
| 🔒 `GET /api/eu` | `{ usuario: { id, apelido, avatar_gato, cadastro_completo }, patente, proxima_patente, moedas, xp, csrf }`. Detalhes de cada campo em **Perfil e cadastro**. `401` se não estiver logado. **O `csrf` daqui vai no header `X-CSRF` das chamadas que alteram dados** |

**Foto de perfil.** A cada login o servidor lê `id` e `avatar` (hash) de `/users/@me` e grava em `contas_oauth.avatar_url` (migração 012) a URL **montada por ele**: `https://cdn.discordapp.com/avatars/<id>/<hash>.png?size=128`. Sempre `.png` (inclusive avatar animado, hash `a_…`), nunca o avatar padrão do Discord. `id` precisa casar `^[0-9]{5,25}$` e o hash `^[a-f0-9_]{1,64}$`; qualquer outra coisa (ou ausência de foto) grava `null`. Nenhuma URL crua do Discord e nenhum parâmetro do cliente entram na coluna. Quem trocou ou removeu a foto no Discord tem a URL atualizada (ou zerada) no login seguinte, no mesmo `UPDATE` do nome de exibição. **A foto não é mais exposta nem é opção de perfil** (migração 039): nenhuma resposta da API traz `avatar_url`/`usar_foto`, e o avatar é sempre o gato. A coluna continua guardada, sem uso.

**State assinado.** O cookie `ns_oauth` é `<state>.<destino>.<emitido em>.<hmac>`: HMAC-SHA256 com chave derivada do client secret. O servidor recusa (`400`) assinatura inválida, destino adulterado, cookie com mais de 10 minutos (validado no servidor, não só pelo `Max-Age`) ou emitido "no futuro". O `state` também precisa bater com o da URL de volta.

Primeiro login cria o usuário com apelido único derivado do nome no Discord (acentos removidos, 3 a 20 caracteres; colisão ganha sufixo numérico: `Ana`, `Ana2`…; nome **reservado** ganha `_gato`: `Admin` vira `Admin_gato`, ver **Apelido: reservados e limite de troca**) e um gato provisório determinístico pelo id do Discord (o cadastro só fica completo quando a pessoa salva o gato: ver **Perfil e cadastro**). Um login seguinte reaproveita o usuário e só atualiza o nome de exibição. Rate limit: 30 chamadas por IP a cada 10 min nas rotas de auth (`429`).

**Sessão.** Cookie `ns_sessao`: `HttpOnly`, `Secure`, `SameSite=Lax`, 30 dias. O valor é um token aleatório de 256 bits; **o banco guarda só o sha256 dele** (`sessoes.id`), então um vazamento do banco não entrega sessões. Renovação deslizante: se passou mais de 1 dia desde a última renovação, o uso empurra a expiração e reemite o cookie, com teto absoluto de 90 dias desde a criação. No máximo 10 sessões por usuário (a mais antiga cai). Expiradas são ignoradas na leitura e apagadas na subida da API e a cada hora.

**CSRF.** Rota autenticada por cookie que altera dados (POST/PUT/PATCH/DELETE) exige **`X-CSRF`** igual ao token da sessão (vem em `GET /api/eu`; é derivado do token do cookie, que o JavaScript não lê) e, se o navegador mandar `Origin`, ele precisa ser o do site. Falha = `403`. GET não exige. O stub de teste (header, sem cookie) não precisa.

**Patente.** `lib/patente.js`: a patente é calculada no servidor pela soma do razão `eventos_xp` e pela tabela `patentes`. Ao registrar uma rota, `{ autenticada: true }` exige usuário e `{ patente: 'moderador' }` exige também essa patente ou maior (id ou nome: `'banda_larga'`, `'Banda larga'`). `401` sem login, `403` abaixo da patente (`{ erro, patente_atual }`), `503` se a tabela `patentes` estiver vazia. Todas as rotas de economia usam a sessão; as rotas `/api/admin/*` são sempre por papel.

**Lista de memes do painel.** `GET /api/admin/memes?link=`: `youtube` (do cadastro ou sugerido e aprovado), `x`, `instagram`, `tiktok` ou `sem` (vídeo sem nada para tocar); soma com `busca`, `ano`, `categoria`, `status`, `cuidado` e `ordem`. Cada item traz `yt_aprovado` quando há link aprovado.

**Moderação por patente.** `lib/moderacao.js`: a opção de rota `{ moderacao: true }` aceita a equipe (papel `moderador`/`admin`) **ou** quem chegou à patente Moderador pelo XP (`403` para os demais). `ctx.mod = { tipo: 'equipe' | 'patente', papel, desempata, teto, patente }`. Por patente, só alcança autores com menos XP que o piso da patente de quem modera, nunca a si mesmo nem alguém da equipe. Edição da Memepédia enviada sem conta fica só para a equipe (poderia ser da própria pessoa, deslogada). Desempatam: patente Dono de comunidade ou maior e admin. `usuarios.moderacao_bloqueada` desliga o acesso por patente.

| Rota | Quem |
|---|---|
| `GET /api/mod/fila`, `PATCH /api/mod/fila/:id`, `POST /api/mod/fila/:id/voto`, `GET /api/mod/recusados` | `{ moderacao: true }` |
| `GET /api/mod/memepedia/pendentes` → `{ itens: [{ id, meme_id, titulo, ano, campo, texto, fonte, autor, criado_em, texto_atual }] }` | `{ moderacao: true }` |
| `POST /api/mod/memepedia/edicoes/:id/decidir` | `{ moderacao: true }` |
| Demais `/api/mod/*` (remoções, artes, editor da Memepédia, pessoas) | papel `moderador` ou `admin` |
| `POST /api/admin/usuarios/:id/moderacao` `{ bloqueada, motivo? }` (log: `usuario.moderacao_bloquear` / `usuario.moderacao_liberar`) | papel `admin` |

`GET /api/eu` devolve `moderacao: { tipo, desempata }` ou `null`, e `aviso_cargo: "patente"` enquanto a pessoa não viu o aviso. `POST /api/links` exige a patente Colaborador. Voto vencedor (aprovar, recusar ou duplicado) = +15 XP (`regras_economia.xp_ganho.mod_alinhado` muda o valor).

**Configuração (nunca no repositório, nunca em log).** Segredos só por arquivo (Docker secrets): `DISCORD_CLIENT_ID_FILE`, `DISCORD_CLIENT_SECRET_FILE` e, opcional, `DISCORD_GUILD_ID_FILE`. **O client secret por variável (`DISCORD_CLIENT_SECRET`) só vale em dev/test** (mesma allowlist do stub: `DB_NAME` com token `test`/`dev` e `NODE_ENV` diferente de `production`); em produção a variável é ignorada, com um aviso no log que não mostra o valor. `DISCORD_REDIRECT_URI` por variável (https obrigatório fora de localhost) e precisa ser **exatamente** a URL cadastrada no portal do Discord. Sem client id/secret/redirect a API sobe normalmente e as rotas de login respondem `503`. Opcionais: `DISCORD_EXIGIR_MEMBRO=1` (só entra quem está no servidor do `DISCORD_GUILD_ID`; pede também o scope `guilds`; ver **Decisões de produto**), `SITE_ORIGIN` (origem do site para o CSRF; padrão = origem do redirect) e `COOKIE_SECURE=0` (só para teste local sem HTTPS). Nas stacks: `docker-stack.dev.yml` e `deploy/auto/stack.dev.yml` usam `naosalvo_dev_discord_client_id`, `naosalvo_dev_discord_client_secret` e `naosalvo_discord_guild_id`; `docker-stack.yml` e `deploy/auto/stack.main.yml` usam `naosalvo_discord_client_id`, `naosalvo_discord_client_secret` e `naosalvo_discord_guild_id`. A access token do Discord é usada só durante o callback e descartada (não é gravada).

## Compartilhar no Discord (bot)

`GET /api/discord/canais` 🔒 lista os canais de texto do servidor da comunidade (`537014316713639946`) onde **a pessoa e o bot** podem ver, escrever e anexar. `POST /api/discord/compartilhar?canal=<id>&texto=<legenda>` 🔒 recebe o PNG ou GIF (até 8 MB) e o bot publica no canal, citando quem mandou (sem notificar ninguém). O servidor confere de novo a permissão da pessoa no envio.

**Para ligar:** no [portal do Discord](https://discord.com/developers/applications), no mesmo aplicativo do login: Bot → Reset Token; Installation/OAuth2 → escopo `bot` com as permissões Ver canais, Enviar mensagens e Anexar arquivos (`permissions=35840`); convide o bot para o servidor. Guarde o token como Docker secret, monte na API e aponte `DISCORD_BOT_TOKEN_FILE` para ele. O token nunca vai para o repositório nem para variável de ambiente. Sem o bot nada quebra: `GET` responde `{ ativo: false }` e o site copia a imagem e abre o servidor no Discord da pessoa. `DISCORD_SHARE_GUILD_ID` troca o servidor (opcional, para dev).

## Perfil e cadastro

Estado do perfil (todos em `usuario` de `GET /api/eu`):

| Campo | Tipo | Significado |
|---|---|---|
| `apelido` | string | 3 a 20 caracteres de `A-Z a-z 0-9 _ . -`. Único sem diferenciar maiúsculas, não pode ser reservado e só muda 1 vez a cada 24 h (a 1ª troca é livre): ver **Apelido: reservados e limite de troca** |
| `avatar_gato` | objeto | O gato (**avatar padrão**), sempre completo: `{ fur, pat, eye, acc, clo, bg }`, inteiros (lista fechada abaixo), e `exp`, a expressão, opcional: 0 a 11; sem ela vale 0, "Tranquilo" |
| `cadastro_completo` | bool | `false` até o gato ser salvo pela primeira vez (fim do criador de gato) |

**Lista fechada do `avatar_gato`** (as mesmas opções do criador de gato em `common.js`): `fur` 0 a 9 (10 pelos; 9 = Sphynx), `pat` 0 a 4 (5 padrões), `eye` 0 a 4 (5 olhos), `acc` 0 a 8 (9 acessórios), `clo` 0 a 42 (15 roupas e 28 uniformes de time), `bg` 0 a 7 (8 fundos). Todas as 6 chaves são obrigatórias, todas inteiros JSON (não strings) dentro da faixa; qualquer chave extra ou valor fora da faixa é recusado.

### `POST /api/eu/excluir` 🔒 (exige `X-CSRF`) — LGPD: excluir a própria conta
Corpo `{ confirmar: "<seu apelido>" }` (sem diferenciar maiúsculas, com `trim`). **Anonimiza** a conta numa única transação; não apaga em cascata. Só atua na conta da sessão (não há id na rota nem no corpo, então não existe IDOR). Limite de 5 tentativas por pessoa em 10 min (`429`).
- `200 { ok: true }` + `Set-Cookie` que limpa a sessão. A sessão e todas as outras da pessoa deixam de valer (`401`).
- `422 { erro, campo: "confirmar" }` se o apelido digitado não bate; `409` se a conta é de `moderador`/`admin` (um admin retira o papel antes) ou se já foi removida; `403` sem `X-CSRF`/`Origin` ou conta banida (banida não passa pela rota: o banimento continua valendo); `401` sem login.
- **Some:** vínculo OAuth (ID, nome de exibição e foto do Discord), sessões, chaves de API (revogadas e sem `ultimo_ip`), recados recebidos, publicações do perfil, artes de carta pendentes, `feedback.contato`, `avatar_gato`, `usar_foto`, `perfil_layout`, `carta_favorita`, `cadastro_completo_em`, `apelido_alterado_em`, `ultimo_acesso`.
- **Fica, anônimo:** `usuarios` (id, `apelido = 'removida-<id>'`, `xp`/`moedas`, `removida_em`), comentários, votos, links e edições da Memepédia (o texto do autor vira `removida-<id>`, o `ip_hash` é anulado), envios aprovados, razão de XP/moedas, inventário e o log de auditoria. A auditoria grava `conta.excluir` com `alvo = usuarios:<id>` e `{ banida }`: sem apelido nem ID do Discord. Limite conhecido: `memepedia_edicoes` não tem `usuario_id`; a troca do autor casa pelo apelido atual, então edições feitas sob apelidos antigos não são alcançadas.
- **Banimento sobrevive:** se a conta estava banida, grava-se em `banimentos_provedor` só o `HMAC-SHA256(HMAC_KEY, "ban:discord:<id>")` (sem `HMAC_KEY`, cai no `ADMIN_TOKEN`); um novo login com o mesmo Discord volta com `?login=banido` e não cria conta. **Atenção:** girar o `ADMIN_TOKEN` invalida esses hashes (mesmo cuidado do `ip_hash`).
- **Reentrada:** quem não estava banido pode entrar de novo com o mesmo Discord, mas é um cadastro NOVO (outro id, sem XP, moedas nem cartas). Conta `removida_em` não aparece no ranking nem em `GET /api/perfil/:apelido` (404). O prefixo `removida` é apelido reservado.
- Migração `032` (só adiciona): `usuarios.removida_em`, tabela `banimentos_provedor` e índices parciais do `ip_hash`.

### `PATCH /api/eu` 🔒 (exige `X-CSRF`)

Corpo JSON com **pelo menos um** de: `{ apelido?, avatar_gato?, perfil_layout?, carta_favorita?, ... }`. Chave desconhecida = erro. As mudanças valem juntas (tudo ou nada). `avatar_url` **não** é aceito do cliente. `usar_foto` é legado: ainda é aceito (para clientes em cache), mas ignorado e nunca devolvido.

Resposta `200`:

```json
{
  "usuario": { "id": 7, "apelido": "Ana", "avatar_gato": { "fur": 1, "pat": 0, "eye": 2, "acc": 3, "clo": 0, "bg": 4 }, "cadastro_completo": true },
  "pacote_boas_vindas": { "estoque_id": 123 }
}
```

`pacote_boas_vindas` é `{ estoque_id }` **somente na chamada que entregou o pacote** (primeira vez que o `avatar_gato` é salvo); em qualquer outra, `null`. Abra com `POST /api/pacotes/abrir { estoque_id }`.

| Status | Quando |
|---|---|
| `400` `{ erro }` | JSON inválido, corpo vazio ou sem nenhum dos campos, chave desconhecida (inclusive `avatar_url`), corpo que não é objeto |
| `401` / `403` | Sem login / sem `X-CSRF` válido ou conta suspensa |
| `409` `{ erro: "apelido já está em uso" }` | Apelido ocupado por **outra** pessoa (sem diferenciar maiúsculas). Trocar só a caixa do próprio apelido (`ana` → `Ana`) é permitido |
| `422` `{ erro, campo }` | Valor inválido: `campo` é `"apelido"` (fora da regra **ou reservado**), `"avatar_gato"` (faltou chave, chave extra, não inteiro ou fora da faixa) |
| `429` `{ erro }` | Mais de 30 alterações de perfil em 10 min |
| `429` `{ erro, campo: "apelido", tente_em_segundos }` | Apelido trocado há menos de 24 h. `tente_em_segundos` (inteiro, ≥ 1) diz quanto falta; o mesmo valor vai no header `Retry-After`. Como o PATCH é tudo ou nada, **nada** do corpo é gravado (nem o gato, nem as boas-vindas): reenvie sem o apelido |
| `503` | Pacote de boas-vindas não cadastrado (sem seed): **nada é gravado** |

### Perfil público e recados 🔒

O perfil que outras pessoas visitam (`perfil.html?u=<apelido>`). Tudo exige login. Migração 015.

**Campos novos no `PATCH /api/eu`** (também voltam em `usuario` de `GET /api/eu`):

| Campo | Tipo | Regra |
|---|---|---|
| `perfil_layout` | string | Visual do perfil, as mesmas redes da linha do tempo: `homepage` (anos 90), `icq`, `orkut` (padrão), `fotolog`, `msn`, `twitter`, `facebook`, `ask`, `whatsapp`, `vine`, `snapchat`, `instagram` ou `tiktok` (`kwai` e `bluesky` saíram na migração 018; quem usava foi para `tiktok` e `twitter`). Outro valor = `422 { campo: "perfil_layout" }` |
| `carta_favorita` | string \| null | Id da carta em destaque. **Só uma carta que a pessoa tem** (`quantidade > 0`), senão `422 { campo: "carta_favorita" }`. `null` tira a favorita. Se a pessoa perder a carta depois (por exemplo, trocando), ela some do perfil (conferido na leitura) |

| Rota | Resposta |
|---|---|
| `GET /api/perfil/:apelido` | `{ perfil: { apelido, avatar_gato, layout, membro_desde, eh_meu }, patente: { id, nome, cor }, proxima_patente: { nome, faltam } \| null, xp, carta_favorita: carta \| null, album: { total, tenho, colecoes_completas, colecoes: [{ id, nome, icone, cor, total, tenho, completa }], cartas: [carta] }, recados: <quantidade>, publicacoes: [publicação] }`. `carta` = `{ id, colecao_id, numero, nome, emoji, raridade, meme_id }`. Apelido sem diferenciar maiúsculas. **Não vaza** id, moedas, csrf nem banido. Inexistente, banido ou apelido fora da regra = `404` |
| `GET /api/perfil/:apelido/recados` | `{ itens: [{ id, texto, em, autor: { apelido, avatar_gato }, pode_apagar }] }`, os 50 mais recentes primeiro. Recado de autor banido não aparece. `pode_apagar` = você é o dono do perfil ou quem escreveu |
| `POST /api/perfil/:apelido/recados` (exige `X-CSRF`) | Corpo `{ texto }`: 1 a 300 caracteres depois de limpar (controle e caracteres invisíveis viram espaço, espaços repetidos juntos). `201` com o recado. `422` texto vazio/longo ou recado no próprio perfil; `404` perfil inexistente; `429` mais de 10 recados em 10 min |
| `DELETE /api/recados/:id` (exige `X-CSRF`) | `200 { ok: true }`. Só o dono do perfil ou o autor; qualquer outro caso (inclusive id inválido) = `404`, para não revelar nada |
| `POST /api/publicacoes` (exige `X-CSRF`) | Compartilhar figurinha do álbum no próprio perfil. Corpo `{ carta_id, legenda? }` (legenda 1 a 140 caracteres, mesma limpeza do recado; vazia = sem legenda). Só carta que a pessoa tem (`quantidade > 0`), senão `422`. Compartilhar a mesma de novo sobe a publicação (não duplica). `201` com a publicação. `429` mais de 20 em 10 min. Migração 018 |
| `DELETE /api/publicacoes/:id` (exige `X-CSRF`) | `200 { ok: true }`. Só o dono; qualquer outro caso = `404` |

`publicação` = `{ id, tipo: "figurinha" \| "meme", em, legenda, carta? (figurinha), meme?: { id, titulo, ano, youtube_id, emoji } (meme), pode_apagar }`. Entram as figurinhas compartilhadas e os memes que a pessoa enviou e foram aprovados (`envios.status = 'aprovado'`), os 30 mais recentes primeiro. Só figurinha pode ser apagada, e só pelo dono.

O texto do recado é guardado como texto puro: **o front sempre escapa** antes de mostrar. Os visuais são inspirados em cada rede, sem logos oficiais. A interação é a mesma em todos (recado) e só muda o nome (scrap no Orkut, livro de visitas no Fotolog e na home page, mensagem offline no MSN, menção no Twitter, mural no Facebook, pergunta no Ask.fm, comentário no Instagram/TikTok/Kwai/Vine etc.).

### Apelido: reservados e limite de troca

**Reservados.** Recusados com `422 { erro, campo: "apelido" }`: `admin`, `administrador`, `mod`, `moderador`, `moderacao`, `suporte`, `staff`, `nao salvo`, `naosalvo`, `xet`, `sistema`, `system`, `root`, `discord`, `oficial`. A comparação é **normalizada**: minúsculas, sem acentos, sem espaço nem `. _ -` e sem números no fim. Então `Admin`, `ADMIN_2`, `a.d.m.i.n`, `Nao-Salvo`, `Moderação` e `xet99` caem; `Modesto`, `admin_joao`, `rootbeer` e `ad2min` passam. A lista fica em `api/auth/apelidos.js`.

**Apelido gerado no 1º login.** Nunca é reservado. Como `admin2` também é reservado, número não resolve: a base reservada ganha `_gato` (`Admin` → `Admin_gato`; se colidir, `Admin_gato2`).

**Limite de troca.** O apelido só muda **1 vez a cada 24 h**. A **primeira troca é livre** (`usuarios.apelido_alterado_em` nulo); cada troca grava `apelido_alterado_em` e a seguinte só passa depois de 24 h (relógio do banco), senão `429` com `tente_em_segundos`. **Não contam** como troca: salvar o gato (a criação do gato), `usar_foto`, enviar o mesmo apelido que já tem (nada a fazer, `200`) e tentativas recusadas (`409` ocupado, `422` reservado ou inválido). Trocar só a caixa (`ana` → `Ana`) conta como troca. Contas existentes começam com a primeira troca livre (sem backfill). A ordem das checagens no servidor é: formato e reservado (`422`), janela de 24 h (`429`), apelido ocupado (`409`).

**Boas-vindas (regra fechada).** Na **primeira vez** que o `avatar_gato` é salvo (`cadastro_completo_em` era nulo) o servidor, na mesma transação e com a linha do usuário travada: preenche `cadastro_completo_em` e põe **1** pacote `boas` no estoque. Nunca duas vezes, nem com 10 `PATCH` simultâneos (índice único parcial em `pacotes_estoque` por usuário + origem `boas`). Salvar de novo o gato, trocar apelido ou `usar_foto` **não** dá pacote. `POST /api/visita` não dá boas-vindas.

## Notificações (sininho) 🔒

- `GET /api/notificacoes` → `{ nao_lidas, itens: [{ id, tipo, texto, link, criada_em, lida, ator }] }` (últimas 40, até 90 dias).
- `POST /api/notificacoes/lidas` (exige `X-CSRF`) `{ ids?: ["12", ...] }` → `{ marcadas }`. Sem `ids`, marca todas.
- Tipos: `recado`, `troca_proposta`, `troca_aceita`, `troca_recusada`, `bafo_chamou`, `bafo_resultado`, `bafo_recusado`, `envio_aprovado`, `envio_recusado`, `conquista`.
  Gerados pela própria ação (recado, troca, decisão do envio, conquista nova; na primeira verificação de conquistas, retroativa, não avisa).
- Quem fez a ação fica como `ator_id`; o texto guarda `{ator}` e o apelido entra na hora de listar (troca de apelido e conta excluída já saem certas).
- Link só interno (`/...`). A faxina diária apaga as de mais de 90 dias e o que passar de 200 por pessoa; a exclusão da conta apaga as da pessoa.

## Interações no perfil 🔒 (exigem `X-CSRF`)

- `POST /api/perfil/:apelido/nota` `{ confiavel, legal, sexy }` (0 a 3 cada): avaliação do Orkut, uma por pessoa (pode mudar).
- `POST /api/perfil/:apelido/marca` `{ tipo: fa|seguir|curtir|amigo|favorito, on: true|false }`: liga/desliga.
- `POST /api/perfil/:apelido/toque` `{ tipo: cutucar|atencao|uhoh|sorrir }`: avisa no sininho; o mesmo toque à mesma pessoa só a cada 10 min (429).
- Nunca no próprio perfil (422). Limite: 40 interações a cada 10 min por pessoa. Respostas de nota/marca trazem o resumo novo.
- `GET /api/perfil/:apelido` agora traz `visitas: { total, hoje }` (uma por visitante por dia; o dono não conta) e
  `interacoes: { notas: { votos, confiavel, legal, sexy, minha }, marcas: {tipo: n}, minhas_marcas: [], toques: {tipo: n} }`.
- Cada rede mostra só as suas: Orkut (notas + virar fã), MSN (chamar a atenção; a tela de quem recebe treme), Facebook (cutucar), ICQ (uh-oh!),
  Bate-papo (sorrir), Twitter/Vine/Instagram/Tumblr/Pinterest/Blog (seguir), MySpace/ICQ/MSN/Facebook (amigo), Ask/Winamp (curtir),
  Home page/Fotolog/Flogão/Kazaa (favoritos). Exclusão de conta apaga as visitas, notas, marcas e toques dados e recebidos.

## Jogos da página inicial

O dia vira à meia-noite de Brasília. O fechamento (que grava os totais e paga o XP) roda na primeira visita depois da virada e, sem visita, a cada 10 minutos (`jogos/servico.js`, com trava no banco). Parciais nunca saem antes de fechar, e o primeiro voto é o que vale.

| Rota | O que faz |
|---|---|
| `GET /api/jogos/juizo` | Juízo Final, campanhas de 3 dias: os 10 memes da vez (sem selo de cuidado), o voto de quem pede, o resultado da última campanha em que a pessoa votou e os últimos julgados com a porcentagem. |
| `POST /api/jogos/juizo/voto` | `{ meme_id, salvo }`. Vale sem conta (guarda só um hash do endereço que muda a cada campanha e é apagado no fechamento). Com conta exige `X-CSRF` e paga 5 XP por voto igual ao da maioria; empate vale para os dois lados. |
| `GET /api/jogos/copa` | Copa dos Memes: 16 memes em 4 semanas, uma rodada por semana (oitavas, quartas, semifinal e final). `fases` diz quantas rodadas a copa tem e `fase`, qual está aberta (só ela recebe votos). Fases fechadas trazem `vencedor`, `pct_a` e `acertou`. |
| `POST /api/jogos/copa/voto` 🔒 (`X-CSRF`) | `{ fase, ordem, meme_id }`. Acertar quem passa vale 10 XP; o campeão, 25 XP. Empate: passa o mais visitado. |
| `GET /api/memes` (campo `etiquetas`) | `copa:2026` = campeão da Copa dos Memes 2026; `juizo:2026` = sobreviveu ao Juízo Final 2026 (mais votos SALVO). |
| `GET /api/jogos/ano` 🔒 | Que ano foi isso?: só o recorde e o melhor de cada dia da própria pessoa. |
| `POST /api/jogos/ano` 🔒 (`X-CSRF`) | `{ pontos, acertos }` de uma partida terminada. Uma por dia: a segunda do mesmo dia não entra e volta com `ja_jogou: true`. Não paga XP. |
| `GET /api/novidades` | Números das “Boas novas” e da lista “Novidades”: `dias` (memes por dia desde 01/12/2026, no fuso do Brasil), os 3 mais novos, `tem` (novidades que já existem neste ambiente) e, com login, `conta` (criação, última visita antes de hoje e até 3 avisos não lidos desde então). |
| `GET /api/novidades/memes?dia=AAAA-MM-DD` | Os memes que entraram naquele dia (até 300). Dia inválido = `400`. |

**Nota de pesar** (migração 113, `lib/nota-pesar.js`): homenagem em tela cheia quando alguém da Memepédia morre. O `common.js` abre uma vez por nota para cada pessoa, em qualquer página (guarda `nota-<id>` nas `novidades_vistas` da conta e no navegador); a tela é a `nota-pesar.js` + `.css`, baixada só quando há nota.

| Rota | O que faz |
|---|---|
| `GET /api/nota-de-pesar` | `{ itens }`: as notas no ar (até 5), com nome, tratamento, data, foto, textos e memes escolhidos. Cache de 60 s. Sem data de falecimento no cadastro a nota não sai. |
| `GET /api/admin/personalidades/:id/nota` | `{ nota, recente, foto, faleceu_em, memes }` para o formulário do painel. |
| `POST /api/admin/personalidades/:id/nota` (`X-CSRF`) | Publica ou corrige: `{ tratamento: "ela"\|"ele"\|"nome", foto, foto_ajuste, causa, info, mensagem, memes (até 4, da página da pessoa), dias: 3\|7\|15\|30, noticia, confirmado: true }`. Só até 30 dias depois do falecimento (`422`). Corrigir não mostra de novo a quem já viu. |
| `DELETE /api/admin/personalidades/:id/nota` (`X-CSRF`) | Tira do ar na hora. Apagar a data do falecimento no cadastro faz o mesmo. |

## Página de cada meme e mapa do site

- `/meme/<id>` (nginx → `meme.html`): página própria do meme. Robôs de prévia de link (Discord, WhatsApp, Telegram...) recebem
  302 para `GET /api/og/meme/:id`, que tem as metatags do meme e devolve o navegador para `/meme/<id>`.
- `GET /api/sitemap.xml`: páginas fixas + `/meme/<id>` de cada meme publicado (citado no `robots.txt`).

## Envio de arte de carta (temporário) 🔒

Página `enviar-arte.html` (botão no rodapé do site): a comunidade manda a arte das cartas sem imagem e a moderação aprova. Migrações 030 (`envios_arte_carta`) e 033 (`reservas_arte_carta`, reserva de carta por 48 h). Tudo exige login; as rotas que alteram dados exigem `X-CSRF` (sessão por cookie). Quando a campanha acabar, a página, o botão do rodapé e as rotas podem sair sem afetar o resto (a tabela fica como histórico).

| Rota | Resposta |
|---|---|
| `GET /api/arte/cartas?busca=&colecao_id=&limite=&pagina=` | Só cartas **sem imagem aprovada** (`cartas.imagem IS NULL`). `busca` até 60 caracteres (nome, sem curinga); `limite` 1 a 50 (padrão 24); `pagina` ≥ 1. `{ total, pagina, limite, itens: [{ id, colecao_id, colecao_nome, numero, nome, emoji, raridade, pendentes, meu_pendente }], colecoes: [{ id, nome, sem_arte }] }`. `pendentes` = artes esperando moderação nessa carta; `meu_pendente` = você já tem uma esperando. `reserva` = `null` (carta livre) ou `{ apelido, expira_em, minha }` quando alguém a reservou e o prazo não venceu; só para a **própria** reserva vem também `id` (usado para cancelar). `400` para parâmetro inválido |
| `POST /api/arte/envios?carta=<id>` (`X-CSRF`) | **Corpo binário** da imagem (não é JSON), `Content-Type: image/png`, `image/jpeg` ou `image/webp`. `201 { ok, id, status: "pendente", criado_em }`. Erros: `400` carta inválida ou arquivo vazio · `404` carta inexistente · `409` a carta já tem arte aprovada, ou você já tem uma arte **pendente** nela, ou a carta está **em produção por outra pessoa** (`em produção por @apelido até <ISO>`: reserva ativa de outra pessoa; a sua própria reserva não bloqueia) · `413` maior que 5 MB · `415` tipo declarado fora da lista (SVG, GIF…) · `422` os bytes não são png/jpeg/webp estático, imagem animada, corrompida, menor lado < 400 px, proporção fora de 1:2 a 2:1 ou mais de 16 milhões de pixels (perfil `carta`; os outros perfis seguem em 40 milhões) · `429` mais de 10 envios em 24 h por pessoa (ou mais de 20 por 10 min) · `503`/`502` armazenamento (S3) indisponível |
| `DELETE /api/arte/envios/:id` (`X-CSRF`) | Cancela o **próprio** envio enquanto `pendente`: apaga a linha e o arquivo pendente do S3. `200 { ok: true }`. `404` se o id não existe **ou é de outra pessoa** (não revela); `409` se já foi decidido. Depois de cancelar a pessoa pode reenviar |
| `POST /api/arte/reservas` (`X-CSRF`) | Corpo JSON `{ carta }`. Reserva a carta por **48 h** (`HORAS_RESERVA`): ela fica "em produção por @você" e só você pode mandar arte nela nesse prazo. `201 { ok, id, carta_id, criado_em, expira_em }`. Erros: `400` carta inválida · `404` carta inexistente · `409` a carta já tem arte aprovada, você já a reservou, está reservada por outra pessoa (a mensagem cita o `@apelido` e quando volta), você já tem **3 reservas ativas** (`MAX_RESERVAS`), você já tem arte pendente nela, ou você cancelou/deixou vencer a reserva dessa mesma carta há menos de **24 h** (`ESPERA_RESERVA_HORAS`) · `429` excesso de tentativas. Uma reserva ativa por carta (índice único parcial); duas pessoas reservando ao mesmo tempo: uma recebe `201` e a outra `409` |
| `GET /api/arte/reservas` | `{ itens: [{ id, carta_id, carta_nome, criado_em, expira_em }] }`: as **suas** reservas ativas (dentro do prazo e de cartas ainda sem arte), a que vence primeiro no topo |
| `DELETE /api/arte/reservas/:id` (`X-CSRF`) | Cancela a **própria** reserva ativa e a carta volta ao normal na hora. `200 { ok: true }`. `404` se não existe, é de outra pessoa (não revela) ou já foi encerrada. Vale o prazo de espera de 24 h para reservar a mesma carta de novo |
| `GET /api/arte/meus` | `{ itens: [{ id, carta_id, carta_nome, status, motivo, criado_em, decidido_em }] }`, os 50 mais recentes. `motivo` só vem preenchido quando rejeitado (ou quando outra arte foi aprovada) |
| `GET /api/mod/arte/envios?status=pendente\|aprovado\|rejeitado&limite=` | Papel `moderador` ou `admin`. Mais antigos primeiro (pendentes) ou decididos mais recentes primeiro. `{ total, itens: [{ id, carta_id, carta_nome, raridade, colecao_nome, autor, autor_id, status, motivo, largura, altura, bytes, criado_em, decidido_em, outros_pendentes, carta_ja_tem_arte }] }` |
| `GET /api/mod/arte/envios/:id/arquivo` | Papel `moderador`. A imagem **pendente** (WebP), com `nosniff`, `Cache-Control: private, no-store` e CSP `default-src 'none'`. `404` se já foi decidido |
| `POST /api/mod/arte/envios/:id/aprovar` (`X-CSRF`) | Papel `moderador`. **Copia o objeto de `pendentes/` para `midias/carta-<aleatório>.webp` sem recodificar** (o pendente já saiu do `otimizarImagem` perfil `carta` no envio, o mesmo perfil do `editar_carta` do MCP), com o S3 **fora da transação** (S3 primeiro, banco depois; se o banco falhar o objeto novo é apagado), grava `cartas.imagem`, marca o envio `aprovado`, **rejeita as outras artes pendentes da mesma carta** (motivo "outra arte foi aprovada para esta carta"), apaga os arquivos pendentes e grava `carta.arte_aprovar` no log. `200 { ok, carta_id, imagem, url_publica, outros_rejeitados }`. `409` já decidido, carta já com arte, arquivo sumido do armazenamento (rejeite o envio) ou conflito de concorrência (deadlock/serialização mapeados para 409 "tente de novo") · `403` moderador não decide o **próprio** envio. **Por desenho o admin pode aprovar (e rejeitar) o próprio envio** |
| `POST /api/mod/arte/envios/:id/rejeitar` (`X-CSRF`) | Papel `moderador`. Corpo `{ motivo }` (3 a 300 caracteres, controle vira espaço) → `422` sem motivo. Marca `rejeitado`, apaga o arquivo pendente e grava `carta.arte_rejeitar` no log. A carta **continua na lista**. Mesmas regras de `409` e `403` |

Concorrência: todas as rotas travam a **carta primeiro e o envio depois** (`SELECT ... FOR UPDATE`), então duas aprovações, uma aprovação e uma rejeição ou um cancelamento nunca dão deadlock; o envio grava com a carta travada `FOR SHARE` e revalida (`imagem IS NULL`, limite diário, 1 pendente) na mesma transação, e um `pg_advisory_xact_lock` por usuário deixa o limite diário exato. Custo: as checagens baratas (carta sem arte, limite de 10 por dia, 1 pendente por carta, rate limit) e a conferência dos bytes vêm **antes** do `sharp`, e as conversões rodam com um semáforo de **2 a 3 simultâneas** por processo (`ARTE_CONVERSOES`, padrão 2).

Limpeza (`lib/limpeza-arte.js`, a cada 6 h e na subida, no padrão de `lib/limpeza.js`): envio `pendente` há mais de **30 dias** vira `rejeitado` (motivo "expirou sem decisão da moderação (30 dias)") e perde o arquivo; objeto em `pendentes/` com mais de **24 h** que nenhum envio pendente referencia (sobra de falha ou upload interrompido) é apagado. Sem S3 configurado só o banco é limpo.

Reserva (migração 033): `status` `ativa` · `concluida` (a pessoa enviou a arte: o `POST /api/arte/envios` conclui a reserva dela na mesma transação) · `cancelada` · `expirada`. **Não há cron**: a reserva vence sozinha porque as leituras só contam `ativa` com `expira_em` no futuro; ao reservar a carta, as vencidas dela são marcadas `expirada`. Quem reserva trava a carta (`FOR UPDATE`, depois do advisory lock por pessoa) como nas demais rotas. Excluir a conta (LGPD) apaga as reservas da pessoa.  O modelo para desenhar, `modelo-arte-carta.png` (600 × 800 px, com a zona segura de 8% dos lados e 19% em cima e embaixo marcada), é um arquivo estático servido na raiz do site e linkado na página.

Regras: só a **aprovação** tira a carta da lista; vários envios pendentes por carta são permitidos (de pessoas diferentes), no máximo 1 pendente por pessoa e carta (índice único parcial); depois de rejeitada a pessoa pode reenviar. O arquivo pendente fica em `pendentes/arte-<24 hex>.webp` no S3 (nome gerado pelo servidor; o nginx só expõe `midias/`), já reencodado em WebP até 800 px **sem metadados** (EXIF e GPS saem). Tipo e dimensões vêm dos **bytes**, nunca do nome nem do `Content-Type`. Texto vindo do banco (nome da carta, apelido, motivo) é sempre escrito com `textContent` no front.

## Autenticação de teste (stub)

`api/auth-stub.js` continua existindo **só para dev e testes**: com `AUTH_STUB=1`, o header `X-Test-User: <apelido>` (3 a 20 letras, números, `_`, `.`, `-`) identifica o usuário e o cria na primeira chamada. A sessão do login Discord tem prioridade; o stub só entra se não houver sessão válida. Sem a variável, o header é ignorado.

- **Só dev e teste.** Quem manda o header vira aquele usuário. A guarda é uma **allowlist**: o stub só liga se `DB_NAME` é de teste/dev **por token** (`naosalvo_dev`, `naosalvo_test`, `test_x`, `dev_x` ou nome terminando em `test`/`dev`; `prod_devel` não vale) **e** `NODE_ENV` não é `production` (sem diferenciar maiúsculas). `NODE_ENV=test` sozinho não basta. Qualquer outro caso (`naosalvo`, `naosalvo_staging`, banco ausente, `NODE_ENV=Production`, `naosalvo` com `NODE_ENV=test`) faz a API **recusar subir**, com erro claro, antes de tocar no banco. Nunca coloque `AUTH_STUB` em `docker-stack.yml`.
- Em produção as rotas 🔒 só aceitam a sessão do login Discord.
- O stub identifica o usuário **pelo apelido** do header: depois de `PATCH /api/eu { apelido }` o mesmo usuário passa a ser chamado pelo apelido novo. Com sessão (cookie) a identidade é o id e isso não acontece.

### Fora do escopo deste PR (anotado)

- Prefixo `__Host-` nos nomes dos cookies (exige Path=/ e sem Domain; o cookie de state usa `Path=/api/auth`, então ficaria só a sessão): melhoria futura.
- Login novo **não** revoga as sessões anteriores do usuário (até 10 coexistem, uma por navegador/dispositivo). Uma tela "sair de todos os dispositivos" é o caminho natural; hoje basta apagar as linhas de `sessoes` do usuário.

## Decisões de produto

### Fechadas

1. **Repetida não vira mais moeda: serve para trocar (issue #159).** Abrir pacote soma a carta em `inventario_cartas.quantidade`; a repetida só sai do inventário numa troca entre usuários (`POST /api/trocas`), e `POST /api/album/reciclar` responde `410`. A moeda vem de participação (login, sequência, comentário, voto, troca, envio), com teto diário. Consequência: `docs/subversivo011/economia-e-escassez.md` ("toda repetida vira moeda na hora") está **desatualizado** e a simulação precisa rodar de novo.

2. **Exigir membro do servidor do Discord em produção: ligar `DISCORD_EXIGIR_MEMBRO=1`.** O código já suporta (testado com mock): quem não está no servidor volta para a página com `?login=nao_membro`, sem sessão; o pedido de autorização passa a incluir o scope `guilds` (a tela de consentimento mostra "ver seus servidores"). **Ainda não está ligado em nenhuma stack**: para ligar, acrescentar `DISCORD_EXIGIR_MEMBRO: "1"` ao `environment` da api em `docker-stack.yml` e `deploy/auto/stack.main.yml` (o `DISCORD_GUILD_ID_FILE` já está montado) e rebuild do deployer. Em dev, deixar desligado para testar com contas avulsas.

3. **Boas-vindas no fim da criação do gato** (decisão do dono), não na primeira visita: o servidor entrega o pacote na primeira vez que o `avatar_gato` é salvo em `PATCH /api/eu`, uma única vez por conta. O texto "no cadastro" de `economia-e-escassez.md` passa a valer.
4. **O gato é o único avatar** (a opção de usar a foto do Discord foi removida na migração 039). **O apelido é editável** (único, sem diferenciar maiúsculas). **Dados do `localStorage` do protótipo são descartados**: não há importação.

### Em aberto (implementado como no protótipo; confirmar com o grupo antes de divulgar)

1. **Preço do pacote Clássico (150 moedas)**: número da simulação, ainda não validado pelo grupo. Fica em `pacotes_tipo.preco`.
2. **Pacote diário acumula até 7** e o "dia" segue `America/Sao_Paulo` (`regras_economia.limites`).
3. **Sem tiragem numerada nos Míticos** (é recomendação do documento de economia, não implementada).

## Configuração

`TRUSTED_PROXY_HOPS` (padrão **2**) diz quantos proxies confiáveis ficam entre o cliente e a API. É o que define o **IP do cliente** usado no rate limit, nos hashes anti-spam e em `sessoes.ip`. O `X-Forwarded-For` é uma lista que cada proxy acrescenta à direita; o que está à esquerda pode ser forjado pelo cliente. Na cadeia cliente → Cloudflare → Traefik → API o Cloudflare acrescenta o IP real e o Traefik acrescenta o IP da borda do Cloudflare, então o IP do cliente é o item na posição N **a partir da direita** (N=2: o penúltimo): `forjado, IP-real, borda-CF` → `IP-real`. Cadeia com menos itens que N usa o último; sem cabeçalho (ou item que não pareça IP) usa o IP do socket; `0` ignora o cabeçalho. Se mudar a infraestrutura (outro proxy na frente, ou sem Cloudflare), ajuste o valor: ver o runbook. O IP puro não é gravado em tabelas de anti-spam (só HMAC); `sessoes.ip` guarda o IP para auditoria da sessão.

`DB_POOL_MAX` define o tamanho do pool de conexões do pg (inteiro de 1 a 100; padrão 10).

## Rotas já existentes (comportamento inalterado)

`/api/contribuidores`, `/api/votos` (agregado anônimo, tabela `votos_legado`), `/api/feedback`, `/api/comentarios`, `/api/links`, `/api/links/aprovados`, `/api/yt-stats` e `/api/admin/*` (token `Bearer`).

**Comentários** (fotos e vídeos): `GET /api/comentarios?id=<meme>` → `{ total, itens: [{ id, autor, texto, em, editado, gato, pode_apagar, pode_editar }] }`; 🔒 `POST` `{ id, texto }`; 🔒 `PATCH /api/comentarios/:id` `{ texto }` (só quem escreveu; marca `editado`, migração 106; não paga de novo); 🔒 `DELETE /api/comentarios/:id` (autor, moderação ou admin). `GET /api/comentarios/totais` → `{ totais: { <meme>: n } }`, só os memes com algum (números da linha do tempo).

**Sobe.Desce** (migração 009): `POST /api/eventos` `{id, tipo: "visita"|"clique"}` conta 1 por meme, IP (HMAC) e dia; `GET /api/sobedesce?tipo=visitados|clicados&periodo=hoje|sempre` devolve `{sobe, desce}` (hoje: compara com ontem; sempre: mais e menos acessados).

**Memepédia** (migração 010): `GET /api/memepedia[?id=]` (último texto aprovado de cada parte), `POST /api/memepedia` `{id, campo, texto, fonte?, autor}` entra como pendente; moderação em `GET /api/admin/memepedia` e `POST /api/admin/memepedia/:id {status}`. Campos: origem, porque, hoje, curiosidades ("usos" e "rede" saíram: textos antigos ficam no banco, mas não aparecem nem aceitam texto novo). Limites de uso por IP seguem em memória.

**Memepédia no painel** (aba "Memepédia" do `/seppzone/`, sem migração: usa `memepedia_edicoes`). Rotas sob `/api/mod/memepedia/*` com papel `moderador` ou `admin` lido do banco (o prefixo `/api/admin/*` exigiria admin). As que alteram dados exigem `X-CSRF` (sessão por cookie) e gravam em `log_auditoria`. O texto publicado de um campo continua sendo a **última edição aprovada** (`revisado_em` mais recente), então publicar, aprovar e restaurar só criam ou atualizam linhas: **nunca se apaga histórico**.

| Rota | Resposta |
|---|---|
| `GET /api/mod/memepedia/memes?busca=&filtro=&limite=&pagina=` | Memes `publicado` e `oculto` (não `removido`) por ano e título. `busca` até 60 caracteres (título ou id, sem curinga); `filtro` = `todos` \| `sem` (nenhum campo aprovado) \| `incompletos` (1 a 5 de 6) \| `completos` (6) \| `pendentes` (tem edição pendente); `limite` 1 a 100 (padrão 30). `{ total, pagina, limite, campos, resumo: { memes, sem_nenhum, incompletos, completos, campos_preenchidos, campos_total, pendentes }, itens: [{ id, titulo, ano, categoria, status, preenchidos, campos: [campos com texto aprovado], pendentes }] }`. O `resumo` é do acervo todo, não do filtro. `400` para parâmetro inválido |
| `GET /api/mod/memepedia/memes/:id` | `{ meme, limites: { texto_min: 10, texto_max: 2000, fonte_max: 300 }, campos: [{ campo, atual_id, atual, pendentes, historico }] }` com os 4 campos (`origem`, `porque`, `hoje`, `curiosidades`). `historico` = até 300 edições do meme (aprovadas, recusadas e pendentes), mais novas primeiro, com `id, texto, fonte, autor, status, criado_em, revisado_em`. **`ip_hash` nunca sai.** `404` se o meme não existe |
| `POST /api/mod/memepedia/memes/:id/campos/:campo` (`X-CSRF`) | Publica direto (como `/api/memepedia/direto`, mas liberado ao moderador). Corpo `{ texto, fonte? }`: texto de 10 a 2000 caracteres depois de limpar (controle vira espaço); `fonte` link `http(s)` de até 300 caracteres, **recusada com `422` se inválida** (o envio público a descarta em silêncio). Autor = apelido de quem publicou. `201 { ok, publicado, edicao_id }`; igual ao texto e fonte atuais = `200 { ok, sem_mudanca: true }` sem criar linha. `404` meme inexistente ou removido, ou campo fora da lista. Limite de 60 ações por 10 min por pessoa |
| `POST /api/mod/memepedia/edicoes/:id/decidir` (`X-CSRF`) | Corpo `{ status: "aprovado" \| "recusado" }`, **só em edição pendente** (`409` se já foi decidida, inclusive por outra pessoa ao mesmo tempo: o UPDATE é condicional ao status lido). Aprovar publica (vira o texto atual). Mesma função (`decidirEdicao`) da rota antiga `POST /api/admin/memepedia/:id`, que continua aceitando `pendente` para reabrir decisões (só admin/token) |
| `POST /api/mod/memepedia/edicoes/:id/restaurar` (`X-CSRF`) | Cria uma **nova** edição aprovada com o texto e a fonte de uma versão anterior (aprovada ou recusada). O crédito de autor fica com quem escreveu o texto original; quem restaurou e qual versão foi substituída ficam no log (`memepedia.restaurar`: `restaurado_de`, `substituiu`). `201 { ok, edicao_id, restaurado_de }`. `409` se a edição está pendente (aprove ou recuse), se já é a publicada ou se tem o mesmo texto da publicada |

Ações no log: `memepedia.direto` (com `origem: "painel"`), `memepedia.moderar` (`edicao_id`, `campo`, `de`, `para`) e `memepedia.restaurar`. Fora do escopo: apagar edição (não existe, por desenho: o histórico é permanente) e editar o texto de uma edição pendente (o moderador publica outra versão ou aprova a enviada).

**Equipe do site** (migração 019, tabela `equipe` pelo **ID do Discord**, que não muda; o apelido muda e pode ser pego por outro):
- Papel da equipe (`moderador`) aplicado **uma vez** (na migração para quem já tem conta, ou no 1º login). Só sobe quem está como `usuario`; depois, quem decide é o admin.
- `patente_fixa`: patente mostrada sem o XP (vale a maior entre a do XP e a fixa) em `/api/eu`, carteira, perfil e ranking; conta para `exigePatente`. Não dá XP nem moedas.
- `edita_direto` (ou papel moderador/admin): `POST /api/memepedia/direto` `{ id, campo, texto, fonte? }` e `POST /api/links/direto` `{ id, yt }` (🔒, `X-CSRF`) entram **publicados**, sem fila; autor = apelido da conta; `403` para os demais. O texto não dá XP; o link dá (abaixo). `GET /api/eu` devolve `edita_direto`.
- **Prêmio de quem põe direto:** meme no ar criado pelo painel ou pela chave MCP = 25 XP (`xp_ganho.meme_direto`) e as moedas de `envio_aprovado` (25), para quem criou; admin que manda pela fila ganha os mesmos 25 XP em vez de 50 (rascunho só paga ao publicar); link de vídeo posto ou trocado em meme de outra pessoa = o mesmo de `link_antigo`. Uma vez por pessoa e meme (`api/economia/equipe.js`). Os memes postos antes disso foram pagos pela migração 093, pelo log de auditoria, com teto de 1.000 XP por pessoa (os memes seguintes não têm teto). O texto direto na Memepédia não dá XP para ninguém.
- **Já foi rejeitado antes:** `POST /api/envios/conferir` (link) e `POST /api/envios/imagem` (imagem) devolvem `recusado: { motivo, trava, parecida, meu, em }` quando o mesmo post ou a mesma imagem já foi recusado. Com `trava`, `POST /api/envios` responde `409` com o mesmo objeto (menos para admin); sem, o envio segue e a moderação vê em `conferencia.recusado`. Os motivos prontos ficam em `api/lib/recusas.js`; o voto `rejeitado` manda `motivo_tipo` e, se quiser, `motivo` (o detalhe). **Tweets:** `POST /api/tweets/consultar` (link) e `POST /api/tweets/conferir` (`{ usuario, texto, data, print }`) respondem `ja`, `na_fila` ou `recusado`; com `parecido` (mesmo @ e texto, outra data), só avisa.
- **Meme de imagem com as outras versões:** `POST /api/envios` com `tipo: "imagem"` aceita `versoes` (até 20, na ordem): `[{ imagem, nome, credito_por?, largura?, altura? }]`, com `imagem` vinda de `POST /api/envios/imagem`. É um envio só na fila; aprovado, cada uma vira mais uma imagem do meme. Na fila, `PATCH /api/mod/fila/:id` com `versoes` (os caminhos das que ficam) só tira, não acrescenta.
- **Admin não entra na fila:** `POST /api/envios` de quem tem papel `admin` já publica o meme e responde `publicado: { meme_id, xp, moedas }` (log `envio.publicar`). `POST /api/envios/versoes` faz o mesmo.
- **Tweets** valem menos que memes: aprovado na fila = 25 XP e 13 moedas; de admin (pela fila ou direto em `POST /api/admin/tweets`) = 15 XP e 13 moedas. Chaves opcionais em `regras_economia`: `xp_ganho.tweet_aprovado`, `xp_ganho.tweet_admin` e `recompensa_moedas.tweet_aprovado`.

## Testes

`cd api && npm test` roda `node --test`. Testes que precisam de Postgres só rodam com um banco **descartável** (`TEST_DB_NAME` precisa conter `test` ou `descart`; cada arquivo usa um schema próprio):

```
docker run -d --name pgtest -e POSTGRES_USER=naosalvo -e POSTGRES_PASSWORD=t -e POSTGRES_DB=naosalvo_test -p 54329:5432 postgres:16-alpine
TEST_DB_PORT=54329 TEST_DB_PASSWORD=t TEST_DB_NAME=naosalvo_test npm test
```

Sem `TEST_DB_NAME` esses testes são pulados (é o caso do CI, que não tem Postgres).

## Retrospectiva do ano

Todas exigem login. Explicação completa em `docs/retrospectiva.md`.

- `POST /api/retrospectiva/conta` `{ tipo: "meme"|"verbete"|"tweet", ref }` → `{ contou }`. Só conta de 01/01/2027 em diante.
- `GET /api/retrospectiva` → `{ pronta: false, abre | faltam }` ou `{ pronta: true, ano, dados, avisada, vista, fechada, desde }`. `?previa=1` (só admin) → como está hoje, ou `{ exemplo: true }`.
- `POST /api/retrospectiva/marca` `{ oque: "aviso"|"vista"|"fechada" }`.
- `POST /api/retrospectiva/publicar` `{ ano, tela, visual }` → 201 com a publicação. `visual` só vale quando `tela` é `resumo`.

## Consulta de acessos por IP (segurança)

`POST /api/seguranca/ips`, **só pela rede interna do Docker** (requisição que passou pelo Traefik ou Cloudflare recebe 404). Fica desligada enquanto não houver o segredo `SEGURANCA_KEY_FILE` (ou `SEGURANCA_KEY`), com 32 caracteres ou mais.

```
Authorization: Bearer <chave>
{ "ips": ["203.0.113.10"], "janela_min": 30 }
```

Até 50 IPs; `janela_min` de 1 a 10080 (padrão 30). IPv6 é consultado pelo `/64`. A resposta traz, por IP, `requisicoes`, `limitadas` (429), `erros` (outros 4xx), `anonimas`, `primeiro_em`, `ultimo_em` e `contas` (`id`, `apelido`, `papel`, `criada_em`, `banida`, `requisicoes`). Cada consulta entra na auditoria, sem os IPs. Limite de 100 chamadas a cada 10 min.

Só contam as rotas `/api/*` (arquivos do site e o cache do Cloudflare não passam por aqui). A API grava o acumulado a cada 60 s, então os últimos segundos podem faltar. A conta só aparece quando a requisição precisou identificar o login.
