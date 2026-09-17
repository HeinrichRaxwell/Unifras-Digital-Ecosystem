// UNIFRAS Cross-Subdomain SSO Bridge (100% CSP Compliant — ADR D8)
(async function() {
  try {
    let token = null;
    try { token = localStorage.getItem('unifras_sso_token'); } catch {}
    let user = null;

    // Same-origin fetch ke landing-page auth API (selalu menyertakan kuki lokal)
    const meRes = await fetch('/api/auth/me');
    if (meRes.ok) {
      const meData = await meRes.json();
      if (meData.authenticated && meData.user) {
        user = meData.user;
        const ticketRes = await fetch('/api/auth/sso-ticket');
        if (ticketRes.ok) {
          const ticketData = await ticketRes.json();
          if (ticketData.sso_token) {
            token = ticketData.sso_token;
            try { localStorage.setItem('unifras_sso_token', token); } catch {}
          }
        }
      }
    }

    if (token && window.parent !== window) {
      window.parent.postMessage({
        type: 'UNIFRAS_SSO_SESSION',
        token: token,
        user: user
      }, '*');
    }
  } catch (e) {
    console.warn('[SSO Bridge Error]:', e.message);
  }
})();
