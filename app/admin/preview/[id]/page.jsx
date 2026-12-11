import {cookies} from 'next/headers';
import {redirect,notFound} from 'next/navigation';
import {COOKIE,verifyToken} from '@/lib/auth.mjs';
import {readDb} from '@/lib/store.mjs';
import PageView from '@/components/PageView';
export const dynamic='force-dynamic';
export const metadata={title:'Private page preview',robots:{index:false,follow:false}};
export default async function Preview({params}){if(!verifyToken((await cookies()).get(COOKIE)?.value))redirect('/admin/login');const {id}=await params,{pages,settings,entries}=readDb(),page=pages.find(p=>p.id===id);if(!page)notFound();return <PageView page={page} settings={{...settings,adminSignedIn:true}} entries={entries.filter(e=>e.published)} preview/>;}
