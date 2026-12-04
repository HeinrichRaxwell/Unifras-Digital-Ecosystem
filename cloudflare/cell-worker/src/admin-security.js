/* Internal admin sessions are separate from customer accounts and revocable. */
import {adminSession,adminCsrf,validOrigin} from './manual-admin.js';
export const privateHeaders = {
  'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive', 'Referrer-Policy': 'no-referrer',
};
export const reply = (data, status=200, headers={}) => new Response(JSON.stringify(data), {
  status, headers:{'Content-Type':'application/json; charset=utf-8',...privateHeaders,...headers},
});
export function cookieValue(request,name) {
  const match=String(request.headers.get('Cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(name+'='));
  if(!match)return null;
  try{return decodeURIComponent(match.slice(name.length+1));}catch{return null;}
}
export async function guardAdmin(request,env) {
  let session;
  try {
    session=await adminSession(request,env);
  }catch{return {response:reply({success:false,message:'Verifikasi admin belum tersedia. Coba kembali.'},503)};}
  if(!session)return {response:reply({success:false,message:'Masuk dengan username dan password admin.'},401)};
  const bucket=Math.floor(Date.now()/1800000);
  if(!['GET','HEAD'].includes(request.method)) {
    if(!validOrigin(request))
      return {response:reply({success:false,message:'Asal permintaan tidak diizinkan.'},403)};
    if(!(request.headers.get('Content-Type')||'').startsWith('application/json'))
      return {response:reply({success:false,message:'Gunakan application/json.'},415)};
    const supplied=request.headers.get('X-CSRF-Token');
    if(!supplied || ![await adminCsrf(request,env,bucket),await adminCsrf(request,env,bucket-1)].includes(supplied))
      return {response:reply({success:false,message:'Sesi formulir berakhir. Muat ulang panel.'},403)};
  }
  const {token_hash,...user}=session;
  return {user,sessionHash:token_hash,csrf:await adminCsrf(request,env,bucket)};
}
export function requestInfo(request) {
  const ua=(request.headers.get('User-Agent')||'').slice(0,300);
  return {
    // Do not trust X-Forwarded-For supplied by visitors.
    ip:(request.headers.get('CF-Connecting-IP')||'').slice(0,45)||null,
    device:/bot|crawler|spider/i.test(ua)?'Bot':/ipad|tablet/i.test(ua)?'Tablet':/mobile|android|iphone/i.test(ua)?'Mobile':'Desktop',
    browser:/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'Lainnya',
    os:/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Mac OS/.test(ua)?'macOS':/Linux/.test(ua)?'Linux':'Lainnya',
    country:request.cf?.country||null,
    requestId:(request.headers.get('CF-Ray')||crypto.randomUUID()).slice(0,80),
  };
}
export function auditStatement(db,request,user,action,resource,before=null,after=null,onlyAfterChange=false) {
  const info=requestInfo(request);
  return db.prepare(`INSERT INTO cell_audit(id,actor_id,action,resource,before_json,after_json,ip,device,request_id)
    SELECT ?,?,?,?,?,?,?,?,? ${onlyAfterChange?'WHERE changes()>0':''}`).bind(crypto.randomUUID(),user?.id||null,action,String(resource).slice(0,160),
    before===null?null:JSON.stringify(before),after===null?null:JSON.stringify(after),info.ip,
    [info.device,info.browser,info.os].join(' / '),info.requestId);
}
export async function recordVisit(request,env,user=null) {
  const old=cookieValue(request,'__Host-cell_visit');
  let id=old&&/^[a-f0-9-]{36}$/.test(old)?old:crypto.randomUUID();
  if(old===id){
    const previous=await env.DB.prepare('SELECT user_id FROM cell_visits WHERE id=?').bind(id).first();
    if(previous&&(previous.user_id||null)!==(user?.id||null))id=crypto.randomUUID();
  }
  const info=requestInfo(request);
  await env.DB.prepare(`INSERT INTO cell_visits(id,user_id,ip,device,browser,os,country,path)
    VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
    pageviews=pageviews+1,last_seen=datetime('now')`)
    .bind(id,user?.id||null,info.ip,info.device,info.browser,info.os,info.country,'/').run();
  return `__Host-cell_visit=${id}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=1800`;
}
export async function purgeActivity(db) {
  // Visits and network identifiers are short-lived. Financial rows stay intact.
  await db.batch([
    db.prepare("DELETE FROM cell_visits WHERE last_seen<datetime('now','-30 days')"),
    db.prepare("UPDATE cell_audit SET ip=NULL,device=NULL WHERE created_at<datetime('now','-30 days') AND (ip IS NOT NULL OR device IS NOT NULL)"),
    db.prepare("DELETE FROM cell_audit WHERE created_at<datetime('now','-180 days')"),
    db.prepare("DELETE FROM cell_admin_sessions WHERE expires_at<unixepoch() OR last_seen<unixepoch()-1800"),
    db.prepare("DELETE FROM cell_admin_limits WHERE expires_at<unixepoch()"),
  ]);
}
