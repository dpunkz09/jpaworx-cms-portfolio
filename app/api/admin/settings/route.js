import {saveSettings} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function PUT(req){const denied=guard(req);if(denied)return denied;try{return json({settings:saveSettings(await body(req))});}catch(e){return errorResponse(e);}}
