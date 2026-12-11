import {cookies} from 'next/headers';
import {COOKIE,verifyToken} from './auth.mjs';
import {publicDb} from './store.mjs';
// This is request-specific; never persist auth state in site settings.
export async function publicSite(){const db=publicDb();return {...db,settings:{...db.settings,adminSignedIn:verifyToken((await cookies()).get(COOKIE)?.value)}};}
