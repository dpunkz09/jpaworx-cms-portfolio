import {brandName} from '@/lib/model.mjs';
import './globals.css';
import {publicDb} from '@/lib/store.mjs';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function generateMetadata(){const {settings:s}=publicDb();return {title:s.siteTitle||brandName(s),description:s.siteDescription||s.heroDescription,icons:{icon:s.favicon||'/icon.svg',apple:s.logo||s.favicon||'/icon.svg'}};}
export default function RootLayout({children}){return <html lang="en"><body>{children}</body></html>}
