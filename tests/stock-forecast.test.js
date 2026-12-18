import test from 'node:test';
import assert from 'node:assert/strict';
import {forecastStock,forecastList,validStockForecast} from '../public/stock-forecast.js';
import {validPayload,schemaKeys} from '../lib/db.js';
const today='2026-12-18';
const product={id:'one',name:'Teszt',abc:'A',qty:35,min:20,shelf:12,sold:70,soldDays:7,leadDays:4,bufferDays:2,cycleDays:7,snapshotDate:today};
test('daily sales, coverage, lead risk and order quantity',()=>{
 const f=forecastStock(product,today);assert.equal(f.daily,10);assert.equal(f.coverage,3.5);assert.equal(f.threshold,60);assert.equal(f.target,130);assert.equal(f.order,95);assert.equal(f.risk,'urgent');
});
test('reorder point, min stock floor, no order above threshold',()=>{
 assert.equal(forecastStock({...product,qty:60},today).risk,'reorder');
 assert.equal(forecastStock({...product,qty:60},today).order,70);
 assert.equal(forecastStock({...product,qty:61},today).order,null);
 const f=forecastStock({...product,min:100,qty:90},today);assert.equal(f.threshold,100);assert.equal(f.order,80);
});
test('zero sales, unknown period, missing inputs, stale and future dates',()=>{
 const f=forecastStock({...product,sold:0},today);assert.equal(f.daily,0);assert.equal(f.coverage,null);assert.equal(f.order,null);assert.equal(f.risk,'noSales');
 for(const patch of [{soldDays:null},{cycleDays:null},{leadDays:null},{bufferDays:null},{snapshotDate:'2026-12-15'},{snapshotDate:'2026-12-19'},{snapshotDate:''}]){
  assert.equal(forecastStock({...product,...patch},today).order,null);
 }
 assert.equal(forecastStock({...product,snapshotDate:'2026-12-16'},today).fresh,true);
});
test('stock and shelf gaps distinguished, conflicting stock blocked',()=>{
 assert.equal(forecastStock({...product,shelf:0},today).risk,'shelf');
 assert.equal(forecastStock({...product,qty:0,shelf:0},today).risk,'empty');
 const f=forecastStock({...product,shelf:99},today);assert.equal(f.risk,'review');assert.equal(f.order,null);
});
test('priority sorting and legacy payload validation',()=>{
 const old={id:'old',qty:15,min:5,shelf:2,sold:20};assert.equal(validStockForecast(old),true);assert.equal(forecastStock(old,today).order,null);
 assert.equal(validStockForecast({...product,soldDays:0}),false);
 assert.equal(validStockForecast({...product,leadDays:0,bufferDays:0}),true);
 assert.equal(validStockForecast({...product,snapshotDate:'2026-02-31'}),false);
 const p={...Object.fromEntries(schemaKeys.map(k=>[k,[]])),checks:{},demo:false,stock:[old,product]};
 assert.equal(validPayload(p),true);assert.equal(validPayload({...p,stock:[{...product,cycleDays:-1}]}),false);
 const sorted=forecastList([{...product,id:'ok',qty:200},{...product,id:'empty',qty:0,shelf:0}],today);assert.equal(sorted[0].row.id,'empty');
});
