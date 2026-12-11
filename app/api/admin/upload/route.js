import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {mediaDir} from '@/lib/store.mjs';
import {imageExt} from '@/lib/media.mjs';
import {guard,json,errorResponse} from '@/lib/http';
export const runtime='nodejs';
export async function POST(req){const denied=guard(req);if(denied)return denied;try{
 const max=5*1024*1024;const length=Number(req.headers.get('content-length')||0);if(length>max+65536)return json({error:'Image must be 5 MB or smaller.'},413);
 const form=await req.formData(),file=form.get('file');if(!(file instanceof File)||file.size===0||file.size>max)return json({error:'Choose an image up to 5 MB.'},400);
 const bytes=Buffer.from(await file.arrayBuffer()),ext=imageExt(bytes);if(!ext)return json({error:'Only PNG, JPG, WebP, GIF and ICO images are supported.'},400);
 const name=`${randomUUID()}.${ext}`;mkdirSync(mediaDir(),{recursive:true});writeFileSync(join(mediaDir(),name),bytes,{flag:'wx',mode:0o600});return json({url:`/media/${name}`},201);
 }catch(e){return errorResponse(e);}}
