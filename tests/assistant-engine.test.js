import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAssistant,assistantTaskDraft,reviewAssistant,validAssistantReviews,validAssistantSource} from '../public/assistant-engine.js';
import {validPayload} from '../lib/db.js';
const today='2026-12-18';
const workspace=()=>({sales:[],stock:[],promos:[],team:[],training:[],inspection:[],strategy:[],checks:{},demo:false});
const stock={id:'s',name:'Termék',qty:35,shelf:12,min:20,sold:70,soldDays:7,leadDays:4,bufferDays:2,cycleDays:7,snapshotDate:today};
test('critical stock risk based on fresh data, stale data lower priority',()=>{
 let d=workspace();d.stock=[stock];
 let a=buildAssistant(d,today);assert.equal(a[0].key,'stock:s');assert.equal(a[0].level,'critical');assert.match(a[0].evidence,/95 db/);
 d.stock=[{...stock,snapshotDate:'2026-12-15',shelf:0}];a=buildAssistant(d,today);
 let f=a.find(x=>x.key==='stock:s');assert.equal(f.level,'important');assert.match(f.evidence,/Nem frissített/);assert.doesNotMatch(f.evidence,/95 db/);
});
test('all seven areas and KPI represented; no duplicate source keys',()=>{
 const d=workspace();d.stock=[stock];d.sales=[{date:today,plan:100,actual:70}];
 d.promos=[{id:'p',name:'Akció',start:today,end:'2026-12-20',status:'Tervezett'}];
 d.team=[{id:'t',name:'Feladat',date:'2026-12-17',status:'Nyitott'}];
 d.training=[{id:'l',name:'Betanítás',end:'2026-12-20',progress:50}];
 d.inspection=[{id:'i',name:'Hiba',due:today,status:'Nyitott'}];d.strategy=[{id:'g',name:'Cél',due:'2026-12-23',status:'Nyitott'}];d.kpiTargets={sales:100};
 const a=buildAssistant(d,today);assert.equal(new Set(a.map(x=>x.key)).size,a.length);
 for(const mod of ['sales','stock','promos','team','training','inspection','strategy','kpi'])assert.ok(a.some(x=>x.module===mod),mod);
 assert.equal(assistantTaskDraft(a.find(x=>x.module==='team'),today),null);
});
test('review toggle lasts one day and does not erase source risk',()=>{
 const d=workspace();d.stock=[stock];let a=buildAssistant(d,today)[0];
 d.assistantReviews=reviewAssistant(undefined,a.key,today);assert.equal(buildAssistant(d,today).find(x=>x.key===a.key).reviewed,true);
 assert.equal(buildAssistant(d,'2026-12-19').find(x=>x.key===a.key).reviewed,false);
 d.assistantReviews=reviewAssistant(d.assistantReviews,a.key,today);assert.deepEqual(d.assistantReviews.keys,[]);
});
test('draft link prevents duplicate open action but does not suppress unresolved alert',()=>{
 const d=workspace();d.stock=[stock];
 const a=buildAssistant(d,today)[0],draft=assistantTaskDraft(a,today);
 assert.equal(draft.assistantSource,a.key);assert.equal(draft.priority,'Magas');assert.equal(draft.date,today);assert.equal(draft.owner,'');
 d.team=[{...draft,id:'task1'}];let x=buildAssistant(d,today).find(a=>a.key==='stock:s');
 assert.equal(x.hasOpenTask,true);assert.equal(assistantTaskDraft(x,today),null);
 d.team[0].status='Elvégezve';x=buildAssistant(d,today).find(a=>a.key==='stock:s');
 assert.equal(x.hasOpenTask,false);assert.equal(x.linkedTask.id,'task1');assert.ok(assistantTaskDraft(x,today));
 d.stock=[{...stock,qty:500}];assert.equal(buildAssistant(d,today).some(a=>a.key==='stock:s'),false);
});
test('legacy payload and review validation',()=>{
 const d=workspace();assert.equal(validPayload(d),true);assert.equal(validAssistantReviews({date:today,keys:['x','x']}),false);assert.equal(validAssistantReviews({date:today,keys:['x']}),true);assert.equal(validAssistantSource({assistantSource:1}),false);
 assert.equal(validPayload({...d,assistantReviews:{date:today,keys:['x']}}),true);
 assert.equal(validPayload({...d,team:[{id:'t',assistantSource:'stock:s'}]}),true);
});
