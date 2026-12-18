// Transparent, deterministic inventory decision support. No automatic order is sent.
const validNumber=(v,min=0,max=1e9)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export const STOCK_FORECAST_FIELDS={soldDays:[1,365],leadDays:[0,365],bufferDays:[0,365],cycleDays:[1,365]};
const dateValid=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validStockForecast(r){
 return Object.entries(STOCK_FORECAST_FIELDS).every(([k,[min,max]])=>r[k]===undefined||r[k]===null||validNumber(r[k],min,max))&&
 (r.snapshotDate===undefined||r.snapshotDate===null||r.snapshotDate===''||dateValid(r.snapshotDate));
}
export const riskLabels={empty:'Készlethiány',shelf:'Polchiány',urgent:'Kifogyás beszállításig',reorder:'Utánrendelési pont',minimum:'Minimum alatt',review:'Adatellenőrzés',nodata:'Hiányzó adatok',steady:'Rendben',noSales:'Nincs mért fogyás'};
export function forecastStock(row,today){
 const qty=validNumber(row.qty)?row.qty:null,min=validNumber(row.min)?row.min:null,shelf=validNumber(row.shelf)?row.shelf:null;
 const age=dateValid(row.snapshotDate)&&dateValid(today)?(Date.parse(today)-Date.parse(row.snapshotDate))/86400000:null;
 const fresh=age!==null&&age>=0&&age<=2;
 const daily=validNumber(row.sold)&&validNumber(row.soldDays,1,365)?row.sold/row.soldDays:null;
 const coverage=qty!==null&&daily>0?qty/daily:null;
 const lead=validNumber(row.leadDays,0,365)?row.leadDays:null;
 const buffer=validNumber(row.bufferDays,0,365)?row.bufferDays:null;
 const cycle=validNumber(row.cycleDays,1,365)?row.cycleDays:null;
 const threshold=daily>0&&lead!==null&&buffer!==null&&min!==null?Math.ceil(Math.max(min,daily*(lead+buffer))):null;
 const target=threshold!==null&&cycle!==null?Math.ceil(threshold+daily*cycle):null;
 const inconsistent=qty!==null&&shelf!==null&&shelf>qty;
 const reliable=fresh&&!inconsistent&&qty!==null&&shelf!==null;
 const missingInputs=!fresh||daily===null||lead===null||buffer===null||cycle===null||qty===null||min===null||shelf===null;
 const urgent=reliable&&coverage!==null&&lead!==null&&coverage<=lead;
 const trigger=reliable&&threshold!==null&&qty<=threshold;
 const minimum=qty!==null&&min!==null&&qty<min;
 const shelfGap=shelf===0;
 let risk,action;
 if(inconsistent){risk='review';action='A polckészlet nem lehet nagyobb a teljes készletnél. Ellenőrizd a darabszámokat.'}
 else if(qty===0){risk='empty';action='Ellenőrizd a tényleges készletet, a nyitott rendeléseket és a beszállítás lehetőségét.'}
 else if(shelfGap){risk='shelf';action='Ellenőrizd a raktári készletet, intézkedj a polcfeltöltésről.'}
 else if(urgent){risk='urgent';action='Egyeztess gyorsított beszerzésről; a készlet a szokásos beszállításig elfogyhat.'}
 else if(trigger){risk='reorder';action='Ellenőrizd a nyitott rendeléseket és az ajánlott mennyiséget.'}
 else if(minimum){risk='minimum';action='A minimumkészlet alatti tételt ellenőrizd és egyeztess utánpótlásról.'}
 else if(age!==null&&!fresh){risk='review';action='Frissítsd a készlet és fogyás adatait; a pillanatkép nem aktuális.'}
 else if(missingInputs){risk='nodata';action='Add meg a friss készletdátumot, fogyási időszakot és az utánpótlási paramétereket.'}
 else if(daily===0){risk='noSales';action='Nincs mért eladás; ellenőrizd, hogy valóban nincs kereslet vagy készlethiány torzítja az adatot.'}
 else{risk='steady';action='Jelenleg nincs jelzett utánrendelési kockázat.'}
 // Positive recommendation only for fresh, coherent stock; open POs are excluded.
 const order=reliable&&target!==null&&trigger?Math.max(0,Math.ceil(target-qty)):null;
 return {row,risk,action,age,fresh,daily,coverage,lead,threshold,target,order,urgent,trigger,minimum,shelfGap,inconsistent,missingInputs};
}
const abcRank=v=>({A:0,B:1,C:2}[v]??3);
const rank={empty:0,shelf:1,urgent:2,reorder:3,minimum:4,review:5,nodata:6,noSales:7,steady:8};
export function forecastList(rows,today){return rows.map(r=>forecastStock(r,today)).sort((a,b)=>rank[a.risk]-rank[b.risk]||Number(b.urgent)-Number(a.urgent)||(abcRank(a.row.abc)-abcRank(b.row.abc))||(a.coverage??Infinity)-(b.coverage??Infinity))}
