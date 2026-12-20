import styles from './Notes.module.css';

const Notes = () => (
  <div className={styles.notes}>
    <p>
      No jogo, stat = (base + 2 × IV) × nível/100 × qualidade^expoente × multiplicador. Como o stat é proporcional ao
      nível, a calculadora escala o stat da ficha pelo nível com que o pokemon luta. Isso já inclui qualidade, IV,
      refino, potência, shiny e lendário.
    </p>
    <p>
      Todas as arenas contam o nível inteiro até 150. Daí para cima: na hunt ele continua inteiro; no PvP Ranqueado,
      Ginásio e Mundial é comprimido por 150 × (nível ÷ 150)^0,45 (1.000 conta 352, e dobrar o nível rende +37%); na
      Guerra de Guilds comprime mais, por 150 × (nível ÷ 150)^0,2 (1.000 conta 219, e dobrar rende +15%); no Showdown
      trava em 150.
    </p>
    <p>
      O poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF; o stat de SPD não entra em combate. Ele não considera
      tipos, golpes, alcance nem passivas.
    </p>
  </div>
);

export default Notes;
