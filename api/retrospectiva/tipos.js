// Que tipo de memeiro a pessoa é. Cada tipo dá uma nota de 0 a 1 a partir do que ela fez no ano; vence a maior nota.
// Nos tipos por atividade, a nota é a posição dela entre todos (ser quem mais comenta vale mais do que comentar um pouco), com um mínimo para valer.
// Os textos ficam no site (retrospectiva.js, TIPOS): aqui só a escolha.
export const TIPOS = ['museu', 'tiktok', 'viajante', 'juiz', 'comentarios', 'garimpeiro', 'album', 'fliperama', 'memepedia', 'funcionario', 'camarote', 'recem'];
const MINIMO = { juiz: ['votos', 30], comentarios: ['comentarios', 12], garimpeiro: ['envios', 2], album: ['figurinhas', 50], fliperama: ['jogos', 20], memepedia: ['verbetes', 20], funcionario: ['sequencia', 20] };
const somaAnos = (anos, f) => Object.entries(anos).reduce((t, [a, n]) => t + (f(Number(a)) ? n : 0), 0);

/** posicao(campo, valor) = fração das pessoas com menos do que ela (0 a 1). */
export function escolherTipo(p, posicao) {
  const total = somaAnos(p.anos, () => true) || 1, n = {};
  const antigos = somaAnos(p.anos, (a) => a <= 2012) / total, novos = somaAnos(p.anos, (a) => a >= 2019) / total, quantos = Object.keys(p.anos).length;
  if (p.dias_de_casa != null && p.dias_de_casa <= 45) n.recem = 0.93;
  for (const [t, [campo, min]] of Object.entries(MINIMO)) if (p[campo] >= min) n[t] = 0.35 + 0.65 * posicao(campo, p[campo]);
  if (antigos >= 0.6) n.museu = 0.55 + 0.4 * antigos;
  if (novos >= 0.5) n.tiktok = 0.55 + 0.42 * novos;
  if (quantos >= 18) n.viajante = Math.min(0.95, 0.7 + (quantos - 18) * 0.035);
  if (p.memes >= 40 && p.votos + p.comentarios <= 3) n.camarote = 0.9;
  const L = Object.entries(n).sort((a, b) => b[1] - a[1] || TIPOS.indexOf(a[0]) - TIPOS.indexOf(b[0]));
  if (L.length) return L[0][0];
  if (p.votos + p.comentarios === 0) return 'camarote';
  return novos > antigos ? 'tiktok' : quantos >= 10 ? 'viajante' : 'museu';
}
