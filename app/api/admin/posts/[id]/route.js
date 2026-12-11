import {savePost,deletePost,readDb} from '@/lib/store.mjs';
import {guard,json,body,errorResponse} from '@/lib/http';
export async function PUT(req,{params}){const denied=guard(req);if(denied)return denied;try{return json({post:savePost(await body(req),(await params).id),posts:readDb().posts});}catch(e){return errorResponse(e);}}
export async function DELETE(req,{params}){const denied=guard(req);if(denied)return denied;try{deletePost((await params).id);return json({posts:readDb().posts});}catch(e){return errorResponse(e);}}
