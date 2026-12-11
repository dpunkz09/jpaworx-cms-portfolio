import {savePage,deletePage,readDb} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function PUT(req,{params}){const denied=guard(req);if(denied)return denied;try{return json({page:savePage(await body(req),(await params).id),db:readDb()});}catch(e){return errorResponse(e);}}
export async function DELETE(req,{params}){const denied=guard(req);if(denied)return denied;try{deletePage((await params).id);return json({db:readDb()});}catch(e){return errorResponse(e);}}
