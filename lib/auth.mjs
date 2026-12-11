import { createHmac, createHash, timingSafeEqual, randomBytes, scryptSync } from 'node:crypto';
import { adminRecord,createAdmin,createSession,sessionAdmin,deleteSession } from './store.mjs';
export const COOKIE='forge_session';
export const TTL=60*60*8;
const digest=s=>createHash('sha256').update(s).digest();
const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&timingSafeEqual(digest(a),digest(b));
const secretReady=()=> (process.env.SESSION_SECRET||'').length>=32;
// A v2.0 admin password is accepted as the one-time setup key when upgrading.
const setupKey=()=>process.env.ADMIN_SETUP_TOKEN||process.env.ADMIN_PASSWORD||'';
export function setupStatus(){const registered=Boolean(adminRecord());return {registered,ready:secretReady()&&(registered||setupKey().length>=12)};}
export function configured(){return setupStatus().registered&&secretReady();}
function hashPassword(password,salt=randomBytes(16).toString('hex')){return `${salt}:${scryptSync(password,salt,64).toString('hex')}`;}
export function registerAdmin(data){if(adminRecord())throw Error('Administrator already registered.');if(!secretReady()||setupKey().length<12)throw Error('Run npm run setup before registering.');if(typeof data?.setupToken!=='string'||data.setupToken.length>1024||!equal(data.setupToken,setupKey()))throw Error('Invalid setup key.');const username=typeof data.username==='string'?data.username.trim():'';const email=typeof data.email==='string'?data.email.trim().toLowerCase():'';const password=data.password;if(!/^[a-zA-Z0-9_.-]{3,40}$/.test(username))throw Error('Username must be 3-40 letters, numbers, dots, underscores or hyphens.');if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.split('@').length!==2)throw Error('Enter a valid email address.');if(typeof password!=='string'||password.length<12||password.length>128)throw Error('Password must be 12-128 characters.');if(password!==data.confirmPassword)throw Error('Passwords do not match.');return createAdmin({username,email,passwordHash:hashPassword(password)});}
export function passwordMatches(password,identifier){if(!secretReady()||typeof password!=='string'||password.length>128||typeof identifier!=='string'||identifier.length>254)return false;const admin=adminRecord();if(!admin)return false;const salt=admin.password_hash.split(':')[0];const match=equal(hashPassword(password,salt),admin.password_hash);return match&&[admin.username.toLowerCase(),admin.email.toLowerCase()].includes(identifier.trim().toLowerCase());}
function sessionHash(token){return createHmac('sha256',process.env.SESSION_SECRET).update(token).digest('hex');}
export function issueToken(now=Date.now()){if(!configured())throw Error('Admin is not configured.');const token=randomBytes(32).toString('base64url');createSession(sessionHash(token),now+TTL*1000,now);return token;}
export function currentAdmin(token,now=Date.now()){if(!secretReady()||typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))return null;return sessionAdmin(sessionHash(token),now);}
export function verifyToken(token,now=Date.now()){return Boolean(currentAdmin(token,now));}
export function revokeToken(token){if(secretReady()&&typeof token==='string'&&/^[A-Za-z0-9_-]{43}$/.test(token))deleteSession(sessionHash(token));}
export function cookieOptions(){return {httpOnly:true,sameSite:'strict',secure:process.env.COOKIE_SECURE==='true'||(process.env.COOKIE_SECURE!=='false'&&process.env.NODE_ENV==='production'),path:'/',maxAge:TTL};}
export function sameOrigin(req){try{const origin=req.headers.get('origin');if(!origin)return false;const expected=process.env.APP_ORIGIN?new URL(process.env.APP_ORIGIN).origin:new URL(req.url).origin;return new URL(origin).origin===expected;}catch{return false;}}
const limiter=globalThis.__forgeLoginLimiter??(globalThis.__forgeLoginLimiter={count:0,until:0});
export function loginAllowed(now=Date.now()){if(now>=limiter.until){limiter.count=0;limiter.until=now+15*60*1000;}return limiter.count<10;}
export function failLogin(){limiter.count++;}
export function clearLogin(){limiter.count=0;limiter.until=0;}
