import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as stock from '../public/stock-forecast.js';
import * as kpi from '../public/kpi.js';
import * as campaigns from '../public/campaign.js';
import * as team from '../public/team-insights.js';
import * as reports from '../public/reports.js';
import * as assistant from '../public/assistant-engine.js';
test('forecast rendering, editor and task handoff with simulated DOM',()=>{
 const nodes=new Map();
 const $=s=>{if(!nodes.has(s))nodes.set(s,{innerHTML:'',textContent:'',classList:{add(){},remove(){}},addEventListener(name,fn){this[name+'Handler']=fn},showModal(){this.open=true},close(){}});return nodes.get(s)};
 const events={};
 const document={querySelector:$,addEventListener:(name,fn)=>{(events[name]??=[]).push(fn)}};
 const c=vm.createContext({...stock,...kpi,...campaigns,...team,...reports,...assistant,document,window:{scrollTo(){}},FormData:class{constructor(t){this.t=t}get(k){return this.t.values?.[k]??''}},setTimeout:()=>0,clearTimeout(){},localStorage:{getItem(){return null},setItem(){}},crypto:{randomUUID:()=>Math.random().toString()},fetch:()=>new Promise(()=>{}),console});
 const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8').replace(/^import .*;\n/gm,'');
 vm.runInContext(source+'\n globalThis.testAPI={go,open,day,getData:()=>data,forecastPage,forecastRows};',c);
 const api=c.testAPI;api.go('forecast');
 assert.match($('#content').innerHTML,/Készletfigyelő/);
 const product=api.getData().stock[0];
 Object.assign(product,{qty:35,min:20,shelf:12,sold:70,soldDays:7,leadDays:4,bufferDays:2,cycleDays:7,snapshotDate:api.day()});
 api.go('forecast');assert.match($('#content').innerHTML,/95 db/);assert.match($('#content').innerHTML,/Beszállításig kifogyhat/);
 api.open('stock',product);assert.match($('#fields').innerHTML,/name="soldDays" type="number" value="7"/);
 const btn={dataset:{forecasttask:product.id}};
 for(const fn of events.click)fn({target:{closest:()=>btn}});
 assert.match($('#fields').innerHTML,/Készletellenőrzés:/);assert.match($('#fields').innerHTML,/95 db/);
 const promo=api.getData().promos[0];Object.assign(promo,{start:api.day(),end:api.day(),campaignType:'Szezonális',productRef:product.id,plannedUnits:100,campaignSold:10});
 api.go('campaign');assert.match($('#content').innerHTML,/Kampánynaptár/);
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{campaignpick:promo.id}})}});
 assert.match($('#content').innerHTML,/55 db/);
 api.open('promos',promo);assert.match($('#fields').innerHTML,/name="productRef"/);
 for(const fn of events.change)fn({target:{id:'',dataset:{campaignid:promo.id,campaigncheck:'0'},checked:true}});
 assert.equal(promo.campaignChecks[0],true);
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{campaigntask:promo.id}})}});
 assert.match($('#fields').innerHTML,/Kampányellenőrzés:/);
 const t=api.getData().team[1];t.owner='Teszt Felelős';t.effortMinutes=90;t.status='Nyitott';
 api.go('teamview');assert.match($('#content').innerHTML,/Csapatáttekintés/);
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{teampick:team.ownerKey(t.owner)}})}});
 assert.match($('#content').innerHTML,/1,5 óra/);
 for(const fn of events.change)fn({target:{id:'',dataset:{task:t.id},checked:true}});
 assert.equal(t.completedOn,api.day());assert.equal(t.status,'Elvégezve');
 api.open('team',t);assert.match($('#fields').innerHTML,/name="completedOn"/);
 api.go('reports');assert.match($('#content').innerHTML,/Napi jelentés/);assert.match($('#content').innerHTML,/id="reportDocument"/);
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{reportpreset:'week'}})}});
 assert.match($('#content').innerHTML,/Heti jelentés/);assert.match($('#content').innerHTML,/KPI eredmények/);
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{reportpreset:'month'}})}});
 assert.match($('#content').innerHTML,/Havi jelentés/);
 api.go('assistant');assert.match($('#content').innerHTML,/Mai fókusz/);assert.match($('#content').innerHTML,/Miért jelez/);
 const key='stock:'+product.id;
 for(const fn of events.change)fn({target:{id:'',dataset:{assistantreview:key},checked:true}});
 assert.ok(api.getData().assistantReviews.keys.includes(key));
 for(const fn of events.click)fn({target:{closest:()=>({dataset:{assistanttask:key}})}});
 assert.match($('#fields').innerHTML,/Intézkedés:/);assert.match($('#fields').innerHTML,/95 db/);
 const values={name:'Teszt intézkedés',owner:'Felelős',date:api.day(),priority:'Magas',status:'Nyitott',note:'Ellenőrzés'};
 $('#form').submitHandler({preventDefault(){},target:{values}});
 assert.ok(api.getData().team.some(t=>t.assistantSource===key));
 assert.match($('#content').innerHTML,/Kapcsolt feladat/);
 const before=api.getData().team.length;
 $('#form').submitHandler({preventDefault(){},target:{values}});
 assert.equal(api.getData().team.length,before);
 
 
 
 
 
});
