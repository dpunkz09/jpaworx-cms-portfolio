import {configured,passwordMatches,issueToken,COOKIE,cookieOptions,sameOrigin,loginAllowed,failLogin,clearLogin} from '@/lib/auth.mjs';
import {json,body} from '@/lib/http';
export async function POST(req){
 if(!sameOrigin(req))return json({error:'Invalid request origin. Check APP_ORIGIN.'},403);
 if(!configured())return json({error:'Register the administrator at /admin/register first.'},503);
 if(!loginAllowed())return json({error:'Too many attempts. Try again in 15 minutes.'},429);
 try{const data=await body(req);if(!passwordMatches(data.password,data.identifier)){failLogin();return json({error:'Incorrect username, email or password.'},401);}clearLogin();const res=json({ok:true});res.cookies.set(COOKIE,issueToken(),cookieOptions());return res;}catch{failLogin();return json({error:'Invalid request.'},400);}
}
