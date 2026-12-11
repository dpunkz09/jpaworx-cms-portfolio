import {mkdirSync,readFileSync,existsSync,readdirSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {DEFAULT_SETTINGS,EXAMPLE_ENTRIES,validateEntry,validateSettings} from './model.mjs';
import {validatePost} from './post-model.mjs';
import {DEFAULT_CMS,DEFAULT_NAV,validateCms,validatePage,validateNav,resolveNavigation} from './cms-model.mjs';
export const dataDir=()=>resolve(process.env.DATA_DIR||'data');
export const mediaDir=()=>join(dataDir(),'media');
export const databasePath=()=>join(dataDir(),'cms.sqlite');
const encode=JSON.stringify,decode=JSON.parse;
function transaction(db,fn){db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}
function setting(db,key){return decode(db.prepare('SELECT value FROM settings WHERE key=?').get(key).value);}
function setSetting(db,key,value){db.prepare('INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,encode(value));}
function putEntry(db,e){db.prepare('INSERT INTO entries(id,slug,published,sort_order,payload) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,published=excluded.published,sort_order=excluded.sort_order,payload=excluded.payload').run(e.id,e.slug,Number(e.published),e.order,encode(e));}
function putPage(db,p){db.prepare('INSERT INTO pages(id,slug,published,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,published=excluded.published,payload=excluded.payload').run(p.id,p.slug,Number(p.published),encode(p));}
function putNav(db,items){db.exec('DELETE FROM navigation');const insert=db.prepare('INSERT INTO navigation(id,position,payload) VALUES(?,?,?)');items.forEach((n,i)=>insert.run(n.id,i,encode(n)));}
function open(){mkdirSync(dataDir(),{recursive:true,mode:0o700});const db=new DatabaseSync(databasePath());try{db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');const version=db.prepare('PRAGMA user_version').get().user_version;if(version>3)throw Error('Database schema is newer than this version.');if(version===0)transaction(db,()=>{if(db.prepare('PRAGMA user_version').get().user_version!==0)return;db.exec(`CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL CHECK(json_valid(value)));CREATE TABLE IF NOT EXISTS entries(id TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE,published INTEGER NOT NULL CHECK(published IN(0,1)),sort_order INTEGER NOT NULL,payload TEXT NOT NULL CHECK(json_valid(payload)));CREATE INDEX IF NOT EXISTS entries_public ON entries(published,sort_order);CREATE TABLE IF NOT EXISTS pages(id TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE,published INTEGER NOT NULL CHECK(published IN(0,1)),payload TEXT NOT NULL CHECK(json_valid(payload)));CREATE TABLE IF NOT EXISTS navigation(id TEXT PRIMARY KEY,position INTEGER NOT NULL,payload TEXT NOT NULL CHECK(json_valid(payload)));`);const legacyPath=join(dataDir(),'catalog.json');const legacy=existsSync(legacyPath)?decode(readFileSync(legacyPath,'utf8')):null;const now=new Date().toISOString();const site=legacy?validateSettings({...DEFAULT_SETTINGS,...legacy.settings}):DEFAULT_SETTINGS;setSetting(db,'site',site);setSetting(db,'cms',{...DEFAULT_CMS,accent:site.accent});const entries=legacy?legacy.entries:EXAMPLE_ENTRIES.map((e,i)=>({...e,id:randomUUID(),createdAt:new Date(Date.now()-i*86400000).toISOString(),updatedAt:now}));if(!Array.isArray(entries))throw Error('Invalid legacy catalog. Original JSON was not changed.');for(const e of entries)putEntry(db,{...validateEntry(e),id:e.id||randomUUID(),createdAt:e.createdAt||now,updatedAt:e.updatedAt||now});putNav(db,DEFAULT_NAV);db.exec('PRAGMA user_version=2');});if(db.prepare('PRAGMA user_version').get().user_version===2)transaction(db,()=>{if(db.prepare('PRAGMA user_version').get().user_version!==2)return;db.exec(`CREATE TABLE posts(id TEXT PRIMARY KEY,slug TEXT NOT NULL UNIQUE,published INTEGER NOT NULL CHECK(published IN(0,1)),published_at TEXT,payload TEXT NOT NULL CHECK(json_valid(payload)));CREATE INDEX posts_public ON posts(published,published_at DESC);CREATE TABLE admins(id INTEGER PRIMARY KEY CHECK(id=1),username TEXT NOT NULL COLLATE NOCASE UNIQUE,email TEXT NOT NULL COLLATE NOCASE UNIQUE,password_hash TEXT NOT NULL,created_at TEXT NOT NULL);CREATE TABLE sessions(token_hash TEXT PRIMARY KEY,admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,expires_at INTEGER NOT NULL);CREATE INDEX sessions_expiry ON sessions(expires_at);`);setSetting(db,'cms',{...DEFAULT_CMS,...setting(db,'cms')});db.exec('PRAGMA user_version=3');});migrateBrand(db);return db;}catch(e){db.close();throw e;}}
// A one-time settings-only migration: do not rewrite user-authored content,
// uploaded media, custom branding, credentials, or the SQLite schema version.
function migrateBrand(db){
  const key='jpaworx_brand_v1';
  const marked=()=>db.prepare('SELECT 1 FROM settings WHERE key=?').get(key);
  if(marked())return;
  transaction(db,()=>{
    if(marked())return;
    const site=setting(db,'site'),cms=setting(db,'cms');
    if(site.brand==='FORGE'&&site.brandAccent==='STUDIO'){
      setSetting(db,'site',{...site,brand:DEFAULT_SETTINGS.brand,brandAccent:DEFAULT_SETTINGS.brandAccent});
      if(cms.siteTitle==='Forge Studio'||cms.siteTitle==='FORGE STUDIO'||cms.siteTitle==='FORGESTUDIO')setSetting(db,'cms',{...cms,siteTitle:'JPAWORX'});
    }
    setSetting(db,key,true);
  });
}
function withDb(fn){const db=open();try{return fn(db);}finally{db.close();}}
const rows=(db,sql,...args)=>db.prepare(sql).all(...args).map(r=>decode(r.payload));
const byId=(db,table,id)=>{const r=db.prepare(`SELECT payload FROM ${table} WHERE id=?`).get(id);return r?decode(r.payload):null;};
function read(db,onlyPublic=false){const site=setting(db,'site'),cms=setting(db,'cms'),pages=rows(db,`SELECT payload FROM pages ${onlyPublic?'WHERE published=1':''} ORDER BY slug`),nav=rows(db,'SELECT payload FROM navigation ORDER BY position'),entries=rows(db,`SELECT payload FROM entries ${onlyPublic?'WHERE published=1':''} ORDER BY sort_order,slug`);const posts=rows(db,`SELECT payload FROM posts ${onlyPublic?'WHERE published=1':''} ORDER BY COALESCE(published_at,json_extract(payload,'$.updatedAt')) DESC,slug`);return {settings:{...site,...cms,navigation:resolveNavigation(nav,pages)},entries,pages,posts,...(!onlyPublic?{navigation:nav}: {})};}
function readSnapshot(db,onlyPublic){db.exec('BEGIN');try{const result=read(db,onlyPublic);db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}
export const readDb=()=>withDb(db=>readSnapshot(db,false));
export const publicDb=()=>withDb(db=>readSnapshot(db,true));
export function saveEntry(raw,id){const e=validateEntry(raw);return withDb(db=>transaction(db,()=>{const prior=id?byId(db,'entries',id):null;if(id&&!prior)throw Error('Entry not found.');if(db.prepare('SELECT id FROM entries WHERE slug=? AND id<>?').get(e.slug,id||''))throw Error('This URL slug is already in use.');const now=new Date().toISOString(),result={...e,id:id||randomUUID(),createdAt:prior?.createdAt||now,updatedAt:now};putEntry(db,result);return result;}));}
export function deleteEntry(id){return withDb(db=>{if(!db.prepare('DELETE FROM entries WHERE id=?').run(id).changes)throw Error('Entry not found.');});}
export function saveSettings(raw){const site=validateSettings(raw);return withDb(db=>transaction(db,()=>{setSetting(db,'site',site);setSetting(db,'cms',{...setting(db,'cms'),accent:site.accent});return read(db).settings;}));}
export function saveCms(raw){const cms=validateCms(raw);return withDb(db=>transaction(db,()=>{if(cms.homePageId&&!db.prepare('SELECT id FROM pages WHERE id=? AND published=1').get(cms.homePageId))throw Error('Choose a published page for the homepage.');setSetting(db,'cms',cms);setSetting(db,'site',{...setting(db,'site'),accent:cms.accent});return read(db).settings;}));}
export function savePage(raw,id){const p=validatePage(raw);return withDb(db=>transaction(db,()=>{const prior=id?byId(db,'pages',id):null;if(id&&!prior)throw Error('Page not found.');if(db.prepare('SELECT id FROM pages WHERE slug=? AND id<>?').get(p.slug,id||''))throw Error('This page slug is already in use.');const now=new Date().toISOString(),result={...p,id:id||randomUUID(),createdAt:prior?.createdAt||now,updatedAt:now};putPage(db,result);if(!p.published&&setting(db,'cms').homePageId===result.id)setSetting(db,'cms',{...setting(db,'cms'),homePageId:''});return result;}));}
export function deletePage(id){return withDb(db=>transaction(db,()=>{if(!db.prepare('DELETE FROM pages WHERE id=?').run(id).changes)throw Error('Page not found.');const nav=rows(db,'SELECT payload FROM navigation ORDER BY position');putNav(db,nav.filter(n=>n.pageId!==id));const cms=setting(db,'cms');if(cms.homePageId===id)setSetting(db,'cms',{...cms,homePageId:''});}));}
export function saveNavigation(raw){if(!Array.isArray(raw)||raw.length>40)throw Error('Navigation supports up to 40 links.');const items=raw.map(validateNav);if(new Set(items.map(n=>n.id)).size!==items.length)throw Error('Duplicate navigation IDs.');return withDb(db=>transaction(db,()=>{for(const n of items)if(n.target==='page'&&!byId(db,'pages',n.pageId))throw Error('Navigation target page does not exist.');putNav(db,items);return {navigation:items,settings:read(db).settings};}));}
export function listMedia(){const dir=mediaDir();if(!existsSync(dir))return [];return readdirSync(dir).filter(n=>/^[a-f0-9-]{36}\.(png|jpg|webp|gif|ico)$/.test(n)).map(name=>{const s=statSync(join(dir,name));return {name,url:`/media/${name}`,size:s.size,createdAt:s.mtime.toISOString()};}).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));}

export function savePost(raw,id){const p=validatePost(raw);return withDb(db=>transaction(db,()=>{const prior=id?byId(db,'posts',id):null;if(id&&!prior)throw Error('Post not found.');if(db.prepare('SELECT id FROM posts WHERE slug=? AND id<>?').get(p.slug,id||''))throw Error('This post slug is already in use.');const now=new Date().toISOString(),result={...p,id:id||randomUUID(),createdAt:prior?.createdAt||now,updatedAt:now,publishedAt:p.published?(prior?.publishedAt||now):null};db.prepare('INSERT INTO posts(id,slug,published,published_at,payload) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET slug=excluded.slug,published=excluded.published,published_at=excluded.published_at,payload=excluded.payload').run(result.id,result.slug,Number(result.published),result.publishedAt,encode(result));return result;}));}
export function deletePost(id){return withDb(db=>{if(!db.prepare('DELETE FROM posts WHERE id=?').run(id).changes)throw Error('Post not found.');});}
// Authentication records are never included in publicDb() or readDb().
// node:sqlite returns null-prototype rows. Normalize records at the store boundary.
// The full credential record stays server-only.
export function adminRecord(){return withDb(db=>{const row=db.prepare('SELECT * FROM admins WHERE id=1').get();return row?{...row}:null;});}
export function createAdmin({username,email,passwordHash}){return withDb(db=>transaction(db,()=>{if(db.prepare('SELECT id FROM admins LIMIT 1').get())throw Error('Administrator already registered.');db.prepare('INSERT INTO admins(id,username,email,password_hash,created_at) VALUES(1,?,?,?,?)').run(username,email,passwordHash,new Date().toISOString());return {id:1,username,email};}));}
export function createSession(hash,expires,now){return withDb(db=>transaction(db,()=>{db.prepare('DELETE FROM sessions WHERE expires_at<=?').run(now);db.prepare('INSERT INTO sessions(token_hash,admin_id,expires_at) VALUES(?,1,?)').run(hash,expires);}));}
export function sessionAdmin(hash,now){return withDb(db=>{
  const row=db.prepare('SELECT a.id,a.username,a.email FROM sessions s JOIN admins a ON a.id=s.admin_id WHERE s.token_hash=? AND s.expires_at>?').get(hash,now);
  // Explicitly allowlist the identity fields that may cross the React server/client boundary.
  return row?{id:row.id,username:row.username,email:row.email}:null;
});}
export function deleteSession(hash){return withDb(db=>db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash));}
