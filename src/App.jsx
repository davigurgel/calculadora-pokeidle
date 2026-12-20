import { useMemo, useState } from 'react';
import { KEYS, compare, fmt, inv, parseFicha } from './calc.js';

const MAX = 8;
const empty = () => ({ text: '', tag: '' });
const WHERE = { pvp: 'no PvP (nível comprimido)', pve: 'na hunt (nível cheio)', igual: 'no mesmo nível' };

function Name({ d }) {
  return (
    <>
      {d.p.name}
      {d.p.shiny ? ' ✨' : ''}
      <span className="tg">{d.p.tag || `Pokemon ${d.p.n}`}</span>
    </>
  );
}

function Verdict({ data, bi, mode }) {
  if (data.length < 2) return null;
  const best = data[bi];
  const sec = data.filter((_, i) => i !== bi).sort((a, b) => b.sum - a.sum)[0];
  const gap = (best.sum / sec.sum - 1) * 100;
  const lead = KEYS.map((k) => ({ k, d: best.v[k] - sec.v[k] }));
  const win = lead.filter((x) => x.d > 0).sort((a, b) => b.d - a.d);
  const lose = lead.filter((x) => x.d < 0).sort((a, b) => a.d - b.d);
  return (
    <div className="verdict">
      <b>Melhor {WHERE[mode]}: <Name d={best} /></b>
      <p>
        {gap < 3 ? (
          <>Quase empate com <Name d={sec} />: a diferença na soma é de só {gap.toFixed(1).replace('.', ',')}%.</>
        ) : (
          <>Soma {fmt(best.sum)}, {gap.toFixed(0)}% acima de <Name d={sec} /> ({fmt(sec.sum)}).</>
        )}
      </p>
      {win.length > 0 && <p className="up">Ganha em {win.map((x) => `${x.k} (+${fmt(x.d)})`).join(', ')}.</p>}
      {lose.length > 0 && <p className="dn">Perde em {lose.map((x) => `${x.k} (${fmt(x.d)})`).join(', ')}.</p>}
      <p className="mut">
        O melhor é o de maior soma dos cinco stats que contam em combate. Em cada coluna, o maior valor aparece em
        destaque. A coluna Nv real mostra em que nível cada um dos outros o alcançaria.
      </p>
    </div>
  );
}

