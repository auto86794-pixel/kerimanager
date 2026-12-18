import {db,workspaceId,validPayload} from '../../../lib/db.js';
import {verifySession,sessionFromRequest,sameOrigin} from '../../../lib/auth.js';
export const dynamic='force-dynamic';
const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export async function GET(request){
 if(!verifySession(sessionFromRequest(request)))return json({error:'Bejelentkezés szükséges.'},401);
 try{const sql=db();const rows=await sql.query('SELECT payload,revision::int AS revision,updated_at FROM kerimanager_workspace WHERE user_id=$1',[workspaceId()]);return json(rows.length?{data:rows[0].payload,revision:rows[0].revision,updatedAt:rows[0].updated_at}:{data:null,revision:0})}
 catch(err){console.error('workspace read failed',err?.code||'unknown');return json({error:'Az adatbázis átmenetileg nem elérhető.'},503)}
}
export async function PUT(request){
 if(!verifySession(sessionFromRequest(request)))return json({error:'Bejelentkezés szükséges.'},401);
 if(!sameOrigin(request))return json({error:'Érvénytelen kérés.'},403);
 if(!request.headers.get('content-type')?.includes('application/json'))return json({error:'Érvénytelen tartalom.'},415);
 if(Number(request.headers.get('content-length'))>2000000)return json({error:'Túl nagy adatmentés.'},413);
 let body;try{const raw=await request.text();if(raw.length>2000000)return json({error:'Túl nagy adatmentés.'},413);body=JSON.parse(raw)}catch{return json({error:'Érvénytelen JSON.'},400)}
 if(!validPayload(body?.data)||!Number.isSafeInteger(body.revision)||body.revision<0)return json({error:'Érvénytelen adat.'},400);
 try{const sql=db(),payload=JSON.stringify(body.data),owner=workspaceId();
 const rows=body.revision===0?await sql.query('INSERT INTO kerimanager_workspace(user_id,payload) VALUES ($1,$2::jsonb) ON CONFLICT(user_id) DO NOTHING RETURNING revision::int AS revision,updated_at',[owner,payload]):await sql.query('UPDATE kerimanager_workspace SET payload=$2::jsonb,revision=revision+1,updated_at=now() WHERE user_id=$1 AND revision=$3 RETURNING revision::int AS revision,updated_at',[owner,payload,body.revision]);
 return rows.length?json({revision:rows[0].revision,updatedAt:rows[0].updated_at}):json({error:'Az adatokat egy másik munkamenet módosította.'},409)
 }catch(err){console.error('workspace write failed',err?.code||'unknown');return json({error:'Az adatbázis átmenetileg nem elérhető.'},503)}
}
