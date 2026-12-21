import { defineConfig } from 'vitest/config';

// As análises rodam pelo Vitest só para reaproveitar o código do site (leitura das vendas e a regra do preço)
// sem build. Ficam fora do `npm test`: os arquivos terminam em .analise.ts, que o Vitest normal não pega.
export default defineConfig({
  test: {
    include: ['analises/**/*.analise.ts'],
    testTimeout: 600_000,
  },
});
