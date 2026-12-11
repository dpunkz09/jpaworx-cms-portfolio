import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import config from '../scripts/server-config.cjs';
import ecosystem from '../ecosystem.config.cjs';
const { resolveServerConfig } = config;
const root = fileURLToPath(new URL('../', import.meta.url));
function fixture(t) { const dir = mkdtempSync(join(tmpdir(), 'jpaworx-deploy-')); t.after(() => rmSync(dir,{recursive:true,force:true})); return dir; }
const set = (dir, name, content) => writeFileSync(join(dir,name),content);
const read = (cwd, mode='production', env={}) => resolveServerConfig({cwd,mode,env});

test('startup defaults without env files', t => {
  assert.deepEqual(read(fixture(t)), {port:3000,host:'127.0.0.1'});
});
test('custom port and host read from .env.local including comments and quotes', t => {
  const dir = fixture(t);
  set(dir,'.env.local','PORT="4173" # chosen port\nBIND_HOST=0.0.0.0\nSESSION_SECRET=do-not-export\n');
  assert.deepEqual(read(dir), {port:4173,host:'0.0.0.0'});
});
test('startup environment precedence matches Next.js for literal settings', t => {
  const dir = fixture(t);
  set(dir,'.env','PORT=4000\nBIND_HOST=localhost\n');
  set(dir,'.env.production','PORT=4001\n');
  set(dir,'.env.local','PORT=4002\n');
  set(dir,'.env.production.local','PORT=4003\n');
  set(dir,'.env.development.local','PORT=4004\n');
  assert.deepEqual(read(dir),{port:4003,host:'localhost'});
  assert.equal(read(dir,'development').port,4004);
  assert.deepEqual(read(dir,'production',{PORT:'4005',BIND_HOST:'::1'}),{port:4005,host:'::1'});
  rmSync(join(dir,'.env.production.local'));
  assert.equal(read(dir).port,4002);
  rmSync(join(dir,'.env.local'));
  assert.equal(read(dir).port,4001);
});
test('invalid or blank port and invalid host fail early', t => {
  const dir = fixture(t);
  for(const PORT of ['','0','65536','3000.5','1e3','bad','-1']) assert.throws(()=>read(dir,'production',{PORT}),/PORT must/);
  assert.throws(()=>read(dir,'production',{BIND_HOST:'--port'}),/BIND_HOST must/);
  assert.throws(()=>read(dir,'production',{BIND_HOST:'https://example.com'}),/BIND_HOST must/);
});
test('PM2 uses a single fork-mode production launcher and no stored secrets', () => {
  const app = ecosystem.apps[0];
  assert.equal(app.name,'jpaworx-cms');
  assert.equal(app.cwd,root.replace(/\/$/,''));
  assert.equal(app.script,join(root,'scripts','server.cjs'));
  assert.deepEqual(app.args,['start']);
  assert.equal(app.instances,1);
  assert.equal(app.exec_mode,'fork');
  assert.equal(app.watch,false);
  assert.deepEqual(app.env,{NODE_ENV:'production'});
});
test('startup wrapper passes real command, port and host to local CLI in both modes', t => {
  const dir = fixture(t);
  mkdirSync(join(dir,'scripts'));
  for(const file of ['server.cjs','server-config.cjs']) copyFileSync(join(root,'scripts',file),join(dir,'scripts',file));
  mkdirSync(join(dir,'node_modules','next','dist','bin'),{recursive:true});
  set(dir,'node_modules/next/dist/bin/next',`console.log(JSON.stringify({argv:process.argv.slice(2),port:process.env.PORT,mode:process.env.NODE_ENV,cwd:process.cwd()}));`);
  set(dir,'.env.local','PORT=4567\nBIND_HOST=0.0.0.0\n');
  const env = {...process.env}; delete env.PORT; delete env.BIND_HOST;
  for(const [command,mode] of [['dev','development'],['start','production']]) {
    const result = spawnSync(process.execPath,[join(dir,'scripts/server.cjs'),command],{cwd:tmpdir(),env,encoding:'utf8',timeout:5000});
    assert.equal(result.status,0,result.stderr);
    assert.deepEqual(JSON.parse(result.stdout),{argv:[command,'--port','4567','--hostname','0.0.0.0'],port:'4567',mode,cwd:dir});
  }
  set(dir,'.env.local','PORT=4568\n');
  const changed = spawnSync(process.execPath,[join(dir,'scripts/server.cjs'),'start'],{env,encoding:'utf8',timeout:5000});
  assert.equal(JSON.parse(changed.stdout).port,'4568');
});
test('setup generates port configuration and never overwrites existing environment', t => {
  const dir = fixture(t);
  const cmd = join(root,'scripts/setup.mjs');
  const run = ()=>spawnSync(process.execPath,[cmd],{cwd:dir,encoding:'utf8',timeout:5000});
  assert.equal(run().status,0);
  const original = readFileSync(join(dir,'.env.local'),'utf8');
  assert.match(original,/^PORT=3000$/m);
  assert.match(original,/^BIND_HOST=127\.0\.0\.1$/m);
  const updated = original.replace('PORT=3000','PORT=4321').replace('localhost:3000','localhost:4321');
  set(dir,'.env.local',updated);
  assert.equal(run().status,0);
  assert.equal(readFileSync(join(dir,'.env.local'),'utf8'),updated);
});
