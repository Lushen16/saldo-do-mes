# Saldo do Mês

Calculadora de orçamento mensal em HTML, CSS e JavaScript. Altere a renda ou os gastos com moradia, alimentação, transporte e outras despesas para ver quanto sobra ou falta no fim do mês.

O exemplo começa com R$ 2.000,00 de renda e R$ 1.500,00 de despesas. Se você aumentar o gasto com transporte de R$ 200,00 para R$ 300,00, o saldo cairá de R$ 500,00 para R$ 400,00.

![Orçamento de exemplo](demo.png)

## Como usar

1. [Baixe o projeto em ZIP](https://github.com/Lushen16/saldo-do-mes/archive/refs/heads/main.zip) e extraia a pasta.
2. Abra `index.html` no navegador. Não é preciso instalar dependências.
3. Digite um valor sem separador de milhar, como `1250,50`. O resultado muda enquanto você digita.

Os dados ficam na memória da página. Recarregar a página restaura os valores de exemplo.

## Decisões técnicas

O cálculo usa centavos inteiros para evitar erros de arredondamento. A interface aceita vírgula ou ponto decimal, identifica o primeiro campo inválido e omite o percentual quando a renda é zero.

## Teste manual

Mantendo as despesas iniciais, altere a renda e confira o resultado.

| Renda | Resultado esperado |
| --- | --- |
| 2000 | Sobram R$ 500,00 e os gastos representam 75% da renda |
| 1500 | Saldo zero |
| 1499,99 | Falta um centavo |
| 0 | Faltam R$ 1.500,00 e o percentual fica oculto |
| -1 ou campo vazio | Mensagem de validação |

Clique em Restaurar exemplo para recuperar os valores iniciais.
