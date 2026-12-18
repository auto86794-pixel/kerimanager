import {calculateKPIs} from './kpi.js';
import {forecastList} from './stock-forecast.js';
import {campaignInfo,validDate,daysBetween} from './campaign.js';
import {ownerKey} from './team-insights.js';
import {dateShift} from './reports.js';

export const assistantLevels={critical:'Kritikus',important:'Fontos',normal:'Tervezett / adatellenőrzés'};
const rank={critical:0,important:1,normal:2};
const numeric=v=>typeof v==='number'&&Number.isFinite(v);
const complete=r=>r.status==='Elvégezve';
const nfmt=v=>new Intl.NumberFormat('hu-HU',{maximumFractionDigits:1}).format(v);
const label=(v,fallback)=>typeof v==='string'&&v.trim()?v.trim():fallback;
export const assistantKeyValid=v=>typeof v==='string'&&v.length>0&&v.length<=250;
export function validAssistantReviews(v){
 return v===undefined||!!(v&&typeof v==='object'&&!Array.isArray(v)&&validDate(v.date)&&Array.isArray(v.keys)&&v.keys.length<=10000&&v.keys.every(assistantKeyValid)&&new Set(v.keys).size===v.keys.length);
}
export function validAssistantSource(r){return r.assistantSource===undefined||assistantKeyValid(r.assistantSource)}
export function reviewAssistant(reviews,key,today){
 if(!assistantKeyValid(key)||!validDate(today))return reviews;
 const keys=new Set(validAssistantReviews(reviews)&&reviews?.date===today?reviews.keys:[]);
 if(keys.has(key))keys.delete(key);else if(keys.size<10000)keys.add(key);
 return {date:today,keys:[...keys]};
}
export function buildAssistant(data,today){
 if(!validDate(today))return [];
 const arr=k=>Array.isArray(data[k])?data[k]:[];
 const all=[],keys=new Set(),tasks=arr('team'),reviews=new Set(validAssistantReviews(data.assistantReviews)&&data.assistantReviews?.date===today?data.assistantReviews.keys:[]);
 const linked=new Map();
 for(const t of tasks){if(!validAssistantSource(t)||!t.assistantSource)continue;if(!linked.has(t.assistantSource))linked.set(t.assistantSource,[]);linked.get(t.assistantSource).push(t)}
 function add(x){
  if(keys.has(x.key)||!assistantKeyValid(x.key))return;keys.add(x.key);
  let attached=linked.get(x.key)||[],open=attached.find(t=>!complete(t)),recent=attached.at(-1);
  all.push({...x,reviewed:reviews.has(x.key),linkedTask:open||recent||null,hasOpenTask:!!open});
 }
 const record=(rule,module,r,level,title,evidence,action,owner='',due=today)=>add({key:rule+':'+r.id,module,recordId:r.id,level,title,evidence,action,owner,due,existingTask:module==='team'});
 const sales=arr('sales').filter(r=>r.date===today);
 const actuals=sales.filter(r=>numeric(r.actual)),paired=sales.filter(r=>numeric(r.plan)&&numeric(r.actual));
 if(!actuals.length)add({key:'sales-missing:'+today,module:'sales',level:'normal',title:'Mai forgalmi adat hiányzik',evidence:'Nincs rögzített mai tényforgalom.',action:'A rendelkezésre álló adatok alapján töltsd ki a napi forgalmi sort.',owner:'',due:today});
 if(paired.length){
  const plan=paired.reduce((s,r)=>s+r.plan,0),actual=paired.reduce((s,r)=>s+r.actual,0);
  if(plan>0&&actual<plan)add({key:'sales-gap:'+today,module:'sales',level:'important',title:'Mai forgalom a rögzített terv alatt',evidence:'Tény '+nfmt(actual)+' Ft / terv '+nfmt(plan)+' Ft ('+nfmt(100*actual/plan)+'%, '+paired.length+' rekord). Napközbeni adat is lehet.',action:'Ellenőrizd a területi eltéréseket és a nap lezártságát; aktuális adatok alapján határozz meg intézkedést.',owner:'',due:today});
 }
 for(const f of forecastList(arr('stock'),today)){
  const r=f.row,name=label(r.name,'Termék');
  if(f.risk==='steady')continue;
  const level=f.fresh&&(['empty','shelf'].includes(f.risk)||f.urgent)?'critical':['empty','shelf','urgent','reorder','minimum'].includes(f.risk)?'important':'normal';
  let ev='Rögzített készlet: '+(numeric(r.qty)?nfmt(r.qty)+' db':'—')+', polcon: '+(numeric(r.shelf)?nfmt(r.shelf)+' db':'—')+'.';
  if(f.coverage!==null)ev+=' Fedezet rögzítéskor: '+nfmt(f.coverage)+' nap.';
  if(!f.fresh)ev+=' Nem frissített / hiányzó pillanatkép.';
  if(f.order!==null)ev+=' Számított javaslat: '+nfmt(f.order)+' db (nyitott rendelés nélkül).';
  record('stock','stock',r,level,name+' – '+({empty:'készlethiány',shelf:'polchiány',urgent:'kifogyási kockázat',reorder:'utánrendelési pont',minimum:'minimum alatt',review:'adatellenőrzés',nodata:'adatpótlás',noSales:'nincs mért fogyás'}[f.risk]||'ellenőrzés'),ev,f.action+(f.urgent?' Ellenőrizd a beszállítás előtti kifogyás kockázatát is.':''),'',today);
 }
 const promos=arr('promos');
 for(const r of promos){
  const c=campaignInfo(r,arr('stock'),promos,today);
  if(r.status==='Lezárt')continue;
  const statusRisk=r.status==='Ellenőrzésre vár'&&c.phase!=='past';
  if(!c.preparationRisk&&!(c.gap>0)&&!c.concurrent&&!c.review&&!statusRisk)continue;
  const facts=[];
  if(c.preparationRisk)facts.push('Ellenőrzőpontok: '+c.checked+'/'+c.checks.length);
  if(c.gap>0)facts.push('Pillanatnyi készlethez viszonyított hiány: '+nfmt(c.gap)+' db');
  if(c.concurrent)facts.push(c.concurrent+' átfedő kampány ugyanarra a termékre');
  if(c.review)facts.push('Az időszak lejárt, nincs lezárva');
  if(statusRisk)facts.push('Ellenőrzésre vár');
  record('campaign','promos',r,'important',label(r.name,'Kampány')+' – kampányellenőrzés',facts.join(' · ')+'.','Egyeztess a felelőssel, ellenőrizd a készletet, a kihelyezést és az ellenőrzőpontokat; lezárt időszaknál értékeld az eredményt.',r.owner,validDate(r.start)&&r.start>today&&!(c.gap>0)?r.start:today);
 }
 for(const r of tasks.filter(r=>!complete(r))){
  const due=validDate(r.date),late=due&&r.date<today,todayDue=r.date===today,unassigned=!ownerKey(r.owner),high=r.priority==='Magas';
  if(!late&&!todayDue&&!unassigned&&!high&&due)continue;
  const facts=[due?'Határidő: '+r.date:'Határidő nincs megadva',unassigned?'Nincs felelős':'Felelős: '+r.owner,high?'Magas prioritás':''].filter(Boolean);
  record('task','team',r,late||high?'important':'normal',label(r.name,'Feladat')+(late?' – lejárt':unassigned?' – felelős nélkül':todayDue?' – ma esedékes':' – ellenőrzendő'),facts.join(' · ')+'.','Nyisd meg a meglévő feladatot; egyeztess a felelőssel, jelöld a tényleges állapotot és a következő lépést.',r.owner,due&&r.date>today?r.date:today);
 }
 for(const r of arr('training')){
  if(numeric(r.progress)&&r.progress>=100)continue;
  if(!validDate(r.end)||daysBetween(today,r.end)>3)continue;
  record('training','training',r,r.end<today?'important':'normal',label(r.name,'Betanítás')+' – értékelési határidő','Értékelés: '+r.end+'; haladás: '+(numeric(r.progress)?nfmt(r.progress)+'%':'—')+'.','Egyeztess a mentorral, ellenőrizd a szükséges mérföldköveket és rögzítsd a következő támogatási lépést.',r.mentor,r.end>today?r.end:today);
 }
 for(const r of arr('inspection')){
  if(complete(r)||!validDate(r.due)||r.due>today)continue;
  record('inspection','inspection',r,'important',label(r.name,'Észrevétel')+' – eladótéri intézkedés','Határidő: '+r.due+'; állapot: '+label(r.status,'—')+'.','Ellenőrizd a javító intézkedést, a felelőst és a tényleges lezárást.',r.owner,today);
 }
 const checks=Array.isArray(data.checks?.[today])?data.checks[today]:[];
 const checked=checks.filter(v=>v===true).length;
 if(checked<7)add({key:'walk:'+today,module:'inspection',level:'normal',title:'Mai eladótéri bejárás',evidence:'Ellenőrzőpontok: '+checked+'/7.',action:'Végezd el a mai bejárást és pipáld ki a ténylegesen ellenőrzött pontokat.',owner:'',due:today});
 for(const r of arr('strategy')){
  if(complete(r)||!validDate(r.due)||daysBetween(today,r.due)>7)continue;
  record('strategy','strategy',r,r.due<=today?'important':'normal',label(r.name,'Stratégiai cél')+' – stratégiai határidő','Határidő: '+r.due+'; célérték: '+label(r.target,'—')+'.','Tekintsd át a cél állását, a mérési eredményeket és a következő konkrét intézkedést.',r.owner,r.due>today?r.due:today);
 }
 for(const k of calculateKPIs(data,dateShift(today,-6),today)){
  if(k.status!=='missed')continue;
  add({key:'kpi:'+k.id,module:'kpi',level:'important',title:k.title+' – KPI-eltérés',evidence:'Tény '+nfmt(k.value)+'%, cél '+nfmt(k.target)+'%, eltérés '+nfmt(k.delta)+' szp. · '+k.hint,action:k.action,owner:'',due:today});
 }
 return all.sort((a,b)=>rank[a.level]-rank[b.level]||Number(a.reviewed)-Number(b.reviewed)||a.due.localeCompare(b.due)||a.title.localeCompare(b.title,'hu'));
}
export function assistantTaskDraft(a,today){
 if(!a||a.existingTask||a.hasOpenTask)return null;
 return {name:'Intézkedés: '+a.title,owner:a.owner||'',date:validDate(a.due)&&a.due>=today?a.due:today,priority:a.level==='normal'?'Normál':'Magas',status:'Nyitott',note:a.evidence+' '+a.action,assistantSource:a.key};
}
