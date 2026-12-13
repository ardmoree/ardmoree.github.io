(() => {
  'use strict';
  const panel=document.querySelector('.calc-message');
  const section=panel.closest('section');
  const body=panel.querySelector('p');
  const button=panel.querySelector('button');
  const status=panel.querySelector('small');
  const val=id=>document.getElementById(id).textContent.trim();
  const amount=name=>section.querySelector('[name="'+name+'"]').value.trim()+' ₽';
  function message(){
    if(section.querySelector('[aria-invalid=true]'))return '';
    switch(panel.dataset.app){
      case 'repair':
        if(document.getElementById('answer').hidden||!val('total'))return '';
        return 'Прошу согласовать дополнительные работы. Работа — '+amount('labor')+', материалы — '+amount('parts')+'. Доплата составит '+val('plus')+'. Смета с учётом доплаты — '+val('total')+'. Плановая дата сдачи после согласования — '+val('finish')+'. Подтвердите, пожалуйста, сумму и срок до начала работ.';
      case 'rent':
        if(document.getElementById('result').hidden)return '';
        return 'Аренда — '+amount('rent')+', ваша часть расходов на услуги — '+val('tenantPart')+'. Всего начислено за месяц '+val('due')+'. Получено '+val('received')+'. '+(val('resultTitle')==='Всё оплачено'?'Всё оплачено.':val('resultTitle')+' '+val('debt')+'.')+' Залог в расчёт не входит.';
      case 'returns':
        if(section.querySelector('.result.warn')||!val('result'))return '';
        return 'Сверка возврата. '+val('status')+' — '+val('result')+'. Расчёт с учётом сторно — '+val('formula')+'. Сумму нужно сверить с отчётами площадки.';
    }
  }
  function update(){
    const text=message();
    panel.hidden=!text;
    body.textContent=text||'';
    status.textContent='';
  }
  section.addEventListener('input',update);
  section.addEventListener('reset',()=>{panel.hidden=true;requestAnimationFrame(update)});
  section.querySelector('#restore')?.addEventListener('click',update);
  window.addEventListener('pageshow',()=>requestAnimationFrame(update));
  button.onclick=async()=>{
    const text=message();
    if(!text||body.textContent!==text){update();return}
    try{
      await navigator.clipboard.writeText(text);
      if(body.textContent===text)status.textContent='Скопировано';
    }catch{
      if(body.textContent!==text)return;
      const selection=getSelection(), range=document.createRange();
      range.selectNodeContents(body);selection.removeAllRanges();selection.addRange(range);
      status.textContent='Текст выделен. Выберите «Копировать».';
    }
  };
  update();
})();
