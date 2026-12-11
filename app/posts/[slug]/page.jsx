import {brandName} from '@/lib/model.mjs';
import {notFound} from 'next/navigation';
import {publicDb} from '@/lib/store.mjs';
import {publicSite} from '@/lib/public-site';
import {themeStyle} from '@/lib/cms-model.mjs';
import {Header,Footer} from '@/components/Shared';
import {PostArticle,PostGrid} from '@/components/PostView';
import {postExcerpt} from '@/lib/post-model.mjs';
import Icon from '@/components/Icon';
export const dynamic='force-dynamic';
export async function generateMetadata({params}){const {slug}=await params,{settings:s,posts}=publicDb(),p=posts.find(p=>p.slug===slug);return p?{title:p.seoTitle||`${p.title} | ${brandName(s)}`,description:p.seoDescription||postExcerpt(p)}:{title:'Post not found',robots:{index:false,follow:false}};}
export default async function Post({params}){const {slug}=await params,{settings,posts}=await publicSite(),post=posts.find(p=>p.slug===slug);if(!post)notFound();const related=posts.filter(p=>p.id!==post.id).slice(0,3);return <div className="site" style={themeStyle(settings)}><Header settings={settings} active="/posts"/><main className="main-shell post-detail"><a className="back-link" href="/posts"><Icon name="back" size={16}/> All posts</a><PostArticle post={post}/>{related.length>0&&<section className="recent-posts"><div className="cms-section-heading"><h2>More from the journal</h2></div><PostGrid posts={related}/></section>}</main><Footer settings={settings}/></div>}
