# Calculadora PokeIdle

**Português** · [English](README.en.md) · [Español](README.es.md)

Ferramentas para jogadores do [PokeIdle](https://pokeidle.io/?ref=82DYDX7), o MMO idle de pokemon jogado em [pokeidle.io](https://pokeidle.io/?ref=82DYDX7), em quatro abas.

## Idiomas

O site está em **português**, **inglês** e **espanhol**. O seletor com a bandeira, no canto do cabeçalho, troca o idioma na hora, e a escolha fica salva no navegador. Na primeira visita, o site usa o idioma do navegador (ou português, se não for nenhum dos três). Os números seguem o padrão de cada idioma (1.273 / 1,273).

A ficha pode ser colada em qualquer um dos três idiomas: o site lê a ficha copiada com o jogo em português, inglês ou espanhol.

## Tema

O switch **Modo escuro**, no cabeçalho, alterna entre o tema claro e o escuro, e a escolha fica salva no navegador. Enquanto você não escolhe, o site segue o tema do sistema, inclusive se ele mudar com a página aberta.

## Compartilhar

O botão **Compartilhar**, no cabeçalho, manda o link da home no idioma aberto. No celular ele abre a janela de compartilhar do sistema; no computador, copia o link. Colado no WhatsApp, no Discord ou numa rede social, o link vira uma prévia com imagem, título e descrição nesse idioma.

Cada idioma tem o seu endereço: `/` em português, `/en/` em inglês e `/es/` em espanhol. Quem abre um deles vê o site naquele idioma, e trocar o idioma no seletor troca o endereço junto. O build gera uma página por idioma, porque os robôs que montam a prévia não rodam JavaScript.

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

## Montar time

Cadastre os seus pokemon pelo botão **Adicionar pokemon**, que abre uma janela para colar a ficha. A lista fica salva neste navegador.

- **Lista:** cada pokemon aparece com o sprite em pixel art e o alcance ao lado do nome (ex.: "Gengar - 4🏹").
- **Remover e desfazer:** a lixeira pede confirmação, e depois um aviso deixa desfazer por alguns segundos.
- **Planilha:** **Exportar planilha** baixa a lista e as configurações num arquivo .xlsx (abre no Excel e no Google Sheets). **Importar planilha** carrega esse arquivo de volta, por exemplo em outro navegador ou depois de limpar os dados do site. Se já houver uma lista, o site pergunta se é para substituí-la ou juntar as fichas novas (as repetidas ficam de fora). O aviso depois da importação também deixa desfazer. Não edite a coluna da ficha: é dela que o site tira o pokemon.
- **Quanto vale:** com vendas carregadas na aba Mercado, cada pokemon da lista mostra um "Vale ~24M Coins" (shiny, em Gemas), pela mediana das vendas parecidas.
- **Edição sem colar de novo:** em cada pokemon dá para mudar o nível, a função, a identificação, o Z-Move e o TM AoE.
- **Composição:** você escolhe quantas vagas de Tank, Bruiser e Carry o time tem; o que sobra até 5 são vagas livres. Há um padrão (1 Tank, 2 Bruisers, 2 Carries) e o atalho **Só os 5 mais fortes**. Se faltar pokemon de uma função, a vaga vai para o mais forte que sobrou, com um ícone ⓘ que explica o motivo.
- **Função sugerida:** Carry para quem ataca à distância (alcance do tabuleiro do PvP, pelos stats base). No corpo a corpo, Tank para quem defende mais do que bate e Bruiser para quem bate mais.
- **⚔ (valor estimado):** é o ⚔ da ficha (o do ranking "Pokemon Forte"), convertido pela régua de nível da arena escolhida. Serve para comparar os seus pokemon entre si: não é o Poder no PvP nem o Poder no PvE do card do jogo, que usam outra conta, que a wiki não publica. Z-Move e AoE desempatam.
- **Para quem está fora do time:** o site diz o nível que ele precisa para entrar e quem sai no lugar dele.
- **Showdown:** quem a regra do torneio proíbe (shiny, P5, variante de Outland, Z-Move ou TM AoE) fica de fora, com o motivo.
- **Hunt:** só o pokemon ativo luta, então o site aponta um único melhor caçador, sem composição. Quem tem TM AoE limpa o bando de uma vez, por isso o ⚔ dele conta multiplicado pelo número de selvagens por bando (campo editável, padrão 5, porque a wiki não diz o tamanho). Os outros veem o nível que precisam para virar o melhor da hunt.
- **Posicionamento:** no PvP, no Ginásio, no Mundial e no Showdown, o site desenha a sua metade do tabuleiro (as 30 casas: 6, 8, 8, 4 e 4) com uma casa para cada um do time, e explica o motivo. Todo pokemon ataca o inimigo mais perto, então quem fica mais à frente apanha primeiro: na frente, no centro, vai quem mais aguenta (HP × defesa, no nível com que luta). O corpo a corpo que aguenta bem menos fica na diagonal atrás dele, fora do primeiro alvo mas a uma casa da briga, e cada atirador vai na fileira de onde o alcance chega à frente do inimigo. Não leva em conta o time do adversário, os tipos nem as passivas.
- **Montar no tabuleiro:** o botão da seção Posicionamento abre o tabuleiro com a sua lista inteira para você montar do seu jeito: arraste cada pokemon para uma casa (até 5; soltar em cima de outro troca os dois, arrastar de volta para a lista tira) ou, no celular, toque no pokemon e depois na casa. Duplo clique tira do tabuleiro quem está nele e põe quem está fora na melhor casa livre, conforme quem já está lá (com o tabuleiro vazio, pela casa que os atributos dele pedem). Cada um recebe uma avaliação (boa, dá para melhorar ou ruim) com os prós e contras da casa, pelas mesmas regras da sugestão, e o site diz quem vai ser o primeiro alvo. A montagem fica salva neste navegador; **Usar a sugestão** e **Limpar** recomeçam.

As imagens dos pokemon vêm do projeto [PokeAPI](https://github.com/PokeAPI/sprites), pelo número da Pokédex da ficha (na versão shiny quando o pokemon é shiny). Variantes de Outland não têm imagem lá e aparecem com um "?".

## Mercado

Quanto vale um pokemon, pelas vendas de verdade da Tabela de preços do jogo: para pôr preço no seu e para saber se um anúncio está barato.

- **Vendas:** no jogo, o botão **Exportar planilha** da Tabela de preços baixa um .csv com até 5.000 vendas (sem filtro, cobre poucas horas; buscar uma espécie antes traz mais história dela). Carregue um ou vários arquivos, pelo botão ou arrastando: as vendas repetidas entram uma vez só, e fica salvo neste navegador o que está nos últimos 30 dias. A aba **Fragmentos** da mesma tabela dá o preço do Fragmento de Z-Move e da AoE TM Disk Piece.
- **Limpeza:** ficam de fora as trocas entre contas da mesma pessoa (vendedor e comprador com o mesmo começo de nick, ou um nick dentro do outro) e as vendas em Coins abaixo de 1M, que são ouro passado de mão, não preço.
- **Nicks:** servem só para achar essas trocas, no próprio navegador, e são descartados na leitura. Não são guardados nem enviados.
- **Avaliar:** cole a ficha e veja, em Coins e em Gemas, o preço provável, a faixa onde ficou a metade delas (de 25% a 75%) e quanto você recebe depois da comissão (15% em Coins; em Gemas, 13% até 500, 10% até 5.000 e 7,5% acima, por faixa), com o valor do saque em dólar. Com o preço de um anúncio (ex.: 24M, 1,5B), o site diz se está barato, no preço ou caro.
- **Preço:** toda venda do mesmo mercado (Coins, Gemas ou shiny) entra na conta, em três passos.
  - **Curva do mercado:** quanto o mercado paga por nota, nível e potência, ajustada em todas as vendas. A nota já resume os stats de nascimento (IV, qualidade, potência e shiny); o nível conta à parte, com peso extra acima do Nv 150.
  - **Vendas pesadas:** de cada venda entra só o quanto ela saiu acima ou abaixo da curva, com um peso. A mesma espécie pesa tudo, a mesma família (cadeia evolutiva, com Outland e Mega à parte) metade, e as outras espécies quase nada. Pesam mais as de nota e nível parecidos, da mesma potência e as mais recentes (venda de uma semana atrás vale metade). O preço é a mediana ponderada, e a faixa provável são os quartis; com poucas vendas pesando, a faixa se aproxima da largura típica do mercado.
  - **Correção de tendência:** cada venda dos últimos 7 dias é precificada só com as anteriores, e o erro mediano é descontado.
  - Quando nenhuma venda da espécie ou da família tem nota e nível perto, o site avisa que o preço é mais incerto. Com menos de 20 vendas no mercado, vale a mediana da espécie.
- **Z-Move e AoE:** cada TM da ficha soma 10 fragmentos pelo preço mediano do fragmento na mesma moeda (10 peças fazem um TM). Sem venda do fragmento naquela moeda, o site avisa. As vendas da Tabela de preços não dizem quem tinha TM.
- **Gemas sem shiny:** os preços variam muito para o mesmo pokemon, então o site avisa que o valor é só referência.
- **Piso em Gemas:** muita gente vende pokemon comum por até 5 Gemas. Essas vendas são contadas à parte, para não derrubar o preço de quem vende de verdade.
- **Outland:** as variantes de Outland valem bem menos que a forma normal e são reconhecidas pelo nome (Ancient Pupitar, Furious Gyarados…). Um nome com cara de Outland que o site não conhece gera um aviso.

## Desenvolvimento

    npm install
    npm run dev        # servidor local
    npm test           # testes (Vitest)
    npm run typecheck  # checagem de tipos (TypeScript)
    npm run build      # build de produção em dist/

### Estrutura

    public/              # favicon, ícones da tela inicial, manifesto e a imagem da prévia do link (og-image.png)
    src/
    ├── index.tsx        # título, abas e a aba ativa (guardada na URL: #comparar, #xp, #time, #mercado)
    ├── styles/
    │   ├── index.css    # junta os estilos globais, na ordem
    │   ├── tokens.css   # o que não muda com o tema (fonte, cantos, tempos) e a lista das variáveis de cor
    │   ├── themes/      # um arquivo por tema: light.css e dark.css
    │   └── base.css     # base da página e dos campos, só com as variáveis
    ├── hooks/
    │   ├── useTheme.ts  # tema ativo: escolha salva ou o do sistema
    │   └── useMarketData.ts # vendas do mercado, as mesmas na aba Mercado e no Montar time
    ├── components/      # um componente por pasta, cada um com o seu .module.css
    ├── i18n/
    │   ├── i18n.ts      # configuração do i18next: idiomas, detecção e formato dos números
    │   ├── locales/     # textos de cada idioma: pt_BR.json, en_US.json e es_ES.json
    │   └── *.test.ts(x) # os três idiomas têm as mesmas chaves, e nenhuma tela fica sem tradução
    └── utils/
        ├── types.ts     # tipos compartilhados
        ├── utils.ts     # leitura da ficha, réguas de nível e comparação
        ├── xp.ts        # curva de XP, bônus e tempo
        ├── team.ts      # funções, alcance, poder e montagem do time
        ├── storage.ts   # lista de pokemon salva no navegador
        ├── spreadsheet.ts # exportar e importar a lista em planilha .xlsx
        ├── positioning.ts # tabuleiro do PvP e onde cada um do time fica
        ├── board.ts     # montagem livre no tabuleiro: mover, avaliar e salvar
        ├── language.ts  # idiomas do site, o endereço de cada um e a escolha do idioma do navegador
        ├── meta.ts      # título, descrição e prévia do link de cada idioma (o vite.config.ts gera en/ e es/)
        ├── theme.ts     # temas do site, escolha salva e o tema do sistema
        ├── market.ts    # .csv da Tabela de preços (pokemon e fragmentos), Outland e limpeza
        ├── family.ts    # família de preço: cadeia evolutiva, com Outland e Mega à parte
        ├── evolutionChains.ts # cadeia evolutiva de cada espécie (do PokeAPI)
        ├── pricing.ts   # preço: curva do mercado, vendas pesadas, correção de tendência e o valor dos TMs
        ├── marketStorage.ts # vendas e fragmentos salvos no navegador, sem os nicks
        ├── commission.ts # comissão do Mercado e o valor do saque das Gemas
        ├── share.ts     # link da home no idioma aberto e o caminho: janela do sistema ou copiar
        └── *.test.ts    # testes

As regras do jogo (fórmulas, réguas de nível e curva de XP) seguem a wiki do PokeIdle de [pokeidle.io](https://pokeidle.io/?ref=82DYDX7). Os testes conferem os números dessa wiki. Os nomes do jogo em cada idioma (Late Joiner Boost, Boost de los Rezagados…) também vêm da wiki daquele idioma.

### Temas

Os componentes não usam cor fixa: só as variáveis de `src/styles/tokens.css` (`--background`, `--panel`, `--ink`, `--accent`…). Cada tema define todas elas com o seletor `:root[data-theme="<id>"]`, e o site põe o `data-theme` no `<html>`. Para criar um tema:

1. Copie `src/styles/themes/dark.css` (ou `light.css`) para `src/styles/themes/<id>.css`, troque o seletor e as cores.
2. Importe o arquivo em `src/styles/index.css`.
3. Adicione `{ id: '<id>', scheme: 'light' | 'dark' }` em `THEMES`, em `src/utils/theme.ts`, e o id na lista `themes` do script do `index.html` (o `npm test` confere que os dois batem).

O switch alterna entre o claro e o escuro padrão de `SCHEME_THEMES`. Com mais de um tema do mesmo esquema, troque o switch por um seletor.

### Textos e traduções

Todo texto da tela fica em `src/i18n/locales`. Para mudar ou adicionar um texto, edite os três arquivos com a mesma chave: o `npm run typecheck` acusa chave que não existe, e o `npm test` acusa chave, variável ou forma de plural que falte em algum idioma.

Este README também existe em [inglês](README.en.md) e [espanhol](README.es.md): ao mudar um, atualize os outros dois.
