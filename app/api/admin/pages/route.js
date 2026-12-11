import {savePage,readDb} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function POST(req){const denied=guard(req);if(denied)return denied;try{return json({page:savePage(await body(req)),db:readDb()},201);}catch(e){return errorResponse(e);}}
