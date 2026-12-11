import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {readDb,publicDb,adminRecord,databasePath,savePage,savePost,saveNavigation,saveCms} from '../lib/store.mjs';
import {registerAdmin,issueToken,currentAdmin,revokeToken,TTL} from '../lib/auth.mjs';
import {blankPage,blankNav,DEFAULT_CMS} from '../lib/cms-model.mjs';
import {blankPost} from '../lib/post-model.mjs';

function isolated(fn){
  const path=mkdtempSync(join(tmpdir(),'forge-rsc-'));
  const keys=['DATA_DIR','SESSION_SECRET','ADMIN_SETUP_TOKEN'];
  const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
  Object.assign(process.env,{DATA_DIR:path,SESSION_SECRET:'s'.repeat(64),ADMIN_SETUP_TOKEN:'private-setup-token-123'});
  try{return fn();}finally{
    for(const k of keys)if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k];
    rmSync(path,{recursive:true,force:true});
  }
}
function owner(){return registerAdmin({username:'owner',email:'owner@example.com',password:'strong-owner-password',confirmPassword:'strong-owner-password',setupToken:'private-setup-token-123'});}
// The dashboard's CMS payload contains JSON-like data only. Reject non-plain
// object prototypes anywhere in it, including nested arrays and records.
function assertPlainTree(value,path='props'){
  if(value===null||typeof value==='string'||typeof value==='boolean'||typeof value==='number')return;
  if(Array.isArray(value)){value.forEach((v,i)=>assertPlainTree(v,`${path}[${i}]`));return;}
  assert.equal(typeof value,'object',`${path} must be JSON-compatible`);
  assert.equal(Object.getPrototypeOf(value),Object.prototype,`${path} must have Object.prototype`);
  for(const [key,item] of Object.entries(value))assertPlainTree(item,`${path}.${key}`);
}

test('authenticated dashboard administrator is a plain, allowlisted object',()=>isolated(()=>{
  const expected=owner();
  const token=issueToken(1000);
  const admin=currentAdmin(token,1001);
  assertPlainTree(admin,'admin');
  assert.deepEqual(admin,expected);
  assert.deepEqual(Object.keys(admin).sort(),['email','id','username']);
  assert.equal(currentAdmin(token,1000+TTL*1000),null);
  assert.equal(currentAdmin('invalid'),null);
  revokeToken(token);
  assert.equal(currentAdmin(token,1002),null);
}));

test('server-only admin record has a standard prototype and retains password hash',()=>isolated(()=>{
  assert.equal(adminRecord(),null);
  owner();
  const record=adminRecord();
  assertPlainTree(record,'adminRecord');
  assert.match(record.password_hash,/^[a-f0-9]{32}:[a-f0-9]{128}$/);
}));

test('complete dashboard, catalog, login and public page payloads contain only plain data',()=>isolated(()=>{
  owner();const token=issueToken();
  const page=savePage({...blankPage,title:'Home',published:true});
  savePage({...blankPage,title:'Private page'});
  savePost({...blankPost,title:'Published update',body:'Hello.',published:true});
  savePost({...blankPost,title:'Private update',body:'Draft.'});
  saveNavigation([{...blankNav,id:'home-page',label:'Home page',target:'page',pageId:page.id}]);
  saveCms({...DEFAULT_CMS,homePageId:page.id});
  const initial=readDb();const admin=currentAdmin(token);
  const publicData=publicDb();
  assertPlainTree({initial,admin});
  assertPlainTree({settings:initial.settings,configured:true});
  assertPlainTree({...publicData,settings:{...publicData.settings,adminSignedIn:true}});
  assert.equal(publicData.pages.length,1);
  assert.equal(publicData.posts.length,1);
  for(const payload of [initial,admin,publicData])assert(!JSON.stringify(payload).includes(adminRecord().password_hash));
  const db=new DatabaseSync(databasePath());try{assert.equal(db.prepare('PRAGMA user_version').get().user_version,3);assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok');}finally{db.close();}
}));
