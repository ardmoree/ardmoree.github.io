(()=>{
'use strict';
const wrap=document.getElementById('meters');
const field=(name,label,value,places=2)=>'<label>'+label+'<input autocomplete="off" inputmode="'+(places?'decimal':'numeric')+'" maxlength="16" name="'+name+'" value="'+value+'" data-places="'+places+'"></label>';
const group=(label,content)=>'<fieldset><legend>'+label+'</legend>'+content+'</fieldset>';
const service=(name,label,unit,a,b,t)=>group(label,field(name+'1','В начале, '+unit,a,3)+field(name+'2','В конце, '+unit,b,3)+field(name+'Rate','Тариф, ₽/'+unit,t)+field(name+'Share','Доля жильца, %',100,0));
wrap.innerHTML='<form novalidate autocomplete="off">'+service('w','Вода','м³',240,247,65)+service('e','Свет','кВт·ч',13000,13153,6)+group('Остальные услуги',field('extra','По квитанции, ₽',3200)+field('share','Доля жильца, %',50,0))+group('Аренда и оплата',field('rent','Аренда, ₽',42000)+field('first','Первый платёж, ₽',30000)+field('second','Второй платёж, ₽',10000))+'<button type="reset">Вернуть пример</button></form><div class="report"><b id="balance" role="status"></b><p id="details"></p><button id="copy" type="button">Скопировать жильцу</button> <small role="status"></small></div>';
const form=wrap.querySelector('form'),fields=form.elements;
const [balance,details,copy,note]=wrap.querySelector('.report').children;
function invalid(el,msg){
 el.setAttribute('aria-invalid','true');el.setAttribute('aria-describedby','balance');throw new Error(msg);
}
function get(key){
 const el=fields[key],text=el.value.trim().replace(/[\u00a0\u202f]/g,' '),n=Number(el.dataset.places);
 const m=/^(\d{1,9}|\d{1,3}(?: \d{3}){1,2})(?:[,.](\d{1,3}))?$/.exec(text);
 if(!m||(m[2]||'').length>n||(!n&&Number(text.replaceAll(' ',''))>100))
   invalid(el,el.closest('fieldset').querySelector('legend').textContent+' · '+el.parentNode.textContent+' — '+(n?'введите число от 0 до 999 999 999 с точностью до '+n+' знаков после запятой.':'нужно целое число от 0 до 100.'));
 return BigInt(m[1].replaceAll(' ','')+(m[2]||'').padEnd(n,'0'));
}
const fmt=new Intl.NumberFormat('ru-RU',{useGrouping:'always'});
const money=n=>fmt.format(n/100n)+(n%100n?','+String(n%100n).padStart(2,'0'):'')+' ₽';
const part=(amount,share)=>(amount*share+50n)/100n;
function meter(key,name,unit){
 const a=get(key+'1'),b=get(key+'2'),price=get(key+'Rate'),share=get(key+'Share');
 if(b<a)invalid(fields[key+'2'],name+' — конечное показание меньше начального. Проверьте числа или разделите период при замене счётчика.');
 if(b>a&&price===0n)invalid(fields[key+'Rate'],name+' — укажите тариф больше нуля для расчёта расхода.');
 const q=b-a,total=part((q*price+500n)/1000n,share);
 return {total,line:name+' — '+(Number(q)/1000).toLocaleString('ru-RU')+' '+unit+' по '+money(price)+', ваша доля '+share+'% — '+money(total)+'.'};
}
function update(){
 for(const el of form.querySelectorAll('input')){el.removeAttribute('aria-invalid');el.removeAttribute('aria-describedby')}
 note.textContent='';details.textContent='';copy.hidden=true;
 try{
  const w=meter('w','Вода','м³'),e=meter('e','Свет','кВт·ч'),extra=get('extra'),share=get('share'),other=part(extra,share);
  const rent=get('rent'),paid=get('first')+get('second'),due=rent+w.total+e.total+other,delta=due-paid;
  balance.textContent=delta>0n?'Осталось внести '+money(delta):delta<0n?'Переплата '+money(-delta):'Всё оплачено';
  details.textContent=[w.line,e.line,'Другие услуги — '+share+'% от '+money(extra)+' = '+money(other)+'.','Аренда — '+money(rent)+'.','Всего за месяц '+money(due)+'. Получено '+money(paid)+'.',balance.textContent+'. Залог в расчёт не входит.'].join('\n');
  copy.hidden=false;
 }catch(e){balance.textContent=e.message}
}
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',update);
form.addEventListener('reset',()=>{copy.hidden=true;requestAnimationFrame(update)});
window.addEventListener('pageshow',update);
copy.onclick=async()=>{
 update(); const text=details.textContent;if(!text)return;
 try{await navigator.clipboard.writeText(text);if(text===details.textContent)note.textContent='Скопировано'}
 catch{if(text!==details.textContent)return;const r=document.createRange(),s=getSelection();r.selectNodeContents(details);s.removeAllRanges();s.addRange(r);note.textContent='Выберите «Копировать».'}
};
update();
})();
