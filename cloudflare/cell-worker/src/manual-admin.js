/* Independent internal accounts; never accept customer SSO as admin identity. */
import {reply,cookieValue,auditStatement,requestInfo} from './admin-security.js';
const enc=new TextEncoder();
const hex=bytes=>[...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g)||[],v=>parseInt(v,16));
export const ADMIN_COOKIE='__Host-cell_admin';
export const clearAdminCookie=`${ADMIN_COOKIE}=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0`;
export const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
export function validUsername(s){return typeof s==='string'&&/^[a-z0-9][a-z0-9_.-]{3,47}$/.test(s);}
export function validPassword(s){return typeof s==='string'&&s.length>=12&&s.length<=128;}
async function derive(password,salt,iterations=100000){
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations},key,256));
}
export async function hashAdminPassword(password){
  const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
  return `pbkdf2:100000:${salt}:${await derive(password,salt)}`;
}
export async function verifyAdminPassword(password,stored){
  const parts=String(stored||'').split(':');
  const valid=parts.length===4&&parts[0]==='pbkdf2'&&parts[1]==='100000'&&/^[a-f0-9]{32}$/.test(parts[2])&&/^[a-f0-9]{64}$/.test(parts[3]);
  const computed=await derive(String(password),valid?parts[2]:'0'.repeat(32));
  const expected=valid?parts[3]:'0'.repeat(64);let difference=0;
  for(let i=0;i<64;i++)difference|=computed.charCodeAt(i)^expected.charCodeAt(i);
  return valid&&difference===0;
}
export async function adminSession(request,env){
  const token=cookieValue(request,ADMIN_COOKIE);
  if(!token||!/^[a-f0-9]{64}$/.test(token))return null;
  const now=Math.floor(Date.now()/1000),tokenHash=await digest(token);
  const row=await env.DB.prepare(`SELECT a.id,a.username,a.name,a.role,a.auth_version,s.token_hash
    FROM cell_admin_sessions s JOIN cell_admins a ON a.id=s.admin_id
    WHERE s.token_hash=? AND s.expires_at>? AND s.last_seen>? AND a.enabled=1 AND a.auth_version=s.auth_version`)
    .bind(tokenHash,now,now-1800).first();
  if(!row)return null;
  await env.DB.prepare('UPDATE cell_admin_sessions SET last_seen=? WHERE token_hash=?').bind(now,tokenHash).run();
  return row;
}
export async function adminCsrf(request,env,bucket){
  const key=await crypto.subtle.importKey('raw',enc.encode(env.JWT_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(await crypto.subtle.sign('HMAC',key,enc.encode('cell-internal-admin:'+bucket+':'+cookieValue(request,ADMIN_COOKIE))));
}
export function validOrigin(request){return request.headers.get('Origin')===new URL(request.url).origin&&request.headers.get('Sec-Fetch-Site')!=='cross-site';}
async function limit(db,key,max,seconds=900){
  const now=Math.floor(Date.now()/1000);
  const row=await db.prepare(`INSERT INTO cell_admin_limits(key,attempts,expires_at) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END,
    expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING attempts,expires_at`)
    .bind(await digest(key),now+seconds,now,now).first();
  return row.attempts<=max;
}
export async function manualLogin(request,env){
  if(request.method!=='POST')return reply({success:false,message:'Metode tidak didukung.'},405);
  if(!validOrigin(request))return reply({success:false,message:'Asal permintaan tidak diizinkan.'},403);
  if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))return reply({success:false,message:'Format permintaan tidak valid.'},415);
  const text=await request.text();if(text.length>2048)return reply({success:false,message:'Permintaan terlalu besar.'},413);
  let b;try{b=JSON.parse(text);}catch{return reply({success:false,message:'Format permintaan tidak valid.'},400);}
  const username=String(b?.username||'').trim().toLowerCase(),password=b?.password;
  const ip=requestInfo(request).ip||'unknown';
  if(!await limit(env.DB,'login:ip:'+ip,60)||!await limit(env.DB,'login:account:'+username,30)||!await limit(env.DB,'login:pair:'+ip+':'+username,10)){
    await auditStatement(env.DB,request,null,'admin.login_limited','internal-login').run();
    return reply({success:false,message:'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'},429,{'Retry-After':'900'});
  }
  const account=validUsername(username)?await env.DB.prepare('SELECT * FROM cell_admins WHERE username=? COLLATE NOCASE').bind(username).first():null;
  const okay=typeof password==='string'&&password.length<=128&&await verifyAdminPassword(password,account?.password_hash);
  if(!account||!account.enabled||!okay){
    await auditStatement(env.DB,request,null,'admin.login_failed','internal-login',null,{account:await digest(username)}).run();
    return reply({success:false,message:'Username atau password salah.'},401);
  }
  const token=hex(crypto.getRandomValues(new Uint8Array(32))),now=Math.floor(Date.now()/1000);
  const result=await env.DB.batch([
    env.DB.prepare(`INSERT INTO cell_admin_sessions(token_hash,admin_id,auth_version,created_at,last_seen,expires_at)
      SELECT ?,id,auth_version,?,?,? FROM cell_admins WHERE id=? AND enabled=1 AND auth_version=?`)
      .bind(await digest(token),now,now,now+28800,account.id,account.auth_version),
    auditStatement(env.DB,request,account,'admin.login_success','session',null,null,true),
    env.DB.prepare("UPDATE cell_admins SET last_login=datetime('now') WHERE id=? AND enabled=1").bind(account.id),
  ]);
  if(!result[0]?.meta?.changes)return reply({success:false,message:'Akun berubah. Silakan masuk kembali.'},401);
  const previous=cookieValue(request,ADMIN_COOKIE);if(previous)await env.DB.prepare('DELETE FROM cell_admin_sessions WHERE token_hash=?').bind(await digest(previous)).run();
  return reply({success:true},200,{'Set-Cookie':`${ADMIN_COOKIE}=${token}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=28800`});
}
export async function manageAdmins(request,env,auth,body){
  const db=env.DB,path=new URL(request.url).pathname.replace(/^\/api/,''),user=auth.user;
  if(path==='/admin/password'&&request.method==='POST'){
    const b=await body(request);
    if(!validPassword(b.password))return reply({success:false,message:'Password baru harus 12–128 karakter.'},400);
    const account=await db.prepare('SELECT password_hash FROM cell_admins WHERE id=?').bind(user.id).first();
    if(!await limit(db,'password:'+user.id,8)||!await verifyAdminPassword(b.current_password,account?.password_hash))return reply({success:false,message:'Password saat ini salah atau percobaan dibatasi.'},403);
    const result=await db.batch([
      db.prepare("UPDATE cell_admins SET password_hash=?,auth_version=auth_version+1,version=version+1,updated_at=datetime('now') WHERE id=? AND enabled=1 AND auth_version=? AND password_hash=?").bind(await hashAdminPassword(b.password),user.id,user.auth_version,account.password_hash),
      auditStatement(db,request,user,'admin.password_changed',user.id,null,null,true),
    ]);
    if(!result[0]?.meta?.changes)return reply({success:false,message:'Akun berubah. Masuk kembali.'},409);
    await db.prepare('DELETE FROM cell_admin_sessions WHERE admin_id=?').bind(user.id).run();
    return reply({success:true,message:'Password diganti. Masuk kembali dengan password baru.'},200,{'Set-Cookie':clearAdminCookie});
  }
  if(!path.startsWith('/admin/admins'))return null;
  if(user.role!=='owner')return reply({success:false,message:'Hanya pemilik yang dapat mengelola akun admin.'},403);
  const publicColumns='id,username,name,role,enabled,version,last_login,created_at';
  if(path==='/admin/admins'&&request.method==='GET'){
    await auditStatement(db,request,user,'admins.view','internal-accounts').run();
    return reply({success:true,admins:(await db.prepare(`SELECT ${publicColumns} FROM cell_admins ORDER BY created_at,username`).all()).results});
  }
  if(path==='/admin/admins'&&request.method==='POST'){
    const b=await body(request),username=String(b.username||'').trim().toLowerCase(),name=String(b.name||'').trim(),role=b.role||'admin';
    if(!validUsername(username)||!validPassword(b.password)||!name||name.length>80||!['owner','admin'].includes(role))return reply({success:false,message:'Lengkapi username 4–48 karakter, nama, role, dan password 12–128 karakter.'},400);
    const id=crypto.randomUUID();
    try{
      const result=await db.batch([
        db.prepare(`INSERT INTO cell_admins(id,username,name,password_hash,role)
          SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM cell_admins WHERE id=? AND role='owner' AND enabled=1 AND auth_version=?)`)
          .bind(id,username,name,await hashAdminPassword(b.password),role,user.id,user.auth_version),
        auditStatement(db,request,user,'admin.created',id,null,{username,name,role},true),
      ]);
      return result[0]?.meta?.changes?reply({success:true,message:'Admin ditambahkan.'},201):reply({success:false,message:'Hak akses berubah. Masuk kembali.'},403);
    }catch(e){if(/unique/i.test(e.message))return reply({success:false,message:'Username sudah digunakan.'},409);throw e;}
  }
  const match=path.match(/^\/admin\/admins\/([^/]+)(\/password)?$/);
  if(!match)return null;
  const id=decodeURIComponent(match[1]),before=await db.prepare(`SELECT ${publicColumns},auth_version FROM cell_admins WHERE id=?`).bind(id).first();
  if(!before)return reply({success:false,message:'Admin tidak ditemukan.'},404);
  const b=await body(request),reason=String(b.reason||'').trim();
  if(reason.length<5||reason.length>300)return reply({success:false,message:'Isi alasan perubahan (5–300 karakter).'},400);
  if(b.version!==before.version)return reply({success:false,message:'Akun berubah. Muat ulang daftar admin.'},409);
  if(id===user.id)return reply({success:false,message:'Gunakan menu password sendiri; akun aktif sendiri tidak dapat dinonaktifkan atau diturunkan.'},400);
  const actorCheck="EXISTS(SELECT 1 FROM cell_admins actor WHERE actor.id=? AND actor.enabled=1 AND actor.role='owner' AND actor.auth_version=?)";
  let statement,action,after;
  if(match[2]&&request.method==='POST'){
    if(!validPassword(b.password))return reply({success:false,message:'Password harus 12–128 karakter.'},400);
    statement=db.prepare(`UPDATE cell_admins SET password_hash=?,auth_version=auth_version+1,version=version+1,updated_at=datetime('now') WHERE id=? AND version=? AND ${actorCheck}`)
      .bind(await hashAdminPassword(b.password),id,b.version,user.id,user.auth_version);
    action='admin.password_reset';after={reason};
  }else if(!match[2]&&request.method==='PATCH'){
    if(typeof b.enabled!=='boolean'||!['owner','admin'].includes(b.role))return reply({success:false,message:'Status atau role tidak valid.'},400);
    statement=db.prepare(`UPDATE cell_admins SET enabled=?,role=?,auth_version=auth_version+1,version=version+1,updated_at=datetime('now')
      WHERE id=? AND version=? AND ${actorCheck}
      AND (NOT(role='owner' AND enabled=1 AND (?<>'owner' OR ?=0)) OR (SELECT COUNT(*) FROM cell_admins WHERE role='owner' AND enabled=1)>1)`)
      .bind(b.enabled?1:0,b.role,id,b.version,user.id,user.auth_version,b.role,b.enabled?1:0);
    action='admin.updated';after={enabled:b.enabled,role:b.role,reason};
  }else return reply({success:false,message:'Metode tidak didukung.'},405);
  const result=await db.batch([statement,auditStatement(db,request,user,action,id,before,after,true)]);
  if(!result[0]?.meta?.changes)return reply({success:false,message:'Akun berubah atau pemilik terakhir harus tetap aktif.'},409);
  await db.prepare('DELETE FROM cell_admin_sessions WHERE admin_id=?').bind(id).run();
  return reply({success:true,message:'Akun admin diperbarui; seluruh sesinya dicabut.'});
}
