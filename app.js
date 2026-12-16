// JavaScript, app.js, navegador moderno, orçamento em centavos
const fields = [...document.querySelectorAll('input')];
const result = document.querySelector('#result');
const currency = new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'});

function cents(value) {
  const parts = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(value.trim());
  return parts ? Number(parts[1]) * 100 + Number((parts[2] || '').padEnd(2,'0')) : null;
}

function update() {
  const values = fields.map(field => {
    const value = cents(field.value);
    field.setAttribute('aria-invalid', String(value === null));
    return value;
  });
  const invalid = values.indexOf(null);
  if (invalid !== -1) {
    result.textContent = fields[invalid].labels[0].textContent +
      ' — use de 1 a 9 dígitos, sem separador de milhar, e até duas casas decimais. Exemplo: 1250,50.';
    return;
  }
  const [income, ...expenses] = values;
  const total = expenses.reduce((sum, amount) => sum + amount, 0);
  const balance = income - total;
  const summary = document.createElement('strong');
  summary.textContent = (balance < 0 ? 'Faltam ' : balance > 0 ? 'Sobram ' : 'Saldo ') +
    currency.format(Math.abs(balance) / 100);
  result.replaceChildren(summary, 'Gastos no mês: ' + currency.format(total / 100));
  if (income > 0) result.append(' (' + (100 * total / income).toFixed(1).replace('.', ',') + '% da renda)');
}

for (const field of fields) {
  field.inputMode = 'decimal';
  field.addEventListener('input', update);
}
document.querySelector('form').addEventListener('reset', () => setTimeout(update, 0));
update();
