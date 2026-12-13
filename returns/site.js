'use strict';
const byId = id => document.getElementById(id);
const fields = [...document.querySelectorAll('.fields input')];
const formatInteger = new Intl.NumberFormat('ru-RU', {useGrouping:'always'});
function rub(cents) {
  const part = cents % 100n;
  return formatInteger.format(cents / 100n) + (part ? ',' + String(part).padStart(2,'0') : '') + ' ₽';
}
function readValue(field) {
  const text = field.value.trim();
  const money = field.inputMode === 'decimal';
  const pattern = money
    ? /^(\d{1,12}|\d{1,3}(?:[ \u00A0\u202F]\d{3}){1,3})(?:[.,](\d{1,2}))?$/
    : /^(\d{1,9})$/;
  const match = pattern.exec(text);
  if (!match) return null;
  const whole = BigInt(match[1].replace(/\s/g,''));
  return money ? whole * 100n + BigInt((match[2] || '').padEnd(2,'0')) : whole;
}
function show(status, amount, hint, warning = false) {
  byId('status').textContent = status;
  byId('result').textContent = amount;
  byId('formula').textContent = hint;
  byId('result').parentElement.classList.toggle('warn',warning);
}
function calculate() {
  fields.forEach(field => field.removeAttribute('aria-invalid'));
  function error(field, hint) {
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-describedby','formula');
    show('Проверьте данные', '', hint, true);
  }
  for (const field of fields) {
    field.removeAttribute('aria-describedby');
    if (readValue(field) === null) {
      return error(field, field.inputMode === 'decimal'
        ? 'Укажите сумму от нуля, до 12 цифр в целой части и до двух знаков после запятой.'
        : 'Введите целое количество от 0 до 999 999 999.');
    }
  }
  const [qty, accepted, price, credit, reversal] = fields.map(readValue);
  if (!qty) return error(byId('qty'), 'В возврате должна быть хотя бы одна штука.');
  if (!price) return error(byId('price'), 'Оценка за штуку должна быть больше нуля.');
  if (accepted > qty) return error(byId('received'), 'Принято больше единиц, чем указано в возврате.');
  if (reversal > credit) return error(byId('reversal'), 'Сторно превышает начисления за период.');
  const gap = (qty - accepted) * price - credit + reversal;
  if (gap < 0n) return error(byId('credit'), 'Начисления за вычетом сторно превышают оценку непринятых единиц.');
  show(gap ? 'Остаток без покрытия' : 'Позиция закрыта', rub(gap),
    '(' + qty + ' − ' + accepted + ') × ' + rub(price) + ' − ' + rub(credit) + ' + ' + rub(reversal));
}
fields.forEach(field => field.addEventListener('input',calculate));
window.addEventListener('pageshow',calculate);
byId('restore').onclick = () => {
  fields.forEach(field => field.value = field.defaultValue);
  calculate();
};
calculate();
const steps = [...document.querySelectorAll('[data-shot]')];
for (const step of steps) {
  step.onclick = () => {
    steps.forEach(node => node.setAttribute('aria-pressed', node === step));
    const img = byId('example');
    img.src = step.dataset.shot;
    img.alt = step.dataset.alt;
    if (matchMedia('(max-width:760px)').matches) {
      img.scrollIntoView({block:'center'});
    }
  };
}
