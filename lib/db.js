import {validAssistantReviews,validAssistantSource} from '../public/assistant-engine.js';
import {validTaskDetails} from '../public/team-insights.js';
import {validCampaign} from '../public/campaign.js';
import {validStockForecast} from '../public/stock-forecast.js';
import {validTargets} from '../public/kpi.js';
import {neon} from '@neondatabase/serverless';
export function db(){if(!process.env.DATABASE_URL)throw Error('Missing database configuration');return neon(process.env.DATABASE_URL)}
// Separate deterministic namespace: never overwrites the original ChatGPT Site user row.
export const workspaceId=()=>process.env.VERCEL_ENV==='preview'?'vercel-preview-owner-v1':process.env.NODE_ENV==='development'?'vercel-dev-owner-v1':'vercel-owner-v1';
export const schemaKeys=['sales','stock','promos','team','training','inspection','strategy'];
export function validPayload(p){return !!(p&&typeof p==='object'&&schemaKeys.every(k=>Array.isArray(p[k])&&p[k].length<=10000&&p[k].every(r=>r&&typeof r==='object'&&typeof r.id==='string'&&r.id.length<=150))&&p.checks&&typeof p.checks==='object'&&!Array.isArray(p.checks)&&Object.values(p.checks).every(v=>Array.isArray(v)&&v.length===7&&v.every(x=>typeof x==='boolean'))&&typeof p.demo==='boolean'&&validTargets(p.kpiTargets)&&p.stock.every(validStockForecast)&&p.promos.every(validCampaign)&&p.team.every(validTaskDetails)&&p.team.every(validAssistantSource)&&validAssistantReviews(p.assistantReviews))}
