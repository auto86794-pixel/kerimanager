import {calculateKPIs} from './kpi.js';
import {forecastList} from './stock-forecast.js';
import {validDate,daysBetween,overlaps,campaignInfo} from './campaign.js';
import {taskSummary,ownerKey} from './team-insights.js';
const ms=86400000;
export const dateShift=(d,n)=>new Date(Date.parse(d)+n*ms).toISOString().slice(0,10);
export function reportRange(preset,today){
 if(!validDate(today))throw Error('Érvénytelen dátum.');
 return {start:preset==='month'?today.slice(0,7)+'-01':dateShift(today,preset==='week'?-6:0),end:today};
}
export function validReportRange(start,end,today){
 return validDate(start)&&validDate(end)&&validDate(today)&&start<=end&&end<=today&&daysBetween(start,end)<=365;
}
const isNumber=v=>typeof v==='number'&&Number.isFinite(v);
const sumOrNull=(rows,key)=>{const a=rows.map(r=>r[key]).filter(isNumber);return a.length?a.reduce((s,v)=>s+v,0):null};
const ratio=(a,b)=>a!==null&&b!==null&&b>0?100*a/b:null;
const range=(d,start,end)=>validDate(d)&&d>=start&&d<=end;
function salesSummary(rows){
 const actual=sumOrNull(rows,'actual'),plan=sumOrNull(rows,'plan'),margin=sumOrNull(rows,'margin'),loss=sumOrNull(rows,'loss'),transactions=sumOrNull(rows,'transactions');
 const days=new Set(rows.filter(r=>isNumber(r.actual)).map(r=>r.date)).size;
 return {records:rows.length,days,actual,plan,margin,loss,transactions,attainment:ratio(actual,plan),basket:transactions>0&&actual!==null?actual/transactions:null,difference:actual!==null&&plan!==null?actual-plan:null};
}
const done=r=>r.status==='Elvégezve';
const item=(name,value,unit='',note='')=>({name,value,unit,note});
export function createReport(data,start,end,today){
 if(!validReportRange(start,end,today))throw Error('Érvénytelen jelentési időszak.');
 const arr=k=>Array.isArray(data[k])?data[k]:[];
 const duration=daysBetween(start,end)+1,prevStart=dateShift(start,-duration),prevEnd=dateShift(start,-1);
 const selected=arr('sales').filter(r=>range(r.date,start,end));
 const current=salesSummary(selected),previous=salesSummary(arr('sales').filter(r=>range(r.date,prevStart,prevEnd)));
 const comparable=current.days===duration&&previous.days===duration&&previous.actual>0&&current.actual!==null;
 const change=comparable?100*(current.actual-previous.actual)/previous.actual:null;
 const byArea=new Map();
 for(const r of selected){const k=String(r.area||'Nincs megadva');if(!byArea.has(k))byArea.set(k,[]);byArea.get(k).push(r)}
 const areas=Array.from(byArea.entries()).map(([name,rows])=>({name,...salesSummary(rows)})).sort((a,b)=>a.name.localeCompare(b.name,'hu'));
 const byDay=new Map();
 for(const r of selected){if(!byDay.has(r.date))byDay.set(r.date,[]);byDay.get(r.date).push(r)}
 const trend=Array.from({length:duration},(_,i)=>{const date=dateShift(start,i);return {date,...salesSummary(byDay.get(date)||[])}});
 const stock=forecastList(arr('stock'),today),stockGap=stock.filter(f=>f.row.qty===0||f.shelfGap).length,
  stockUrgent=stock.filter(f=>f.urgent).length,stockReorder=stock.filter(f=>f.trigger).length,
  stockReview=stock.filter(f=>f.missingInputs||f.inconsistent||f.risk==='noSales').length;
 const campaigns=arr('promos'), promos=campaigns.filter(r=>overlaps(r,start,end)),ci=campaigns.map(r=>campaignInfo(r,arr('stock'),campaigns,today));
 const campaignRisk=ci.filter(c=>c.preparationRisk||c.gap>0||c.concurrent>0||c.review).length;
 const team=taskSummary(arr('team'),start,end,today),unassigned=arr('team').filter(r=>!done(r)&&!ownerKey(r.owner)).length;
 const training=arr('training').filter(r=>overlaps(r,start,end));
 const inspection=arr('inspection').filter(r=>range(r.due,start,end)),strategy=arr('strategy').filter(r=>range(r.due,start,end));
 const auditDue=arr('inspection').filter(r=>!done(r)&&validDate(r.due)&&r.due<=today).length;
 const goalDue=arr('strategy').filter(r=>!done(r)&&validDate(r.due)&&r.due<=today).length;
 const checks=Object.entries(data.checks||{}).filter(([date,a])=>range(date,start,end)&&Array.isArray(a)&&a.length===7);
 const kpis=calculateKPIs(data,start,end);
 const sections=[
 {name:'Kereskedelmi teljesítmény',scope:'Időszaki rögzített adatok',items:[item('Forgalmi terv',current.plan,'Ft'),item('Tényleges forgalom',current.actual,'Ft'),item('Terv–tény eltérés',current.difference,'Ft'),item('Árréstömeg',current.margin,'Ft'),item('Készletveszteség',current.loss,'Ft'),item('Vásárlások száma',current.transactions,'db'),item('Átlagos kosárérték',current.basket,'Ft'),item('Előző összehasonlítási időszak ténye',previous.actual,'Ft',prevStart+' – '+prevEnd),item('Forgalomváltozás',change,'%',change===null?'A két egyenlő hosszúságú időszak minden napjára szükséges tényadat; az előző forgalomnak pozitívnak kell lennie.':'Azonos hosszúságú, közvetlenül előző időszakhoz.')]},
 {name:'Készletgazdálkodás',scope:'Jelenlegi állapot, nem történeti adat',items:[item('Rögzített termékek',stock.length,'db'),item('Készlet- vagy polchiány',stockGap,'db'),item('Beszállításig kifogyhat',stockUrgent,'db'),item('Utánrendelési ponton',stockReorder,'db'),item('Adatellenőrzés szükséges',stockReview,'db')]},
 {name:'Akciók és kampányok',scope:'Átfedő kampányok összesített adatai, nem napi bontás',items:[item('Átfedő kampányok',promos.length,'db'),item('Rögzített teljes forgalmi terv',sumOrNull(promos,'plan'),'Ft'),item('Rögzített teljes akciós forgalom',sumOrNull(promos,'actual'),'Ft'),item('Jelenlegi kampányjelzések (összes)',campaignRisk,'db')]},
 {name:'Csapatmenedzsment',scope:'Határidőszaki aktuális állapot és jelenlegi nyitott feladatok',items:[item('Időszaki határidős feladatok',team.period,'db'),item('Közülük elvégzett',team.finished,'db'),item('Határidőre lezárva, ismert dátummal',team.onTimeRate,'%',team.onTime+' / '+team.known+' ismert lezárás'),item('Ismeretlen lezárási dátum',team.unknownCompletion,'db'),item('Jelenlegi nyitott feladat',team.open,'db'),item('Jelenlegi lejárt feladat',team.overdue,'db'),item('Jelenlegi felelős nélküli feladat',unassigned,'db')]},
 {name:'Betanítás és integráció',scope:'Átfedő programok aktuális állapota',items:[item('Átfedő programok',training.length,'db'),item('100%-os programok',training.filter(r=>isNumber(r.progress)&&r.progress>=100).length,'db')]},
 {name:'Eladótéri ellenőrzés',scope:'Időszaki ellenőrzőlista és határidős intézkedések',items:[item('Ellenőrzőlistával rögzített napok',checks.length,'nap'),item('Teljes ellenőrzőlistás napok',checks.filter(([,a])=>a.every(v=>v===true)).length,'nap'),item('Időszaki határidős intézkedések',inspection.length,'db'),item('Közülük lezárt',inspection.filter(done).length,'db'),item('Jelenlegi esedékes vagy lejárt nyitott intézkedések',auditDue,'db')]},
 {name:'Stratégiai tervezés',scope:'Határidőszaki aktuális állapot',items:[item('Időszaki határidős célok',strategy.length,'db'),item('Közülük lezárt',strategy.filter(done).length,'db'),item('Jelenlegi esedékes vagy lejárt nyitott célok',goalDue,'db')]}
 ];
 const actions=[];
 const add=(module,title,detail,priority='Normál')=>actions.push({module,title,detail,priority});
 if(stockUrgent)add('forecast','Utánpótlási kockázat',stockUrgent+' termék kifogyhat a beszállításig. Ellenőrizd a nyitott rendeléseket.','Magas');
 if(stockGap)add('stock','Készlet / polchiány',stockGap+' termékhez rögzített hiány tartozik. Ellenőrizd a valós készletet és a polcfeltöltést.','Magas');
 if(team.overdue)add('teamview','Lejárt feladatok',team.overdue+' nyitott feladat határideje lejárt. Egyeztess a felelősökkel.','Magas');
 if(auditDue)add('inspection','Eladótéri intézkedés',auditDue+' nyitott intézkedés esedékes vagy lejárt.','Magas');
 if(current.days<duration)add('sales','Hiányos forgalmi lefedettség',current.days+' / '+duration+' naphoz van tényleges forgalmi rekord. Ellenőrizd az adatokat.');
 if(current.difference!==null&&current.difference<0)add('sales','Forgalmi elmaradás','A rögzített tényforgalom a rögzített terv alatt van.');
 if(campaignRisk)add('campaign','Kampányellenőrzés',campaignRisk+' kampány igényel előkészítési, készleti vagy lezárási figyelmet.');
 if(stockReview)add('forecast','Készletadatok ellenőrzése',stockReview+' terméknél szükséges adatpótlás vagy ellenőrzés.');
 if(unassigned)add('teamview','Felelős kijelölése',unassigned+' nyitott feladatnak nincs megadott felelőse.');
 if(goalDue)add('strategy','Stratégiai határidő',goalDue+' nyitott cél esedékes vagy lejárt.');
 for(const k of kpis.filter(k=>k.status==='missed'))add(k.module,k.title+' eltér a céltól',k.action);
 return {start,end,today,duration,prevStart,prevEnd,current,previous,comparable,change,areas,trend,sections,kpis,actions,demo:!!data.demo};
}
export function reportCsvRows(r){
 const base=[r.start,r.end,r.today,r.demo?'Bemutató':'Saját'];
 const header=['Kezdő dátum','Záró dátum','Állapot napja','Munkatér','Szakasz','Mutató','Érték','Egység','Cél','Eltérés (szp.)','Megjegyzés'];
 const rows=[header];
 for(const s of r.sections)for(const m of s.items)rows.push([...base,s.name,m.name,m.value,m.unit,'','',s.scope+(m.note?' · '+m.note:'')]);
 for(const k of r.kpis)rows.push([...base,'KPI',k.title,k.value,'%',k.target,k.delta,k.hint]);
 for(const a of r.areas)for(const [label,key,unit] of [['Terv','plan','Ft'],['Tény','actual','Ft'],['Elérés','attainment','%']])rows.push([...base,'Területi forgalom',a.name+' – '+label,a[key],unit,'','','Időszaki rögzített adatok']);
 for(const d of r.trend)for(const [label,key] of [['Terv','plan'],['Tény','actual']])rows.push([...base,'Napi forgalom',d.date+' – '+label,d[key],'Ft','','',d.records?'Rögzített adatok':'Nincs rekord']);
 for(const a of r.actions)rows.push([...base,'Intézkedési javaslat',a.title,'','','','',a.priority+' · '+a.detail]);
 return rows;
}
