import { NextResponse } from 'next/server';
import { COOKIE, verifyToken, sameOrigin } from './auth.mjs';
export function json(body,status=200){return NextResponse.json(body,{status,headers:{'Cache-Control':'no-store'}});}
export function guard(req){if(!verifyToken(req.cookies.get(COOKIE)?.value))return json({error:'Sign in again to continue.'},401);if(!sameOrigin(req))return json({error:'Invalid request origin. Check APP_ORIGIN.'},403);return null;}
export function errorResponse(e){return json({error:e instanceof Error?e.message:'Request failed.'},400);}
export async function body(req){const length=Number(req.headers.get('content-length')||0);if(length>1000000)throw Error('Request too large.');const text=await req.text();if(text.length>1000000)throw Error('Request too large.');return JSON.parse(text);}
