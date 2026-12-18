import test from 'node:test';
import assert from 'node:assert/strict';
import {reportRange,validReportRange,createReport,reportCsvRows} from '../public/reports.js';
const today='2026-12-18';
const workspace=()=>({sales:[],stock:[],promos:[],team:[],training:[],inspection:[],strategy:[],checks:{},demo:false});
test('presets and ranges include today, month-to-date and bounded custom',()=>{
 assert.deepEqual(reportRange('day',today),{start:today,end:today});
 assert.deepEqual(reportRange('week',today),{start:'2026-12-12',end:today});
 assert.deepEqual(reportRange('month',today),{start:'2026-12-01',end:today});
 assert.equal(validReportRange('2026-12-19','2026-12-19',today),false);
 assert.equal(validReportRange('2025-01-01',today,today),false);
 assert.equal(validReportRange('2026-02-31',today,today),false);
});
test('empty data distinct from actual zero and absent days',()=>{
 const d=workspace(),r=createReport(d,today,today,today);
 assert.equal(r.current.actual,null);assert.equal(r.current.plan,null);assert.equal(r.change,null);assert.equal(r.trend[0].actual,null);
 assert.equal(r.sections.length,7);assert.equal(r.kpis.length,9);assert.ok(r.actions.some(a=>a.title.includes('lefedettség')));
 d.sales.push({date:today,plan:100,actual:0});let z=createReport(d,today,today,today);assert.equal(z.current.actual,0);assert.equal(z.current.days,1);assert.equal(z.current.attainment,0);
});
test('weighted totals, area grouping, equal prior period and change',()=>{
 const d=workspace();d.sales=[
 {date:'2026-12-15',area:'A',plan:100,actual:100},{date:'2026-12-16',area:'A',plan:100,actual:100},
 {date:'2026-12-17',area:'A',plan:100,actual:120,transactions:4},{date:'2026-12-18',area:'A',plan:100,actual:120,transactions:4},{date:'2026-12-18',area:'B',plan:80,actual:60,transactions:2}
 ];
 let r=createReport(d,'2026-12-17',today,today);assert.equal(r.current.actual,300);assert.equal(r.current.plan,280);assert.equal(r.current.basket,30);assert.equal(r.previous.actual,200);assert.equal(r.change,50);assert.equal(r.areas.length,2);assert.equal(r.trend[1].actual,180);
 d.sales.splice(0,1);r=createReport(d,'2026-12-17',today,today);assert.equal(r.change,null);assert.equal(r.previous.actual,100);
});
test('snapshot and timeframe distinction, checks, current action suggestions',()=>{
 const d=workspace();d.stock=[{id:'p',qty:0,shelf:0,min:5}];d.team=[{id:'t',owner:'',date:'2026-12-17',status:'Nyitott'}];d.promos=[{id:'c',start:'2026-11-30',end:'2026-12-03',plan:1000,actual:400,status:'Lezárt'}];d.checks['2026-12-01']=Array(7).fill(true);
 const r=createReport(d,'2026-12-01','2026-12-03',today);
 assert.equal(r.sections[1].items[1].value,1);assert.equal(r.sections[2].items[2].value,400);assert.equal(r.sections[3].items[0].value,0);assert.equal(r.sections[3].items[5].value,1);assert.equal(r.sections[5].items[1].value,1);assert.ok(r.actions.some(a=>a.module==='teamview'));
});
test('CSV rows are uniform and include period, scope, KPIs, trends and actions',()=>{
 const d=workspace();d.demo=true;const r=createReport(d,today,today,today),rows=reportCsvRows(r);assert.ok(rows.every(x=>x.length===rows[0].length));assert.ok(rows.some(x=>x[4]==='KPI'));assert.ok(rows.some(x=>x[4]==='Napi forgalom'));assert.ok(rows.some(x=>x[4]==='Intézkedési javaslat'));assert.equal(rows[1][3],'Bemutató');
});