function Table({ data, bi, usePvp }) {
  const S1 = data[bi].sum;
  const rank = data.map((d) => d.sum).sort((a, b) => b - a);
  const top = Object.fromEntries(KEYS.map((k) => [k, Math.max(...data.map((d) => d.v[k]))]));
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            <th>Pos.</th><th>Pokemon</th><th>Nível</th>
            {KEYS.map((k) => <th key={k}>{k}</th>)}
            <th>Soma</th><th>vs melhor</th><th>Nv real para igualar o melhor</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d, i) => {
            const r = (d.sum / S1 - 1) * 100;
            const eReq = (S1 * 100) / d.s100;
            const conta = usePvp && Math.round(d.e) !== Math.round(d.baseL) ? ` (conta ${fmt(d.e)})` : '';
            return (
              <tr key={d.p.n} className={i === bi ? 'ref' : ''}>
                <td>{rank.indexOf(d.sum) + 1}º</td>
                <td><Name d={d} /></td>
                <td>Nv {fmt(d.baseL)}{conta}</td>
                {KEYS.map((k) => <td key={k} className={d.v[k] >= top[k] ? 'top' : ''}>{fmt(d.v[k])}</td>)}
                <td className="sum">{fmt(d.sum)}</td>
                <td>{i === bi ? '—' : <span className={r >= 0 ? 'up' : 'dn'}>{r >= 0 ? '+' : ''}{r.toFixed(0)}%</span>}</td>
                <td>{i === bi ? '—' : `Nv ${fmt(usePvp ? inv(eReq) : eReq)}`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [cards, setCards] = useState([empty(), empty(), empty()]);
  const [mode, setMode] = useState('pvp');
  const [lvl, setLvl] = useState(1000);
  const [comp, setComp] = useState(true);
  const T = +lvl || 0;
  const { data, bi, usePvp } = useMemo(() => compare(cards, mode, T, comp), [cards, mode, T, comp]);

  const set = (i, patch) => setCards((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const remove = (i) => setCards((cs) => (cs.length > 1 ? cs.filter((_, j) => j !== i) : [empty()]));

  return (
    <main>
      <h1>Calculadora PokeIdle</h1>
      <p className="sub">
        Cole a ficha de cada pokemon e compare os stats no mesmo nível, com o nível comprimido do PvP ou no nível real.
      </p>

      <div className="ctl">
        <label>Comparar em
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="pvp">Nível da ficha, PvP (comprimido)</option>
            <option value="pve">Nível da ficha, hunt (cheio)</option>
            <option value="igual">Todos no mesmo nível</option>
          </select>
        </label>
        {mode === 'igual' && (
          <>
            <label>Nível
              <input type="number" min="1" step="1" value={lvl} onChange={(e) => setLvl(e.target.value)} />
            </label>
            <label className="row">
              <input type="checkbox" checked={comp} onChange={(e) => setComp(e.target.checked)} /> Comprimir como no PvP
            </label>
          </>
        )}
      </div>

      <div id="cards">
        {cards.map((c, i) => {
          const p = c.text.trim() ? parseFicha(c.text) : null;
          return (
            <div className="card" key={i}>
              <div className="top">
                <b>Pokemon {i + 1}</b>
                <button type="button" className="x" aria-label="Remover" onClick={() => remove(i)}>×</button>
              </div>
              <input
                className="tag" type="text" maxLength={24} aria-label="Identificação"
                placeholder="Identificação (ex.: alt, nv 397, P3)"
                value={c.tag} onChange={(e) => set(i, { tag: e.target.value })}
              />
              <textarea
                rows={6} spellCheck={false}
                placeholder="Cole aqui a ficha do pokemon (botão Copiar p/ ChatGPT)"
                value={c.text} onChange={(e) => set(i, { text: e.target.value })}
              />
              <p className={p ? 'st ok' : 'st'}>
                {!c.text.trim()
                  ? 'Aguardando a ficha.'
                  : p
                    ? `${p.name}${p.shiny ? ' ✨' : ''}${c.tag.trim() ? ` (${c.tag.trim()})` : ''} · Nv ${fmt(p.L)}`
                    : 'Não achei o nível e os 6 stats. Cole a ficha inteira.'}
              </p>
            </div>
          );
        })}
      </div>
      {cards.length < MAX && (
        <button type="button" className="add" onClick={() => setCards((cs) => [...cs, empty()])}>
          Adicionar pokemon
        </button>
      )}

      {!data.length ? (
        <p className="hint">Cole ao menos uma ficha para ver os números.</p>
      ) : mode === 'igual' && T <= 0 ? (
        <p className="hint">Informe o nível de comparação.</p>
      ) : (
        <>
          <Verdict data={data} bi={bi} mode={mode} />
          <Table data={data} bi={bi} usePvp={usePvp} />
        </>
      )}

      <div className="notes">
        <p>Cada stat da ficha é proporcional ao nível, então a calculadora escala o stat pelo nível escolhido. Isso já inclui refino, shiny, potência e lendário.</p>
        <p>No PvP, o nível acima de 150 é comprimido. Usei a curva 150 × (nível ÷ 150)^0,45, que reproduz os valores da wiki (1.000 conta 352, 3.000 conta 578, 10.000 conta 993). É uma aproximação.</p>
        <p>A soma é de HP, ATK, DEF, SP.ATK e SP.DEF; o stat de SPD não entra em combate. Ela não considera tipos, golpes, alcance nem passivas.</p>
      </div>
    </main>
  );
}
