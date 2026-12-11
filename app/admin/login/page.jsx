import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {COOKIE,verifyToken,setupStatus} from '@/lib/auth.mjs';
import {DEFAULT_SETTINGS} from '@/lib/model.mjs';
import {readDb} from '@/lib/store.mjs';
import Login from '@/components/Login';
export const dynamic='force-dynamic';
export const metadata={title:'Admin sign in',robots:{index:false,follow:false}};
export default async function Page(){if(verifyToken((await cookies()).get(COOKIE)?.value))redirect('/admin');const status=setupStatus();if(!status.registered)redirect('/admin/register');return <Login settings={readDb().settings||DEFAULT_SETTINGS} configured={status.ready}/>}
