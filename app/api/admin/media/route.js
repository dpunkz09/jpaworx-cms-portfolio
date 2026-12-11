import {listMedia} from '@/lib/store.mjs';
import {cookies} from 'next/headers';
import {COOKIE,verifyToken} from '@/lib/auth.mjs';
import {json,errorResponse} from '@/lib/http';
export const dynamic='force-dynamic';
export async function GET(){if(!verifyToken((await cookies()).get(COOKIE)?.value))return json({error:'Sign in again to continue.'},401);try{return json({media:listMedia()});}catch(e){return errorResponse(e);}}
