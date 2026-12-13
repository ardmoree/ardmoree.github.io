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
  const fix=document.createElement('button');
  fix.type='button';fix.className='fix-field';fix.hidden=true;
  const message=panel.querySelector('#warning,#formula,#error,#balance');
  const label=el=>[el.closest('fieldset')?.querySelector('legend')?.textContent,
     el.labels[0].firstChild.textContent.trim()].filter(Boolean).join(' · ');
  panel.append(fix);
  controls.hidden=true;
  // Keep the original open when following an example after editing. No storage or URL parameters.
  const related=Array.from(document.querySelectorAll('.guide-link a,header a[href^="../"],.trail a[href="../"],a[href^="../#"]'));
  const save=document.createElement('button');
  save.className='save-calculation';
  save.type='button';save.textContent='Скачать расчёт · TXT';
  const meter=selector==='#meters form';
  const messageBox=meter?panel:document.querySelector('.calc-message');
  const copy=messageBox.querySelector('button');
  copy.after(save);
  save.onclick=()=>{
    if(save.hidden||!save.getClientRects().length)return;
    const body=messageBox.querySelector('p').textContent.trim();
    if(!body||copy.hidden||form.querySelector('[aria-invalid=true]'))return;
    const download=document.createElement('a');
    download.download=({costs:'dop-raboty',values:'arenda'})[form.id]||(meter?'kommunalnye-platezhi':'sverka-vozvrata');
    download.download+='.txt';
    const blob=new Blob(['\uFEFF'+body.replace(/\r?\n/g,'\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'});
    download.href=URL.createObjectURL(blob);
    download.click();
    setTimeout(()=>URL.revokeObjectURL(download.href),30000);
  };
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
    const invalid=fields.find(el=>el.getAttribute('aria-invalid')==='true');
    for(const field of fields){
      if(field!==invalid||missing){
        if(field.getAttribute('aria-describedby')===message.id)field.removeAttribute('aria-describedby');
        if(field.getAttribute('aria-errormessage')===message.id)field.removeAttribute('aria-errormessage');
      }
    }
    fix.hidden=missing||!invalid;
    if(!fix.hidden){
      if(!invalid.hasAttribute('aria-errormessage'))invalid.setAttribute('aria-describedby',message.id);
      const caption='Исправить поле «'+label(invalid)+'»';
      if(fix.textContent!==caption)fix.textContent=caption;
    }
    const original=same(values(),example);
    save.hidden=missing||!!invalid||copy.hidden;
    for(const a of related){
      if(original&&!previous){
        a.removeAttribute('target');a.removeAttribute('rel');a.querySelector('.new-tab')?.remove();
      }else if(!a.hasAttribute('target')){
        a.target='_blank';a.rel='noopener noreferrer';
        const hint=document.createElement('span');hint.className='new-tab';hint.textContent=' (в новой вкладке)';
        a.append(hint);
      }
    }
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
  const jump=(first=fields.find(el=>!el.value.trim())||fields[0])=>{
    first.focus({preventScroll:true});
    first.scrollIntoView({block:'center',behavior:'instant'});
  };
  fresh.onclick=()=>{change(blank,'Поля очищены.');jump()};
  undo.onclick=()=>{
    if(!previous)return;
    const saved=previous;previous=null;set(saved,'Прежние значения восстановлены.');
    if(fresh.disabled)jump();else fresh.focus({preventScroll:true});
  };
  go.onclick=()=>jump();
  fix.onclick=()=>jump(fields.find(el=>el.getAttribute('aria-invalid')==='true'));
  reset.addEventListener('click',e=>{
    e.preventDefault();e.stopImmediatePropagation();
    change(example,'Возвращён пример.');
    undo.focus({preventScroll:true});
    tools.scrollIntoView({block:'nearest'});
  },true);
  form.addEventListener('input',e=>{
    if(e.isTrusted){previous=null;notice.textContent=''}
    refresh();
  });
  window.addEventListener('pageshow',()=>requestAnimationFrame(refresh));
  refresh();
})();
