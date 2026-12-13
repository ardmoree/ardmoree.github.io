// One local undo step for clearing or resetting the calculator. Values never enter links or storage.
(()=>{
  'use strict';
  const config=[
    ['#costs','.results',['days']],
    ['#values','.receipt',['paid']],
    ['.sheet','#estimate .result',['credit','reversal']],
    ['#meters form','#meters .report',['first','second']]
  ].find(([s])=>document.querySelector(s));
  if(!config)return;
  const [selector,output,zeros]=config,form=document.querySelector(selector);
  const fields=Array.from(form.querySelectorAll('input'));
  const reset=form.querySelector('button[type=reset],#restore');
  const panel=document.querySelector(output);
  const tools=document.createElement('div');
  tools.className='start-calc';
  tools.innerHTML='<button type="button" class="fresh">Ввести свои данные</button><button type="button" class="undo" hidden>Отменить сброс</button><span role="status"></span>';
  const [fresh,undo,notice]=tools.children;
  const slot=form.querySelector('.fields')||form.querySelector('fieldset,label');
  slot.before(tools);
  const controls=document.createElement('div');
  controls.className='fill-help';
  controls.innerHTML='<span role="status"></span><button type="button">К пустому полю</button>';
  const [hint,go]=controls.children;
  panel.before(controls);
  controls.hidden=true;
  const values=()=>fields.map(el=>el.value);
  const example=values();
  const same=(a,b)=>a.every((x,i)=>x===b[i]);
  let previous=null;
  function refresh(){
    const empty=fields.filter(el=>!el.value.trim());
    const missing=empty.length>0;
    controls.hidden=!missing;
    panel.classList.toggle('not-ready',missing);
    if(missing){
      hint.textContent='Осталось заполнить '+empty.length+' '+(empty.length===1?'поле':empty.length<=4?'поля':'полей')+'.';
      for(const field of empty)field.removeAttribute('aria-invalid');
    }
    const original=same(values(),example);
    fresh.textContent=original?'Ввести свои данные':'Очистить поля';
    undo.hidden=!previous;
    fresh.hidden=!!previous&&same(values(),blank);
    fresh.disabled=same(values(),blank);
    reset.disabled=original;
  }
  const blank=fields.map(el=>zeros.includes(el.name||el.id)?'0':'');
  function set(data,info){
    fields.forEach((f,i)=>{f.value=data[i]});
    fields[0].dispatchEvent(new Event('input',{bubbles:true}));
    notice.textContent=info;
  }
  function change(data,info){
    previous=values();
    set(data,info);
  }
  const jump=()=>{
    const first=fields.find(el=>!el.value.trim())||fields[0];
    first.focus({preventScroll:true});
    first.scrollIntoView({block:'center',behavior:'instant'});
  };
  fresh.onclick=()=>{change(blank,'Поля очищены.');jump()};
  undo.onclick=()=>{
    if(!previous)return;
    const saved=previous;previous=null;set(saved,'Прежние значения восстановлены.');
    if(fresh.disabled)jump();else fresh.focus({preventScroll:true});
  };
  go.onclick=jump;
  reset.addEventListener('click',e=>{
    e.preventDefault();e.stopImmediatePropagation();
    change(example,'Возвращён пример.');
    tools.scrollIntoView({block:'nearest'});
  },true);
  form.addEventListener('input',e=>{
    if(e.isTrusted){previous=null;notice.textContent=''}
    refresh();
  });
  window.addEventListener('pageshow',()=>requestAnimationFrame(refresh));
  refresh();
})();
