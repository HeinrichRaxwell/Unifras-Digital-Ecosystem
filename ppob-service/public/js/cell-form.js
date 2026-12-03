/* Form contracts follow the current Cell provider types and tujuan.js backend.
 * Format checks do not establish that an account or phone number exists. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CellForm = api;
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict';
  const TTL = 24 * 60 * 60 * 1000;
  const safeText = /^[A-Za-z0-9@._#+\- ]{3,64}$/;
  const text = (value, max = 128) => typeof value === 'string' ? value.slice(0, max) : '';
  const key = (category, providerId) => category === 'pulsa' ? 'pulsa' : providerId ? category + ':' + providerId : null;
  function validate(provider, value, extra = '') {
    const raw = String(value || '').trim();
    const zone = String(extra || '').trim();
    const type = provider?.inputType || 'text';
    const needsZone = type === 'game_id_zone';
    let mainValid = false, extraValid = !needsZone || /^\d{1,8}$/.test(zone), message = '';
    if (!raw) return { isValid:false, mainValid:false, extraValid, extraInvalid:false, level:'', message:'' };
    switch (type) {
      case 'phone': mainValid = /^08\d{7,12}$/.test(raw); message = 'Periksa kembali format nomor handphone tujuan.'; break;
      case 'meter': mainValid = /^\d{11,12}$/.test(raw); message = 'Nomor meter atau ID pelanggan PLN harus terdiri dari 11 atau 12 digit.'; break;
      case 'game_id': case 'game_id_zone': case 'genshin_uid':
        mainValid = /^\d{4,20}$/.test(raw); message = 'ID akun game harus terdiri dari 4–20 digit angka.'; break;
      case 'email':
        mainValid = safeText.test(raw) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw); message = 'Periksa kembali alamat email penerima.'; break;
      case 'riot_id':
        mainValid = safeText.test(raw) && /^[^#]+#[^#\s]+$/.test(raw); message = 'Gunakan Riot ID beserta tagline, misalnya Player#ID1.'; break;
      case 'username':
        mainValid = /^[A-Za-z0-9_]{3,64}$/.test(raw); message = 'Gunakan username dengan huruf, angka, atau garis bawah (3–64 karakter).'; break;
      case 'va': case 'cust_id': case 'smartcard':
        mainValid = /^\d{3,64}$/.test(raw); message = 'Gunakan nomor pelanggan berupa angka sesuai data layanan.'; break;
      default: mainValid = safeText.test(raw); message = 'Periksa nomor atau ID tujuan (3–64 karakter, tanpa pemisah |).';
    }
    if (mainValid && !extraValid) message = zone ? 'Zone ID harus terdiri dari 1–8 digit angka.' : 'Masukkan Zone ID sesuai profil akun game.';
    const isValid = mainValid && extraValid;
    return { isValid, mainValid, extraValid, extraInvalid:needsZone && Boolean(zone) && !extraValid,
      level:isValid ? '' : 'error', message:isValid ? '' : message };
  }
  function readDraft(raw, providers, now = Date.now()) {
    const empty = () => ({contexts:Object.create(null),last:Object.create(null),category:'pulsa'});
    try {
      if (!raw || raw.length > 65536) return empty();
      const data = JSON.parse(raw);
      if (!Number.isFinite(data.savedAt) || now - data.savedAt > TTL || data.savedAt > now + 300000) return empty();
      const result = empty();
      // Old drafts did not identify the provider. Only the mobile context is unambiguous.
      if (!data.version && data.category === 'pulsa') {
        result.contexts.pulsa = {category:'pulsa',providerId:null,targetNumber:text(data.targetNumber),targetExtra:'',productCode:text(data.productCode),paymentMethod:text(data.paymentMethod,64),savedAt:data.savedAt};
        result.last.pulsa = 'pulsa'; return result;
      }
      if (data.version !== 2 || !data.contexts || typeof data.contexts !== 'object') return result;
      for (const [contextKey, record] of Object.entries(data.contexts)) {
        if (!record || typeof record !== 'object' || !Number.isFinite(record.savedAt) || now-record.savedAt > TTL) continue;
        const provider = providers.find(p => p.id === record.providerId && p.category === record.category);
        if (contextKey !== 'pulsa' && !provider) continue;
        if (key(record.category,provider?.id) !== contextKey) continue;
        result.contexts[contextKey] = {category:record.category,providerId:provider?.id || null,
          selectionMode:record.selectionMode === 'manual' ? 'manual' : 'auto',targetNumber:text(record.targetNumber),
          targetExtra:text(record.targetExtra,64),productCode:text(record.productCode),paymentMethod:text(record.paymentMethod,64),savedAt:record.savedAt};
      }
      for (const category of ['pulsa','pln','game','ewallet','tagihan']) {
        const contextKey = data.last?.[category];
        if (result.contexts[contextKey]?.category === category) result.last[category] = contextKey;
      }
      if (Object.hasOwn(result.last,data.category)) result.category = data.category;
      return result;
    } catch { return empty(); }
  }
  function readHistory(raw, providers) {
    try {
      if (!raw || raw.length > 65536) return [];
      const data = JSON.parse(raw);
      if (data.version !== 2 || !Array.isArray(data.entries)) return [];
      return data.entries.slice(0,90).filter(record => {
        const provider = providers.find(p => p.id === record?.providerId && p.category === record?.category);
        return provider && typeof record.targetNumber === 'string' && typeof record.targetExtra === 'string' &&
          Number.isFinite(record.savedAt) && validate(provider,record.targetNumber,record.targetExtra).isValid;
      });
    } catch { return []; }
  }
  return { key, validate, readDraft, readHistory };
});
