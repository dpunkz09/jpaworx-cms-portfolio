import {themeStyle,linkUrl} from '@/lib/cms-model.mjs';
import {filterEntries} from '@/lib/model.mjs';
import {Header,Footer,ProjectCard} from './Shared';
import Icon from './Icon';
import {RecentPosts} from './PostView';
function safeLink(s){try{return linkUrl(s);}catch{return '';}}
function Button({block}){const href=safeLink(block.buttonUrl);return block.buttonLabel&&href?<a className="btn btn-primary" href={href}>{block.buttonLabel}<Icon name="arrow" size={16}/></a>:null;}
function BlockText({block}){return <>{block.eyebrow&&<div className="eyebrow">{block.eyebrow}</div>}{block.title&&<h2>{block.title}</h2>}{block.body&&<p className="cms-prose">{block.body}</p>}</>}
export function PageBlocks({page,entries=[],preview=false}){return <>{page.showTitle&&<section className="cms-page-intro"><div className="eyebrow">{preview?'PAGE PREVIEW':'EXPLORE'}</div><h1>{page.title||'Untitled page'}</h1>{page.description&&<p>{page.description}</p>}</section>}<div className="cms-blocks">{page.blocks.map(b=>{
 const align=b.alignment==='center'?'centered':'';
 if(b.type==='divider')return <hr key={b.id} className="cms-divider"/>;
 if(b.type==='hero')return <section key={b.id} className={`cms-hero ${b.image?'has-image':''} ${align}`}><div><BlockText block={b}/><Button block={b}/></div>{b.image&&<img src={b.image} alt={b.alt||''}/>}</section>;
 if(b.type==='text')return <section key={b.id} className={`cms-text ${align}`}><BlockText block={b}/><Button block={b}/></section>;
 if(b.type==='cta')return <section key={b.id} className={`cms-cta ${align}`}><div><BlockText block={b}/></div><Button block={b}/></section>;
 if(b.type==='image')return <figure key={b.id} className={`cms-image ${align}`}><BlockText block={b}/>{b.image&&<img src={b.image} alt={b.alt||''} loading="lazy"/>}<Button block={b}/></figure>;
 if(b.type==='gallery')return <section key={b.id} className={`cms-gallery ${align}`}><BlockText block={b}/><div>{b.images.filter(x=>x.url).map((img,i)=><figure key={i}><img src={img.url} alt={img.alt||''} loading="lazy"/>{img.alt&&<figcaption>{img.alt}</figcaption>}</figure>)}</div><Button block={b}/></section>;
 if(b.type==='catalog'){const selected=filterEntries(entries,{type:b.catalogType,featuredOnly:b.featuredOnly}).slice(0,b.limit);return <section key={b.id} className={`cms-catalog ${align}`}><div className="cms-section-heading"><div><BlockText block={b}/></div><a className="btn btn-quiet" href={b.catalogType==='All'?'/catalog':`/catalog?type=${b.catalogType}`}>Browse catalog <Icon name="arrow" size={15}/></a></div>{selected.length?<div className="project-grid">{selected.map(e=><ProjectCard entry={e} key={e.id}/>)}</div>:<div className="empty">No matching published listings.</div>}<Button block={b}/></section>;}return null;
})}{!page.blocks.length&&preview&&<div className="empty">Add a content block to start building your page.</div>}</div></>}
export default function PageView({page,settings,entries,active,preview=false,homepage=false,posts=[]}){return <div className="site cms-site" style={themeStyle(settings)}><Header settings={settings} active={active||`/pages/${page.slug}`}/>{preview&&<div className="preview-banner"><span>PRIVATE PREVIEW · {page.published?'Published page':'Draft page'}</span><a href="/admin">Back to admin</a></div>}<main className="main-shell cms-page"><PageBlocks page={page} entries={entries} preview={preview}/>{homepage&&<RecentPosts posts={posts} settings={settings}/>}</main><Footer settings={settings}/></div>}
