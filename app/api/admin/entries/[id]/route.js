import {saveEntry,deleteEntry} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function PUT(req,{params}){const denied=guard(req);if(denied)return denied;try{return json({entry:saveEntry(await body(req),(await params).id)});}catch(e){return errorResponse(e);}}
export async function DELETE(req,{params}){const denied=guard(req);if(denied)return denied;try{deleteEntry((await params).id);return json({ok:true});}catch(e){return errorResponse(e);}}
