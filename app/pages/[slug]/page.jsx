import {brandName} from '@/lib/model.mjs';
import {notFound} from 'next/navigation';
import {publicDb} from '@/lib/store.mjs';
import {publicSite} from '@/lib/public-site';
import PageView from '@/components/PageView';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const {slug}=await params,{settings:s,pages}=publicDb(),p=pages.find(p=>p.slug===slug);return p?{title:p.seoTitle||`${p.title} | ${brandName(s)}`,description:p.seoDescription||p.description||s.siteDescription||s.heroDescription,robots:{index:true,follow:true}}:{title:'Page not found',robots:{index:false,follow:false}};}
export default async function Page({params}){const {slug}=await params,{settings,entries,pages}=await publicSite(),page=pages.find(p=>p.slug===slug);if(!page)notFound();return <PageView page={page} settings={settings} entries={entries}/>;}
