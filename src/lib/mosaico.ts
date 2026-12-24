// Formas dos mosaicos, com as medidas exatas do Figma: x, y, largura, altura, cor e raios (sup.esq/sup.dir/inf.dir/inf.esq).
export type Cor = 'n' | 'd' | 'w' | 't' | 'y' | 'r' | 'g';
export type Parte = [number, number, number, number, Cor, string?];
export type Celula = [Cor, string];

export const TOM: Record<Cor, string> = { n: 'm-navy', d: 'm-deep', w: 'm-white', t: 'm-teal', y: 'm-yellow', r: 'm-red', g: 'm-gray' };

export function forma([x, y, w, h, cor, raios = '0']: Parte) {
  let r = raios.split('/').map(Number);
  if (r.length === 1) r = [r[0], r[0], r[0], r[0]];
  r = r.map((v) => Math.min(v, w, h));
  // reduz raios que somados passam do lado (mesma regra do CSS)
  let f = 1;
  for (const [a, b, lado] of [[0, 1, w], [3, 2, w], [0, 3, h], [1, 2, h]]) {
    if (r[a] + r[b] > lado) f = Math.min(f, lado / (r[a] + r[b]));
  }
  const [tl, tr, br, bl] = r.map((v) => Math.round(v * f * 100) / 100);
  const d =
    `M${x + tl} ${y}H${x + w - tr}` + (tr ? `A${tr} ${tr} 0 0 1 ${x + w} ${y + tr}` : '') +
    `V${y + h - br}` + (br ? `A${br} ${br} 0 0 1 ${x + w - br} ${y + h}` : '') +
    `H${x + bl}` + (bl ? `A${bl} ${bl} 0 0 1 ${x} ${y + h - bl}` : '') +
    `V${y + tl}` + (tl ? `A${tl} ${tl} 0 0 1 ${x + tl} ${y}` : '') + 'Z';
  return { classe: TOM[cor], d };
}

export const linha = (lado: number, celulas: Celula[]) => ({
  largura: lado * celulas.length, altura: lado,
  partes: celulas.map(([c, r], i): Parte => [i * lado, 0, lado, lado, c, r]),
});
export const coluna = (lado: number, celulas: Celula[]) => ({
  largura: lado, altura: lado * celulas.length,
  partes: celulas.map(([c, r], i): Parte => [0, i * lado, lado, lado, c, r]),
});
export const canto = (cor: Cor, raios: string) => ({ largura: 96, altura: 96, partes: [[0, 0, 96, 96, cor, raios]] as Parte[] });

export const ATALHOS: Celula[][] = [
  [['n', '0/0/0/104'], ['w', '0/52/52/0'], ['d', '0']],
  [['n', '0/0/52/52'], ['w', '104/0/0/0'], ['r', '52']],
  [['y', '0/104/0/0'], ['n', '0'], ['w', '52/0/0/52']],
  [['t', '0/52/52/0'], ['g', '0/0/104/0'], ['y', '52']],
];
