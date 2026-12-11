import {brandName} from '@/lib/model.mjs';
import Catalog from '@/components/Catalog';
import {publicDb} from '@/lib/store.mjs';
import {publicSite} from '@/lib/public-site';
import {TYPES} from '@/lib/model.mjs';
export const dynamic='force-dynamic';
export async function generateMetadata(){const {settings:s}=publicDb();return {title:`${s.heroTitle} | ${brandName(s)}`,description:s.heroDescription};}
export default async function Page({searchParams}){const db=await publicSite(),params=await searchParams;return <Catalog {...db} basePath="/catalog" initialType={TYPES.includes(params?.type)?params.type:'All'}/>;}
