import {COOKIE,cookieOptions,sameOrigin,revokeToken} from '@/lib/auth.mjs';
import {json} from '@/lib/http';
export async function POST(req){if(!sameOrigin(req))return json({error:'Invalid origin.'},403);revokeToken(req.cookies.get(COOKIE)?.value);const res=json({ok:true});res.cookies.set(COOKIE,'',{...cookieOptions(),maxAge:0});return res;}
