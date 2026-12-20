# Calculadora PokeIdle

Ferramentas para jogadores do [PokeIdle](https://pokeidle.io), o MMO idle de pokemon jogado em [pokeidle.io](https://pokeidle.io), em duas abas.

> Existe outro jogo com o mesmo nome, em outro site. Esta calculadora é só para o de [pokeidle.io](https://pokeidle.io): as fórmulas e os números dela não valem para o outro.

## Comparar pokemon

Cole a ficha de cada pokemon (botão **Copiar p/ ChatGPT** da ficha no jogo) e veja qual é o melhor e em quê.

- **Onde vai lutar:** cada lugar do jogo tem a sua régua de nível. Todas contam o nível inteiro até 150; acima disso:

  | Arena | Acima do 150 | Exemplo |
  | --- | --- | --- |
  | Hunt | inteiro | — |
  | PvP Ranqueado, Ginásio e Mundial | comprimido, expoente 0,45 | Nv 1.000 luta como 352 |
  | Guerra de Guilds | comprime mais, expoente 0,2 | Nv 1.000 luta como 219 |
  | Showdown | trava em 150 | Nv 1.000 luta como 150 |

- **Nível usado:** o de cada ficha ou um nível igual para todos.
- **Resultado:**
  - o vencedor e a diferença para o 2º colocado;
  - um ranking com uma barra do poder total, as etiquetas dos stats em que cada um é o melhor e o nível em que cada um empataria com o 1º;
  - uma tabela com os stats lado a lado, em que ★ marca o maior valor de cada coluna.

O poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF. O SPD fica de fora, porque não entra em combate. A comparação não considera tipos, golpes, alcance nem passivas.

## Calcular XP

Veja quanto XP falta até um nível e quanto tempo leva no seu ritmo de agora.

- **Entradas:**
  - quem vai subir (treinador ou pokemon);
  - nível atual e XP já feito dentro dele;
  - nível desejado;
  - XP por hora (do painel **Sessão** do jogo);
  - os bônus que já estão ligados.
- **Resultado:** o tempo até o nível desejado, o XP que falta, quanto falta para o próximo nível e a tabela **"E se eu ligar mais um bônus?"**.
- **Bônus:** eles se multiplicam, como no jogo. O XP Boost vale só para o treinador e o XP Boost Pokemon só para o pokemon.
- **Boost dos Atrasados:** é calculado por trechos, ×500 até o nível 3.000 e ×10 até o nível-alvo.

O tempo supõe que o XP por hora fica igual até o fim. Como ele sobe quando você troca para hunts mais altas, o tempo real tende a ser menor.

## Desenvolvimento

    npm install
    npm run dev        # servidor local
    npm test           # testes (Vitest)
    npm run typecheck  # checagem de tipos (TypeScript)
    npm run build      # build de produção em dist/

### Estrutura

    src/
    ├── index.tsx        # título, abas e a aba ativa (guardada na URL: #comparar, #xp)
    ├── global.css       # cores, modo escuro e base dos campos
    ├── components/      # um componente por pasta, cada um com o seu .module.css
    └── utils/
        ├── types.ts     # tipos compartilhados
        ├── utils.ts     # leitura da ficha, réguas de nível e comparação
        ├── xp.ts        # curva de XP, bônus e tempo
        └── *.test.ts    # testes

As regras do jogo (fórmulas, réguas de nível e curva de XP) seguem a wiki do PokeIdle de [pokeidle.io](https://pokeidle.io). Os testes conferem os números dessa wiki.
