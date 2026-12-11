import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {mediaDir} from '@/lib/store.mjs';
export const runtime='nodejs';
export async function GET(_req,{params}){const {name}=await params;if(!/^[a-f0-9-]{36}\.(png|jpg|webp|gif|ico)$/.test(name))return new Response('Not found',{status:404});try{const b=await readFile(join(mediaDir(),name));const ext=name.split('.').pop();return new Response(b,{headers:{'Content-Type':ext==='jpg'?'image/jpeg':ext==='ico'?'image/x-icon':`image/${ext}`,'Cache-Control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff'}});}catch{return new Response('Not found',{status:404});}}
