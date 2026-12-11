import {saveNavigation} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function PUT(req){const denied=guard(req);if(denied)return denied;try{return json(saveNavigation(await body(req)));}catch(e){return errorResponse(e);}}
