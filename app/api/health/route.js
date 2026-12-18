import {db} from '../../../lib/db.js';
import {verifySession,sessionFromRequest} from '../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function GET(request){
 if(!verifySession(sessionFromRequest(request)))return Response.json({ok:false},{status:401,headers:{'Cache-Control':'no-store'}});
 try{const sql=db();await sql.query('SELECT 1 FROM kerimanager_workspace LIMIT 1',[]);return Response.json({ok:true},{headers:{'Cache-Control':'no-store'}})}catch{return Response.json({ok:false},{status:503,headers:{'Cache-Control':'no-store'}})}
}
