'use strict';
// A versioned public snapshot, without the project address, notes, pictures or the rest of the journal.
(function(root){
 const validCode=/^RK-([A-F0-9]{6})-([1-9]\d{0,15})-(DA|NET)-[A-F0-9]{8}$/;
 function shift(iso,days){
   const d=new Date(iso+'T00:00:00Z');
   if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==iso)throw Error('date');
   d.setUTCDate(d.getUTCDate()+days);
   return d.toISOString().slice(0,10);
 }
 function validate(c,offline=false){
   const date=/^(19|2\d)\d\d-\d\d-\d\d$/;
   if(!Array.isArray(c)||c.length!==(offline?10:8))throw Error('format');
   const [id,rev,title,base,labor,materials,due,days,yes,no]=c;
   if(typeof id!=='string'||!/^[A-F0-9]{6}$/.test(id)||!Number.isSafeInteger(rev)||rev<1||
      typeof title!=='string'||!title.trim()||title.length>96||/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(title)||
      ![base,labor,materials].every(n=>Number.isSafeInteger(n)&&n>=0)||base<1||
      Math.max(labor,materials)>99999999999||!Number.isSafeInteger(base+labor+materials)||
      !Number.isInteger(days)||Math.abs(days)>3650||(!labor&&!materials&&!days)||
      typeof due!=='string'||!date.test(due)||!date.test(shift(due,days)))throw Error('fields');
   if(offline)for(const [v,choice] of [[yes,'DA'],[no,'NET']]){
     if(typeof v!=='string'||!validCode.test(v)||!v.startsWith('RK-'+id+'-'+rev+'-'+choice+'-'))throw Error('code');
   }
   return c;
 }
 const api={shift,validate};
 if(typeof module==='object')module.exports=api;else root.SmetaCard=api;
})(globalThis);
