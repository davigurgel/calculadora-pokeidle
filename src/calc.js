export const KEYS = ['HP', 'ATK', 'DEF', 'SP.ATK', 'SP.DEF'];
const EXP = 0.45; // aproximação da tabela da wiki: 1.000 conta 352, 3.000 conta 578, 10.000 conta 993

export const eff = (L) => (L <= 150 ? L : 150 * Math.pow(L / 150, EXP));
export const inv = (e) => (e <= 150 ? e : 150 * Math.pow(e / 150, 1 / EXP));
export const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
const num = (s) => parseInt(String(s).replace(/[^\d]/g, ''), 10);

export function parseFicha(t) {
  const n = /N[ií]vel:\s*([\d.,]+)/i.exec(t);
  if (!n) return null;
  const L = num(n[1]);
  const st = {};
  const re = /\|\s*(HP|ATK|DEF|SP\.ATK|SP\.DEF|SPD)\s*\|\s*\d+\s*\|\s*\d+\s*\|\s*([\d.,]+)\s*\|/g;
  let m;
  while ((m = re.exec(t))) st[m[1]] = num(m[2]);
  if (!L || Object.keys(st).length < 6) return null;
  const sp = /Esp[eé]cie:\s*([^(\n]+)/i.exec(t);
  return { L, st, name: sp ? sp[1].trim() : 'Pokemon', shiny: /Shiny:\s*sim/i.test(t) };
}

// Os stats são proporcionais ao nível, então escalo o stat da ficha pelo nível escolhido.
export function compare(cards, mode, T, comp) {
  const usePvp = mode === 'pvp' || (mode === 'igual' && comp);
  const data = [];
  cards.forEach((c, i) => {
    const p = c.text.trim() ? parseFicha(c.text) : null;
    if (!p) return;
    const baseL = mode === 'igual' ? T : p.L;
    const e = mode === 'pvp' ? eff(p.L) : mode === 'pve' ? p.L : comp ? eff(T) : T;
    const v = {};
    let sum = 0;
    let s100 = 0;
    KEYS.forEach((k) => {
      v[k] = (p.st[k] * e) / p.L;
      sum += v[k];
      s100 += (p.st[k] / p.L) * 100;
    });
    data.push({ p: { ...p, tag: c.tag.trim(), n: i + 1 }, baseL, e, v, sum, s100 });
  });
  const bi = data.reduce((a, d, i) => (d.sum > data[a].sum ? i : a), 0);
  return { data, bi, usePvp };
}
