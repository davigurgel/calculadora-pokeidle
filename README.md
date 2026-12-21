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
- **Ficha lida:** cada card mostra a imagem do pokemon e os tipos dele em etiquetas coloridas.
- **Limpar:** apaga as fichas e volta a aba ao início, com **Desfazer** no aviso.
- **Resultado:**
  - o vencedor e a diferença para o 2º colocado;
  - um ranking com uma barra do poder total, as etiquetas dos stats em que cada um é o melhor e o nível em que cada um empataria com o 1º;
  - uma tabela com os stats lado a lado, em que ★ marca o maior valor de cada coluna.

O poder total é a soma de HP, ATK, DEF, SP.ATK e SP.DEF. O SPD fica de fora, porque não entra em combate. A comparação não considera tipos, golpes, alcance nem passivas.

## Calcular XP

Veja quanto XP falta até um nível e quanto tempo leva no seu ritmo de agora.

- **Entradas:**
  - quem vai subir (treinador ou pokemon);
  - nível atual e o progresso dentro dele, em % (como o jogo mostra) ou em XP;
  - nível desejado;
  - XP por hora (do painel **Sessão** do jogo);
  - os bônus que já estão ligados.
- **Resultado:** o tempo até o nível desejado, o XP que falta, quanto falta para o próximo nível e a tabela **"E se eu ligar mais um bônus?"**.
- **Bônus:** eles se multiplicam, como no jogo. Com algum bônus marcado, o site mostra o seu XP por hora sem eles. O XP Boost vale só para o treinador e o XP Boost Pokemon só para o pokemon.
- **Boost dos Atrasados:** é calculado por trechos, ×500 até o nível 3.000 e ×10 até o nível-alvo.

O tempo supõe que o XP por hora fica igual até o fim. Como ele sobe quando você troca para hunts mais altas, o tempo real tende a ser menor.

## Montar time

Cadastre os seus pokemon pelo botão **Adicionar pokemon**, que abre uma janela para colar a ficha. A lista fica salva neste navegador.

- **Lista:** cada pokemon aparece com o sprite em pixel art e o alcance ao lado do nome (ex.: "Gengar - 4🏹").
- **Tipos:** cada card mostra os tipos do pokemon em etiquetas coloridas, e o acordeão **Tipos: forças e fraquezas** abre a tabela de tipos da wiki para ele: de quem leva mais dano (×2 ou ×4), a que resiste (×0,5 ou ×0,25), a que é imune, e contra quem os golpes dos tipos dele são fortes (×2) ou fracos (×0,5 ou nada). Na hunt esses efeitos aumentam (×2 vira ×2,5).
- **Remover e desfazer:** a lixeira pede confirmação, e depois um aviso deixa desfazer por alguns segundos.
- **Planilha:** **Exportar planilha** baixa a lista e as configurações num arquivo .xlsx (abre no Excel e no Google Sheets). **Importar planilha** carrega esse arquivo de volta, por exemplo em outro navegador ou depois de limpar os dados do site. Se já houver uma lista, o site pergunta se é para substituí-la ou juntar as fichas novas (as repetidas ficam de fora). O aviso depois da importação também deixa desfazer. Não edite a coluna da ficha: é dela que o site tira o pokemon.
- **Edição sem colar de novo:** em cada pokemon dá para mudar o nível, a função, a identificação, o Z-Move e o TM AoE.
- **Composição:** você escolhe quantas vagas de Tank, Bruiser e Carry o time tem; o que sobra até 5 são vagas livres. Há um padrão (1 Tank, 2 Bruisers, 2 Carries) e o atalho **Só os 5 mais fortes**. Se faltar pokemon de uma função, a vaga vai para o mais forte que sobrou, com um ícone ⓘ que explica o motivo.
- **Função sugerida:** Carry para quem ataca à distância (alcance do tabuleiro do PvP, pelos stats base). No corpo a corpo, Tank para quem defende mais do que bate e Bruiser para quem bate mais.
- **⚔ (valor estimado):** é o ⚔ da ficha (o do ranking "Pokemon Forte"), convertido pela régua de nível da arena escolhida. Serve para comparar os seus pokemon entre si: não é o Poder no PvP nem o Poder no PvE do card do jogo, que usam outra conta, que a wiki não publica. Z-Move e AoE desempatam.
- **Detalhes no time sugerido:** cada card do time tem o botão **Detalhes**, que abre para baixo o que a ficha traz do pokemon: nota, potência, qualidade e IV, cada um na cor da faixa do jogo (cinza, verde, azul, roxo e dourado), Z-Move, AoE e a tabela com a base, o IV e o valor de cada stat. É o mesmo resumo da aba Mercado.
- **Para quem está fora do time:** o site diz o nível que ele precisa para entrar e quem sai no lugar dele.
- **Showdown:** quem a regra do torneio proíbe (shiny, P5, variante de Outland, Z-Move ou TM AoE) fica de fora, com o motivo.
- **Hunt:** só o pokemon ativo luta, então o site aponta um único melhor caçador, sem composição. Quem tem TM AoE limpa o bando de uma vez, por isso o ⚔ dele conta multiplicado pelo número de selvagens por bando (campo editável, padrão 5, porque a wiki não diz o tamanho). Os outros veem o nível que precisam para virar o melhor da hunt.
- **Posicionamento:** no PvP, no Ginásio, no Mundial e no Showdown, o site desenha a sua metade do tabuleiro (as 30 casas: 6, 8, 8, 4 e 4) com uma casa para cada um do time, e explica o motivo. Todo pokemon ataca o inimigo mais perto, então quem fica mais à frente apanha primeiro: na frente, no centro, vai quem mais aguenta (HP × defesa, no nível com que luta). O corpo a corpo que aguenta bem menos fica na diagonal atrás dele, fora do primeiro alvo mas a uma casa da briga, e cada atirador vai na fileira de onde o alcance chega à frente do inimigo. Não leva em conta o time do adversário, os tipos nem as passivas.
- **Montar no tabuleiro:** o botão da seção Posicionamento abre o tabuleiro com a sua lista inteira para você montar do seu jeito: arraste cada pokemon para uma casa (até 5; soltar em cima de outro troca os dois, arrastar de volta para a lista tira) ou, no celular, toque no pokemon e depois na casa. Duplo clique tira do tabuleiro quem está nele e põe quem está fora na melhor casa livre, conforme quem já está lá (com o tabuleiro vazio, pela casa que os atributos dele pedem). Cada um recebe uma avaliação (boa, dá para melhorar ou ruim) com os prós e contras da casa, pelas mesmas regras da sugestão, e o site diz quem vai ser o primeiro alvo. A montagem fica salva neste navegador; **Usar a sugestão** e **Limpar** recomeçam.

