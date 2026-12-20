import styles from './Notes.module.css';

const Notes = () => (
  <div className={styles.notes}>
    <p>Cada stat da ficha é proporcional ao nível, então a calculadora escala o stat pelo nível escolhido. Isso já inclui refino, shiny, potência e lendário.</p>
    <p>No PvP, o nível acima de 150 é comprimido. Usei a curva 150 × (nível ÷ 150)^0,45, que reproduz os valores da wiki (1.000 conta 352, 3.000 conta 578, 10.000 conta 993). É uma aproximação.</p>
    <p>A soma é de HP, ATK, DEF, SP.ATK e SP.DEF; o stat de SPD não entra em combate. Ela não considera tipos, golpes, alcance nem passivas.</p>
  </div>
);

export default Notes;
