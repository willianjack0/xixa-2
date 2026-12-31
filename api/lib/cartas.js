// Id e número de uma carta nova (painel e MCP). Chame com a coleção já travada (SELECT ... FOR UPDATE).
/** numero = último da coleção + 1. id = "<colecao>-<n>", com n maior que o de qualquer carta que existe ou já existiu:
 *  depois que uma carta é apagada o número muda e o id não, e o id de uma apagada nunca volta
 *  (o razão de moedas e XP guarda o id dela). colecoes.proxima_carta guarda o menor n livre. */
export async function proximaCarta(cli, colecaoId) {
  const { rows: [r] } = await cli.query(
    `SELECT coalesce(max(c.numero), 0) + 1 AS numero, greatest(k.proxima_carta, coalesce(max(substring(c.id FROM '([0-9]+)$')::int), -1) + 1) AS n
       FROM colecoes k LEFT JOIN cartas c ON c.colecao_id = k.id WHERE k.id = $1 GROUP BY k.id`, [colecaoId]);
  return { id: `${colecaoId}-${r.n}`, numero: r.numero };
}
