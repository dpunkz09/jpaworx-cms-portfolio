import { existsSync, writeFileSync, readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const file='.env.local';
if(existsSync(file)){const env=readFileSync(file,'utf8');if(!/^SESSION_SECRET=.{32,}$/m.test(env)||(!/^ADMIN_SETUP_TOKEN=.{12,}$/m.test(env)&&!/^ADMIN_PASSWORD=.{12,}$/m.test(env))){console.log('Existing .env.local: verify SESSION_SECRET and ADMIN_SETUP_TOKEN (or previous ADMIN_PASSWORD). See README.');}else console.log('Existing .env.local retained. For first registration use ADMIN_SETUP_TOKEN, or your previous ADMIN_PASSWORD.');process.exit(0);}
const key=randomBytes(24).toString('base64url');
writeFileSync(file,`ADMIN_SETUP_TOKEN=${key}\nSESSION_SECRET=${randomBytes(48).toString('hex')}\nAPP_ORIGIN=http://localhost:3000\nCOOKIE_SECURE=false\n`,{mode:0o600,flag:'wx'});
console.log('Created .env.local. Keep your one-time setup key private.');
console.log('Admin setup key: '+key);console.log('Open http://localhost:3000/admin to register your account.');
