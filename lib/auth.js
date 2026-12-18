import {createHmac,timingSafeEqual} from 'node:crypto';
const key=()=>process.env.ADMIN_ACCESS_KEY||'';
const secret=()=>process.env.AUTH_SECRET||'';
export const configured=()=>key().length>=32&&secret().length>=32;
export const cookieName=()=>process.env.NODE_ENV==='production'?'__Host-km-session':'km-session';
export const cookieOptions=()=>({httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/'});
const MAC=(value)=>createHmac('sha256',secret()).update(key()).update('\0').update(value).digest('base64url');
function eq(a,b){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
export function checkAccess(value){return configured()&&typeof value==='string'&&value.length<=512&&eq(value,key())}
export function issueSession(now=Date.now()){if(!configured())throw Error('Missing configuration');const expiry=String(Math.floor(now/1000)+12*60*60);return expiry+'.'+MAC(expiry)}
export function verifySession(token,now=Date.now()){if(!configured()||typeof token!=='string'||token.length>120)return false;const [exp,sig,...extra]=token.split('.');if(extra.length||!/^\d{10,12}$/.test(exp)||!sig||Number(exp)<=Math.floor(now/1000)||Number(exp)>Math.floor(now/1000)+12*60*60)return false;return eq(sig,MAC(exp))}
export function sessionFromRequest(request){const c=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName()+'='));return c?c.slice(cookieName().length+1):null}
export function sameOrigin(request){const origin=request.headers.get('origin');const url=new URL(request.url);return request.headers.get('sec-fetch-site')!=='cross-site'&&!!origin&&origin===url.origin}
