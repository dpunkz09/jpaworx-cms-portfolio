import {brandName} from '@/lib/model.mjs';
import Catalog from '@/components/Catalog';
import PageView from '@/components/PageView';
import {publicDb} from '@/lib/store.mjs';
import {publicSite} from '@/lib/public-site';
import {TYPES} from '@/lib/model.mjs';
export const dynamic='force-dynamic';
export async function generateMetadata(){const {settings:s,pages}=publicDb(),page=pages.find(p=>p.id===s.homePageId);return {title:page?.seoTitle||s.siteTitle||`${brandName(s)} | ${page?.title||s.heroTitle}`,description:page?.seoDescription||s.siteDescription||page?.description||s.heroDescription};}
export default async function Home({searchParams}){const db=await publicSite(),params=await searchParams,page=db.pages.find(p=>p.id===db.settings.homePageId);if(page&&!TYPES.includes(params?.type))return <PageView page={page} settings={db.settings} entries={db.entries} active="/" homepage posts={db.posts}/>;return <Catalog {...db} homepage initialType={TYPES.includes(params?.type)?params.type:'All'}/>;}
