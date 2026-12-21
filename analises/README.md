# Análises

Scripts para estudar as vendas do Mercado. Eles não fazem parte do site nem do `npm test`: rodam à parte, quando houver dados novos, e só escrevem um relatório no terminal.

Todos leem o repositório de dados [pokeidle-mercado-dados](https://github.com/davigurgel/pokeidle-mercado-dados), clonado ao lado deste (`../pokeidle-mercado-dados`). Para usar outra pasta, passe `DADOS_MERCADO=/caminho`. Eles reaproveitam o código do site (a leitura das vendas e a regra do preço), por isso rodam pelo Vitest, com a configuração desta pasta.

## Atributos de ataque

    npm run analise:ataque
    VENDAS_MINIMAS=20 npm run analise:ataque   # só espécies com 20 vendas ou mais

A ficha não diz se os golpes de uma espécie são físicos (ATK) ou especiais (SP.ATK), e os stats base não bastam, porque a categoria vem dos golpes. O script tenta ler isso no mercado: dentro de cada espécie, moeda e shiny, mede se as vendas que saíram acima da conta do preço (nota e nível) têm mais IV em algum stat.

- Como a nota já inclui o IV somado, a medida mostra o efeito de **onde** o IV está, não de quanto ele é.
- A tabela traz a correlação (de −1 a 1) entre essa sobra do preço e o IV de cada stat. Positivo quer dizer que o mercado paga mais com IV naquele stat; negativo, que trata o IV ali como desperdiçado.
- `*` marca um sinal claro: |r| ≥ 2/√n, o que dificilmente sai por acaso com aquele número de vendas.

Em 21/12/2026 (um dia de vendas), o sinal ainda era fraco: perto de 0 no geral, com poucas espécies marcadas. A ideia é rodar de novo com 7 a 14 dias de vendas e só levar para o preço o stat das espécies em que a direção for clara e estável de um dia para o outro.
