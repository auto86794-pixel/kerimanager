import test from 'node:test';
import assert from 'node:assert/strict';
import {campaignInfo,validCampaign,monthGrid,shiftMonth,monthEnd,CAMPAIGN_CHECKS,overlaps} from '../public/campaign.js';
import {schemaKeys,validPayload} from '../lib/db.js';
const today='2026-12-18';
const stock={id:'s',qty:35,shelf:12,min:20,sold:70,soldDays:7,snapshotDate:today};
const promo={id:'p',productRef:'s',start:'2026-12-20',end:'2026-12-22',status:'Tervezett',uplift:50,plan:10000,actual:5000};
const calc=(r=promo,stocks=[stock],campaigns=[r])=>campaignInfo(r,stocks,campaigns,today);
test('date grid and inclusive campaign range',()=>{
 let days=monthGrid('2026-12');assert.equal(days.length,42);assert.equal(days[0],'2026-11-30');assert.equal(monthEnd('2028-02'),'2028-02-29');assert.equal(shiftMonth('2026-12',1),'2027-01');assert.equal(overlaps(promo,'2026-12-22','2026-12-22'),true);
});
test('upcoming demand, manual override and stock comparison',()=>{
 let c=calc();assert.equal(c.duration,3);assert.equal(c.fullDemand,45);assert.equal(c.remaining,45);assert.equal(c.currentStock,35);assert.equal(c.gap,10);assert.equal(c.attainment,50);assert.equal(c.preparationRisk,true);
 c=calc({...promo,plannedUnits:70});assert.equal(c.fullDemand,70);assert.equal(c.gap,35);
 c=calc({...promo,plannedUnits:0});assert.equal(c.fullDemand,0);assert.equal(c.gap,0);
});
test('running campaign requires sold units; stale inventory and missing links',()=>{
 const r={...promo,start:today,end:'2026-12-20',plannedUnits:100,status:'Aktív'};
 assert.equal(calc(r).remaining,null);assert.equal(calc({...r,campaignSold:40}).gap,25);
 assert.equal(calc({...r,campaignSold:110}).remaining,0);
 assert.equal(calc(promo,[{...stock,snapshotDate:'2026-12-14'}]).gap,null);
 assert.equal(calc(promo,[]).fullDemand,null);assert.equal(calc({...promo,plannedUnits:50},[]).gap,null);
});
test('overlapping campaigns flagged, readiness and past closure',()=>{
 const other={...promo,id:'other',start:'2026-12-22',end:'2026-12-24'};
 assert.equal(calc(promo,[stock],[promo,other]).concurrent,1);
 assert.equal(calc(promo,[stock],[promo,{...other,status:'Lezárt'}]).concurrent,0);
 assert.equal(calc({...promo,campaignChecks:CAMPAIGN_CHECKS.map(()=>true)}).preparationRisk,false);
 assert.equal(calc({...promo,start:'2026-12-01',end:'2026-12-02'}).review,true);
 assert.equal(calc({...promo,status:'Lezárt'}).gap,null);
});
test('new fields optional and old payload still valid',()=>{
 assert.equal(validCampaign({}),true);assert.equal(validCampaign({...promo,plannedUnits:-1}),false);assert.equal(validCampaign({...promo,campaignChecks:[true]}),false);assert.equal(validCampaign({...promo,plannedUnits:0,campaignChecks:CAMPAIGN_CHECKS.map(()=>false)}),true);
 let p={...Object.fromEntries(schemaKeys.map(k=>[k,[]])),checks:{},demo:false,promos:[promo]};assert.equal(validPayload(p),true);assert.equal(validPayload({...p,promos:[{...promo,campaignSold:-1}]}),false);
});
