export const KPI_DEFS = [
 {id:'sales',title:'Forgalmi terv teljesítése',module:'sales',direction:'min',unit:'%',hint:'Tényforgalom ÷ tervforgalom',action:'Vizsgáld a forgalmi eltéréseket területenként.'},
 {id:'margin',title:'Árrésszint',module:'sales',direction:'min',unit:'%',hint:'Árréstömeg ÷ tényforgalom',action:'Ellenőrizd a termékmixet és az árrést.'},
 {id:'loss',title:'Készletveszteség aránya',module:'sales',direction:'max',unit:'%',hint:'Rögzített veszteség ÷ tényforgalom',action:'Vizsgáld a veszteség okait és az intézkedéseket.'},
 {id:'availability',title:'Polcelérhetőség',module:'stock',direction:'min',unit:'%',hint:'Polcon lévő termékek ÷ rögzített termékek · aktuális állapot',action:'Ellenőrizd a polchiányokat és a feltöltést.'},
 {id:'promo',title:'Akciós forgalmi teljesítés',module:'promos',direction:'min',unit:'%',hint:'Időszakkal átfedő kampányok teljes rögzített tény / terve',action:'Nézd át az akciós kihelyezéseket és eredményeket.'},
 {id:'team',title:'Feladatteljesítés',module:'team',direction:'min',unit:'%',hint:'Időszakra eső határidők · aktuálisan elvégzett feladatok',action:'Egyeztess a nyitott feladatok felelőseivel.'},
 {id:'training',title:'Betanítás előrehaladása',module:'training',direction:'min',unit:'%',hint:'Átfedő programok aktuális átlagos előrehaladása',action:'Egyeztess a mentorokkal a következő lépésekről.'},
 {id:'inspection',title:'Eladótéri intézkedések lezárása',module:'inspection',direction:'min',unit:'%',hint:'Időszakra eső határidők · aktuálisan elvégzett intézkedések',action:'Kövesd nyomon a nyitott eladótéri intézkedéseket.'},
 {id:'strategy',title:'Stratégiai célok teljesítése',module:'strategy',direction:'min',unit:'%',hint:'Időszakra eső határidők · aktuálisan lezárt célok',action:'Értékeld a 30–60–90 napos célokat és akadályokat.'}
];
const num=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
const sum=(a,k)=>a.reduce((s,r)=>s+num(r[k]),0);
const ratio=(a,b)=>b>0?100*a/b:null;
const range=(d,start,end)=>typeof d==='string'&&d.length===10&&d>=start&&d<=end;
const overlap=(r,start,end)=>typeof r.start==='string'&&r.start.length===10&&typeof r.end==='string'&&r.end.length===10&&r.start<=end&&r.end>=start&&r.start<=r.end;
export function validTargets(targets){
 return targets===undefined||!!(targets&&typeof targets==='object'&&!Array.isArray(targets)&&Object.entries(targets).every(([k,v])=>KPI_DEFS.some(d=>d.id===k)&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<= (['sales','promo'].includes(k)?10000:100)));
}
export function calculateKPIs(data,start,end){
 const rows=k=>Array.isArray(data[k])?data[k]:[];
 const sales=rows('sales').filter(r=>range(r.date,start,end));
 const stock=rows('stock'), promos=rows('promos').filter(r=>overlap(r,start,end));
 const training=rows('training').filter(r=>overlap(r,start,end));
 const due=(k,key)=>rows(k).filter(r=>range(r[key],start,end));
 const completed=a=>[ratio(a.filter(r=>r.status==='Elvégezve').length,a.length),a.length];
 const actual=sum(sales,'actual'), plan=sum(sales,'plan');
 const values={
 sales:[ratio(actual,plan),sales.length],margin:[ratio(sum(sales,'margin'),actual),sales.length],loss:[ratio(sum(sales,'loss'),actual),sales.length],
 availability:[ratio(stock.filter(r=>num(r.shelf)>0).length,stock.length),stock.length],
 promo:[ratio(sum(promos,'actual'),sum(promos,'plan')),promos.length],
 team:completed(due('team','date')),training:[training.length?sum(training,'progress')/training.length:null,training.length],
 inspection:completed(due('inspection','due')),strategy:completed(due('strategy','due'))
 };
 const targets=validTargets(data.kpiTargets)?data.kpiTargets||{}:{};
 return KPI_DEFS.map(def=>{
   const [value,count]=values[def.id],target=targets[def.id]??null;
   const delta=value===null||target===null?null:value-target;
   const status=value===null?'noData':target===null?'noTarget':(def.direction==='min'?delta>=-1e-9:delta<=1e-9)?'met':'missed';
   return {...def,value,count,target,delta,status};
 });
}
