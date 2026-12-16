# Saldo do mês

Página para testar como mudanças nas despesas alteram o saldo mensal. O exemplo começa com uma renda fictícia de R$ 2.000,00 e quatro categorias de gasto.

![Orçamento de exemplo](demo.png)

## Como usar

Baixe o repositório, mantenha os arquivos juntos e abra `index.html` em um navegador. Digite valores sem separador de milhar, como 1250,50. As alterações ficam na memória da página.

## Decisões técnicas

HTML, CSS e JavaScript sem dependências. O cálculo usa centavos inteiros. A interface aceita vírgula ou ponto decimal, identifica o primeiro campo inválido e omite o percentual quando a renda é zero.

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
