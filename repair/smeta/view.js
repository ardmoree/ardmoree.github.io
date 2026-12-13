'use strict';
const $=s=>document.querySelector(s),text=(s,value)=>$(s).textContent=value;
const money=n=>new Intl.NumberFormat('ru-RU',{useGrouping:'always',maximumFractionDigits:2}).format(n/100)+' ₽';
const day=s=>new Date(s).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const fragment=location.hash.slice(1);
const offline=fragment.startsWith('q1.');
const guest=fragment.slice(3);
let card,selected,busy=false;
window.addEventListener('hashchange',()=>location.reload());
async function call(op,decision){
 const res=await fetch('/api/v1',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,guest,decision}),signal:AbortSignal.timeout(10000)});
 if(res.status===409)return call('view');
 if(res.status===410)throw Error('expired');
 if(!res.ok)throw Error('network');
 return res.json();
}
function problem(e){
 $('main').hidden=true;
 const retry=!offline&&(e.message==='network'||e.name==='TimeoutError'||e.name==='TypeError');
 text('#alert',retry?'Связь с сервером прервалась. Проверьте статус ответа.':e.message==='expired'?'Ссылка отозвана или срок действия истёк. Попросите мастера прислать новую.':'Откройте ссылку из QR-кода мастера целиком.');
 $('#retry').hidden=!retry;
}
function render(result){
 expiry=result.expires;card=SmetaCard.validate(result.card,offline);
 const [id,rev,title,base,labor,parts,due,days]=card;
 text('#version','Заявка № '+id+' · Версия '+rev);text('h1',title);
 for(const [name,value] of Object.entries({labor,parts,base,total:base+labor+parts,extra:labor+parts}))text('#'+name,money(value));
 text('#due',day(due));text('#finish',day(SmetaCard.shift(due,days)));
 text('#alert','');$('main').hidden=false;$('#retry').hidden=true;
 $('#choices').hidden=!!result.answer;$('#confirm').hidden=true;$('#manual').hidden=true;
 if(result.answer){
   text('#status',result.answer==='approved'?'Согласовано':'Отклонено');
   text('#method','Ответ получен сервером. Мастер увидит его в приложении и проверит перед записью в журнал.');
 }else{
   text('#status','Ваше решение');
   text('#method',offline?'Здесь нет автоматической отправки. Выберите решение и передайте мастеру строку с кодом.':'После подтверждения мастер увидит ответ в приложении. Ссылка действует до '+day(new Date(result.expires).toISOString())+'.');
 }
}
async function load(){
 try{
   if(offline){
     if(!/^[a-zA-Z0-9_-]{1,1400}$/.test(guest))throw Error('format');
     const bytes=Uint8Array.from(atob(guest.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
     render({card:JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes))});
   }else if(/^v1\.[a-f0-9]{48}$/.test(fragment)&&location.pathname==='/')render(await call('view'));
   else throw Error('format');
 }catch(e){problem(e)}
}
function choose(yes){
 selected=yes?'approved':'declined';$('#choices').hidden=true;
 if(offline){
   $('textarea').value=(yes?'Согласовано ':'Отклонено ')+card[yes?8:9];
   $('#manual').hidden=false;$('#copy').focus();
 }else{
   text('#question',yes?'Согласовать доплату '+money(card[4]+card[5])+' и срок '+$('#finish').textContent+'? Отменить ответ нельзя.':'Отклонить работы без изменения сметы? Отменить ответ нельзя.');
   $('#confirm').hidden=false;$('#commit').focus();
 }
}
$('#yes').onclick=()=>choose(true);$('#no').onclick=()=>choose(false);
$('#change').onclick=$('#back').onclick=()=>{if(!busy){text('#notice','');render({card,expires:expiry});$('#yes').focus()}};
let expiry;
$('#retry').onclick=load;
$('#commit').onclick=async()=>{
 if(!selected||busy||offline)return;
 busy=true;$('#commit').disabled=true;$('#back').disabled=true;
 try{render(await call('answer',selected))}catch(e){problem(e)}
 finally{busy=false;$('#commit').disabled=false;$('#back').disabled=false}
};
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('textarea').value);text('#notice','Скопировано. Вставьте ответ в чат с мастером.')}
 catch{$('textarea').select();text('#notice','Скопируйте выделенную строку и отправьте мастеру.')}
};
load();
