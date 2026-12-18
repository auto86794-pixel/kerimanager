import test from 'node:test';
import assert from 'node:assert/strict';
import {teamInsights,taskSummary,completionUpdate,validTaskDetails,ownerKey} from '../public/team-insights.js';
import {schemaKeys,validPayload} from '../lib/db.js';
const start='2026-12-12',end='2026-12-18',today=end;
const tasks=[
 {id:'a',owner:'Anna',date:'2026-12-12',status:'Elvégezve',completedOn:'2026-12-12'},
 {id:'b',owner:' anna ',date:'2026-12-16',status:'Elvégezve',completedOn:'2026-12-17'},
 {id:'c',owner:'Anna',date:'2026-12-16',status:'Elvégezve'},
 {id:'d',owner:'Anna',date:'2026-12-17',status:'Nyitott',effortMinutes:90,priority:'Magas'},
 {id:'e',owner:'Anna',date:'2026-12-20',status:'Nyitott'},
 {id:'f',owner:'',date:'2026-12-10',status:'Nyitott',effortMinutes:30}
];
test('period, on-time known denominator and all open workload',()=>{
 const s=taskSummary(tasks,start,end,today);
 assert.equal(s.period,4);assert.equal(s.finished,3);assert.equal(s.completionRate,75);
 assert.equal(s.known,2);assert.equal(s.onTime,1);assert.equal(s.onTimeRate,50);assert.equal(s.unknownCompletion,1);
 assert.equal(s.open,3);assert.equal(s.overdue,2);assert.equal(s.effortKnown,2);assert.equal(s.effortMinutes,120);
});
test('name normalization, missing owner and mentor grouping',()=>{
 const g=teamInsights(tasks,[{name:'Béla',mentor:' ANNA ',progress:35},{name:'Béla',mentor:'Anna',progress:100}],start,end,today);
 assert.equal(g.length,3);assert.equal(g.find(x=>x.key===ownerKey('Anna')).tasks.length,5);assert.equal(g.find(x=>x.key==='anna').activeMentoring,1);assert.equal(g.find(x=>x.key==='béla').activeTraining,1);assert.equal(g.find(x=>x.key==='').open,1);
});
test('completion date on transition and legacy date left unknown',()=>{
 const open={status:'Nyitott'},done={status:'Elvégezve'};
 assert.equal(completionUpdate(open,done,today).completedOn,today);
 assert.equal(completionUpdate(done,done,today).completedOn,'');
 assert.equal(completionUpdate(open,{...done,completedOn:'2026-12-15'},today).completedOn,'2026-12-15');
 assert.equal(completionUpdate(done,{...open,completedOn:today},today).completedOn,'');
});
test('zero-denominator and zero estimate distinguished',()=>{
 const s=taskSummary([{id:'a',date:'2026-12-20',status:'Nyitott',effortMinutes:0}],start,end,today);
 assert.equal(s.completionRate,null);assert.equal(s.onTimeRate,null);assert.equal(s.effortKnown,1);assert.equal(s.effortMinutes,0);
});
test('legacy records valid, new fields bounds checked',()=>{
 assert.equal(validTaskDetails({}),true);assert.equal(validTaskDetails({effortMinutes:-1}),false);assert.equal(validTaskDetails({completedOn:'2026-02-31'}),false);
 const p={...Object.fromEntries(schemaKeys.map(k=>[k,[]])),checks:{},demo:false,team:tasks};
 assert.equal(validPayload(p),true);assert.equal(validPayload({...p,team:[{id:'x',effortMinutes:10081}]}),false);
});
