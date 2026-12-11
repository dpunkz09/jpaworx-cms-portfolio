import {brandName} from '@/lib/model.mjs';
import {publicSite} from '@/lib/public-site';
import {publicDb} from '@/lib/store.mjs';
import {themeStyle} from '@/lib/cms-model.mjs';
import {Header,Footer} from '@/components/Shared';
import {PostGrid} from '@/components/PostView';
import Icon from '@/components/Icon';
export const dynamic='force-dynamic';
export async function generateMetadata(){const {settings:s}=publicDb();return {title:`Posts | ${brandName(s)}`,description:'Latest news, announcements and development updates.'};}
export default async function Posts(){const {settings,posts}=await publicSite();return <div className="site" style={themeStyle(settings)}><Header settings={settings} active="/posts"/><main className="main-shell"><section className="hero"><div><div className="eyebrow">STUDIO JOURNAL · {posts.length} POSTS</div><h1>Posts</h1><p>Explore the latest news, release announcements and development updates.</p></div></section>{posts.length?<PostGrid posts={posts}/>:<div className="empty"><Icon name="edit" size={36}/><h2>No published posts yet</h2><p>Check back for new articles and announcements.</p><a className="btn btn-quiet" href="/">Back to homepage</a></div>}</main><Footer settings={settings}/></div>}
