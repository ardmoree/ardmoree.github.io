(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const screens = document.querySelectorAll('figcaption button');
  for (const button of screens) {
    button.addEventListener('click', () => {
      byId('screen').src = button.dataset.img;
      byId('screen').alt = button.dataset.alt;
      screens.forEach(item => item.setAttribute('aria-pressed',String(item===button)));
    });
  }

  const form = byId('values');
  const number = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const money = value => number.format(value / 100) + ' ₽';
  const show = (id, value) => { byId(id).textContent = value; };

  // Work in integer kopecks and round the tenant's share once, like the app.
  function read(name) {
    const field = form.elements.namedItem(name);
    const value = field.value.trim();
    const percent = name === 'share';
    const match = /^(\d{1,3}(?:[ \u00a0\u202f]\d{3})*|\d+)(?:[,.](\d{1,2}))?$/.exec(value);
    const amount = match && Number(match[1].replace(/\s/g,'') + (match[2]||'').padEnd(2,'0'));
    if (percent ? !/^\d{1,3}$/.test(value) || Number(value)>100 : !match || amount>99999999999) {
      field.setAttribute('aria-invalid','true');
      throw Error(percent ? 'Укажите долю жильца целым числом от 0 до 100%.' :
        'Проверьте поле «'+field.labels[0].firstChild.textContent+'». Введите сумму от 0 до 999 999 999,99 ₽ с точностью до копейки.');
    }
    return percent ? Number(value) : amount;
  }

  function calculate() {
    for (const field of form.querySelectorAll('input')) field.removeAttribute('aria-invalid');
    try {
      const rent=read('rent'), paid=read('paid'), expenses=read('expenses'), share=read('share');
      const tenant=Math.floor((expenses * share + 50) / 100);
      const due=rent+tenant;
      const debt=due-paid;
      show('resultTitle',debt<0?'Переплата':debt===0?'Всё оплачено':'Осталось доплатить');
      show('debt',money(Math.abs(debt)));
      show('tenantPart',money(tenant));
      show('due',money(due));
      show('received',money(paid));
      show('income',money(paid-expenses));
      show('explanation',debt<0?'Получено больше начислений. Проверьте сумму перед записью в журнал. В приложении переплата не поддерживается.':
        'Из поступлений вычитаем полную стоимость услуг. Залог в расчёт не входит.');
      byId('error').hidden=true;
      byId('result').hidden=false;
    } catch (error) {
      byId('result').hidden=true;
      show('error',error.message);
      byId('error').hidden=false;
    }
  }
  form.addEventListener('submit',event => event.preventDefault());
  form.addEventListener('input',calculate);
  form.addEventListener('reset',()=>requestAnimationFrame(calculate));
  window.addEventListener('pageshow',calculate);
  calculate();
})();
