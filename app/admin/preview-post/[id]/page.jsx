import {cookies} from 'next/headers';
import {notFound,redirect} from 'next/navigation';
import {COOKIE,verifyToken} from '@/lib/auth.mjs';
import {readDb} from '@/lib/store.mjs';
import {themeStyle} from '@/lib/cms-model.mjs';
import {Header,Footer} from '@/components/Shared';
import {PostArticle} from '@/components/PostView';
export const dynamic='force-dynamic';
export const metadata={title:'Private post preview',robots:{index:false,follow:false}};
export default async function Preview({params}){if(!verifyToken((await cookies()).get(COOKIE)?.value))redirect('/admin/login');const {id}=await params,db=readDb(),post=db.posts.find(p=>p.id===id);if(!post)notFound();const settings={...db.settings,adminSignedIn:true};return <div className="site" style={themeStyle(settings)}><Header settings={settings} active="/posts"/><div className="preview-banner"><span>PRIVATE PREVIEW · {post.published?'Published post':'Draft post'}</span><a href="/admin">Back to admin</a></div><main className="main-shell post-detail"><PostArticle post={post} preview/></main><Footer settings={settings}/></div>}
