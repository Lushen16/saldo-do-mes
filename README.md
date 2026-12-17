# Saldo do Mês

Aplicativo de orçamento pessoal para Android. Registre a renda, acompanhe as próximas faturas e veja quanto sobra depois das despesas do mês. A versão **0.3.0** está em testes.

[Código do aplicativo](mobile/) · [Compilar para Android](mobile/README.md#android-arm64) · [Calculadora web original](#calculadora-web-original)

| Planilha | Cartões | Metas | Gráficos |
| :---: | :---: | :---: | :---: |
| ![Saldo previsto e gastos recorrentes](docs/01-planilha.png) | ![Fatura e limite do cartão](docs/02-cartoes.png) | ![Progresso de uma meta de viagem](docs/03-metas.png) | ![Distribuição das despesas](docs/04-graficos.png) |

Prévias da interface em navegador com dados fictícios.

## Como funciona

- **Planilha mensal** — Lance gastos avulsos ou recorrentes. Ao reajustar o aluguel, os meses anteriores mantêm o valor original.
- **Cartões** — Escolha o mês da primeira fatura. Cada parcela entra no saldo uma única vez. O cálculo do limite disponível pressupõe que as faturas anteriores foram pagas.
- **Metas** — Registre quanto guardou e acompanhe quanto falta para atingir o objetivo, sem descontar o valor novamente do orçamento.
- **Gráficos** — Compare seis meses de gastos e veja a participação das despesas fixas, avulsas e de cartão.

## Arquitetura

A interface usa React e TypeScript. O Tauri conecta a interface ao código Rust, que grava os registros no SQLite do aparelho. A versão de navegador usa armazenamento local próprio. O aplicativo funciona sem conta e não acessa serviços bancários.

O [módulo de cálculos](mobile/src/ledger.ts) trabalha com centavos inteiros. Uma compra de R$ 100 dividida em três vezes gera parcelas de R$ 33,34, R$ 33,33 e R$ 33,33. Os [testes](mobile/tests/ledger.test.mjs) verificam a soma das parcelas, a virada de ano e o histórico de despesas recorrentes.

## Testar a interface no navegador

Com Node.js 22.23 e npm instalados, execute na raiz do repositório.

```sh
cd mobile
npm ci
npm test
npm run dev
```

Abra o endereço local indicado pelo Vite. Consulte o [guia técnico](mobile/README.md) para gerar o APK de teste para Android ARM64.

## Calculadora web original

Calculadora de orçamento mensal em HTML, CSS e JavaScript. Altere a renda ou os gastos com moradia, alimentação, transporte e outras despesas para ver quanto sobra ou falta no fim do mês.

O exemplo começa com R$ 2.000,00 de renda e R$ 1.500,00 de despesas. Se você aumentar o gasto com transporte de R$ 200,00 para R$ 300,00, o saldo cairá de R$ 500,00 para R$ 400,00.

![Orçamento de exemplo](demo.png)

### Como usar

1. [Baixe o projeto em ZIP](https://github.com/Lushen16/saldo-do-mes/archive/refs/heads/main.zip) e extraia a pasta.
2. Abra o `index.html` da raiz no navegador. Não é preciso instalar dependências.
3. Digite um valor sem separador de milhar, como `1250,50`. O resultado muda enquanto você digita.

Os dados ficam na memória da página. Recarregar a página restaura os valores de exemplo.

### Decisões técnicas

O cálculo usa centavos inteiros para evitar erros de arredondamento. A interface aceita vírgula ou ponto decimal, identifica o primeiro campo inválido e omite o percentual quando a renda é zero.

### Teste manual

Mantendo as despesas iniciais, altere a renda e confira o resultado.

| Renda | Resultado esperado |
| --- | --- |
| 2000 | Sobram R$ 500,00 e os gastos representam 75% da renda |
| 1500 | Saldo zero |
| 1499,99 | Falta um centavo |
| 0 | Faltam R$ 1.500,00 e o percentual fica oculto |
| -1 ou campo vazio | Mensagem de validação |

Clique em Restaurar exemplo para recuperar os valores iniciais.
