import styles from './TeamNotes.module.css';

const TeamNotes = () => (
  <div className={styles.notes}>
    <p>
      A lista fica salva neste navegador (localStorage). Ela não vai para a sua conta do jogo nem para outros
      aparelhos.
    </p>
    <p>
      As imagens dos pokemon vêm do projeto PokeAPI, pelo número da Pokédex da ficha. Variantes de Outland não têm
      imagem lá e aparecem com um "?".
    </p>
    <p>
      O poder é o ⚔ da ficha. Como ⚔ = nível × 10 × score, ele cresce com o nível e segue a régua de cada arena. Ficha
      sem ⚔ usa a soma de HP, ATK, DEF, SP.ATK e SP.DEF. Z-Move e AoE desempatam poderes iguais.
    </p>
    <p>
      Na hunt só o pokemon ativo luta, então o site aponta um único caçador. A wiki diz que o TM AoE acerta tudo
      numa área 11×11 e que o golpe em área limpa um bando, por isso quem tem AoE pontua o ⚔ vezes o número de
      selvagens por bando. A wiki não diz o tamanho do bando: o padrão é 5 e você ajusta no campo. A composição não
      vale na hunt.
    </p>
    <p>
      O alcance segue a regra do tabuleiro do PvP: folga = SP.ATK − o maior entre ATK e HP, pelos stats base da
      espécie. Folga zero ou negativa é corpo a corpo; de 1 a 24, 2 casas; de 25 a 49, 3; 50 ou mais, 4.
    </p>
    <p>
      A função sugerida é Carry para quem ataca à distância. No corpo a corpo, é Tank quem defende mais do que bate
      (média de HP, DEF e SP.DEF acima do maior ataque) e Bruiser quem bate mais. Você pode trocar a função de
      qualquer pokemon.
    </p>
    <p>
      No Showdown não entram shiny, P5, lendário e mítico, variante de Outland, nem pokemon com Z-Move ou TM AoE. A
      ficha não diz se o pokemon é lendário, então esse caso não é filtrado.
    </p>
  </div>
);

export default TeamNotes;
