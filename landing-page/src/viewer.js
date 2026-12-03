/**
 * Identitas pembaca untuk gating signal.
 *
 * Cookie SSO `auth_token` (ADR D8) diverifikasi ke Central Brain. Landing page
 * tidak menyimpan sesi sendiri dan tidak pernah memutuskan tier dari klaim
 * klien. Tanpa Central Brain, semua orang dianggap tamu — bukan diloloskan.
 */
const TOKEN_TTL_MS = 60_000;
const cache = new Map();

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* Ignore malformed unrelated cookies. */ }
  }
  return out;
}

const GUEST = { tier: 'guest', used: 0, user_id: null };

async function resolveViewer(req) {
  const token = parseCookies(req.headers.cookie)[process.env.AUTH_COOKIE || 'auth_token'];
  if (!token) return GUEST;

  const hit = cache.get(token);
  if (hit && Date.now() - hit.at < TOKEN_TTL_MS) return hit.viewer;

  const brain = process.env.CENTRAL_BRAIN_URL;
  if (!brain) return GUEST;

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(`${brain.replace(/\/$/, '')}/api/auth/verify`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { Accept: 'application/json', Cookie: req.headers.cookie || '' },
    });
    clearTimeout(timer);
    if (!res.ok) return GUEST;

    const data = await res.json();
    if (!data || data.valid === false) return GUEST;

    const viewer = {
      tier: data.subscription === 'pro' ? 'pro' : 'free',
      used: Number(data.signal_views_today) || 0,
      user_id: data.user_id ?? data.id ?? null,
    };
    cache.set(token, { at: Date.now(), viewer });
    return viewer;
  } catch {
    return GUEST;
  }
}

module.exports = { resolveViewer, GUEST };
