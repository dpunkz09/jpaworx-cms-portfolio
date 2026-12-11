import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {COOKIE,verifyToken,setupStatus} from '@/lib/auth.mjs';
import {readDb} from '@/lib/store.mjs';
import Login from '@/components/Login';
export const dynamic='force-dynamic';
export const metadata={title:'Set up administrator',robots:{index:false,follow:false}};
export default async function Register(){if(verifyToken((await cookies()).get(COOKIE)?.value))redirect('/admin');const status=setupStatus();if(status.registered)redirect('/admin/login');return <Login settings={readDb().settings} configured={status.ready} registration/>;}
