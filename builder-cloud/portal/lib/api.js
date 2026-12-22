import { randomBytes, randomUUID, createHash, scrypt as derive, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './store.js';
const scrypt = promisify(derive);
const now = () => Math.floor(Date.now() / 1000);
const token = () => randomBytes(32).toString('hex');
const hash = (v) => createHash('sha256').update(v).digest('hex');
export function origin() {
  const url = new URL(process.env.APP_URL || 'http://localhost:3000');
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname))) throw new Error('APP_URL must use HTTPS outside localhost');
  return url.origin;
}
export function githubReady() { return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET); }
function cookie(req) { return /(?:^|;\s*)sgbc_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.get('cookie') || '')?.[1]; }
export function currentUser(req) {
  const value = cookie(req); if (!value) return null;
  return db().prepare('SELECT u.id,u.name,u.email,u.github_login,u.connected_at,u.created_at FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.hash=? AND s.expires>?').get(hash(value), now()) || null;
}
function json(body, status=200, extra={}) { return Response.json(body, {status, headers:{'Cache-Control':'no-store', ...extra}}); }
function fail(message,status=400) { throw Object.assign(new Error(message), {status}); }
function limit(key, max=10) {
  db().prepare('DELETE FROM limits WHERE expires<?').run(now());
  const row = db().prepare('INSERT INTO limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count').get(hash(key),now()+900);
  if (row.count>max) fail('Too many attempts. Try again in 15 minutes.',429);
}
async function body(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) fail('Expected JSON',415);
  const reader = req.body?.getReader(); if (!reader) fail('Missing request body');
  let length=0; const chunks=[];
  for (;;) { const {done,value}=await reader.read(); if(done) break; length+=value.length; if(length>8192){await reader.cancel();fail('Request too large',413);} chunks.push(Buffer.from(value)); }
  try { const data=JSON.parse(Buffer.concat(chunks).toString()); if(!data || Array.isArray(data) || typeof data!=='object') fail('Invalid JSON'); return data; } catch { fail('Invalid JSON'); }
}
function string(v) { return typeof v==='string'?v:''; }
function requireUser(req) { const user=currentUser(req); if(!user) fail('Sign in to continue',401); return user; }
function session(userId, req) {
  const previous=cookie(req); if(previous) db().prepare('DELETE FROM sessions WHERE hash=?').run(hash(previous));
  const value=token(); db().prepare('INSERT INTO sessions VALUES(?,?,?)').run(hash(value),userId,now()+604800);
  return `sgbc_session=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${origin().startsWith('https:')?'; Secure':''}`;
}
const clearCookie=()=>`sgbc_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${origin().startsWith('https:')?'; Secure':''}`;
function code(value) { const v=string(value).toUpperCase().replaceAll('-',''); if(!/^[A-F0-9]{8}$/.test(v)) fail('Enter the eight-character code shown in your terminal.'); return v; }
function device(value) { const row=db().prepare('SELECT * FROM devices WHERE code=? AND expires>?').get(code(value),now()); if(!row || row.user_id) fail('This connection code has expired or was already used.'); return row; }
export async function handle(req, fetcher=fetch) {
  const path=new URL(req.url).pathname;
  try {
    if(req.method==='POST' && !['/api/cli/start','/api/cli/poll'].includes(path) && req.headers.get('origin')!==origin()) fail('Request origin is not allowed',403);
    db().prepare('DELETE FROM sessions WHERE expires<?').run(now());
    db().prepare('DELETE FROM devices WHERE expires<?').run(now());
    db().prepare('DELETE FROM oauth WHERE expires<?').run(now());
    if(req.method==='GET' && path==='/api/me') return json({user:requireUser(req)});
    if(req.method==='POST' && ['/api/signup','/api/login'].includes(path)) {
      const input=await body(req), email=string(input.email).trim().toLowerCase(), password=string(input.password);
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length>254 || password.length<12 || password.length>128) fail('Use a valid email and a password of 12–128 characters.');
      limit('auth-global',100); limit('auth:'+email);
      if(path==='/api/signup') {
        const name=string(input.name).trim(); if(!name || name.length>80) fail('Enter your name (up to 80 characters).');
        const salt=token(); const derived=await scrypt(password,salt,64); const id=randomUUID();
        try { db().prepare('INSERT INTO users(id,name,email,password,created_at) VALUES(?,?,?,?,?)').run(id,name,email,`${salt}:${derived.toString('hex')}`,now()); }
        catch(e) { if(String(e.message).includes('UNIQUE')) fail('Unable to create this account. Try signing in instead.',409); throw e; }
        return json({ok:true},201,{'Set-Cookie':session(id,req)});
      }
      const user=db().prepare('SELECT * FROM users WHERE email=?').get(email);
      const [salt,saved]=(user?.password || `${'0'.repeat(64)}:${'0'.repeat(128)}`).split(':');
      const derived=await scrypt(password,salt,64);
      if(!user || !timingSafeEqual(derived,Buffer.from(saved,'hex'))) fail('Email or password is incorrect.',401);
      return json({ok:true},200,{'Set-Cookie':session(user.id,req)});
    }
    if(req.method==='POST' && path==='/api/logout') { const value=cookie(req); if(value) db().prepare('DELETE FROM sessions WHERE hash=?').run(hash(value)); return json({ok:true},200,{'Set-Cookie':clearCookie()}); }
    if(req.method==='POST' && path==='/api/cli/start') {
      limit('device-start',100); const secret=token(), userCode=randomBytes(4).toString('hex').toUpperCase();
      db().prepare('INSERT INTO devices(hash,code,expires) VALUES(?,?,?)').run(hash(secret),userCode,now()+600);
      return json({device_token:secret,user_code:userCode,verification_uri:`${origin()}/connect?code=${userCode}`,expires_in:600,interval:3},201);
    }
    if(req.method==='POST' && path==='/api/cli/poll') {
      const input=await body(req), secret=string(input.device_token); if(!/^[a-f0-9]{64}$/.test(secret)) fail('Invalid connection token');
      const row=db().prepare('SELECT * FROM devices WHERE hash=? AND expires>?').get(hash(secret),now());
      if(!row) fail('Connection expired or already completed',410);
      if(!row.user_id) return json({status:'pending'},202);
      const claimed=db().prepare('DELETE FROM devices WHERE hash=? RETURNING user_id').get(hash(secret));
      if(!claimed) fail('Connection already completed',410);
      const user=db().prepare('SELECT name,github_login FROM users WHERE id=?').get(claimed.user_id);
      db().prepare('UPDATE users SET connected_at=? WHERE id=?').run(now(),claimed.user_id);
      return json({status:'connected',name:user.name,github_login:user.github_login,portal_url:`${origin()}/portal`});
    }
    if(req.method==='POST' && path==='/api/cli/approve') {
      const user=requireUser(req); limit("approve:"+user.id,20); const input=await body(req); const row=device(input.code);
      if(!user.github_login) fail('Connect GitHub before approving this CLI.',409);
      const changed=db().prepare('UPDATE devices SET user_id=? WHERE hash=? AND user_id IS NULL').run(user.id,row.hash);
      if(!changed.changes) fail('Connection was already approved',409);
      return json({ok:true});
    }
    if(req.method==='POST' && path==='/api/github/start') {
      const user=requireUser(req); if(!githubReady()) fail('GitHub connection is not configured yet. Ask the operator to configure the GitHub OAuth app.',503);
      const input=await body(req); const userCode=input.code?device(input.code).code:'';
      const state=token(), verifier=token();
      db().prepare('INSERT INTO oauth VALUES(?,?,?,?,?,?)').run(hash(state),hash(cookie(req)),user.id,verifier,userCode,now()+600);
      const params=new URLSearchParams({client_id:process.env.GITHUB_CLIENT_ID,redirect_uri:`${origin()}/api/github/callback`,scope:'read:user',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
      return json({url:`https://github.com/login/oauth/authorize?${params}`});
    }
    if(req.method==='GET' && path==='/api/github/callback') {
      const user=requireUser(req), url=new URL(req.url), state=url.searchParams.get('state')||'';
      const row=db().prepare('SELECT * FROM oauth WHERE hash=? AND expires>? AND session_hash=? AND user_id=?').get(hash(state),now(),hash(cookie(req)),user.id);
      if(!row) fail('GitHub connection expired or state did not match. Start again.',403);
      db().prepare('DELETE FROM oauth WHERE hash=?').run(hash(state));
      if(url.searchParams.has('error') || !url.searchParams.get('code')) return Response.redirect(`${origin()}/connect?error=denied${row.code?'&code='+row.code:''}`,303);
      const exchanged=await fetcher('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify({client_id:process.env.GITHUB_CLIENT_ID,client_secret:process.env.GITHUB_CLIENT_SECRET,code:url.searchParams.get('code'),redirect_uri:`${origin()}/api/github/callback`,code_verifier:row.verifier}),signal:AbortSignal.timeout(10000)});
      const credentials=await exchanged.json(); if(!exchanged.ok || !credentials.access_token) fail('GitHub authorization failed. Please try again.',502);
      const result=await fetcher('https://api.github.com/user',{headers:{Authorization:`Bearer ${credentials.access_token}`,Accept:'application/vnd.github+json','User-Agent':'sgbc-portal'},signal:AbortSignal.timeout(10000)});
      const profile=await result.json(); if(!result.ok || !Number.isSafeInteger(profile.id) || !/^[a-zA-Z0-9-]{1,39}$/.test(profile.login)) fail('Unable to verify GitHub identity',502);
      try { db().prepare('UPDATE users SET github_id=?,github_login=? WHERE id=?').run(String(profile.id),profile.login,user.id); }
      catch(e) { if(String(e.message).includes('UNIQUE')) fail('This GitHub account is already connected to another builder.',409); throw e; }
      // Identity only: never persist GitHub access tokens or request repository scopes.
      return Response.redirect(`${origin()}/${row.code?'connect?code='+row.code:'portal'}`,303);
    }
    return json({error:'Not found'},404);
  } catch(e) { return json({error:e.status?e.message:'Something went wrong. Please try again.'},e.status||500); }
}