As imagens dos pokemon vêm do projeto [PokeAPI](https://github.com/PokeAPI/sprites), pelo número da Pokédex da ficha (na versão shiny quando o pokemon é shiny). Variantes de Outland não têm imagem lá e usam a da espécie normal (Ancient Pupitar mostra o Pupitar). O nome delas ganha um ícone de bússola, com um balão que explica o que é a variante de Outland. As Megas (faixa #3000 da Pokédex, 3000 + o número da espécie) também usam a imagem da espécie normal (Mega Dragonite mostra o Dragonite), sem a bússola, e podem jogar o Showdown.

## Avisos e licença

- O rodapé de todas as abas diz de onde vêm as imagens e traz os avisos abaixo.
- Pokémon e os nomes dos pokemon são marcas da Nintendo, Creatures Inc. e GAME FREAK inc. As imagens pertencem aos seus donos.
- Site de fã, não oficial: não tem ligação com o PokeIdle, a Nintendo ou a The Pokémon Company. Os valores são estimativas, sem garantia.
- **Privacidade:** o site não coleta dados. A lista, o tabuleiro, o tema e o idioma ficam salvos só no navegador de quem usa. A hospedagem (Vercel) e as imagens (GitHub) recebem os dados técnicos de acesso, como o IP.
- **Licença:** todos os direitos reservados. O código é público para ser lido, mas não pode ser copiado, alterado nem publicado sem permissão. Veja o [LICENSE](LICENSE).

## Mercado

Quanto vale um pokemon, pelas vendas de verdade do Histórico global do Mercado do jogo, em Coins e em Gemas. A aba está em construção, e um aviso no topo diz que os preços saem só de dados públicos do Mercado do jogo e podem mudar conforme entram mais vendas.

- **Vendas:** um coletor pede o Histórico global do Mercado a cada 30 segundos e publica as vendas a cada 30 minutos no [repositório de dados](https://github.com/davigurgel/pokeidle-mercado-dados), com os últimos 30 dias. A aba lê de lá só a família do pokemon da ficha e as peças de TM, e mostra quando os dados foram atualizados.
- **Limpeza:** ficam de fora as trocas entre contas da mesma pessoa (marcadas pelo coletor) e as vendas em Coins abaixo de 1M, que são ouro passado de mão, não preço.
- **Nicks:** o coletor descarta os nicks antes de publicar. Eles não estão no repositório nem passam pelo site.
- **Avaliar:** cole a ficha e veja o pokemon com tudo o que ela traz (tipos, nota, poder ⚔, potência, qualidade com o "melhor que X%", IV somado, Z-Move, AoE e a tabela de base, IV e valor de cada stat) e, em Coins e em Gemas (só as moedas em que a espécie teve venda), o preço provável, a faixa onde ficou a metade delas (de 25% a 75%) e quanto você recebe depois da comissão (15% em Coins; em Gemas, 13% até 500, 10% até 5.000 e 7,5% acima, por faixa), com o valor do saque em dólar.
- **Preço:** as vendas sem TM da espécie, no mesmo mercado (Coins, Gemas ou shiny), são trazidas para a nota e o nível da ficha, e o preço é a mediana delas; a faixa provável são os quartis.
  - **Nota:** cada ponto de nota a mais multiplica o preço por ~1,8.
  - **Nível:** até o Nv 400 o nível quase não muda o preço (sobe rápido treinando); acima dele, cada vez que o nível dobra o preço fica ~3× maior.
  - Os dois fatores foram medidos nas vendas reais (1.198 vendas de pokemon em 21/12/2026), testando cada venda contra as outras: em Coins, 81% das vendas ficam a até 25% da conta (antes, 75%), e acima do Nv 400 o erro típico caiu de ×1,86 para ×1,55. Gemas sem shiny ainda tem vendas com muito ruído para medir fatores próprios e usa os mesmos de Coins.
  - **Shiny em Gemas** tem a regra própria: a nota pesa mais (cada ponto ≈ ×3,3) e o nível quase nada (cada dobra acima do Nv 400 ≈ ×1,2). Com os fatores de Coins, um shiny de nível baixo levado a nível alto saía dezenas de vezes mais caro (um Charizard shiny Nv 3.191 dava ~20,9K Gemas; com a regra própria, ~8,6K, perto da venda de um Charizard parecido com AoE, 8,5K). Nas 4.392 vendas de 21/12/2026, a regra própria acerta 39% dos shiny a até 25% (antes, 15%), com erro típico de ×1,45 (antes, ×2,11).
  - Outras espécies da família (cadeia evolutiva, com Outland e Mega à parte) entram com peso 0,1, e venda de uma semana atrás vale metade. Sem nenhuma venda da própria espécie, o preço vem só da família e o site avisa que pode errar mais.
- **Comparado com vendas:** cada card mostra a venda mais barata, a do meio e a mais cara da espécie, com nível, nota e potência, e, stat por stat (HP, ATK, DEF, SP.ATK, SP.DEF e SPD), quem tem mais, o seu ou o vendido, e quantos % a mais ("O seu +32%", "O vendido +37%"), com o maior valor em negrito, como na aba Comparar. Os stats do vendido são levados ao nível do seu (o stat é proporcional ao nível), para mostrar quem nasceu melhor em cada um; diferença de até 2% é empate. Também mostra quanto cada venda valeria com a nota e o nível do seu. As vendas ficam lado a lado numa tabela só, uma coluna cada, com os seus stats na primeira; no celular, botões escolhem qual venda aparece.
- **Gráficos:** em cada moeda com venda, dois gráficos com as vendas da espécie: **nota × preço** (cada venda com o preço que teria no nível da ficha) e **nível × preço** (cada venda com o preço que teria na nota da ficha). Assim cada um mostra um efeito só. A linha tracejada é a regra da conta, o losango é o pokemon da ficha e o Nv 400 fica marcado. Passar o mouse (ou o Tab) numa venda mostra os dados dela, e as mesmas vendas ficam numa tabela logo abaixo.
- **Z-Move e AoE:** um Z-Move e um AoE são feitos com 10 fragmentos cada, então cada um sobe o preço em 10 vezes o preço mediano do fragmento nas vendas, na mesma moeda. O quadro **Z-Move e AoE** mostra a conta (10 fragmentos × preço do fragmento) de cada um. Se a ficha tem o TM, diz quanto ele impacta no preço ("O AoE impacta em ~3,5K Gemas no preço do pokemon"; com os dois, também o impacto somado); se não tem, quanto ele somaria ("Com AoE o preço tende a subir em ~3,5K Gemas"). Só os da ficha entram no total, que mostra o preço sem TM e com os TMs da ficha. A base usa só vendas sem TM. Sem venda do fragmento naquela moeda, o site avisa. Quando há vendas da espécie com os mesmos TMs, o preço delas aparece para comparar.
- **Shiny à parte:** com uma ficha shiny, o preço, a comparação com os mesmos TMs e a maior venda usam só vendas shiny (e só em Gemas); sem shiny, só vendas sem shiny.
- **Maior venda:** a venda mais cara da espécie nos últimos 30 dias, em Coins e em Gemas, com a data, o nível, a nota, a potência, a qualidade, os TMs e o IV, o valor e o refino de cada stat do pokemon vendido.
- **Gemas sem shiny:** os preços variam muito para o mesmo pokemon, então o site avisa que o valor é só referência.
- **Piso em Gemas:** muita gente vende pokemon comum por até 5 Gemas. Essas vendas são contadas à parte, para não derrubar o preço de quem vende de verdade.
- **Outland:** as variantes de Outland valem bem menos que a forma normal e são reconhecidas pelo nome (Ancient Pupitar, Furious Gyarados…). Um nome com cara de Outland que o site não conhece gera um aviso.

## Desenvolvimento

    npm install
    npm run dev        # servidor local
    npm test           # testes (Vitest)
    npm run typecheck  # checagem de tipos (TypeScript)
    npm run build      # build de produção em dist/
    npm run analise:ataque  # análise das vendas do Mercado (ver analises/README.md)

### Estrutura

    public/              # favicon, ícones da tela inicial, manifesto e a imagem da prévia do link (og-image.png)
    src/
    ├── index.tsx        # título, abas, rodapé e a aba ativa (guardada na URL: #comparar, #xp, #time, #mercado)
    ├── styles/
    │   ├── index.css    # junta os estilos globais, na ordem
    │   ├── tokens.css   # o que não muda com o tema (fonte, cantos, tempos) e a lista das variáveis de cor
    │   ├── themes/      # um arquivo por tema: light.css e dark.css
    │   └── base.css     # base da página e dos campos, só com as variáveis
    ├── hooks/
    │   ├── useTheme.ts  # tema ativo: escolha salva ou o do sistema
    │   ├── useSpeciesMarket.ts # vendas da família de uma espécie e o índice do repositório de dados
    │   └── useElementWidth.ts # largura de um elemento, para os gráficos desenharem no tamanho que têm
    ├── pages/           # uma pasta por aba
    │   ├── Compare/     # ComparePage.tsx e, em components/, as partes que só a aba Comparar usa
    │   ├── Xp/          # XpPage.tsx e as partes da aba Calcular XP
    │   ├── Team/        # TeamPage.tsx e as partes da aba Montar time
    │   └── Market/      # MarketPage.tsx e as partes da aba Mercado
    ├── layout/          # moldura do site: Header, Footer e o que só eles usam
    ├── components/      # componentes genéricos e reutilizáveis (ícones, Modal, Toast, Tabs, tipos…)
    ├── i18n/
    │   ├── i18n.ts      # configuração do i18next: idiomas, detecção e formato dos números
    │   ├── locales/     # textos de cada idioma: pt_BR.json, en_US.json e es_ES.json
    │   └── *.test.ts(x) # os três idiomas têm as mesmas chaves, e nenhuma tela fica sem tradução
    └── utils/
        ├── types.ts     # tipos compartilhados
        ├── utils.ts     # leitura da ficha, réguas de nível e comparação
        ├── xp.ts        # curva de XP, bônus e tempo
        ├── team.ts      # funções, alcance, poder e montagem do time
        ├── typeChart.ts # tabela de tipos e forças e fraquezas de cada pokemon
        ├── outland.ts   # espécie normal de cada variante de Outland, para a imagem
        ├── storage.ts   # lista de pokemon salva no navegador
        ├── spreadsheet.ts # exportar e importar a lista em planilha .xlsx
        ├── positioning.ts # tabuleiro do PvP e onde cada um do time fica
        ├── board.ts     # montagem livre no tabuleiro: mover, avaliar e salvar
        ├── language.ts  # idiomas do site, o endereço de cada um e a escolha do idioma do navegador
        ├── meta.ts      # título, descrição e prévia do link de cada idioma (o vite.config.ts gera en/ e es/)
        ├── theme.ts     # temas do site, escolha salva e o tema do sistema
        ├── market.ts    # Outland, nome das peças de TM, preço curto e data da venda
        ├── marketRepo.ts # leitura do índice e dos arquivos do repositório de dados
        ├── marketLoader.ts # busca no repositório, com cache: só o arquivo de hoje é buscado de novo
        ├── family.ts    # família de preço: cadeia evolutiva, com Outland e Mega à parte
        ├── evolutionChains.ts # cadeia evolutiva de cada espécie (do PokeAPI)
        ├── pricing.ts   # preço: vendas ajustadas pela nota e pelo nível, e o valor dos TMs
        ├── priceChart.ts # gráficos do Mercado: escalas, marcas e a linha da regra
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
