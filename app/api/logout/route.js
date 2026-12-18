import {NextResponse} from 'next/server';
import {cookieName,cookieOptions,sameOrigin} from '../../../lib/auth.js';
export function POST(request){
 if(!sameOrigin(request))return new Response('Érvénytelen kérés.',{status:403});
 const res=NextResponse.redirect(new URL('/login',request.url),303);res.cookies.set(cookieName(),'',{...cookieOptions(),maxAge:0});res.headers.set('Cache-Control','no-store');return res;
}
