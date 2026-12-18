import {validDate} from './campaign.js';
export const TEAM_FIELDS={effortMinutes:[0,10080]};
export const ownerKey=v=>typeof v==='string'?v.trim().replace(/\s+/g,' ').toLocaleLowerCase('hu-HU'):'';
const label=v=>typeof v==='string'?v.trim().replace(/\s+/g,' '):'';
const completed=r=>r.status==='Elvégezve';
const validEffort=v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=10080;
export function validTaskDetails(r){
 return (r.effortMinutes===undefined||r.effortMinutes===null||validEffort(r.effortMinutes))&&
 (r.completedOn===undefined||r.completedOn===null||r.completedOn===''||validDate(r.completedOn));
}
export function completionUpdate(previous,next,today){
 if(!completed(next))return {...next,completedOn:''};
 if(validDate(next.completedOn)&&next.completedOn<=today)return next;
 if(!completed(previous||{}))return {...next,completedOn:today};
 return {...next,completedOn:''};
}
const range=(v,start,end)=>validDate(v)&&v>=start&&v<=end;
const rate=(a,b)=>b?100*a/b:null;
export function taskSummary(tasks,start,end,today){
 const period=tasks.filter(r=>range(r.date,start,end));
 const finished=period.filter(completed);
 const known=finished.filter(r=>validDate(r.completedOn)&&r.completedOn<=today);
 const onTime=known.filter(r=>r.completedOn<=r.date);
 const open=tasks.filter(r=>!completed(r));
 const overdue=open.filter(r=>validDate(r.date)&&r.date<today);
 const todayDue=open.filter(r=>r.date===today);
 const high=open.filter(r=>r.priority==='Magas');
 const effort=open.filter(r=>validEffort(r.effortMinutes));
 return {period:period.length,finished:finished.length,completionRate:rate(finished.length,period.length),known:known.length,onTime:onTime.length,onTimeRate:rate(onTime.length,known.length),unknownCompletion:finished.length-known.length,open:open.length,overdue:overdue.length,todayDue:todayDue.length,high:high.length,effortMinutes:effort.reduce((n,r)=>n+r.effortMinutes,0),effortKnown:effort.length,undated:open.filter(r=>!validDate(r.date)).length};
}
export function teamInsights(tasks,training,start,end,today){
 const groups=new Map();
 function get(name){
  const key=ownerKey(name);
  if(!groups.has(key))groups.set(key,{key,label:label(name)||'Nincs megadva',tasks:[],training:[],mentored:[]});
  return groups.get(key);
 }
 for(const r of tasks)get(r.owner).tasks.push(r);
 for(const r of training){get(r.name).training.push(r);if(ownerKey(r.mentor))get(r.mentor).mentored.push(r)}
 return Array.from(groups.values()).map(g=>({...g,...taskSummary(g.tasks,start,end,today),activeTraining:g.training.filter(r=>typeof r.progress!=='number'||r.progress<100).length,activeMentoring:g.mentored.filter(r=>typeof r.progress!=='number'||r.progress<100).length})).sort((a,b)=>a.label.localeCompare(b.label,'hu'));
}
