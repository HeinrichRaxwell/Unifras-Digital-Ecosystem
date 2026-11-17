/**
 * UNIFRAS CELL — Client Application Logic
 * Live integration with PPOB Service API & Central Brain SSO
 */

(function () {
  'use strict';

  // Global State
  const state = {
    user: null,
    walletBalance: null,
    categories: ['pulsa', 'pln', 'game', 'ewallet', 'tagihan'],
    activeCategory: 'pulsa',
    activeSubcategory: 'all',
    providers: [],
    selectedProvider: null,
    products: [],
    selectedProduct: null,
    paymentMethods: [],
    selectedPaymentMethod: 'qris',
    uniqueCode: Math.floor(100 + Math.random() * 899),
    targetNumber: '',
    targetExtra: '' // e.g. Zone ID for MLBB, Server for Genshin
  };

  // DOM Elements Cache
  const el = {
    walletDisplay: document.getElementById('wallet-display'),
    walletAmount: document.getElementById('wallet-amount'),
    userGreeting: document.getElementById('user-greeting'),
    categoryTabs: document.getElementById('category-tabs'),
    categoryBadgeLabel: document.getElementById('category-badge-label'),
    providerGrid: document.getElementById('provider-grid'),
    providerSectionTitle: document.getElementById('provider-section-title'),
    inputWrapper: document.getElementById('input-wrapper'),
    targetInput: document.getElementById('target-input'),
    targetLabel: document.getElementById('target-label'),
    targetHelperText: document.getElementById('target-helper-text'),
    btnClearTarget: document.getElementById('btn-clear-target'),
    targetExtraGroup: document.getElementById('target-extra-group'),
    targetExtraInput: document.getElementById('target-extra-input'),
    targetExtraLabel: document.getElementById('target-extra-label'),
    targetExtraHelper: document.getElementById('target-extra-helper'),
    detectedBadge: document.getElementById('detected-badge'),
    detectedLogo: document.getElementById('detected-logo'),
    detectedName: document.getElementById('detected-name'),
    subFilterGroup: document.getElementById('sub-filter-group'),
    productsGrid: document.getElementById('products-grid'),
    productsCount: document.getElementById('products-count'),
    // Checkout Summary
    summaryProductName: document.getElementById('summary-product-name'),
    summaryTargetNumber: document.getElementById('summary-target-number'),
    summaryAnchorRow: document.getElementById('summary-anchor-row'),
    summaryAnchorPrice: document.getElementById('summary-anchor-price'),
    summarySavingsRow: document.getElementById('summary-savings-row'),
    summarySavings: document.getElementById('summary-savings'),
    summaryPrice: document.getElementById('summary-price'),
    summaryTotal: document.getElementById('summary-total'),
    paymentMethodsList: document.getElementById('payment-methods-list'),
    bankTransferBox: document.getElementById('bank-transfer-box'),
    bankAccountNumber: document.getElementById('bank-account-number'),
    bankTransferAmount: document.getElementById('bank-transfer-amount'),
    btnCopyAccount: document.getElementById('btn-copy-account'),
    btnCopyTransferAmount: document.getElementById('btn-copy-transfer-amount'),
    btnPay: document.getElementById('btn-pay'),
    checkoutError: document.getElementById('checkout-error'),
    // Receipt Modal
    receiptModal: document.getElementById('receipt-modal'),
    receiptClose: document.getElementById('receipt-close'),
    receiptDate: document.getElementById('receipt-date'),
    receiptRef: document.getElementById('receipt-ref'),
    receiptStatus: document.getElementById('receipt-status'),
    receiptProduct: document.getElementById('receipt-product'),
    receiptTarget: document.getElementById('receipt-target'),
    receiptPrice: document.getElementById('receipt-price'),
    receiptGateway: document.getElementById('receipt-gateway'),
    receiptSnBox: document.getElementById('receipt-sn-box'),
    receiptSn: document.getElementById('receipt-sn'),
    btnCopySn: document.getElementById('btn-copy-sn'),
    receiptQrisBox: document.getElementById('receipt-qris-box'),
    receiptQrisImg: document.getElementById('receipt-qris-img'),
    receiptQrisMeta: document.getElementById('receipt-qris-meta'),
    // Check Status Modal
    btnOpenStatus: document.getElementById('btn-open-status'),
    statusModal: document.getElementById('status-modal'),
    statusClose: document.getElementById('status-close'),
    statusInputRef: document.getElementById('status-input-ref'),
    btnCheckStatus: document.getElementById('btn-check-status'),
    statusResultBox: document.getElementById('status-result-box'),
    // History Modal
    btnOpenHistory: document.getElementById('btn-open-history'),
    historyModal: document.getElementById('history-modal'),
    historyClose: document.getElementById('history-close'),
    historyModalBody: document.getElementById('history-modal-body')
  };

  // Init Application
  async function init() {
    bindEvents();
    await checkAuth();
    await loadProviders();
    await loadPaymentMethods();
    selectCategory('pulsa');

    // Parse URL query params from Landing Page or Direct Links
    const urlParams = new URLSearchParams(window.location.search);
    const paramPhone = urlParams.get('phone');
    const paramProduct = urlParams.get('product');

    if (paramPhone) {
      el.targetInput.value = paramPhone;
      handlePhoneInput();
    }

    if (paramProduct) {
      setTimeout(() => {
        const targetCard = state.products.find(p => p.product_code === paramProduct);
        if (targetCard) {
          selectProduct(targetCard);
        }
      }, 500);
    } else if (!paramPhone) {
      // Pulihkan draf input sebelumnya jika tidak ada parameter khusus di URL
      setTimeout(restoreFormDraft, 200);
    }
  }

  function getPortalBase() {
    if (window.PORTAL_URL) return window.PORTAL_URL;
    if (window.location.hostname.includes('unifras.com')) return 'https://unifras.com';
    return 'http://localhost';
  }

  function syncPortalLinks() {
    const base = getPortalBase();
    document.querySelectorAll('a[href^="http://localhost"]').forEach((a) => {
      a.href = a.href.replace('http://localhost', base);
    });
  }

  // 1. Check Auth & User Wallet (Cross-Subdomain SSO Aware — ADR D8 & Single Sign-On.md)
  async function checkAuth() {
    // 0. Cek sso_token dari URL (Direct SSO Navigation antar-subdomain)
    const urlParams = new URLSearchParams(window.location.search);
    const ssoParam = urlParams.get('sso_token');
    if (ssoParam) {
      try {
        const handshake = await fetch('/api/sso/handshake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sso_token: ssoParam })
        });
        if (handshake.ok) {
          const hsData = await handshake.json();
          if (hsData.success && hsData.user) {
            state.user = hsData.user;
            state.walletBalance = null;
            urlParams.delete('sso_token');
            const cleanQuery = urlParams.toString() ? `?${urlParams.toString()}` : '';
            window.history.replaceState({}, document.title, window.location.pathname + cleanQuery);
            renderUserAuth();
            await claimGuestTransactions();
            return;
          }
        }
      } catch (err) {
        console.warn('Handshake sso_token dari URL gagal:', err.message);
      }
    }

    try {
      const res = await fetch('/api/me', {
        headers: { 'Accept': 'application/json' }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          state.user = data.user;
          const bal = Number(data.balance ?? data.wallet_balance);
          state.walletBalance = Number.isFinite(bal) ? bal : null;
          if (state.walletBalance > 0) {
            state.selectedPaymentMethod = 'wallet';
          }
          renderUserAuth();
          await claimGuestTransactions();
          return;
        }
      }
    } catch (e) {
      console.warn('Auth check skipped (guest mode):', e.message);
    }

    // Jika belum login di host ini, lakukan silent bounce ke portal utama untuk memeriksa sesi aktif
    if (!urlParams.get('guest') && !urlParams.get('sso_token')) {
      const portalBase = getPortalBase();
      const bounceUrl = portalBase + '/api/auth/sso-bounce?return=' + encodeURIComponent(window.location.href);
      window.location.replace(bounceUrl);
      return;
    }

    renderGuestAuth();
  }

  /* ============================================================
     Manajemen Sesi Tamu & Transisi Kepemilikan Transaksi
     (Pattern 3: Resource Ownership & Guest Order Reconciliation)
     ============================================================ */
  function getGuestOrders() {
    try {
      const raw = localStorage.getItem('unifras_guest_orders');
      if (!raw) return [];
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  function setGuestOrders(list) {
    try {
      localStorage.setItem('unifras_guest_orders', JSON.stringify(list));
    } catch {}
  }

  async function claimGuestTransactions() {
    try {
      const list = getGuestOrders();
      if (list.length === 0) return;

      const refIds = list.map(item => item.reference_id).filter(Boolean);
      if (refIds.length === 0) return;

      const res = await fetch('/api/riwayat/claim', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ reference_ids: refIds })
      });
      const data = await res.json();
      if (data.success && data.claimed > 0) {
        console.log(`[UnifrasCell] Berhasil mengaitkan ${data.claimed} transaksi tamu ke akun.`);
        localStorage.removeItem('unifras_guest_orders');
      }
    } catch (e) {
      console.warn('[UnifrasCell] Gagal klaim pesanan tamu:', e.message);
    }
  }

  function saveFormDraft() {
    try {
      const draft = {
        category: state.activeCategory,
        targetNumber: el.targetInput?.value || '',
        productCode: state.selectedProduct?.product_code,
        paymentMethod: state.selectedPaymentMethod,
        savedAt: Date.now()
      };
      localStorage.setItem('unifras_cell_draft', JSON.stringify(draft));
    } catch {}
  }

  function restoreFormDraft() {
    try {
      const raw = localStorage.getItem('unifras_cell_draft');
      if (!raw) return;
      const draft = JSON.parse(raw);
      // Valid selama 24 jam
      if (!draft || (Date.now() - (draft.savedAt || 0) > 24 * 3600 * 1000)) {
        localStorage.removeItem('unifras_cell_draft');
        return;
      }

      if (draft.category && draft.category !== state.activeCategory) {
        selectCategory(draft.category);
      }

      if (draft.targetNumber && el.targetInput && !el.targetInput.value) {
        el.targetInput.value = draft.targetNumber;
        handlePhoneInput();
      }

      if (draft.productCode) {
        setTimeout(() => {
          const targetCard = state.products.find(p => p.product_code === draft.productCode);
          if (targetCard) selectProduct(targetCard);
        }, 600);
      }
    } catch {}
  }

  function clearFormDraft() {
    try {
      localStorage.removeItem('unifras_cell_draft');
    } catch {}
  }

  function renderUserAuth() {
    if (!el.walletDisplay) return;
    const initial = ((state.user.name || state.user.email || 'U')[0]).toUpperCase();
    const avatarBadge = state.user.picture
      ? `<span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;overflow:hidden;margin-right:5px;vertical-align:middle;"><img src="${state.user.picture}" style="width:100%;height:100%;object-fit:cover;"></span>`
      : `<span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;background:var(--brand-primary);color:#fff;font-size:10px;font-weight:700;margin-right:5px;vertical-align:middle;">${initial}</span>`;

    el.userGreeting.innerHTML = avatarBadge + (state.user.name || 'Member');
    // Saldo wajib angka valid — fallback ke Rp 0 jika null/undefined/NaN
    const balance = Number(state.walletBalance);
    const safeBalance = Number.isFinite(balance) && balance >= 0 ? balance : 0;
    el.walletAmount.textContent = 'Rp ' + safeBalance.toLocaleString('id-ID');
    el.walletDisplay.href = '#riwayat';
    el.walletDisplay.onclick = (e) => {
      e.preventDefault();
      openHistoryModal();
    };
  }

  function renderGuestAuth() {
    if (!el.walletDisplay) return;
    el.userGreeting.textContent = 'Akun Tamu';
    el.walletAmount.textContent = 'Masuk';
    el.walletDisplay.href = getPortalBase() + '/login?redirect=' + encodeURIComponent(window.location.href);
    el.walletDisplay.onclick = null;
  }

  // 2. Load Providers
  async function loadProviders() {
    try {
      const res = await fetch('/api/providers');
      const data = await res.json();
      if (data.success && data.providers) {
        state.providers = data.providers;
      }
    } catch (e) {
      console.error('Failed to load providers:', e);
    }
  }

  // 3. Load Payment Methods
  async function loadPaymentMethods() {
    try {
      const res = await fetch('/api/payment-methods');
      const data = await res.json();
      const methods = data.methods || data.metode || [];
      if (data.success && Array.isArray(methods)) {
        state.paymentMethods = methods;
        if (methods.length > 0 && !methods.some(m => m.kode === state.selectedPaymentMethod)) {
          state.selectedPaymentMethod = methods[0].kode;
        }
        renderPaymentMethods();
      }
    } catch (e) {
      console.error('Failed to load payment methods:', e);
    }
  }

  // 4. Category Switching
  function selectCategory(cat) {
    state.activeCategory = cat;
    state.selectedProvider = null;
    state.selectedProduct = null;
    state.activeSubcategory = 'all';

    // Update Tab UI
    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === cat);
    });

    // Update Section Titles & Badges
    switch (cat) {
      case 'pulsa':
        el.providerSectionTitle.textContent = 'Pilih Operator Seluler';
        el.categoryBadgeLabel.textContent = 'PULSA & DATA';
        break;
      case 'pln':
        el.providerSectionTitle.textContent = 'Layanan Listrik PLN';
        el.categoryBadgeLabel.textContent = 'LISTRIK PLN';
        break;
      case 'game':
        el.providerSectionTitle.textContent = 'Pilih Game Favorit';
        el.categoryBadgeLabel.textContent = 'VOUCHER GAME';
        break;
      case 'ewallet':
        el.providerSectionTitle.textContent = 'Pilih Dompet Digital';
        el.categoryBadgeLabel.textContent = 'E-MONEY';
        break;
      case 'tagihan':
        el.providerSectionTitle.textContent = 'Pilih Tagihan Rutin';
        el.categoryBadgeLabel.textContent = 'TAGIHAN & TV';
        break;
      default:
        el.providerSectionTitle.textContent = 'Pilih Provider';
        el.categoryBadgeLabel.textContent = 'PRODUK DIGITAL';
    }

    renderProvidersForCategory(cat);
    updateTargetInputForm();
    renderProducts();
    updateSummary();
  }

  function renderProvidersForCategory(cat) {
    el.providerGrid.innerHTML = '';
    const filtered = state.providers.filter(p => p.category === cat);

    if (filtered.length === 0) {
      el.providerGrid.innerHTML = '<div class="state-box">Tidak ada provider di kategori ini.</div>';
      return;
    }

    filtered.forEach(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'provider-item-btn';
      btn.dataset.id = p.id;
      
      const isContrast = p.id === 'mobile_legends';
      btn.innerHTML = `
        <div class="provider-logo-container ${isContrast ? 'with-contrast' : ''}">
          <img src="${p.logo}" alt="${p.name}" class="provider-logo-img" loading="lazy" />
        </div>
        <span class="provider-name-label">${p.name}</span>
      `;
      btn.addEventListener('click', () => selectProvider(p));
      el.providerGrid.appendChild(btn);
    });

    // For non-pulsa, auto select the first provider by default
    if (cat !== 'pulsa' && filtered.length > 0) {
      selectProvider(filtered[0]);
    }
  }

  function selectProvider(provider) {
    state.selectedProvider = provider;
    state.selectedProduct = null;
    state.activeSubcategory = 'all';

    // Highlight active provider button
    document.querySelectorAll('.provider-item-btn').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.id === provider.id);
    });

    updateTargetInputForm();
    loadProductsForBrand(provider.brand);
  }

  // 5. Update Target Input Form dynamically
  function updateTargetInputForm() {
    const p = state.selectedProvider;
    const cat = state.activeCategory;

    if (!p) {
      el.targetLabel.textContent = 'Nomor Handphone Tujuan';
      el.targetInput.placeholder = 'Masukkan nomor HP tujuan';
      el.targetInput.type = 'tel';
      el.targetHelperText.textContent = 'Operator terdeteksi otomatis dari nomor handphone yang kamu masukkan.';
      el.targetExtraGroup.style.display = 'none';
      el.detectedBadge.style.display = 'none';
      return;
    }

    el.targetLabel.textContent = p.inputLabel || 'Nomor Tujuan';
    el.targetInput.placeholder = p.inputPlaceholder || 'Masukkan nomor/ID';
    el.targetInput.type = p.inputType === 'email' ? 'email' : (p.inputType === 'phone' || p.inputType === 'meter' ? 'tel' : 'text');

    // Dynamic Helper Text per Category
    if (cat === 'pulsa') {
      el.targetHelperText.textContent = 'Operator terdeteksi otomatis dari nomor handphone yang kamu masukkan.';
    } else if (cat === 'game') {
      el.targetHelperText.textContent = 'Masukkan ID akun game dengan teliti agar diamond/voucher langsung terkirim.';
    } else if (cat === 'pln') {
      el.targetHelperText.textContent = 'Masukkan 11 atau 12 digit nomor meter atau ID Pelanggan PLN kamu.';
    } else if (cat === 'ewallet') {
      el.targetHelperText.textContent = 'Pastikan nomor akun e-wallet terdaftar aktif sebelum melanjutkan pembayaran.';
    } else {
      el.targetHelperText.textContent = 'Pastikan nomor pelanggan atau nomor peserta sesuai dengan tagihan.';
    }

    // Specific Extra Form for games with Server/Zone
    if (p.inputType === 'game_id_zone') {
      el.targetLabel.textContent = 'User ID Game';
      el.targetInput.placeholder = 'Masukkan User ID game';
      el.targetExtraGroup.style.display = 'block';
      el.targetExtraLabel.textContent = 'Zone ID (Server)';
      el.targetExtraInput.placeholder = 'Masukkan Zone ID (Server)';
      el.targetExtraHelper.textContent = 'Zone ID berada di dalam kurung di samping User ID profil akun kamu.';
    } else if (p.inputType === 'genshin_uid') {
      el.targetLabel.textContent = 'UID Akun Genshin Impact';
      el.targetInput.placeholder = 'Masukkan UID akun game';
      el.targetExtraGroup.style.display = 'block';
      el.targetExtraLabel.textContent = 'Server Wilayah';
      el.targetExtraInput.placeholder = 'Asia / America / Europe / TW_HK_MO';
      el.targetExtraHelper.textContent = 'Pilih server wilayah tempat akun Genshin kamu terdaftar.';
    } else {
      el.targetExtraGroup.style.display = 'none';
    }

    if (cat === 'pulsa' && p) {
      el.detectedBadge.style.display = 'flex';
      el.detectedLogo.src = p.logo;
      el.detectedName.textContent = p.name;
    } else {
      el.detectedBadge.style.display = 'none';
    }

    checkInputClearVisibility();
  }

  function checkInputClearVisibility() {
    if (el.inputWrapper) {
      el.inputWrapper.classList.toggle('has-value', el.targetInput.value.length > 0);
    }
  }

  // 6. Phone Prefix Live Detector for Pulsa
  function handlePhoneInput() {
    checkInputClearVisibility();
    const rawVal = el.targetInput.value;
    const digitsOnly = rawVal.replace(/\D/g, '');
    state.targetNumber = digitsOnly;

    if (state.activeCategory !== 'pulsa') {
      updateSummary();
      saveFormDraft();
      return;
    }

    if (digitsOnly.length >= 4) {
      const prefix4 = digitsOnly.substring(0, 4);
      const prefix6 = digitsOnly.substring(0, 6);

      const matched = state.providers.find(p => {
        if (p.category !== 'pulsa') return false;
        return (p.prefixes || []).some(pre => prefix6.startsWith(pre) || prefix4 === pre);
      });

      if (matched && (!state.selectedProvider || state.selectedProvider.id !== matched.id)) {
        selectProvider(matched);
      }
    }

    updateSummary();
    saveFormDraft();
  }

  // 7. Load Products from Database
  async function loadProductsForBrand(brand) {
    el.productsGrid.innerHTML = '<div class="state-box">Memuat katalog resmi...</div>';

    try {
      const res = await fetch(`/api/products?brand=${encodeURIComponent(brand)}`);
      const data = await res.json();

      if (data.success && Array.isArray(data.products)) {
        state.products = data.products;
        renderSubFilters();
        renderProducts();
      } else {
        state.products = [];
        el.productsGrid.innerHTML = '<div class="state-box">Produk sedang tidak tersedia untuk provider ini.</div>';
      }
    } catch (e) {
      console.error('Failed to load products:', e);
      el.productsGrid.innerHTML = '<div class="state-box">Gagal memuat produk. Silakan coba lagi.</div>';
    }
  }

  // 8. Render Subcategory Filters
  function renderSubFilters() {
    el.subFilterGroup.innerHTML = '';
    const categories = new Set(state.products.map(p => p.category));

    if (categories.size <= 1) {
      el.subFilterGroup.style.display = 'none';
      return;
    }

    el.subFilterGroup.style.display = 'flex';

    // "Semua" filter
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = `sub-filter-btn ${state.activeSubcategory === 'all' ? 'active' : ''}`;
    allBtn.textContent = 'Semua Produk';
    allBtn.addEventListener('click', () => {
      state.activeSubcategory = 'all';
      renderSubFilters();
      renderProducts();
    });
    el.subFilterGroup.appendChild(allBtn);

    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `sub-filter-btn ${state.activeSubcategory === cat ? 'active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        state.activeSubcategory = cat;
        renderSubFilters();
        renderProducts();
      });
      el.subFilterGroup.appendChild(btn);
    });
  }

  // Bandingkan HANYA produk yang memang memiliki promo/diskon riil vs harga acuan standar
  function getMarketComparison(p) {
    if (!p) return null;
    const sell = Number(p.selling_price);
    const name = (p.product_name || '').toLowerCase();
    const cat = (p.category || '').toLowerCase();

    // 1. Pulsa 50.000 (Harga standar ritel/konter: Rp 52.000)
    if (cat.includes('pulsa') && (name.includes('50.000') || name.includes('50000')) && sell < 50000) {
      return {
        benchmarkPrice: 52000,
        badge: 'Promo'
      };
    }

    // 2. Pulsa 100.000 (Harga standar ritel/konter: Rp 102.000)
    if (cat.includes('pulsa') && (name.includes('100.000') || name.includes('100000')) && sell < 100000) {
      return {
        benchmarkPrice: 102000,
        badge: 'Promo'
      };
    }

    // 3. Mobile Legends 86 Diamonds (Tarif resmi in-game store Google Play: Rp 24.200)
    if (name.includes('86 diamond') || name.includes('86 dm')) {
      return {
        benchmarkPrice: 24200,
        badge: 'Promo'
      };
    }

    // 4. Free Fire 70 Diamonds (Tarif resmi in-game store: Rp 12.500)
    if (name.includes('70 diamond') || name.includes('70 dm')) {
      return {
        benchmarkPrice: 12500,
        badge: 'Promo'
      };
    }

    // Default: Tanpa coret & tanpa lencana buatan (harga grosir bersih transparan)
    return null;
  }

  // 9. Render Products Grid
  function renderProducts() {
    el.productsGrid.innerHTML = '';

    if (!state.selectedProvider) {
      el.productsGrid.innerHTML = '<div class="state-box">Silakan pilih operator atau masukkan nomor tujuan di sebelah kiri.</div>';
      el.productsCount.textContent = '0 denominasi';
      return;
    }

    let filtered = [...state.products];
    if (state.activeSubcategory !== 'all') {
      filtered = filtered.filter(p => p.category === state.activeSubcategory);
    }

    // Sort: Pulsa reguler murni diutamakan, urut harga naik
    filtered.sort((a, b) => {
      const aName = (a.product_name || '').toLowerCase();
      const bName = (b.product_name || '').toLowerCase();
      
      const aIsAddon = aName.includes('telepon') || aName.includes('sms') || aName.includes('masa aktif');
      const bIsAddon = bName.includes('telepon') || bName.includes('sms') || bName.includes('masa aktif');

      if (aIsAddon !== bIsAddon) {
        return aIsAddon ? 1 : -1;
      }

      return Number(a.selling_price) - Number(b.selling_price);
    });

    el.productsCount.textContent = `${filtered.length} denominasi`;

    if (filtered.length === 0) {
      el.productsGrid.innerHTML = '<div class="state-box">Tidak ada denominasi aktif dalam kategori ini.</div>';
      return;
    }

    filtered.forEach(p => {
      const card = document.createElement('div');
      const isSelected = state.selectedProduct && state.selectedProduct.product_code === p.product_code;
      const comp = getMarketComparison(p);
      const isPromo = Boolean(comp && comp.benchmarkPrice > Number(p.selling_price));
      
      const nameLow = (p.product_name || '').toLowerCase();
      const isPopular = (nameLow === 'telkomsel 10.000' || nameLow === 'indosat 10.000' || nameLow.includes('86 diamond'));

      card.className = `product-card ${isSelected ? 'selected' : ''} ${isPromo ? 'promo' : ''} ${isPopular ? 'top-choice' : ''}`;

      const sellPrice = Number(p.selling_price);

      let badgeHtml = '';
      let priceHtml = '';

      if (isPromo) {
        const savings = comp.benchmarkPrice - sellPrice;
        badgeHtml = `<span class="product-card-badge-promo">⚡ TOP HEMAT</span>`;
        priceHtml = `
          <div class="product-card-price-row">
            <div class="product-card-price">Rp ${sellPrice.toLocaleString('id-ID')}</div>
            <div class="product-card-anchor-price">Rp ${comp.benchmarkPrice.toLocaleString('id-ID')}</div>
          </div>
          <div style="margin-top: 5px;">
            <span class="product-card-savings-pill">Hemat Rp ${savings.toLocaleString('id-ID')}</span>
          </div>
        `;
      } else if (isPopular) {
        badgeHtml = `<span class="product-card-badge-top">★ TOP PILIHAN</span>`;
        priceHtml = `
          <div class="product-card-price-row">
            <div class="product-card-price">Rp ${sellPrice.toLocaleString('id-ID')}</div>
          </div>
          <div style="margin-top: 5px;">
            <span style="font-size: 10.5px; font-weight: 700; color: #B45309;">Paling Banyak Dipilih</span>
          </div>
        `;
      } else {
        // Tampilan standar bersih, jujur & profesional
        priceHtml = `
          <div class="product-card-price-row">
            <div class="product-card-price">Rp ${sellPrice.toLocaleString('id-ID')}</div>
          </div>
        `;
      }

      card.innerHTML = `
        <div class="product-card-top">
          <div>
            <div class="product-card-name">${p.product_name}</div>
            <div class="product-card-category">${p.category}</div>
          </div>
          ${badgeHtml}
        </div>
        <div>
          ${priceHtml}
        </div>
      `;
      card.addEventListener('click', () => selectProduct(p));
      el.productsGrid.appendChild(card);
    });
  }

  function selectProduct(product) {
    state.selectedProduct = product;
    // Generate new unique code for bank transfer
    state.uniqueCode = Math.floor(100 + Math.random() * 899);
    renderProducts();
    renderPaymentMethods();
    updateSummary();
    saveFormDraft();

    // Scroll to checkout panel on mobile viewports
    if (window.innerWidth < 960) {
      document.querySelector('.checkout-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // 10. Render Payment Methods List
  function renderPaymentMethods() {
    if (!el.paymentMethodsList) return;
    el.paymentMethodsList.innerHTML = '';
    const methods = state.paymentMethods;

    if (!methods || methods.length === 0) {
      el.paymentMethodsList.innerHTML = `
        <div class="payment-option-btn selected">
          <div class="payment-option-info">
            <div class="payment-icon-box">${getPaymentIcon('midtrans')}</div>
            <div>
              <div class="payment-name">QRIS (Semua E-Wallet &amp; Mobile Banking)</div>
              <div class="payment-desc">GoPay, OVO, DANA, BCA, Livin, dll</div>
            </div>
          </div>
          <div class="summary-val font-mono" style="font-size: 11px;">Rp 0</div>
        </div>
      `;
      return;
    }

    methods.forEach(m => {
      const isWallet = m.jenis === 'wallet';
      const isSelected = state.selectedPaymentMethod === m.kode;
      const isWalletDisabled = isWallet && (state.walletBalance === null || (state.selectedProduct && state.walletBalance < Number(state.selectedProduct.selling_price)));

      const btn = document.createElement('div');
      btn.className = `payment-option-btn ${isSelected ? 'selected' : ''}`;
      btn.style.opacity = isWalletDisabled ? '0.6' : '1';

      let subtitle = m.deskripsi || '';
      if (isWallet) {
        if (state.walletBalance !== null) {
          subtitle = `Saldo: Rp ${Number(state.walletBalance).toLocaleString('id-ID')}` + (isWalletDisabled ? ' (Kurang)' : '');
        } else {
          subtitle = 'Perlu masuk akun untuk bayar via Saldo';
        }
      }

      btn.innerHTML = `
        <div class="payment-option-info">
          <div class="payment-icon-box">
            ${getPaymentIcon(m.jenis)}
          </div>
          <div>
            <div class="payment-name">${m.nama}</div>
            <div class="payment-desc">${subtitle}</div>
          </div>
        </div>
        <div class="summary-val font-mono" style="font-size: 11px;">${m.biaya_label || 'Rp 0'}</div>
      `;

      if (!isWalletDisabled) {
        btn.addEventListener('click', () => {
          state.selectedPaymentMethod = m.kode;
          renderPaymentMethods();
          updateSummary();
        });
      }

      el.paymentMethodsList.appendChild(btn);
    });
  }

  function getPaymentIcon(jenis) {
    switch (jenis) {
      case 'wallet':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>';
      case 'midtrans':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h10M7 12h10M7 17h10"/></svg>';
      case 'ewallet':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>';
      case 'qris':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3z"/></svg>';
      case 'va':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6366F1" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M6 14h6"/></svg>';
      case 'manual_bank':
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2"><path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 14v4M12 14v4M16 14v4"/></svg>';
      default:
        return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2"><circle cx="12" cy="12" r="10"/></svg>';
    }
  }

  // 11. Update Summary & Checkout State
  function updateSummary() {
    const p = state.selectedProduct;
    state.targetNumber = el.targetInput.value.trim();
    state.targetExtra = el.targetExtraInput.value.trim();

    let totalAmount = 0;
    if (p) {
      totalAmount = Number(p.selling_price);
      el.summaryProductName.textContent = p.product_name;
      el.summaryPrice.textContent = 'Rp ' + totalAmount.toLocaleString('id-ID');
      
      const comp = getMarketComparison(p);

      if (comp && comp.benchmarkPrice > totalAmount) {
        const savings = comp.benchmarkPrice - totalAmount;
        el.summaryAnchorRow.style.display = 'flex';
        el.summaryAnchorPrice.textContent = 'Rp ' + comp.benchmarkPrice.toLocaleString('id-ID');
        el.summarySavingsRow.style.display = 'flex';
        el.summarySavings.textContent = `Hemat Rp ${savings.toLocaleString('id-ID')}`;
      } else {
        el.summaryAnchorRow.style.display = 'none';
        el.summarySavingsRow.style.display = 'none';
      }

      // If manual_bank selected, show unique code box
      if (state.selectedPaymentMethod === 'manual_bank') {
        const transferTotal = totalAmount + state.uniqueCode;
        el.bankTransferBox.style.display = 'block';
        el.bankTransferAmount.textContent = 'Rp ' + transferTotal.toLocaleString('id-ID');
        el.summaryTotal.textContent = 'Rp ' + transferTotal.toLocaleString('id-ID');
      } else {
        el.bankTransferBox.style.display = 'none';
        el.summaryTotal.textContent = 'Rp ' + totalAmount.toLocaleString('id-ID');
      }
    } else {
      el.summaryProductName.textContent = 'Belum dipilih';
      el.summaryPrice.textContent = 'Rp 0';
      el.summaryTotal.textContent = 'Rp 0';
      el.summaryAnchorRow.style.display = 'none';
      el.summarySavingsRow.style.display = 'none';
      el.bankTransferBox.style.display = 'none';
    }

    let fullTarget = state.targetNumber || '-';
    if (state.targetExtra) {
      fullTarget += ` (${state.targetExtra})`;
    }
    el.summaryTargetNumber.textContent = fullTarget;

    const isValid = p && state.targetNumber.length >= 4;
    el.btnPay.disabled = !isValid;
    el.checkoutError.style.display = 'none';
  }

  // Saved Numbers / Quick Reorder
  function getSavedNumbers() {
    try {
      const raw = localStorage.getItem('unifras_saved_targets');
      return raw ? JSON.parse(raw) : [];
    } catch (_e) {
      return [];
    }
  }

  function saveNumber(num) {
    if (!num || num.length < 10) return;
    try {
      let nums = getSavedNumbers().filter(n => n !== num);
      nums.unshift(num);
      nums = nums.slice(0, 3); // simpan 3 nomor terakhir
      localStorage.setItem('unifras_saved_targets', JSON.stringify(nums));
      renderSavedNumbers();
    } catch (_e) {}
  }

  function renderSavedNumbers() {
    const container = document.getElementById('saved-numbers-container');
    if (!container) return;
    const nums = getSavedNumbers();
    if (nums.length === 0) {
      container.style.display = 'none';
      container.innerHTML = '';
      return;
    }

    container.style.display = 'flex';
    container.innerHTML = '<span style="font-size: 11px; color: var(--text-muted); margin-right: 2px;">Terakhir:</span>';
    nums.forEach(num => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'saved-number-chip';
      chip.textContent = num;
      chip.title = 'Pakai nomor ini';
      chip.addEventListener('click', () => {
        el.targetInput.value = num;
        el.targetInput.dispatchEvent(new Event('input'));
      });
      container.appendChild(chip);
    });
  }

  // 12. Checkout Execution
  async function handleCheckout() {
    if (!state.selectedProduct || !state.targetNumber) return;

    saveNumber(state.targetNumber);

    el.btnPay.disabled = true;
    el.btnPay.innerHTML = '<span class="spinner"></span> Memproses Transaksi...';
    el.checkoutError.style.display = 'none';

    let targetFinal = state.targetNumber;
    if (state.targetExtra) {
      targetFinal = `${state.targetNumber}|${state.targetExtra}`;
    }

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          product_code: state.selectedProduct.product_code,
          buyer_sku_code: state.selectedProduct.product_code,
          target_number: targetFinal,
          customer_no: targetFinal,
          payment_gateway: state.selectedPaymentMethod,
          payment_method: state.selectedPaymentMethod
        })
      });

      const data = await res.json();

      if (res.status === 401) {
        const portalBase = getPortalBase();
        window.location.href = portalBase + '/login?redirect=' + encodeURIComponent(window.location.href);
        return;
      }

      const tx = data.transaction || data.data;
      if (data.success && tx) {
        showReceipt(tx, data.payment || tx);
        await checkAuth();
      } else {
        el.checkoutError.textContent = data.message || 'Transaksi gagal diproses.';
        el.checkoutError.style.display = 'block';
      }
    } catch (e) {
      el.checkoutError.textContent = 'Gagal menghubungi server: ' + e.message;
      el.checkoutError.style.display = 'block';
    } finally {
      el.btnPay.disabled = false;
      el.btnPay.innerHTML = 'Konfirmasi &amp; Bayar Sekarang';
    }
  }

  function formatGatewayName(gw) {
    if (!gw) return 'Saldo Dompet UNIFRAS';
    const low = String(gw).toLowerCase();
    if (low.includes('manual_bank') || low.includes('bank')) return 'Transfer Bank BCA (Kode Unik)';
    if (low.includes('midtrans') || low.includes('qris')) return 'QRIS / E-Wallet Instan';
    if (low.includes('wallet')) return 'Saldo Dompet UNIFRAS';
    return String(gw).toUpperCase();
  }

  // 13. Show Receipt Modal
  function showReceipt(tx, payment) {
    if (el.receiptDate) {
      el.receiptDate.textContent = new Date().toLocaleString('id-ID', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }) + ' WIB';
    }

    el.receiptRef.textContent = tx.reference_id;
    el.receiptStatus.textContent = tx.ppob_status || tx.payment_status || 'PENDING';
    {
      const s = String(el.receiptStatus.textContent).toUpperCase();
      const warna = { PAID: 'var(--success)', SUCCESS: 'var(--success)' }[s]
        || (['FAILED', 'EXPIRED', 'CANCELLED'].includes(s) ? 'var(--danger)' : 'var(--warning)');
      el.receiptStatus.style.color = warna;
    }
    el.receiptProduct.textContent = tx.product_name || state.selectedProduct?.product_name || tx.product_code;
    el.receiptTarget.textContent = tx.target_number;
    el.receiptPrice.textContent = 'Rp ' + Number(tx.amount).toLocaleString('id-ID');
    el.receiptGateway.textContent = formatGatewayName(tx.payment_gateway || state.selectedPaymentMethod);
    const instruksi = payment?.instruksi || tx?.instruksi;

    if (tx.serial_number) {
      el.receiptSnBox.style.display = 'block';
      el.receiptSn.textContent = tx.serial_number;
    } else if (instruksi?.tipe === 'snap' && instruksi?.snap_url) {
      el.receiptSnBox.style.display = 'block';
      el.receiptSn.innerHTML = `<a href="${instruksi.snap_url}" target="_blank" rel="noopener" style="color: var(--brand-accent); font-weight: 700;">Lanjutkan ke Halaman Pembayaran &rarr;</a>`;
    } else if (payment?.paymentUrl) {
      el.receiptSnBox.style.display = 'block';
      el.receiptSn.innerHTML = `<a href="${payment.paymentUrl}" target="_blank" style="color: var(--brand-accent); font-weight: 700;">Buka Link Pembayaran Gateway &rarr;</a>`;
    } else {
      el.receiptSnBox.style.display = 'none';
    }

    // Tampilkan QRIS Dinamis jika tagihan berformat QRIS
    if (instruksi && (instruksi.tipe === 'qris' || instruksi.qr_image)) {
      if (el.receiptQrisBox && el.receiptQrisImg) {
        el.receiptQrisImg.src = instruksi.qr_image;
        if (el.receiptQrisMeta) {
          el.receiptQrisMeta.textContent = `NMID: ${instruksi.nmid || 'ID1026582967224'} • Nominal: Rp ${Number(tx.amount).toLocaleString('id-ID')}`;
        }
        el.receiptQrisBox.style.display = 'block';
      }
    } else if (el.receiptQrisBox) {
      el.receiptQrisBox.style.display = 'none';
    }

    // Rekam transaksi di browser (Anti-Data-Loss untuk sesi lokal maupun tamu)
    if (tx && tx.reference_id) {
      try {
        const list = getGuestOrders();
        if (!list.some(o => o.reference_id === tx.reference_id)) {
          list.unshift({
            reference_id: tx.reference_id,
            target_number: tx.target_number,
            product_name: tx.product_name || state.selectedProduct?.product_name || tx.product_code,
            amount: tx.amount,
            payment_gateway: tx.payment_gateway || state.selectedPaymentMethod,
            payment_status: tx.payment_status || 'PENDING',
            ppob_status: tx.ppob_status || 'PENDING',
            created_at: new Date().toISOString()
          });
          localStorage.setItem('unifras_guest_orders', JSON.stringify(list.slice(0, 30)));
        }
      } catch {}
    }

    clearFormDraft();
    el.receiptModal.classList.add('active');
  }

  // 14. Check Status Feature
  async function handleCheckStatus() {
    const ref = el.statusInputRef.value.trim();
    if (!ref) return;

    el.btnCheckStatus.disabled = true;
    el.statusResultBox.innerHTML = 'Memeriksa status transaksi...';

    try {
      const res = await fetch(`/api/transactions/${encodeURIComponent(ref)}`);
      const data = await res.json();

      if (data.success && data.transaction) {
        const t = data.transaction;
        const statusClass = (t.ppob_status === 'SUCCESS') ? 'success' : ((t.ppob_status === 'PENDING') ? 'pending' : 'failed');
        el.statusResultBox.innerHTML = `
          <div class="receipt-box" style="margin-top: 10px;">
            <div class="summary-row"><span>Ref ID:</span><span class="summary-val font-mono">${t.reference_id}</span></div>
            <div class="summary-row"><span>Status Pembayaran:</span><span class="summary-val">${t.payment_status}</span></div>
            <div class="summary-row"><span>Status PPOB:</span><span class="status-pill ${statusClass}">${t.ppob_status}</span></div>
            <div class="summary-row"><span>Nominal:</span><span class="summary-val font-mono">Rp ${Number(t.amount).toLocaleString('id-ID')}</span></div>
            ${t.serial_number ? `<div class="summary-row"><span>SN / Token:</span><span class="summary-val font-mono" style="color: var(--success); font-weight: 800;">${t.serial_number}</span></div>` : ''}
          </div>
        `;
      } else {
        el.statusResultBox.innerHTML = `<div style="color: var(--danger); font-size: 13px; margin-top: 10px;">${data.message || 'Transaksi tidak ditemukan.'}</div>`;
      }
    } catch (e) {
      el.statusResultBox.innerHTML = `<div style="color: var(--danger); font-size: 13px; margin-top: 10px;">Error: ${e.message}</div>`;
    } finally {
      el.btnCheckStatus.disabled = false;
    }
  }

  // 15. Open History Modal
  async function openHistoryModal() {
    el.historyModal.classList.add('active');
    el.historyModalBody.innerHTML = '<div class="state-box">Memuat riwayat transaksi kamu...</div>';

    const portalBase = getPortalBase();
    const loginUrl = portalBase + '/login?redirect=' + encodeURIComponent(window.location.href);

    try {
      const res = await fetch('/api/riwayat');
      if (res.status === 401) {
        const guestOrders = getGuestOrders();
        if (guestOrders.length > 0) {
          let html = `
            <div style="background: rgba(7, 90, 210, 0.08); border: 1px solid rgba(7, 90, 210, 0.2); border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; font-size: 12px; color: var(--text-main); line-height: 1.5;">
              <strong>Transaksi Peramban (Tamu):</strong> Transaksi di bawah ini tercatat di browser Anda. 
              <a href="${loginUrl}" style="color: var(--brand-accent); font-weight: 700; text-decoration: underline; margin-left: 4px;">Masuk atau Buat Akun</a> agar otomatis tersimpan permanen di akun Anda!
            </div>
          `;
          guestOrders.forEach(t => {
            const statusClass = (t.ppob_status === 'SUCCESS') ? 'success' : ((t.ppob_status === 'PENDING') ? 'pending' : 'failed');
            const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
            html += `
              <div class="history-item-card">
                <div>
                  <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                  <div style="font-size: 11px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
                </div>
                <div style="text-align: right;">
                  <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                  <span class="status-pill ${statusClass}" style="margin-top: 4px;">${t.ppob_status}</span>
                </div>
              </div>
            `;
          });
          el.historyModalBody.innerHTML = html;
          return;
        }

        el.historyModalBody.innerHTML = `
          <div class="state-box">
            <p style="margin-bottom: 12px;">Kamu belum masuk akun.</p>
            <a href="${loginUrl}" class="btn-primary" style="text-decoration: none; display: inline-flex; width: auto; padding: 10px 20px;">Masuk Akun Sekarang</a>
          </div>
        `;
        return;
      }

      let serverTxs = [];
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data.success && Array.isArray(data.transactions)) {
          serverTxs = data.transactions;
        }
      }

      const guestOrders = getGuestOrders();
      // Gabungkan riwayat server dengan pesanan tamu lokal (Anti-Data-Loss)
      const allTxs = [...serverTxs];
      guestOrders.forEach(g => {
        if (!allTxs.some(t => t.reference_id === g.reference_id)) {
          allTxs.push(g);
        }
      });

      if (allTxs.length > 0) {
        let html = '';
        allTxs.forEach(t => {
          const statusClass = (t.ppob_status === 'SUCCESS') ? 'success' : ((t.ppob_status === 'PENDING') ? 'pending' : 'failed');
          const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          html += `
            <div class="history-item-card">
              <div>
                <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                <div style="font-size: 11px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
              </div>
              <div style="text-align: right;">
                <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                <span class="status-pill ${statusClass}" style="margin-top: 4px;">${t.ppob_status}</span>
              </div>
            </div>
          `;
        });
        el.historyModalBody.innerHTML = html;
      } else {
        el.historyModalBody.innerHTML = '<div class="state-box">Belum ada riwayat transaksi akun ini.</div>';
      }
    } catch (e) {
      const guestOrders = getGuestOrders();
      if (guestOrders.length > 0) {
        let html = '';
        guestOrders.forEach(t => {
          const statusClass = (t.ppob_status === 'SUCCESS') ? 'success' : ((t.ppob_status === 'PENDING') ? 'pending' : 'failed');
          const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          html += `
            <div class="history-item-card">
              <div>
                <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                <div style="font-size: 11px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
              </div>
              <div style="text-align: right;">
                <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                <span class="status-pill ${statusClass}" style="margin-top: 4px;">${t.ppob_status}</span>
              </div>
            </div>
          `;
        });
        el.historyModalBody.innerHTML = html;
      } else {
        el.historyModalBody.innerHTML = `<div class="state-box">Gagal memuat riwayat: ${e.message}</div>`;
      }
    }
  }

  // Event Listeners
  function bindEvents() {
    // Category Tabs
    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => selectCategory(btn.dataset.category));
    });

    // Target Input
    el.targetInput?.addEventListener('input', handlePhoneInput);
    el.targetExtraInput?.addEventListener('input', updateSummary);

    // Clear input button
    el.btnClearTarget?.addEventListener('click', () => {
      el.targetInput.value = '';
      state.targetNumber = '';
      checkInputClearVisibility();
      el.detectedBadge.style.display = 'none';
      updateSummary();
    });

    // Pay Button
    el.btnPay?.addEventListener('click', handleCheckout);

    // Receipt Modal
    el.receiptClose?.addEventListener('click', () => el.receiptModal.classList.remove('active'));
    el.btnCopySn?.addEventListener('click', () => {
      const text = el.receiptSn.textContent;
      if (text) {
        navigator.clipboard.writeText(text);
        el.btnCopySn.textContent = 'Tersalin!';
        setTimeout(() => el.btnCopySn.textContent = 'Salin', 2000);
      }
    });

    // Bank Copy Buttons
    el.btnCopyAccount?.addEventListener('click', () => {
      const acc = el.bankAccountNumber.textContent;
      if (acc) {
        navigator.clipboard.writeText(acc);
        el.btnCopyAccount.textContent = 'Tersalin!';
        setTimeout(() => el.btnCopyAccount.textContent = 'Salin Rekening', 2000);
      }
    });
    el.btnCopyTransferAmount?.addEventListener('click', () => {
      const raw = el.bankTransferAmount.textContent.replace(/\D/g, '');
      if (raw) {
        navigator.clipboard.writeText(raw);
        el.btnCopyTransferAmount.textContent = 'Tersalin!';
        setTimeout(() => el.btnCopyTransferAmount.textContent = 'Salin Nominal', 2000);
      }
    });

    // Check Status Modal
    el.btnOpenStatus?.addEventListener('click', () => {
      el.statusModal.classList.add('active');
    });
    el.statusClose?.addEventListener('click', () => {
      el.statusModal.classList.remove('active');
    });
    el.btnCheckStatus?.addEventListener('click', handleCheckStatus);

    // History Modal
    el.btnOpenHistory?.addEventListener('click', openHistoryModal);
    el.historyClose?.addEventListener('click', () => {
      el.historyModal.classList.remove('active');
    });

    // Close Modals on ESC
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        el.receiptModal.classList.remove('active');
        el.statusModal.classList.remove('active');
        el.historyModal.classList.remove('active');
      }
    });

    // Expose selectCategory for footer quick links
    window.selectCategory = selectCategory;

    // Render Recent Saved Numbers
    renderSavedNumbers();

    // Sync portal links in header & footer
    syncPortalLinks();
  }

  // Run
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
