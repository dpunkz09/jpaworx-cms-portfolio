export const TYPES = ['Website','App','Service','Other'];
// Shared display labels keep filters and listing actions consistent.
export const TYPE_LABELS = {Website:'Websites',App:'Apps',Service:'Services',Other:'Other'};
export const TYPE_ACTIONS = {Website:'Visit website',App:'Open application',Service:'Explore service',Other:'Explore project'};
export const STATUSES = ['Available','Live','In development','Coming soon','Archived'];
export const DEFAULT_SETTINGS = {
  brand: 'JPA', brandAccent: 'WORX', tagline: 'INDEPENDENT DIGITAL WORKSHOP',
  heroEyebrow: 'INDEPENDENT DEVELOPMENT', heroTitle: 'DIGITAL CATALOG',
  heroDescription: 'Explore my websites, applications and digital services. Built with care, designed to make a difference.',
  about: 'An independent digital workshop focused on practical software, thoughtful interfaces and reliable digital experiences.',
  email: '', github: '', youtube: '', social: '', accent: '#e9a05a', footerText: 'Independent by design. Built to perform.'
};
// Match the two-tone wordmark without inserting a space into JPAWORX.
export const brandName = ({brand,brandAccent}) => [brand,brandAccent].filter(Boolean).join(brand?.toUpperCase()==='JPA'&&brandAccent?.toUpperCase()==='WORX'?'':' ');
export const EXAMPLE_ENTRIES = [
  {title:'Atlas Web',slug:'atlas-web',type:'Website',category:'Web development',summary:'A responsive modern website concept with a clean editorial layout and a fast browsing experience.',description:'A sample website entry demonstrating how to showcase a web project. Replace this content with your own project overview, screenshots and live link.',tags:['Next.js','Responsive','UI/UX'],cover:'/covers/atlas.svg',gallery:[],status:'Live',featured:true,price:'',url:'',repository:'',published:true,order:0},
  {title:'Taskflow',slug:'taskflow',type:'App',category:'Productivity',summary:'A focused productivity dashboard concept for organizing work, tracking tasks and staying on top of projects.',description:'A sample application listing. Add your actual features, platform details, screenshots and download or launch link.',tags:['Dashboard','Productivity','Web app'],cover:'/covers/taskflow.svg',gallery:[],status:'Available',featured:true,price:'',url:'',repository:'',published:true,order:1},
  {title:'Custom Development',slug:'custom-development',type:'Service',category:'Development',summary:'Tailored websites and applications designed around your workflow, your audience and your business goals.',description:'A sample service listing. Describe your service scope, deliverables, pricing approach and how clients can get in touch.',tags:['Web apps','Consulting','Custom builds'],cover:'/covers/dev.svg',gallery:[],status:'Available',featured:false,price:'Request a quote',url:'',repository:'',published:true,order:2},
  {title:'Pulse Analytics',slug:'pulse-analytics',type:'App',category:'Analytics',summary:'A lightweight analytics interface concept for turning complex data into actionable insights.',description:'A sample analytics project. Replace the demo with your own app details.',tags:['Analytics','Data visualization'],cover:'/covers/pulse.svg',gallery:[],status:'In development',featured:false,price:'',url:'',repository:'',published:true,order:3},
  {title:'Studio Landing',slug:'studio-landing',type:'Website',category:'Web development',summary:'A visually distinctive landing page concept for brands, products and creative professionals.',description:'A sample website project for your catalog. Add your own project details and URL.',tags:['Landing page','Design'],cover:'/covers/studio.svg',gallery:[],status:'Live',featured:false,price:'',url:'',repository:'',published:true,order:4},
  {title:'Interface Design',slug:'interface-design',type:'Service',category:'Design',summary:'Purposeful user interfaces and polished digital experiences, from early concepts to production-ready layouts.',description:'A sample design service. Replace it with your real services, deliverables and contact details.',tags:['UI/UX','Prototyping'],cover:'/covers/design.svg',gallery:[],status:'Available',featured:false,price:'Request a quote',url:'',repository:'',published:true,order:5}
];
export const slugify = s => String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90).replace(/-$/,'');
function str(v, label, max, required=false) {
  if (v !== undefined && typeof v !== 'string') throw Error(`${label} must be text.`);
  const out = (v || '').trim();
  if (required && !out) throw Error(`${label} is required.`);
  if (out.length > max) throw Error(`${label} must be ${max} characters or fewer.`);
  return out;
}
export function safeUrl(v,label='Link',allowLocal=false) {
  const s = str(v,label,2048); if (!s) return '';
  if (allowLocal && /^\/(?:covers\/[a-z0-9-]+\.svg|media\/[a-f0-9-]+\.(?:png|jpg|webp|gif|ico))$/.test(s)) return s;
  try { const u = new URL(s); if (['http:','https:'].includes(u.protocol) && !u.username && !u.password) return u.href; } catch {}
  throw Error(`${label} must be a valid HTTP or HTTPS URL.`);
}
export function validateEntry(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw Error('Invalid entry.');
  const title = str(v.title,'Title',100,true);
  const slug = slugify(str(v.slug,'Slug',100) || title);
  if (!slug) throw Error('Please provide a URL slug using letters or numbers.');
  if (!TYPES.includes(v.type)) throw Error('Choose a valid type.');
  if (!STATUSES.includes(v.status)) throw Error('Choose a valid status.');
  if (!Array.isArray(v.tags) || v.tags.length > 16) throw Error('Add up to 16 tags.');
  if (!Array.isArray(v.gallery) || v.gallery.length > 12) throw Error('Add up to 12 gallery images.');
  if (typeof v.published !== 'boolean' || typeof v.featured !== 'boolean') throw Error('Invalid visibility or featured value.');
  const order = Number(v.order); if (!Number.isInteger(order) || order < 0 || order > 9999) throw Error('Display order must be an integer from 0 to 9999.');
  return {title,slug,type:v.type,category:str(v.category,'Category',60,true),summary:str(v.summary,'Summary',240,true),description:str(v.description,'Description',12000),tags:[...new Set(v.tags.map(t=>str(t,'Tag',40)).filter(Boolean))],cover:safeUrl(v.cover,'Cover image',true),gallery:[...new Set(v.gallery.map(t=>safeUrl(t,'Gallery image',true)).filter(Boolean))],status:v.status,featured:v.featured,price:str(v.price,'Price label',80),url:safeUrl(v.url,'Project / service link'),repository:safeUrl(v.repository,'Repository / secondary link'),published:v.published,order};
}
export function validateSettings(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw Error('Invalid settings.');
  const email = str(v.email,'Email',254); if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw Error('Enter a valid contact email.');
  const accent = str(v.accent,'Accent color',7,true); if (!/^#[0-9a-f]{6}$/i.test(accent)) throw Error('Choose a valid hex accent color.');
  return {brand:str(v.brand,'Brand',40,true),brandAccent:str(v.brandAccent,'Accent brand',40),tagline:str(v.tagline,'Tagline',100),heroEyebrow:str(v.heroEyebrow,'Hero eyebrow',100),heroTitle:str(v.heroTitle,'Hero title',100,true),heroDescription:str(v.heroDescription,'Hero description',320),about:str(v.about,'About',4000),email,github:safeUrl(v.github,'GitHub link'),youtube:safeUrl(v.youtube,'YouTube link'),social:safeUrl(v.social,'Social link'),accent,footerText:str(v.footerText,'Footer text',160)};
}
export const blankEntry = {title:'',slug:'',type:'Website',category:'',summary:'',description:'',tags:[],cover:'',gallery:[],status:'Available',featured:false,price:'',url:'',repository:'',published:false,order:0};
export function filterEntries(entries,{query='',type='All',category='All',sort='Featured',featuredOnly=false}={}) {
  const q=query.toLowerCase().trim();
  const out=entries.filter(e=>(type==='All'||e.type===type)&&(category==='All'||e.category===category)&&(!featuredOnly||e.featured)&&(!q||[e.title,e.summary,e.description,e.category,e.type,...e.tags].join(' ').toLowerCase().includes(q)));
  return out.sort((a,b)=>sort==='Newest'? b.createdAt.localeCompare(a.createdAt):sort==='Name A–Z'?a.title.localeCompare(b.title):sort==='Display order'?a.order-b.order:(Number(b.featured)-Number(a.featured)||a.order-b.order));
}
