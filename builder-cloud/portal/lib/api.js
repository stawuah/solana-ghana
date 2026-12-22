import { randomBytes, randomUUID, createHash, scrypt as derive, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { get, isDuplicate, run } from './store.js';
import { findTrack } from './tracks.js';
import { mailReady, sendReset } from './mail.js';
const scrypt = promisify(derive);
const now = () => Math.floor(Date.now() / 1000);
const token = () => randomBytes(32).toString('hex');
const hash = (v) => createHash('sha256').update(v).digest('hex');
export function origin() {
  const url = new URL(process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:3000');
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) throw new Error('APP_URL must use HTTPS outside localhost');
  return url.origin;
}
export function githubReady() { return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET); }
function cookie(req) { return /(?:^|;\s*)sgbc_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.get('cookie') || '')?.[1]; }
export async function currentUser(req) {
  const value = cookie(req); if (!value) return null;
  return await get('SELECT u.id,u.name,u.email,u.track,u.github_login,u.connected_at,u.created_at FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.hash=? AND s.expires>?',hash(value), now()) || null;
}
function json(body, status=200, extra={}) { return Response.json(body, {status, headers:{'Cache-Control':'no-store', ...extra}}); }
function fail(message,status=400) { throw Object.assign(new Error(message), {status}); }
async function limit(key, max=10) {
  const time=now(), expires=time+900;
  const row=await get('INSERT INTO limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN limits.expires<? THEN 1 ELSE limits.count+1 END, expires=CASE WHEN limits.expires<? THEN ? ELSE limits.expires END RETURNING count',hash(key),expires,time,time,expires);
  if (row.count>max) fail('Too many attempts. Try again in 15 minutes.',429);
}
// The proxy sets this header. A caller can forge extra entries, so per-address
// limits are paired with a higher overall limit.
const address=(req)=>(req.headers.get('x-forwarded-for')||'local').split(',')[0].trim();
let pruned=0;
async function prune() {
  const time=now(); if(time-pruned<60) return; pruned=time;
  for(const table of ['sessions','devices','oauth','resets','limits']) await run(`DELETE FROM ${table} WHERE expires<?`,time);
}
async function body(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) fail('Expected JSON',415);
  const reader = req.body?.getReader(); if (!reader) fail('Missing request body');
  let length=0; const chunks=[];
  for (;;) { const {done,value}=await reader.read(); if(done) break; length+=value.length; if(length>8192){await reader.cancel();fail('Request too large',413);} chunks.push(Buffer.from(value)); }
  try { const data=JSON.parse(Buffer.concat(chunks).toString()); if(!data || Array.isArray(data) || typeof data!=='object') fail('Invalid JSON'); return data; } catch { fail('Invalid JSON'); }
}
function string(v) { return typeof v==='string'?v:''; }
const validEmail=(v)=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length<=254;
const validPassword=(v)=>v.length>=12 && v.length<=128;
async function hashPassword(password) { const salt=token(); return `${salt}:${(await scrypt(password,salt,64)).toString('hex')}`; }
async function requireUser(req) { const user=await currentUser(req); if(!user) fail('Sign in to continue',401); return user; }
async function session(userId, req) {
  const previous=cookie(req); if(previous) await run('DELETE FROM sessions WHERE hash=?',hash(previous));
  const value=token(); await run('INSERT INTO sessions VALUES(?,?,?)',hash(value),userId,now()+604800);
  return `sgbc_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${origin().startsWith('https:')?'; Secure':''}`;
}
const clearCookie=()=>`sgbc_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${origin().startsWith('https:')?'; Secure':''}`;
function code(value) { const v=string(value).toUpperCase().replaceAll('-',''); if(!/^[A-F0-9]{8}$/.test(v)) fail('Enter the eight-character code shown in your terminal.'); return v; }
async function device(value) { const row=await get('SELECT * FROM devices WHERE code=? AND expires>?',code(value),now()); if(!row || row.user_id) fail('This connection code has expired or was already used.'); return row; }
export async function handle(req, fetcher=fetch) {
  const path=new URL(req.url).pathname;
  try {
    if(req.method==='POST' && !['/api/cli/start','/api/cli/poll'].includes(path) && req.headers.get('origin')!==origin()) fail('Request origin is not allowed',403);
    await prune();
    if(req.method==='GET' && path==='/api/me') return json({user:await requireUser(req)});
    if(req.method==='POST' && ['/api/signup','/api/login'].includes(path)) {
      const input=await body(req), email=string(input.email).trim().toLowerCase(), password=string(input.password);
      if(!validEmail(email) || !validPassword(password)) fail('Use a valid email and a password of 12–128 characters.');
      const from=address(req);
      await limit('auth-global',2000); await limit('auth-from:'+from,60); await limit('auth-email:'+email,50); await limit('auth:'+email+':'+from);
      if(path==='/api/signup') {
        const name=string(input.name).trim(); if(!name || name.length>80) fail('Enter your name (up to 80 characters).');
        const track=findTrack(input.track); if(!track) fail('Choose a track to start with.');
        const stored=await hashPassword(password), id=randomUUID();
        try { await run('INSERT INTO users(id,name,email,password,track,created_at) VALUES(?,?,?,?,?,?)',id,name,email,stored,track.id,now()); }
        catch(e) { if(isDuplicate(e)) fail('Unable to create this account. Try signing in instead.',409); throw e; }
        return json({ok:true},201,{'Set-Cookie':await session(id,req)});
      }
      const user=await get('SELECT * FROM users WHERE email=?',email);
      const [salt,saved]=(user?.password || `${'0'.repeat(64)}:${'0'.repeat(128)}`).split(':');
      const derived=await scrypt(password,salt,64);
      if(!user || !timingSafeEqual(derived,Buffer.from(saved,'hex'))) fail('Email or password is incorrect.',401);
      return json({ok:true},200,{'Set-Cookie':await session(user.id,req)});
    }
    if(req.method==='POST' && path==='/api/forgot') {
      if(!mailReady()) fail('Password reset emails are not switched on yet. Ask the organisers for help.',503);
      const email=string((await body(req)).email).trim().toLowerCase(); if(!validEmail(email)) fail('Enter a valid email address.');
      await limit('forgot-global',200); await limit('forgot-from:'+address(req),20); await limit('forgot-email:'+email,3);
      const user=await get('SELECT id FROM users WHERE email=?',email);
      if(user) {
        const secret=token(); await run('INSERT INTO resets VALUES(?,?,?)',hash(secret),user.id,now()+3600);
        // After the #, so the secret never reaches server logs or Referer headers.
        try { await sendReset(email,`${origin()}/reset#${secret}`,fetcher); }
        catch(e) { console.error('[portal] reset email failed',e.message); fail('We could not send the email. Please try again later.',502); }
      }
      // The same answer either way, so this form does not reveal who has an account.
      return json({ok:true});
    }
    if(req.method==='POST' && path==='/api/reset') {
      const input=await body(req), secret=string(input.token), password=string(input.password);
      if(!validPassword(password)) fail('Use a password of 12–128 characters.');
      await limit('reset-from:'+address(req),60);
      const stored=await hashPassword(password);
      const claimed=/^[a-f0-9]{64}$/.test(secret) && await get('DELETE FROM resets WHERE hash=? AND expires>? RETURNING user_id',hash(secret),now());
      if(!claimed) fail('This reset link has expired or was already used. Ask for a new one.',410);
      const id=claimed.user_id;
      await run('UPDATE users SET password=? WHERE id=?',stored,id);
      // Whoever knew the old password loses access everywhere.
      for(const table of ['sessions','devices','oauth','resets']) await run(`DELETE FROM ${table} WHERE user_id=?`,id);
      return json({ok:true},200,{'Set-Cookie':await session(id,req)});
    }
    if(req.method==='POST' && path==='/api/logout') { const value=cookie(req); if(value) await run('DELETE FROM sessions WHERE hash=?',hash(value)); return json({ok:true},200,{'Set-Cookie':clearCookie()}); }
    if(req.method==='POST' && path==='/api/track') {
      const user=await requireUser(req), track=findTrack((await body(req)).track); if(!track) fail('Choose a track to start with.');
      await run('UPDATE users SET track=? WHERE id=?',track.id,user.id);
      return json({ok:true});
    }
    if(req.method==='POST' && path==='/api/cli/start') {
      await limit('device-start',1000); await limit('device-from:'+address(req),60); const secret=token(), userCode=randomBytes(4).toString('hex').toUpperCase();
      await run('INSERT INTO devices(hash,code,expires) VALUES(?,?,?)',hash(secret),userCode,now()+600);
      return json({device_token:secret,user_code:userCode,verification_uri:`${origin()}/connect?code=${userCode}`,expires_in:600,interval:3},201);
    }
    if(req.method==='POST' && path==='/api/cli/poll') {
      const input=await body(req), secret=string(input.device_token); if(!/^[a-f0-9]{64}$/.test(secret)) fail('Invalid connection token');
      const row=await get('SELECT * FROM devices WHERE hash=? AND expires>?',hash(secret),now());
      if(!row) fail('Connection expired or already completed',410);
      if(!row.user_id) return json({status:'pending'},202);
      const claimed=await get('DELETE FROM devices WHERE hash=? RETURNING user_id',hash(secret));
      if(!claimed) fail('Connection already completed',410);
      const user=await get('SELECT name,github_login FROM users WHERE id=?',claimed.user_id);
      await run('UPDATE users SET connected_at=? WHERE id=?',now(),claimed.user_id);
      return json({status:'connected',name:user.name,github_login:user.github_login,portal_url:`${origin()}/portal`});
    }
    if(req.method==='POST' && path==='/api/cli/approve') {
      const user=await requireUser(req); await limit("approve:"+user.id,20); const input=await body(req); const row=await device(input.code);
      if(!user.github_login) fail('Connect GitHub before approving this CLI.',409);
      const changed=await run('UPDATE devices SET user_id=? WHERE hash=? AND user_id IS NULL',user.id,row.hash);
      if(!changed) fail('Connection was already approved',409);
      return json({ok:true});
    }
    if(req.method==='POST' && path==='/api/github/start') {
      const user=await requireUser(req); if(!githubReady()) fail('GitHub connection is not configured yet. Ask the operator to configure the GitHub OAuth app.',503);
      const input=await body(req); const userCode=input.code?(await device(input.code)).code:'';
      const state=token(), verifier=token();
      await run('INSERT INTO oauth VALUES(?,?,?,?,?,?)',hash(state),hash(cookie(req)),user.id,verifier,userCode,now()+600);
      const params=new URLSearchParams({client_id:process.env.GITHUB_CLIENT_ID,redirect_uri:`${origin()}/api/github/callback`,scope:'read:user',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
      return json({url:`https://github.com/login/oauth/authorize?${params}`});
    }
    if(req.method==='GET' && path==='/api/github/callback') {
      const user=await requireUser(req), url=new URL(req.url), state=url.searchParams.get('state')||'';
      const row=await get('SELECT * FROM oauth WHERE hash=? AND expires>? AND session_hash=? AND user_id=?',hash(state),now(),hash(cookie(req)),user.id);
      if(!row) fail('GitHub connection expired or state did not match. Start again.',403);
      if(!await run('DELETE FROM oauth WHERE hash=?',hash(state))) fail('GitHub connection was already used. Start again.',403);
      if(url.searchParams.has('error') || !url.searchParams.get('code')) return Response.redirect(`${origin()}/connect?error=denied${row.code?'&code='+row.code:''}`,303);
      const exchanged=await fetcher('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:process.env.GITHUB_CLIENT_ID,client_secret:process.env.GITHUB_CLIENT_SECRET,code:url.searchParams.get('code'),redirect_uri:`${origin()}/api/github/callback`,code_verifier:row.verifier}),signal:AbortSignal.timeout(10000)});
      const credentials=await exchanged.json(); if(!exchanged.ok || !credentials.access_token) fail('GitHub authorization failed. Please try again.',502);
      const result=await fetcher('https://api.github.com/user',{headers:{Authorization:`Bearer ${credentials.access_token}`,Accept:'application/vnd.github+json','User-Agent':'sgbc-portal'},signal:AbortSignal.timeout(10000)});
      const profile=await result.json(); if(!result.ok || !Number.isSafeInteger(profile.id) || !/^[a-zA-Z0-9-]{1,39}$/.test(profile.login)) fail('Unable to verify GitHub identity',502);
      try { await run('UPDATE users SET github_id=?,github_login=? WHERE id=?',String(profile.id),profile.login,user.id); }
      catch(e) { if(isDuplicate(e)) fail('This GitHub account is already connected to another builder.',409); throw e; }
      // Identity only: never persist GitHub access tokens or request repository scopes.
      return Response.redirect(`${origin()}/${row.code?'connect?code='+row.code:'portal'}`,303);
    }
    return json({error:'Not found'},404);
  } catch(e) { if(!e.status) console.error('[portal]',path,e); return json({error:e.status?e.message:'Something went wrong. Please try again.'},e.status||500); }
}
