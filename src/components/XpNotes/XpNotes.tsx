import styles from './XpNotes.module.css';

const XpNotes = () => (
  <div className={styles.notes}>
    <p>
      A curva é a da wiki: XP total para chegar ao nível L = arred(50/3 × (L³ − 6L² + 17L − 12)). Ela não tem teto, e
      cada nível custa mais que o anterior.
    </p>
    <p>
      O tempo supõe que o seu XP por hora fica igual até o fim. Na prática ele sobe quando você troca para hunts mais
      altas, então o tempo real tende a ser menor.
    </p>
    <p>
      Os bônus se multiplicam, não se somam: VIP + XP Boost dá 2,25×. O XP Boost vale só no treinador e o XP Boost
      Pokemon só no pokemon. O Boost dos Atrasados é ×500 até o Nv 3.000 e ×10 daí até o alvo (o nível do 1.000º do
      ranking, que muda todo dia).
    </p>
    <p>
      Um pokemon só entra em campo se estiver no máximo 5 níveis acima do treinador. Desmaiar contra selvagens custa 10%
      do XP do nível atual do treinador (com o Boost dos Atrasados, não custa nada).
    </p>
  </div>
);

export default XpNotes;
