import {forecastStock} from './stock-forecast.js';
export const CAMPAIGN_TYPES=['Akció','Szezonális','Tematikus','Helyi kampány'];
export const CAMPAIGN_CHECKS=['Termékválaszték és készlet ellenőrizve','Ár és akciós feltételek ellenőrizve','Kihelyezés és árjelzés előkészítve','Csapat tájékoztatva','Indítás / eladótéri ellenőrzés megtörtént'];
export const CAMPAIGN_FIELDS={plannedUnits:[0,1e9],uplift:[0,10000],campaignSold:[0,1e9]};
const numeric=(v,min=0,max=1e9)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validCampaign(r){
 return Object.entries(CAMPAIGN_FIELDS).every(([k,[min,max]])=>r[k]===undefined||r[k]===null||numeric(r[k],min,max))&&
 (r.campaignType===undefined||r.campaignType===''||CAMPAIGN_TYPES.includes(r.campaignType))&&
 (r.productRef===undefined||(typeof r.productRef==='string'&&r.productRef.length<=150))&&
 (r.campaignChecks===undefined||(Array.isArray(r.campaignChecks)&&r.campaignChecks.length===CAMPAIGN_CHECKS.length&&r.campaignChecks.every(v=>typeof v==='boolean')));
}
const ms=86400000;
export function daysBetween(a,b){return validDate(a)&&validDate(b)?(Date.parse(b)-Date.parse(a))/ms:null}
export const overlaps=(r,a,b)=>validDate(r.start)&&validDate(r.end)&&r.start<=r.end&&r.start<=b&&r.end>=a;
export const openCampaign=r=>r.status!=='Lezárt';
export function campaignInfo(r,stockRows,campaigns,today){
 const days=daysBetween(r.start,r.end),duration=days!==null&&days>=0?days+1:null;
 const stock=r.productRef?stockRows.find(s=>s.id===r.productRef):null;
 const f=stock?forecastStock(stock,today):null;
 const checks=Array.isArray(r.campaignChecks)&&r.campaignChecks.length===CAMPAIGN_CHECKS.length?r.campaignChecks:CAMPAIGN_CHECKS.map(()=>false);
 const checked=checks.filter(v=>v===true).length;
 const fullDemand=duration===null?null:numeric(r.plannedUnits)?Math.ceil(r.plannedUnits):f?.daily>0&&numeric(r.uplift,0,10000)?Math.ceil(f.daily*(1+r.uplift/100)*duration):null;
 const demandSource=numeric(r.plannedUnits)?'Kézi terv':fullDemand!==null?'Fogyási átlag × növekedés':'Nincs termékigény-terv';
 const phase=!duration?'invalid':today<r.start?'upcoming':today>r.end?'past':'running';
 const remaining=phase==='upcoming'?fullDemand:phase==='running'&&fullDemand!==null&&numeric(r.campaignSold)?Math.max(0,Math.ceil(fullDemand-r.campaignSold)):null;
 const currentStock=f?.fresh&&!f.inconsistent&&numeric(stock.qty)?stock.qty:null;
 const gap=remaining!==null&&currentStock!==null&&openCampaign(r)?Math.max(0,remaining-currentStock):null;
 const concurrent=stock&&openCampaign(r)?campaigns.filter(other=>other.id!==r.id&&other.productRef===r.productRef&&openCampaign(other)&&overlaps(other,r.start,r.end)&&other.end>=today).length:0;
 const attainment=numeric(r.plan)&&r.plan>0&&numeric(r.actual)?100*r.actual/r.plan:null;
 const nearing=duration&&phase!=='past'&&daysBetween(today,r.start)<=3&&openCampaign(r);
 const preparationRisk=!!(nearing&&checked<CAMPAIGN_CHECKS.length);
 const review=phase==='past'&&openCampaign(r);
 return {r,stock,phase,duration,checks,checked,fullDemand,demandSource,remaining,currentStock,gap,concurrent,attainment,preparationRisk,review,active:phase==='running'&&openCampaign(r)};
}
export function monthGrid(month){
 if(!/^\d{4}-\d{2}$/.test(month)||!validDate(month+'-01'))return [];
 const start=new Date(month+'-01T00:00:00Z'),offset=(start.getUTCDay()+6)%7;
 return Array.from({length:42},(_,i)=>new Date(start.getTime()+(i-offset)*ms).toISOString().slice(0,10));
}
export function shiftMonth(month,delta){const d=new Date(month+'-01T00:00:00Z');d.setUTCMonth(d.getUTCMonth()+delta);return d.toISOString().slice(0,7)}
export function monthEnd(month){return new Date(Date.parse(shiftMonth(month,1)+'-01')-ms).toISOString().slice(0,10)}
