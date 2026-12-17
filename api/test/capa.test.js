// /api/capa: miniatura dos vídeos do TikTok, X e Instagram (só imagem dos servidores das redes). Sem rede: fetch falso.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { capaDaRede, usarBuscaCapa, limparCacheCapa } from '../routes/capa.js';

const resp = (corpo, ok = true) => ({ ok, json: async () => corpo, text: async () => (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) });
beforeEach(() => limparCacheCapa());

test('TikTok (oEmbed), X (mídia do post) e Instagram (página de incorporação)', async () => {
  const pedidos = [];
  usarBuscaCapa(async (u) => {
    pedidos.push(u);
    if (u.startsWith('https://www.tiktok.com/oembed')) return resp({ thumbnail_url: 'https://p16-sign.tiktokcdn-us.com/obj/capa.jpeg?x=1' });
    if (u.startsWith('https://cdn.syndication.twimg.com/')) return resp({ mediaDetails: [{ media_url_https: 'https://pbs.twimg.com/ext_tw_video_thumb/1/pu/img/a.jpg' }] });
    if (u.includes('instagram.com/reel/ABCDE12/embed')) return resp('<div><img class="EmbeddedMediaImage" alt="" src="https://scontent.cdninstagram.com/v/t51/a.jpg?x=1&amp;y=2"></div>');
    return resp({}, false);
  });
  assert.equal(await capaDaRede('https://www.tiktok.com/@fulano/video/1234567890123'), 'https://p16-sign.tiktokcdn-us.com/obj/capa.jpeg?x=1');
  assert.equal(await capaDaRede('https://x.com/fulano/status/1234567890'), 'https://pbs.twimg.com/ext_tw_video_thumb/1/pu/img/a.jpg');
  assert.equal(await capaDaRede('https://www.instagram.com/reels/ABCDE12/'), 'https://scontent.cdninstagram.com/v/t51/a.jpg?x=1&y=2');
  // cache: não pede de novo
  const n = pedidos.length; await capaDaRede('https://x.com/fulano/status/1234567890'); assert.equal(pedidos.length, n);
});

test('link que não é das redes ou capa de outro domínio: sem capa', async () => {
  usarBuscaCapa(async () => resp({ thumbnail_url: 'https://malicioso.com/x.jpg' }));
  assert.equal(await capaDaRede('https://www.tiktok.com/@fulano/video/1234567890123'), null);
  assert.equal(await capaDaRede('https://exemplo.com/video'), null);
  usarBuscaCapa(async () => { throw new Error('sem rede'); });
  assert.equal(await capaDaRede('https://x.com/a/status/99999'), null);
});

test('TikTok: oEmbed sem thumbnail_url (mudança do TikTok) → capa tirada da página do vídeo', async () => {
  const pedidos = [];
  usarBuscaCapa(async (u, o) => {
    pedidos.push([u, o && o.headers && o.headers['user-agent']]);
    if (u.startsWith('https://www.tiktok.com/oembed')) return resp({ version: '1.0', type: 'video', provider_name: 'TikTok' });
    if (u === 'https://www.tiktok.com/@fulano/video/1234567890123') return resp('<script>{"video":{"id":"1","cover":"https:\\u002F\\u002Fp16-common-sign.tiktokcdn-us.com\\u002Ftos\\u002Fcapa~tplv.image?dr=1\\u0026x-expires=9","originCover":"x"}}</script>');
    return resp({}, false);
  });
  assert.equal(await capaDaRede('https://www.tiktok.com/@fulano/video/1234567890123?is_from_webapp=1'), 'https://p16-common-sign.tiktokcdn-us.com/tos/capa~tplv.image?dr=1&x-expires=9');
  assert.match(pedidos[1][1], /Chrome/, 'página pedida como navegador comum');
  // página sem capa (ou de outro domínio): sem capa
  limparCacheCapa();
  usarBuscaCapa(async (u) => u.includes('oembed') ? resp({}) : resp('{"cover":"https://malicioso.com/a.jpg"}'));
  assert.equal(await capaDaRede('https://www.tiktok.com/@fulano/video/1234567890123'), null);
});
