import {NextResponse} from 'next/server';
import {sessionFromRequest,verifySession} from '../lib/auth.js';
import {dashboardHtml} from '../lib/dashboard.js';
export const dynamic='force-dynamic';
export function GET(request){
  if(!verifySession(sessionFromRequest(request)))return NextResponse.redirect(new URL('/login',request.url));
  return new Response(dashboardHtml,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'}});
}
