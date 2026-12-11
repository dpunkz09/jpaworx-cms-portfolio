import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {COOKIE,currentAdmin,setupStatus} from '@/lib/auth.mjs';
import {readDb} from '@/lib/store.mjs';
import Dashboard from '@/components/Dashboard';
export const dynamic='force-dynamic';
export const metadata={title:'Admin dashboard',robots:{index:false,follow:false}};
export default async function Admin(){const admin=currentAdmin((await cookies()).get(COOKIE)?.value);if(!admin)redirect(setupStatus().registered?'/admin/login':'/admin/register');return <Dashboard initial={readDb()} admin={admin}/>}
