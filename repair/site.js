(() => {
  'use strict';
  const byId=id=>document.getElementById(id);
  const screens=[
    ['budget.png','Бюджет объекта','В текущей смете 876 800 ₽. На согласовании ещё 18 500 ₽.'],
    ['change.png','Расчёт доплаты','Гидроизоляция санузла добавит к смете 18 500 ₽ и займёт ещё два дня.'],
    ['share.png','Согласование','Заказчику можно отправить карточку с расчётом или текст для мессенджера.']
  ];
  let slide=0;
  function show(step) {
    slide=(slide+step+screens.length)%screens.length;
    const [url,title,alt]=screens[slide];
    byId('screen').src=url;
    byId('screen').alt=alt;
    byId('screen-name').textContent=(slide+1)+' / '+screens.length+' · '+title;
  }
  byId('prev').onclick=()=>show(-1);
  byId('next').onclick=()=>show(1);

  const form=byId('costs'),inputs=form.elements;
  const number=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
  const money=n=>number.format(n/100)+' ₽';
  const dayFormat=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  const now=new Date();
  const example=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+21));
  inputs.date.defaultValue=example.toISOString().slice(0,10);

  function fail(field,text) {
    field.setAttribute('aria-invalid','true');
    field.setAttribute('aria-errormessage','warning');
    throw new Error(text);
  }
  function cents(input) {
    const value=input.value.trim().replace(/[\u00A0\u202F]/g,' ');
    if(!/^(?:\d{1,9}|\d{1,3}(?: \d{3}){1,2})(?:[,.]\d{1,2})?$/.test(value))
      fail(input,'Введите сумму от 0 до 999 999 999,99 ₽. Укажите не более двух цифр после запятой.');
    const [rub,kop='']=value.replace(/ /g,'').split(/[,.]/);
    return Number(rub)*100+Number(kop.padEnd(2,'0'));
  }
  function calculate() {
    for(const input of inputs) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
    }
    try {
      const base=cents(inputs.base);
      if(!base) fail(inputs.base,'Укажите текущую смету больше нуля.');
      const extra=cents(inputs.labor)+cents(inputs.parts);
      const days=inputs.days.value.trim().replace('−','-');
      if(!/^[+-]?\d{1,4}$/.test(days)||Math.abs(Number(days))>3650)
        fail(inputs.days,'Укажите изменение срока целым числом от −3650 до 3650 дней.');
      const end=inputs.date.valueAsDate;
      if(!end||!inputs.date.validity.valid)
        fail(inputs.date,'Укажите дату сдачи с 1900 по 2999 год.');
      end.setUTCDate(end.getUTCDate()+Number(days));
      if(end.getUTCFullYear()<1900||end.getUTCFullYear()>2999)
        fail(inputs.days,'Новая дата сдачи должна быть между 1900 и 2999 годами.');
      const percent=extra*100/base;
      byId('plus').textContent=money(extra);
      byId('total').textContent=money(base+extra);
      byId('ratio').textContent=percent>0&&percent<0.01?'< 0,01 %':(extra?'+':'')+number.format(percent)+' %';
      byId('finish').textContent=dayFormat.format(end).replace(/\s*г\.$/,'');
      byId('warning').hidden=true;
      byId('answer').hidden=false;
    } catch(e) {
      byId('answer').hidden=true;
      byId('warning').textContent=e.message;
      byId('warning').hidden=false;
    }
  }
  form.addEventListener('input',calculate);
  form.addEventListener('reset',()=>requestAnimationFrame(calculate));
  form.addEventListener('submit',e=>e.preventDefault());
  window.addEventListener('pageshow',()=>form.reset());
  calculate();
})();
