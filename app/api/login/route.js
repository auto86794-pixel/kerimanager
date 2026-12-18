import {NextResponse} from 'next/server';
import {checkAccess,issueSession,cookieName,cookieOptions,sameOrigin,configured} from '../../../lib/auth.js';
export const dynamic='force-dynamic';
export async function POST(request){
 if(!configured())return new Response('A szerver nincs konfigurálva.',{status:503});
 if(!sameOrigin(request))return new Response('Érvénytelen kérés.',{status:403});
 if(Number(request.headers.get('content-length'))>4096)return new Response('Érvénytelen kérés.',{status:413});
 let value;try{const body=await request.text();if(body.length>4096)throw Error();value=new URLSearchParams(body).get('accessKey')}catch{return new Response('Érvénytelen kérés.',{status:400})}
 if(!checkAccess(value))return NextResponse.redirect(new URL('/login?error=1',request.url),303);
 const res=NextResponse.redirect(new URL('/',request.url),303);res.cookies.set(cookieName(),issueSession(),{...cookieOptions(),maxAge:43200});res.headers.set('Cache-Control','no-store');return res;
}
