import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateKPIs,validTargets} from '../public/kpi.js';
import {schemaKeys,validPayload} from '../lib/db.js';
const empty=()=>({...Object.fromEntries(schemaKeys.map(k=>[k,[]])),checks:{},demo:false});
const calculate=d=>Object.fromEntries(calculateKPIs(d,'2026-12-01','2026-12-07').map(r=>[r.id,r]));
test('empty data and historical payload remain valid',()=>{
 const d=empty();assert.equal(validPayload(d),true);assert.ok(Object.values(calculate(d)).every(x=>x.value===null&&x.status==='noData'));
});
test('weighted sales ratios, date filter and directional targets',()=>{
 const d=empty();d.sales=[{date:'2026-12-01',plan:100,actual:90,margin:20,loss:3},{date:'2026-12-07',plan:300,actual:330,margin:64,loss:1},{date:'2026-12-08',plan:10000,actual:0}];d.kpiTargets={sales:100,margin:25,loss:1};
 const r=calculate(d);assert.equal(r.sales.value,105);assert.equal(r.sales.status,'met');assert.equal(r.margin.value,20);assert.equal(r.margin.status,'missed');assert.equal(r.loss.status,'met');
});
test('seven work areas use documented scope and current statuses',()=>{
 const d=empty();d.stock=[{shelf:0},{shelf:5}];d.promos=[{start:'2026-11-30',end:'2026-12-01',plan:200,actual:100},{start:'2026-12-08',end:'2026-12-09',plan:100,actual:100}];d.training=[{start:'2026-12-01',end:'2026-12-09',progress:40}];d.team=[{date:'2026-12-01',status:'Elvégezve'},{date:'2026-12-07',status:'Nyitott'},{date:'2026-12-08',status:'Nyitott'}];d.inspection=[{due:'2026-12-01',status:'Elvégezve'}];d.strategy=[{due:'2026-12-04',status:'Nyitott'}];
 const r=calculate(d);assert.equal(r.availability.value,50);assert.equal(r.promo.value,50);assert.equal(r.training.value,40);assert.equal(r.team.value,50);assert.equal(r.inspection.value,100);assert.equal(r.strategy.value,0);assert.equal(r.strategy.status,'noTarget');
});
test('zero denominators, explicit zero targets and validation',()=>{
 const d=empty();d.sales=[{date:'2026-12-01',plan:0,actual:100,loss:0}];d.kpiTargets={loss:0};let r=calculate(d);assert.equal(r.sales.value,null);assert.equal(r.loss.target,0);assert.equal(r.loss.status,'met');
 assert.equal(validTargets({loss:-1}),false);assert.equal(validTargets({margin:101}),false);assert.equal(validTargets({sales:Infinity}),false);assert.equal(validTargets({unknown:2}),false);assert.equal(validTargets({sales:120,loss:0}),true);
 assert.equal(validPayload({...empty(),kpiTargets:{sales:120,loss:0}}),true);assert.equal(validPayload({...empty(),kpiTargets:{sales:'120'}}),false);
});
