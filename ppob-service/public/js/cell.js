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
    providerSelectionMode: 'auto',
    detectedPhoneProvider: null,
    productLoadRequestId: 0,
    products: [],
    productSearch: '', productsLoading: false, productsError: false, providersError: false, checkoutPending: false,
    selectedProduct: null,
    paymentMethods: [],
    selectedPaymentMethod: 'qris',
    plnCek: { no: '', nama: '', error: '', memuat: false },
    targetNumber: '',
    targetExtra: '',
    formContexts: Object.create(null), lastContexts: Object.create(null), currentContextKey: null,
    pendingProduct: null, userInteracted: false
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
    targetValidation: document.getElementById('target-validation'),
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
    productSearch: document.getElementById('product-search'),
    methodFee: document.getElementById('summary-method-fee'),
    mobileTotal: document.getElementById('mobile-order-total'),
    mobileCaption: document.getElementById('mobile-order-caption'),
    mobileSummary: document.getElementById('btn-mobile-summary'),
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
    statusLookupForm: document.getElementById('status-lookup-form'),
    btnCheckStatus: document.getElementById('btn-check-status'),
    statusResultBox: document.getElementById('status-result-box'),
    // History Modal
    btnOpenHistory: document.getElementById('btn-open-history'),
    historyModal: document.getElementById('history-modal'),
    historyClose: document.getElementById('history-close'),
    historyModalBody: document.getElementById('history-modal-body'),
    footerOpenStatus: document.getElementById('footer-open-status')
  };

  const modalReturnFocus = new WeakMap();
  const modalElements = [el.receiptModal, el.statusModal, el.historyModal].filter(Boolean);

  function openModal(modal, initialFocus = null, returnFocus = document.activeElement) {
    if (!modal) return;
    modalReturnFocus.set(modal, returnFocus);
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    const focusTarget = initialFocus || modal.querySelector('input:not(:disabled), button:not(:disabled), a[href]') || modal.querySelector('.modal-card');
    focusTarget?.focus({ preventScroll: true });
    // Visibility transitions can defer focus on a freshly opened dialog.
    if (document.activeElement !== focusTarget) {
      requestAnimationFrame(() => {
        if (modal.classList.contains('active')) focusTarget?.focus({ preventScroll: true });
      });
    }
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (!modalElements.some((item) => item.classList.contains('active'))) {
      document.body.classList.remove('modal-open');
    }
    const returnFocus = modalReturnFocus.get(modal);
    if (returnFocus?.isConnected) {
      const anotherModalOpen = modalElements.some((item) => item.classList.contains('active'));
      if (!anotherModalOpen && returnFocus.isConnected && !returnFocus.disabled) {
        returnFocus.focus({ preventScroll: true });
      }
    }
  }

  // Init Application
  async function init() {
    bindEvents();
    await checkAuth();
    await loadProviders();
    await loadPaymentMethods();
    const urlParams = new URLSearchParams(window.location.search);
    const paramPhone = urlParams.get('phone');
    const paramProduct = urlParams.get('product');
    if (paramPhone || paramProduct) selectCategory('pulsa');
    else restoreFormDraft();
    if (paramPhone) {
      el.targetInput.value = paramPhone;
      handlePhoneInput();
    }
    if (paramProduct && state.selectedProvider) {
      state.pendingProduct = {key:state.currentContextKey,providerId:state.selectedProvider.id,code:paramProduct};
      restorePendingProduct();
    }

    // Kembali dari Midtrans: tampilkan status pembayaran berdasarkan ?status & ?ref.
    const paramStatus = urlParams.get('status');
    const paramRef = urlParams.get('ref');
    if (paramStatus && paramRef) {
      // Bersihkan URL agar refresh tak memicu ulang notifikasi.
      urlParams.delete('status');
      urlParams.delete('ref');
      const cleanQuery = urlParams.toString() ? `?${urlParams.toString()}` : '';
      window.history.replaceState({}, document.title, window.location.pathname + cleanQuery + window.location.hash);
      showPaymentReturnNotice(paramStatus, paramRef);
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

  function mergeGuestTransaction(transaction) {
    const ref = transaction?.reference_id;
    if (!ref) return getGuestOrders();
    const orders = getGuestOrders();
    const index = orders.findIndex((order) => order.reference_id === ref);
    if (index < 0) return orders;
    orders[index] = { ...orders[index], ...transaction };
    setGuestOrders(orders);
    return orders;
  }

  async function refreshGuestOrders() {
    await refreshTransactions(getGuestOrders());
    return getGuestOrders();
  }

  async function refreshTransactions(orders) {
    const refreshed = new Map();
    const unresolved = orders.filter((order) => {
      const payment = String(order.payment_status || 'PENDING').toUpperCase();
      const product = String(order.ppob_status || 'PENDING').toUpperCase();
      return order.reference_id && (payment === 'PENDING' || (payment === 'PAID' && !['SUCCESS', 'FAILED'].includes(product)));
    }).slice(0, 5);

    await Promise.all(unresolved.map(async (order) => {
      try {
        const response = await fetch(`/api/transactions/${encodeURIComponent(order.reference_id)}`, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
        const data = await response.json();
        if (response.ok && data.success && data.transaction) {
          refreshed.set(order.reference_id, data.transaction);
          mergeGuestTransaction(data.transaction);
        }
      } catch { /* Riwayat lokal tetap bisa ditampilkan jika status server tak tersedia. */ }
    }));
    return orders.map((order) => ({ ...order, ...refreshed.get(order.reference_id) }));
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

  function markFormInteraction(cancelProduct = true) {
    state.userInteracted = true;
    if (cancelProduct) state.pendingProduct = null;
  }

  function rememberFormContext() {
    const key = state.currentContextKey;
    if (!key) return;
    state.formContexts[key] = {
      category:state.activeCategory, providerId:state.selectedProvider?.id || null,
      selectionMode:state.providerSelectionMode, targetNumber:el.targetInput.value,
      targetExtra:el.targetExtraGroup.style.display !== 'none' ? el.targetExtraInput.value : '',
      productCode:state.selectedProduct?.product_code || (state.pendingProduct?.key === key ? state.pendingProduct.code : ''),
      paymentMethod:state.selectedPaymentMethod, savedAt:Date.now()
    };
    state.lastContexts[state.activeCategory] = key;
  }

  function saveFormDraft() {
    rememberFormContext();
    try {
      localStorage.setItem('unifras_cell_draft',JSON.stringify({version:2,category:state.activeCategory,
        contexts:state.formContexts,last:state.lastContexts,savedAt:Date.now()}));
    } catch {}
  }

  function restoreFormDraft() {
    if (state.userInteracted) { selectCategory(state.activeCategory); return; }
    let draft = null;
    try { draft = window.CellForm.readDraft(localStorage.getItem('unifras_cell_draft'),state.providers); } catch {}
    if (draft) { state.formContexts = draft.contexts; state.lastContexts = draft.last; }
    selectCategory(draft?.category || 'pulsa');
  }

  function restorePendingProduct() {
    const pending = state.pendingProduct;
    if (!pending || state.productsLoading || state.productsError || pending.key !== state.currentContextKey || pending.providerId !== state.selectedProvider?.id) return;
    state.pendingProduct = null;
    const product = state.products.find(item => item.product_code === pending.code);
    if (product) selectProduct(product,{restoring:true});
    else saveFormDraft();
  }

  function clearFormDraft() {
    state.formContexts = Object.create(null);
    state.lastContexts = Object.create(null);
    state.pendingProduct = null;
    try { localStorage.removeItem('unifras_cell_draft'); } catch {}
  }

  function renderUserAuth() {
    if (!el.walletDisplay) return;
    const initial = ((state.user.name || state.user.email || 'U')[0]).toUpperCase();
    const avatarBadge = state.user.picture
      ? `<span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;overflow:hidden;margin-right:5px;vertical-align:middle;"><img src="${state.user.picture}" style="width:100%;height:100%;object-fit:cover;"></span>`
      : `<span style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:999px;background:var(--brand-primary);color:#fff;font-size:14px;font-weight:700;margin-right:5px;vertical-align:middle;">${initial}</span>`;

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
    state.providersError = false;
    try {
      const res = await fetch('/api/providers');
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.providers)) throw new Error('providers unavailable');
      state.providers = data.providers;
    } catch {
      state.providers = [];
      state.providersError = true;
    }
  }

  async function loadPaymentMethods() {
    try {
      const res = await fetch('/api/payment-methods');
      const data = await res.json();
      const methods = data.methods || data.metode || [];
      if (!res.ok || !data.success || !Array.isArray(methods)) throw new Error('payment methods unavailable');
      state.paymentMethods = methods;
      if (methods.length && !methods.some(m => m.kode === state.selectedPaymentMethod)) state.selectedPaymentMethod = methods[0].kode;
    } catch {
      state.paymentMethods = [];
    }
    renderPaymentMethods();
    updateSummary();
  }

  function selectCategory(cat) {
    if (!state.categories.includes(cat)) return;
    rememberFormContext();
    state.currentContextKey = null;
    state.pendingProduct = null;
    state.productLoadRequestId++;
    state.productsLoading = false;
    state.productsError = false;
    state.plnCek = { no:'',nama:'',error:'',memuat:false };
    el.targetInput.value = '';
    el.targetExtraInput.value = '';
    state.activeCategory = cat;
    el.subFilterGroup.style.display = 'none';
    el.subFilterGroup.replaceChildren();
    state.selectedProvider = null;
    state.providerSelectionMode = 'auto';
    state.products = [];
    state.selectedProduct = null;
    state.activeSubcategory = 'all';
    state.productSearch = '';
    if (el.productSearch) el.productSearch.value = '';

    // Update Tab UI
    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === cat);
      btn.setAttribute('aria-pressed', String(btn.dataset.category === cat));
    });

    // Update Section Titles & Badges
    switch (cat) {
      case 'pulsa':
        el.providerSectionTitle.textContent = 'Pilih operator seluler';
        el.categoryBadgeLabel.textContent = 'PULSA & DATA';
        break;
      case 'pln':
        el.providerSectionTitle.textContent = 'Layanan listrik PLN';
        el.categoryBadgeLabel.textContent = 'LISTRIK PLN';
        break;
      case 'game':
        el.providerSectionTitle.textContent = 'Pilih game';
        el.categoryBadgeLabel.textContent = 'VOUCHER GAME';
        break;
      case 'ewallet':
        el.providerSectionTitle.textContent = 'Pilih e-wallet';
        el.categoryBadgeLabel.textContent = 'E-MONEY';
        break;
      case 'tagihan':
        el.providerSectionTitle.textContent = 'Pilih layanan tagihan';
        el.categoryBadgeLabel.textContent = 'TAGIHAN & TV';
        break;
      default:
        el.providerSectionTitle.textContent = 'Pilih layanan';
        el.categoryBadgeLabel.textContent = 'PRODUK DIGITAL';
    }

    renderProvidersForCategory(cat);
    const saved = state.formContexts[state.lastContexts[cat]];
    const available = state.providers.filter(item => item.category === cat && item.isAvailable !== false);
    const previous = available.find(item => item.id === saved?.providerId);
    const detected = cat === 'pulsa' && saved?.targetNumber ? detectMobileProvider(saved.targetNumber) : null;
    const provider = previous || (detected?.isAvailable !== false ? detected : null) || (cat !== 'pulsa' ? available[0] : null);
    if (provider && !state.providersError) selectProvider(provider,{manual:saved?.selectionMode === 'manual'});
    else {
      state.currentContextKey = cat === 'pulsa' ? 'pulsa' : null;
      el.targetInput.value = cat === 'pulsa' ? saved?.targetNumber || '' : '';
      updateTargetInputForm(); renderProducts(); updateSummary(); renderSavedNumbers();
    }
    saveFormDraft();
  }

  function renderProvidersForCategory(cat) {
    el.providerGrid.innerHTML = '';
    // Provider tanpa produk aktif (mis. belum diatur di Digiflazz) tidak ditampilkan.
    const filtered = state.providers.filter(p => p.category === cat && p.isAvailable !== false);

    if (state.providersError) {
      el.providerGrid.innerHTML = '<div class="state-box"><strong>Operator belum bisa dimuat.</strong><button type="button" data-retry-providers>Coba lagi</button></div>';
      el.providerGrid.querySelector('button').addEventListener('click', async () => { await loadProviders(); selectCategory(state.activeCategory); });
      return;
    }
    if (filtered.length === 0) {
      el.providerGrid.innerHTML = '<div class="state-box">Belum ada produk di kategori ini.</div>';
      return;
    }

    filtered.forEach(p => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'provider-item-btn';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-pressed', 'false');
      
      const isContrast = p.id === 'mobile_legends';
      btn.innerHTML = `
        <div class="provider-logo-container ${isContrast ? 'with-contrast' : ''}">
          <img src="${p.logo}" alt="${p.name}" class="provider-logo-img" loading="lazy" />
        </div>
        <span class="provider-name-label">${p.name}</span>
      `;
      btn.addEventListener('click', () => {markFormInteraction(false);selectProvider(p,{manual:true});});
      el.providerGrid.appendChild(btn);
    });

  }

  function selectProvider(provider, { manual = false } = {}) {
    rememberFormContext();
    const nextKey = window.CellForm.key(state.activeCategory,provider.id);
    const switching = nextKey !== state.currentContextKey;
    const saved = switching ? state.formContexts[nextKey] : null;
    state.pendingProduct = null;
    if (switching) {
      el.targetInput.value = saved?.targetNumber || '';
      el.targetExtraInput.value = saved?.targetExtra || '';
      state.plnCek = { no:'',nama:'',error:'',memuat:false };
      if (state.paymentMethods.some(method => method.kode === saved?.paymentMethod)) state.selectedPaymentMethod = saved.paymentMethod;
    }
    state.currentContextKey = nextKey;
    state.selectedProvider = provider;
    if (saved?.productCode) state.pendingProduct = {key:nextKey,providerId:provider.id,code:saved.productCode};
    state.providerSelectionMode = manual ? 'manual' : 'auto';
    state.selectedProduct = null;
    state.activeSubcategory = 'all';
    state.productSearch = '';
    if (el.productSearch) el.productSearch.value = '';

    // Highlight active provider button
    document.querySelectorAll('.provider-item-btn').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.id === provider.id);
      btn.setAttribute('aria-pressed', String(btn.dataset.id === provider.id));
    });

    updateTargetInputForm();
    updateSummary();
    renderSavedNumbers();
    loadProductsForBrand(provider.brand);
    saveFormDraft();
  }

  // 5. Update Target Input Form dynamically
  function updateTargetInputForm() {
    const p = state.selectedProvider;
    const cat = state.activeCategory;

    el.targetInput.disabled = !p && cat !== 'pulsa';
    if (!p) {
      el.targetLabel.textContent = cat === 'pulsa' ? 'Nomor handphone tujuan' : cat === 'game' ? 'ID akun game' : 'Nomor atau ID pelanggan';
      el.targetInput.placeholder = cat === 'pulsa' ? 'Masukkan nomor HP tujuan' : cat === 'game' ? 'Pilih game yang tersedia terlebih dahulu' : 'Pilih layanan yang tersedia terlebih dahulu';
      el.targetInput.type = cat === 'pulsa' ? 'tel' : 'text';
      el.targetHelperText.textContent = '';
      el.targetExtraGroup.style.display = 'none';
      el.detectedBadge.style.display = 'none';
      syncPhoneInput();
      renderPhoneValidation();
      return;
    }

    el.targetLabel.textContent = p.inputLabel || 'Nomor tujuan';
    el.targetInput.placeholder = p.inputPlaceholder || 'Masukkan nomor/ID';
    el.targetInput.type = p.inputType === 'email' ? 'email' : (p.inputType === 'phone' || p.inputType === 'meter' ? 'tel' : 'text');
    el.targetInput.inputMode = ['phone','meter'].includes(p.inputType) ? 'tel' : p.inputType === 'email' ? 'email' : 'text';

    // Dynamic Helper Text per Category
    if (cat === 'pulsa') {
      el.targetHelperText.textContent = '';
    } else if (cat === 'game') {
      el.targetHelperText.textContent = 'Masukkan ID akun sesuai profil game.';
    } else if (cat === 'pln') {
      el.targetHelperText.textContent = 'Gunakan nomor meter atau ID pelanggan PLN (11–12 digit).';
    } else if (cat === 'ewallet') {
      el.targetHelperText.textContent = 'Pastikan nomor akun e-wallet terdaftar aktif sebelum melanjutkan pembayaran.';
    } else {
      el.targetHelperText.textContent = 'Pastikan nomor pelanggan atau nomor peserta sesuai dengan tagihan.';
    }

    // Specific Extra Form for games with Server/Zone
    if (p.inputType === 'game_id_zone') {
      el.targetLabel.textContent = 'User ID game';
      el.targetInput.placeholder = 'Masukkan User ID game';
      el.targetExtraGroup.style.display = 'block';
      el.targetExtraLabel.textContent = 'Zone ID (Server)';
      el.targetExtraInput.placeholder = 'Masukkan Zone ID (Server)';
      el.targetExtraHelper.textContent = 'Zone ID berada di dalam kurung di samping User ID profil akun kamu.';
    } else if (p.inputType === 'genshin_uid') {
      el.targetLabel.textContent = 'UID akun Genshin Impact';
      el.targetInput.placeholder = 'Masukkan UID akun game';
      el.targetExtraGroup.style.display = 'none';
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

    el.targetExtraInput.inputMode = p.inputType === 'game_id_zone' ? 'numeric' : 'text';
    el.targetExtraInput.required = p.inputType === 'game_id_zone';
    if (['game_id_zone','game_id','genshin_uid','va','cust_id','smartcard'].includes(p.inputType)) el.targetInput.inputMode = 'numeric';
    syncPhoneInput();
    renderPhoneValidation();
    checkInputClearVisibility();
  }

  function usesPhoneInput() {
    return state.activeCategory === 'pulsa' || state.selectedProvider?.inputType === 'phone';
  }

  function syncPhoneInput() {
    const isPhone = usesPhoneInput();
    el.inputWrapper?.classList.toggle('is-phone', isPhone);
    const prefix = document.getElementById('phone-country-code');
    if (prefix) prefix.hidden = !isPhone;
    el.targetHelperText.hidden = state.activeCategory === 'pulsa' || !el.targetHelperText.textContent.trim();
    if (!isPhone) {
      el.targetInput.autocomplete = 'off';
      return;
    }
    el.targetInput.inputMode = 'tel';
    el.targetInput.autocomplete = 'tel-national';
    // A fixed country prefix keeps typing and pasting 08, 8, 62 or +62 equivalent.
    const input = el.targetInput;
    const raw = input.value;
    const digits = raw.replace(/\D/g, '');
    const local = digits.startsWith('62') ? digits.slice(2) : digits.startsWith('0') ? digits.slice(1) : digits;
    if (raw !== local) {
      const caret = input.selectionStart;
      input.value = local;
      if (document.activeElement === input && caret !== null) {
        const next = Math.max(0, caret - (raw.length - local.length));
        input.setSelectionRange(next, next);
      }
    }
    input.placeholder = '812 3456 7890';
  }

  function checkInputClearVisibility() {
    if (el.inputWrapper) {
      el.inputWrapper.classList.toggle('has-value', el.targetInput.value.length > 0);
    }
  }

  function normalizeMobileForLookup(value) {
    const digits = String(value || '').replace(/\D/g, '');
    if (digits.startsWith('62')) return `0${digits.slice(2)}`;
    if (digits.startsWith('8')) return `0${digits}`;
    return digits;
  }

  function detectMobileProvider(value) {
    const localNumber = normalizeMobileForLookup(value);
    if (localNumber.length < 4) return null;
    let matched = null;
    let longestPrefix = 0;
    let couldBecomeMoreSpecific = false;
    state.providers.forEach((provider) => {
      if (provider.category !== 'pulsa') return;
      (provider.prefixes || []).forEach((prefix) => {
        if (prefix.startsWith(localNumber) && prefix.length > localNumber.length) {
          couldBecomeMoreSpecific = true;
        }
        if (localNumber.startsWith(prefix) && prefix.length > longestPrefix) {
          matched = provider;
          longestPrefix = prefix.length;
        }
      });
    });
    return couldBecomeMoreSpecific ? null : matched;
  }

  function getPhoneValidation() {
    const raw = el.targetInput.value.trim();
    if (!raw) return { isValid: false, level: '', message: '', detected: null };
    const localNumber = normalizeMobileForLookup(raw);
    const detected = detectMobileProvider(raw);
    const selected = state.selectedProvider;

    if (!/^0?8/.test(localNumber) || localNumber.length > 14) {
      return { isValid: false, level: 'error', message: 'Format nomor handphone tidak sesuai. Periksa kembali nomor tujuan.', detected };
    }
    const knownPrefixes = state.providers.filter(provider => provider.category === 'pulsa')
      .flatMap(provider => provider.prefixes || []);
    const prefixPossible = knownPrefixes.some(prefix => prefix.startsWith(localNumber) || localNumber.startsWith(prefix));
    if (knownPrefixes.length && !prefixPossible) {
      return { isValid: false, level: 'error', message: 'Awalan nomor tidak dikenali sebagai operator seluler. Periksa kembali nomor tujuan.', detected: null };
    }
    if (detected && selected && detected.id !== selected.id) {
      return {
        isValid: false,
        level: 'warning',
        message: `Awalan nomor sesuai dengan ${detected.name}, bukan ${selected.name}. Sesuaikan operator atau periksa nomor tujuan.`,
        detected,
      };
    }
    if (localNumber.length < 9) {
      return {
        isValid: false,
        level: 'info',
        message: 'Lengkapi nomor handphone tujuan.',
        detected,
      };
    }
    if (!/^08\d{7,12}$/.test(localNumber)) {
      return { isValid: false, level: 'error', message: 'Format nomor handphone tidak sesuai. Periksa kembali nomor tujuan.', detected };
    }
    if (!detected) {
      return { isValid: false, level: 'warning', message: 'Operator belum dapat diperiksa. Coba muat ulang daftar operator.', detected: null };
    }
    if (!selected) {
      return { isValid: false, level: 'info', message: `Memuat produk ${detected.name}…`, detected };
    }
    if (detected.isAvailable === false) {
      return { isValid: false, level: 'warning', message: `Produk ${detected.name} belum tersedia.`, detected };
    }
    return { isValid: true, level: 'success', message: `Awalan nomor sesuai dengan ${detected.name}.`, detected };
  }

  function getTargetValidation() {
    if (state.activeCategory === 'pulsa') return {...getPhoneValidation(),extraValid:true};
    return window.CellForm.validate(state.selectedProvider,state.targetNumber || el.targetInput.value,el.targetExtraInput.value);
  }

  function renderPhoneValidation() {
    if (!el.targetValidation) return;
    // Read the current field, not a summary value from a previous input event.
    const validation = state.activeCategory === 'pulsa' ? {...getPhoneValidation(),extraValid:true} :
      window.CellForm.validate(state.selectedProvider,usesPhoneInput() ? normalizeMobileForLookup(el.targetInput.value) : el.targetInput.value,el.targetExtraInput.value);
    state.detectedPhoneProvider = validation.detected;
    const selected = state.selectedProvider;
    const manual = state.providerSelectionMode === 'manual';
    const showProvider = state.activeCategory === 'pulsa' && selected && (manual || validation.detected?.id === selected.id);
    el.detectedBadge.style.display = showProvider ? 'flex' : 'none';
    if (showProvider) {
      el.detectedLogo.src = selected.logo;
      el.detectedName.textContent = selected.name;
      el.detectedBadge.querySelector('.detected-caption').textContent = manual ? 'Operator pilihan:' : 'Operator:';
    }
    el.targetValidation.replaceChildren();
    el.targetValidation.hidden = !validation.message;
    el.targetInput.setAttribute('aria-invalid', ['error','warning'].includes(validation.level) && validation.mainValid !== true ? 'true' : 'false');
    el.targetExtraInput.setAttribute('aria-invalid', validation.extraInvalid ? 'true' : 'false');
    el.targetValidation.className = `target-validation${validation.level ? ` is-${validation.level}` : ''}`;
    if (!validation.message) return;

    el.targetValidation.append(document.createTextNode(validation.message));
    if (validation.level === 'warning' && validation.detected && validation.detected.isAvailable !== false &&
        state.providerSelectionMode === 'manual' && state.selectedProvider?.id !== validation.detected?.id) {
      const chooseButton = document.createElement('button');
      chooseButton.type = 'button';
      chooseButton.className = 'target-validation-action';
      chooseButton.textContent = `Pilih ${validation.detected.name}`;
      chooseButton.addEventListener('click', () => selectProvider(validation.detected));
      el.targetValidation.append(' ', chooseButton);
    }
  }

  // 6. Phone Prefix Live Detector for Pulsa
  function handlePhoneInput() {
    syncPhoneInput();
    checkInputClearVisibility();
    const rawVal = el.targetInput.value;
    const digitsOnly = rawVal.replace(/\D/g, '');
    const matched = detectMobileProvider(rawVal);
    state.targetNumber = digitsOnly;

    if (state.activeCategory !== 'pulsa') {
      renderPhoneValidation();
      updateSummary();
      saveFormDraft();
      return;
    }

    if (matched && state.providerSelectionMode !== 'manual' && state.selectedProvider?.id !== matched.id) {
      selectProvider(matched);
    }

    renderPhoneValidation();
    updateSummary();
    saveFormDraft();
  }

  // 7. Load Products from Database
  async function loadProductsForBrand(brand) {
    const requestId = ++state.productLoadRequestId;
    state.productsLoading = true;
    state.productsError = false;
    state.products = [];
    renderProducts();
    try {
      const res = await fetch(`/api/products?brand=${encodeURIComponent(brand)}`);
      const data = await res.json();
      if (requestId !== state.productLoadRequestId || state.selectedProvider?.brand !== brand) return;
      if (!res.ok || !data.success || !Array.isArray(data.products)) throw new Error('catalog unavailable');
      state.products = data.products;
      renderSubFilters();
    } catch {
      if (requestId !== state.productLoadRequestId || state.selectedProvider?.brand !== brand) return;
      state.products = [];
      state.productsError = true;
    } finally {
      if (requestId === state.productLoadRequestId && state.selectedProvider?.brand === brand) {
        state.productsLoading = false;
        renderProducts();
        restorePendingProduct();
      }
    }
  }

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
    allBtn.textContent = 'Semua';
    allBtn.setAttribute('aria-pressed', String(state.activeSubcategory === 'all'));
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
      btn.setAttribute('aria-pressed', String(state.activeSubcategory === cat));
      btn.addEventListener('click', () => {
        state.activeSubcategory = cat;
        renderSubFilters();
        renderProducts();
      });
      el.subFilterGroup.appendChild(btn);
    });
  }

  // Harga coret 'Hemat Rp ...' dihapus: harga acuan sebelumnya angka karangan
  // (bukan data pasar), sehingga klaim hemat tidak bisa dipertanggungjawabkan.
  function getMarketComparison() {
    return null;
  }

  // 9. Render Products Grid
  function renderProducts() {
    el.productsGrid.replaceChildren();
    el.productsGrid.setAttribute('aria-busy', String(Boolean(state.selectedProvider && state.productsLoading)));
    if (el.productSearch) el.productSearch.disabled = !state.selectedProvider || state.productsLoading || state.productsError;
    const showState = (title, body, retry = false) => {
      el.productsCount.textContent = '0 produk';
      el.productsGrid.innerHTML = `<div class="state-box"><strong>${escapeHtml(title)}</strong><span>${escapeHtml(body)}</span>${retry ? '<button type="button" data-retry-products>Coba lagi</button>' : ''}</div>`;
      if (retry) el.productsGrid.querySelector('button').addEventListener('click', () => loadProductsForBrand(state.selectedProvider.brand));
    };
    if (!state.selectedProvider) { showState(state.activeCategory === 'pulsa' ? 'Produk belum ditampilkan' : 'Produk belum tersedia', state.activeCategory === 'pulsa' ? 'Masukkan nomor tujuan atau pilih operator untuk melihat produk.' : 'Pilihan produk akan muncul setelah katalog layanan tersedia.'); return; }
    if (state.productsLoading) { showState('Sebentar, katalog sedang dimuat.', 'Menyiapkan pilihan produk untuk '+state.selectedProvider.name+'.'); return; }
    if (state.productsError) { showState('Katalog belum bisa dimuat.', 'Periksa koneksi lalu coba kembali. Pilihan tujuan tetap tersimpan.', true); return; }
    let filtered = state.products.filter(p => state.activeSubcategory === 'all' || p.category === state.activeSubcategory);
    const query = state.productSearch.trim().toLowerCase();
    if (query) filtered = filtered.filter(p => {
      const name = String(p.product_name || '').toLowerCase();
      return /^\d+$/.test(query) ? (name.match(/\d[\d.,]*/g) || []).some(number => number.replace(/\D/g, '') === query) : (name+' '+(p.category||'').toLowerCase()).includes(query);
    });
    filtered.sort((a,b) => {
      const addon = p => /telepon|sms|masa aktif/.test(String(p.product_name).toLowerCase());
      return Number(addon(a))-Number(addon(b)) || Number(a.selling_price)-Number(b.selling_price);
    });
    el.productsCount.textContent = `${filtered.length} produk`;
    if (!filtered.length) { showState(query ? 'Belum ada yang cocok.' : 'Produk belum tersedia.', query ? 'Coba nama atau nominal lain, atau hapus pencarian.' : 'Coba pilihan layanan atau operator lain.'); return; }
    filtered.forEach(p => {
      const card = document.createElement('button');
      card.type = 'button';
      const selected = state.selectedProduct?.product_code === p.product_code;
      card.className = 'product-card'+(selected?' selected':'');
      card.dataset.productCode = p.product_code;
      card.setAttribute('aria-pressed',String(selected));
      card.innerHTML = `<span class="product-card-check" aria-hidden="true"></span><span class="product-card-top"><span><span class="product-card-name">${escapeHtml(p.product_name)}</span><span class="product-card-category" style="display:block">${escapeHtml(p.category || '')}</span></span></span><span><span class="product-card-price-label" style="display:block">Harga produk</span><span class="product-card-price">Rp ${Number(p.selling_price).toLocaleString('id-ID')}</span></span>`;
      card.addEventListener('click', () => selectProduct(p));
      el.productsGrid.appendChild(card);
    });
  }

  function selectProduct(product, {restoring = false} = {}) {
    if (!restoring) markFormInteraction();
    const keepFocus = el.productsGrid.contains(document.activeElement);
    state.selectedProduct = product;
    renderProducts();
    renderPaymentMethods();
    updateSummary();
    saveFormDraft();
    if (keepFocus) el.productsGrid.querySelector('.selected')?.focus({preventScroll:true});
    const notice = document.getElementById('selection-notice');
    if (notice) notice.textContent = product.product_name+' dipilih. Periksa ringkasan pesanan sebelum melanjutkan.';
  }

  async function cekPelangganPln(no) {
    state.plnCek = { no, nama: '', error: '', memuat: true };
    try {
      const res = await fetch('/api/inquiry-pln?no=' + encodeURIComponent(no));
      const data = await res.json();
      if (state.plnCek.no !== no) return;
      state.plnCek = data.success
        ? { no, nama: data.nama + (data.daya ? ' (' + data.daya + ')' : ''), error: '', memuat: false }
        /* 502 = belum bisa dicek: jangan blokir, server tetap memeriksa saat checkout. */
        : { no, nama: '', error: res.status === 404 ? data.message : '', memuat: false };
    } catch {
      if (state.plnCek.no === no) state.plnCek = { no, nama: '', error: '', memuat: false };
    }
    updateSummary();
  }

  // 10. Render Payment Methods List
  function renderPaymentMethods() {
    if (!el.paymentMethodsList) return;
    el.paymentMethodsList.replaceChildren();
    if (!state.paymentMethods.length) {
      el.paymentMethodsList.innerHTML = '<div class="state-box">Metode pembayaran belum tersedia.<button type="button" data-retry-payment>Coba muat kembali</button></div>';
      el.paymentMethodsList.querySelector('button').addEventListener('click', loadPaymentMethods);
      return;
    }
    state.paymentMethods.forEach(m => {
      const isWallet = m.jenis === 'wallet';
      const insufficient = isWallet && (state.walletBalance === null || (state.selectedProduct && state.walletBalance < Number(state.selectedProduct.selling_price)));
      const selected = state.selectedPaymentMethod === m.kode;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'payment-option-btn'+(selected?' selected':'');
      btn.dataset.method = m.kode;
      btn.disabled = Boolean(insufficient);
      btn.setAttribute('aria-pressed',String(selected));
      let subtitle = m.deskripsi || '';
      if(isWallet) subtitle = state.walletBalance === null ? 'Masuk untuk menggunakan saldo' : `Saldo Rp ${Number(state.walletBalance).toLocaleString('id-ID')}`+(insufficient?' (tidak cukup)':'');
      btn.innerHTML = `<span class="payment-option-info"><span class="payment-icon-box">${getPaymentIcon(m.jenis)}</span><span><span class="payment-name" style="display:block">${escapeHtml(m.nama)}</span><span class="payment-desc" style="display:block">${escapeHtml(subtitle)}</span></span></span><span class="summary-val">${escapeHtml(m.biaya_label || 'Sesuai rincian')}</span>`;
      btn.addEventListener('click', () => {markFormInteraction();state.selectedPaymentMethod=m.kode;renderPaymentMethods();updateSummary();saveFormDraft();});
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
  function updateSummary({ preserveError = false } = {}) {
    const p = state.selectedProduct;
    state.targetNumber = usesPhoneInput() ? normalizeMobileForLookup(el.targetInput.value) : el.targetInput.value.trim();
    const needsExtra = el.targetExtraGroup.style.display !== 'none';
    state.targetExtra = needsExtra ? el.targetExtraInput.value.trim() : '';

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

      if (el.bankTransferBox) el.bankTransferBox.style.display = 'none';
      el.summaryTotal.textContent = 'Rp ' + totalAmount.toLocaleString('id-ID');
    } else {
      el.summaryProductName.textContent = 'Belum dipilih';
      el.summaryPrice.textContent = 'Rp 0';
      el.summaryTotal.textContent = 'Rp 0';
      el.summaryAnchorRow.style.display = 'none';
      el.summarySavingsRow.style.display = 'none';
      if (el.bankTransferBox) el.bankTransferBox.style.display = 'none';
    }

    let fullTarget = state.targetNumber || '-';
    if (state.targetExtra) {
      fullTarget += ` (${state.targetExtra})`;
    }
    const isMeter = state.selectedProvider?.inputType === 'meter';
    const noMeter = state.targetNumber.replace(/\D/g, '');
    if (isMeter && /^\d{11,12}$/.test(state.targetNumber)) {
      if (state.plnCek.no !== noMeter) cekPelangganPln(noMeter);
      if (state.plnCek.memuat) fullTarget += ' - mengecek nama pelanggan...';
      else if (state.plnCek.nama) fullTarget += ' - ' + state.plnCek.nama;
      else if (state.plnCek.error) fullTarget += ' - ' + state.plnCek.error;
    }
    el.summaryTargetNumber.textContent = fullTarget;

    const plnDitolak = isMeter && state.plnCek.no === noMeter && Boolean(state.plnCek.error);
    const targetValidation = getTargetValidation();
    const targetValid = targetValidation.mainValid ?? targetValidation.isValid;
    const chosenMethod = state.paymentMethods.find(m => m.kode === state.selectedPaymentMethod);
    const usableMethod = chosenMethod && !(chosenMethod.jenis === 'wallet' && (state.walletBalance === null || state.walletBalance < totalAmount));
    const extraValid = !needsExtra || targetValidation.extraValid;
    const inquiryPending = isMeter && state.plnCek.memuat;
    const isValid = p && targetValid && extraValid && !plnDitolak && !inquiryPending && usableMethod && !state.checkoutPending;
    el.btnPay.disabled = !isValid;
    el.btnPay.textContent = state.checkoutPending ? 'Menyiapkan pesanan...' : !p ? 'Pilih produk terlebih dahulu' : !targetValid ? 'Lengkapi tujuan pengisian' : !extraValid ? 'Lengkapi Zone ID atau server' : inquiryPending ? 'Memeriksa pelanggan...' : plnDitolak ? 'Periksa nomor pelanggan' : !usableMethod ? 'Pilih metode pembayaran' : chosenMethod.jenis === 'wallet' ? 'Bayar dengan saldo' : 'Lanjut ke pembayaran';
    if (el.methodFee) el.methodFee.textContent = chosenMethod?.biaya_label || 'Lihat rincian pembayaran';
    if (el.mobileTotal) el.mobileTotal.textContent = p ? el.summaryTotal.textContent : 'Pilih produk dulu';
    if (el.mobileCaption) el.mobileCaption.textContent = p ? p.product_name : 'Belum ada pilihan';
    if (el.mobileSummary) el.mobileSummary.disabled = !p;
    if (!preserveError) el.checkoutError.style.display = 'none';
  }

  // Recent destinations carry their category, provider and optional Zone ID.
  function allSavedTargets() {
    try { return window.CellForm.readHistory(localStorage.getItem('unifras_cell_targets_v2'),state.providers); }
    catch { return []; }
  }

  function getSavedNumbers() {
    if (!state.selectedProvider) return [];
    return allSavedTargets().filter(record => record.category === state.activeCategory && record.providerId === state.selectedProvider.id).slice(0,3);
  }

  function saveNumber(num) {
    if (!state.selectedProvider || !getTargetValidation().isValid) return;
    const record = {category:state.activeCategory,providerId:state.selectedProvider.id,targetNumber:num,
      targetExtra:el.targetExtraGroup.style.display !== 'none' ? el.targetExtraInput.value.trim() : '',savedAt:Date.now()};
    try {
      const rest = allSavedTargets().filter(item => !(item.category === record.category && item.providerId === record.providerId && item.targetNumber === record.targetNumber && item.targetExtra === record.targetExtra));
      let count = 0;
      const entries = [record,...rest].filter(item => item.category !== record.category || item.providerId !== record.providerId || ++count <= 3).slice(0,90);
      localStorage.setItem('unifras_cell_targets_v2',JSON.stringify({version:2,entries}));
      renderSavedNumbers();
    } catch {}
  }

  function renderSavedNumbers() {
    const container = document.getElementById('saved-numbers-container');
    if (!container) return;
    const records = getSavedNumbers();
    container.replaceChildren();
    container.style.display = records.length ? 'flex' : 'none';
    if (!records.length) return;
    const label = document.createElement('span');
    label.className = 'summary-label'; label.textContent = 'Tujuan terakhir:'; container.appendChild(label);
    records.forEach(record => {
      const chip = document.createElement('button');
      chip.type = 'button'; chip.className = 'saved-number-chip';
      chip.textContent = record.targetNumber + (record.targetExtra ? ' (' + record.targetExtra + ')' : '');
      chip.title = 'Gunakan tujuan ini';
      chip.addEventListener('click', () => {
        markFormInteraction();
        el.targetInput.value = record.targetNumber;
        el.targetExtraInput.value = record.targetExtra;
        handlePhoneInput();
      });
      container.appendChild(chip);
    });
  }

  // 12. Checkout Execution
  async function handleCheckout() {
    if (!state.selectedProduct || !state.targetNumber || el.btnPay.disabled || state.checkoutPending) return;
    state.checkoutPending = true;
    if (!getTargetValidation().isValid) {
      renderPhoneValidation();
      el.targetInput.focus();
      state.checkoutPending = false;
      return;
    }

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
      state.checkoutPending = false;
      updateSummary({preserveError:true});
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

  // --- Payment Panel helpers (QRIS / VA / E-Wallet) ---
  let paymentTimer = null;

  function stopPaymentTimer() {
    if (paymentTimer) {
      clearInterval(paymentTimer);
      paymentTimer = null;
    }
  }

  function startPaymentTimer(targetEl, expiresAt) {
    stopPaymentTimer();
    if (!targetEl) return;
    const deadline = Date.parse(expiresAt || '');
    if (!Number.isFinite(deadline)) {
      targetEl.closest('.pp-timer-row')?.remove();
      return;
    }
    const tick = () => {
      const msLeft = deadline - Date.now();
      if (msLeft <= 0) {
        targetEl.textContent = 'Kode pembayaran kedaluwarsa. Silakan buat transaksi baru.';
        targetEl.style.color = 'var(--danger)';
        stopPaymentTimer();
        return;
      }
      const totalSec = Math.floor(msLeft / 1000);
      const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const ss = String(totalSec % 60).padStart(2, '0');
      targetEl.textContent = 'Bayar dalam ' + mm + ':' + ss;
    };
    tick();
    // Timer tetap berjalan walau prefers-reduced-motion; hanya animasi CSS yang dihormati
    paymentTimer = setInterval(tick, 1000);
  }

  function copyToClipboard(text, btn, okLabel) {
    if (!text || !btn) return;
    const original = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = original;
    const done = () => {
      btn.textContent = okLabel || 'Tersalin';
      btn.style.color = 'var(--success)';
      setTimeout(() => {
        btn.textContent = original;
        btn.style.color = '';
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        // fallback textarea
        fallbackCopy(text);
        done();
      });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch {}
    document.body.removeChild(ta);
  }

  // Label status gabungan pembayaran + pengiriman produk (ppob_status bisa null).
  function statusTransaksi(t) {
    const bayar = String(t.payment_status || 'PENDING').toUpperCase();
    const order = String(t.ppob_status || '').toUpperCase();
    if (bayar === 'REFUNDED') {
      const keSaldo = t.refund_destination === 'wallet'
        || (!t.refund_destination && ['wallet', 'saldo'].includes(String(t.payment_method || t.payment_gateway || '').toLowerCase()));
      return { cls: 'failed', label: keSaldo ? 'Dana dikembalikan ke saldo UNIFRAS' : 'Dana dikembalikan ke metode pembayaran asal' };
    }
    if (['PENDING', 'PROCESSING', 'QUEUED', 'REQUESTED'].includes(String(t.refund_status || '').toUpperCase())) {
      return { cls: 'pending', label: order === 'FAILED' ? 'Pengisian gagal · refund sedang diproses' : 'Pengembalian dana sedang diproses' };
    }
    if (order === 'SUCCESS') return { cls: 'success', label: 'Sukses' };
    if (order === 'FAILED') return { cls: 'failed', label: t.refund_status === 'MANUAL_REVIEW' ? 'Pengisian gagal · perlu bantuan admin' : 'Pengisian gagal' };
    if (['FAILED', 'EXPIRED', 'CANCELLED'].includes(bayar)) return { cls: 'failed', label: 'Pembayaran ' + bayar.toLowerCase() };
    if (bayar === 'PAID') return { cls: 'pending', label: 'Diproses' };
    return { cls: 'pending', label: 'Menunggu pembayaran' };
  }

  function statusRefund(t) {
    const refund = String(t.refund_status || 'NONE').toUpperCase();
    if (refund === 'SUCCESS' || String(t.payment_status).toUpperCase() === 'REFUNDED') return 'Selesai';
    if (['PENDING', 'PROCESSING', 'QUEUED', 'REQUESTED'].includes(refund)) return 'Sedang diproses';
    if (refund === 'FAILED') return 'Belum berhasil - hubungi bantuan';
    if (refund === 'MANUAL_REVIEW') return 'Perlu ditangani admin';
    return 'Belum diproses';
  }

  function alasanPengisianGagal(t) {
    if (String(t.provider_rc) === '45') return 'Koneksi server belum diizinkan oleh penyedia produk (kode 45).';
    return 'Penyedia produk belum berhasil menyelesaikan pengisian. Hubungi bantuan dengan kode referensi transaksi.';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
  }

  function getPaymentMethodLabel(gw) {
    const configured = state.paymentMethods.find(method => method.kode === gw);
    if (configured?.nama) return configured.nama;
    const low = String(gw || '').toLowerCase();
    if (low.includes('midtrans')) return 'Midtrans · QRIS & E-Wallet';
    if (low.includes('qris')) return 'QRIS';
    if (low.includes('va') || low.includes('virtual')) return 'Virtual Account';
    if (low.includes('gopay') || low.includes('ovo') || low.includes('dana') || low.includes('shopeepay') || low.includes('linkaja')) return 'E-Wallet';
    return formatGatewayName(gw);
  }

  function buildTxDetailRows(tx, methodLabel) {
    const productName = tx.product_name || (state.selectedProduct?.product_name) || tx.product_code || '-';
    const target = tx.target_number || state.targetNumber || '-';
    const ref = tx.reference_id || '-';
    const amount = tx.amount || (state.selectedProduct?.selling_price) || 0;
    const rows = [
      ['Produk', escapeHtml(productName), false],
      ['Nomor Tujuan', escapeHtml(target), false],
      ['Kode Referensi', '<span class="font-mono">' + escapeHtml(ref) + '</span> <button type="button" class="pp-copy-btn" data-copy="' + escapeHtml(ref) + '" data-label="Salin Kode">Salin</button>', true],
      ['Metode Pembayaran', escapeHtml(methodLabel), false],
      ['Waktu', escapeHtml(new Date(tx.created_at || Date.now()).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' WIB', false]
    ];
    let html = rows.map(r =>
      '<div class="pp-detail-row"><span>' + r[0] + '</span><span' + (r[2] ? ' style="display:inline-flex;align-items:center;gap:6px;"' : '') + '>' + r[1] + '</span></div>'
    ).join('');
    html += '<div class="pp-detail-row pp-detail-total"><span>Total Pembayaran</span><span class="font-mono">' + formatRupiah(amount) + '</span></div>';
    return html;
  }

  function buildQrisSection(instruksi) {
    const qr = instruksi.qr_image || '';
    const nmid = instruksi.nmid || '';
    return `
      <div class="pp-method">
        <div class="pp-method-title">Scan QRIS untuk Membayar</div>
        <div class="pp-method-sub">Buka e-wallet atau m-banking, lalu pilih <strong>Scan QR</strong>. Gunakan perangkat lain untuk memindai kode ini.</div>
        <div class="pp-timer-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          <span id="pp-countdown" class="pp-timer-text font-mono">Menghitung batas waktu...</span>
        </div>
        <div class="pp-qr-wrap">
          <img src="${escapeHtml(qr)}" alt="Kode QRIS Pembayaran UNIFRAS" class="pp-qr-img" />
        </div>
        ${nmid ? '<div class="pp-nmid font-mono">NMID: ' + escapeHtml(nmid) + '</div>' : ''}
        <div class="pp-note">Pastikan nominal <strong>${escapeHtml(formatRupiah(instruksi.nominal || null))}</strong> sesuai saat konfirmasi di aplikasi. Nama merchant: <strong>UNIFRAS DIGITAL</strong>.</div>
      </div>
    `;
  }

  function buildVaSection(instruksi, gw) {
    const bankName = instruksi.bank || instruksi.bank_name || '';
    const vaNumber = instruksi.va_number || instruksi.virtual_account || instruksi.va || '';
    const bankLabel = bankName ? String(bankName).toUpperCase() : (String(gw || '').includes('bca') ? 'BCA' : 'Virtual Account');
    return `
      <div class="pp-method">
        <div class="pp-method-title">Transfer via ${escapeHtml(bankLabel)} Virtual Account</div>
        <div class="pp-method-sub">Salin nomor berikut, lalu pilih transfer Virtual Account di m-banking atau ATM.</div>
        <div class="pp-timer-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          <span id="pp-countdown" class="pp-timer-text font-mono">Menghitung batas waktu...</span>
        </div>
        <div class="pp-va-box">
          <div class="pp-va-bank">${escapeHtml(bankLabel)}</div>
          <div class="pp-va-number font-mono" id="pp-va-number">${escapeHtml(vaNumber)}</div>
          <button type="button" class="pp-va-copy" id="pp-copy-va">Salin Nomor VA</button>
        </div>
        <div class="pp-note">Transfer tepat <strong>${escapeHtml(formatRupiah(instruksi.nominal || null))}</strong>. Status diperiksa setelah konfirmasi dari penyedia pembayaran.</div>
      </div>
    `;
  }

  function buildSnapSection(instruksi) {
    const snapUrl = instruksi.snap_url || '';
    const providerName = instruksi.provider || instruksi.ewallet || '';
    const title = providerName ? ('Bayar dengan ' + providerName) : 'Lanjutkan ke pembayaran';
    return `
      <div class="pp-method">
        <div class="pp-method-title">${escapeHtml(title)}</div>
        <div class="pp-method-sub">Pilih metode dan selesaikan pembayaran di halaman Midtrans. Setelahnya, kamu akan kembali ke UNIFRAS Cell.</div>
        <div class="pp-timer-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          <span id="pp-countdown" class="pp-timer-text font-mono">Menghitung batas waktu...</span>
        </div>
        <a href="${escapeHtml(snapUrl)}" target="_self" class="pp-btn-pay" rel="noopener">
          Lanjut bayar
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><polyline points="13 6 19 12 13 18"/></svg>
        </a>
        <p class="pp-note">Sudah membayar? Cek status melalui <strong>Riwayat</strong> atau gunakan kode referensi di detail pesanan. Jangan bayar ulang.</p>
      </div>
    `;
  }

  function buildWalletSection(tx) {
    return `
      <div class="pp-method">
        <div class="pp-method-title">Pembayaran via Saldo UNIFRAS</div>
        <div class="pp-method-sub">Saldo dompet UNIFRAS kamu akan otomatis terpotong sebesar nominal di atas. Pesanan sedang menunggu konfirmasi sistem dan akan diproses dalam beberapa detik.</div>
        <div class="pp-note">Simpan Kode Referensi di bawah untuk memantau status pengisian pulsa / token.</div>
      </div>
    `;
  }

  function buildManualBankSection(tx, instruksi) {
    const bank = (instruksi && (instruksi.bank || instruksi.bank_name)) || 'BCA';
    const acc = (instruksi && (instruksi.account_number || instruksi.va_number)) || '';
    const uniqueCode = Number((tx.amount || 0)) - Number((tx.product_amount || tx.amount || 0));
    return `
      <div class="pp-method">
        <div class="pp-method-title">Transfer Manual ke ${escapeHtml(String(bank).toUpperCase())}</div>
        <div class="pp-method-sub">Transfer <strong>tepat</strong> sebesar nominal di atas (termasuk kode unik) ke rekening berikut agar transaksi terverifikasi otomatis.</div>
        <div class="pp-timer-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>
          <span id="pp-countdown" class="pp-timer-text font-mono">Menghitung batas waktu...</span>
        </div>
        <div class="pp-va-box">
          <div class="pp-va-bank">${escapeHtml(String(bank).toUpperCase())}</div>
          <div class="pp-va-number font-mono" id="pp-va-number">${escapeHtml(acc)}</div>
          <button type="button" class="pp-va-copy" id="pp-copy-va">Salin Nomor Rekening</button>
        </div>
        ${Number.isFinite(uniqueCode) && uniqueCode > 0 && uniqueCode < 1000 ? '<div class="pp-note">Kode unik: <strong class="font-mono">' + uniqueCode + '</strong>. Nominal transfer harus termasuk kode unik ini.</div>' : ''}
      </div>
    `;
  }

  function buildSuccessSection(tx) {
    const sn = tx.serial_number || '';
    const snLabel = /token|pln/i.test(tx.product_name || '') ? 'Token / Nomor Seri' : 'Serial Number (SN)';
    return `
      <div class="pp-method pp-method-success">
        <div class="pp-method-title">Pembayaran Berhasil</div>
        <div class="pp-method-sub">Transaksi kamu sudah kami terima dan sedang diproses ke penyedia layanan. Detail di bawah dapat kamu gunakan sebagai bukti resmi.</div>
        ${sn ? `
          <div class="pp-va-box pp-va-box-success">
            <div class="pp-va-bank">${escapeHtml(snLabel)}</div>
            <div class="pp-va-number font-mono" id="pp-sn-value">${escapeHtml(sn)}</div>
            <button type="button" class="pp-va-copy" id="pp-copy-sn">Salin ${escapeHtml(snLabel)}</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  // 13. Show Receipt / Payment Panel Modal
  function showReceipt(tx, payment) {
    stopPaymentTimer();

    const instruksi = payment?.instruksi || tx?.instruksi || null;
    const gw = tx.payment_gateway || state.selectedPaymentMethod || '';
    const gwLow = String(gw).toLowerCase();
    const productName = tx.product_name || (state.selectedProduct?.product_name) || tx.product_code || '-';
    const target = tx.target_number || state.targetNumber || '-';
    const amount = tx.amount || (state.selectedProduct?.selling_price) || 0;
    const methodLabel = getPaymentMethodLabel(gw);
    const isPaid = ['PAID', 'SUCCESS', 'SETTLEMENT'].includes(String(tx.payment_status || tx.ppob_status || '').toUpperCase());

    // Tentukan jenis panel
    let sectionHtml = '';
    let headerTitle = 'Selesaikan Pembayaran';
    let needsTimer = false;

    if (instruksi && (instruksi.tipe === 'qris' || instruksi.qr_image)) {
      sectionHtml = buildQrisSection(instruksi);
      needsTimer = true;
      headerTitle = 'Pembayaran QRIS';
    } else if (instruksi && (instruksi.tipe === 'va' || instruksi.va_number || instruksi.virtual_account)) {
      sectionHtml = buildVaSection(instruksi, gw);
      needsTimer = true;
      headerTitle = 'Pembayaran Virtual Account';
    } else if (instruksi && (instruksi.tipe === 'snap' || instruksi.snap_url)) {
      sectionHtml = buildSnapSection(instruksi);
      needsTimer = true;
      headerTitle = 'Lanjutkan Pembayaran';
    } else if (instruksi && (instruksi.tipe === 'manual_bank' || instruksi.account_number)) {
      sectionHtml = buildManualBankSection(tx, instruksi);
      needsTimer = true;
      headerTitle = 'Transfer Bank Manual';
    } else if (gwLow.includes('wallet')) {
      sectionHtml = buildWalletSection(tx);
      headerTitle = 'Pembayaran via Saldo';
    } else if (isPaid && tx.serial_number) {
      sectionHtml = buildSuccessSection(tx);
      headerTitle = 'Transaksi Berhasil';
    } else {
      // Fallback generik: tampilkan detail saja
      sectionHtml = buildWalletSection(tx);
      headerTitle = 'Pesanan Diterima';
    }

    const bodyHtml = `
      <div class="pp-layout">
      <section class="pp-amount" aria-label="Ringkasan pesanan">
        <div class="pp-amount-label">Total Pembayaran</div>
        <div class="pp-amount-value">${escapeHtml(formatRupiah(amount))}</div>
        <div class="pp-order-item">
          <div class="pp-amount-product">${escapeHtml(productName)}</div>
          <div class="pp-amount-target">Nomor tujuan <span class="font-mono">${escapeHtml(target)}</span></div>
        </div>
      </section>
      <div class="pp-payment">${sectionHtml}</div>
      <details class="pp-detail">
        <summary class="pp-detail-title">Detail pesanan <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary>
        <div class="pp-detail-content">
        ${buildTxDetailRows(tx, methodLabel)}
        </div>
      </details>
      <div class="pp-actions">
        <button type="button" class="pp-btn-secondary" onclick="window.print()">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
          Cetak / PDF
        </button>
        <button type="button" class="pp-btn-primary" id="pp-btn-done">${needsTimer ? 'Bayar nanti' : 'Selesai'}</button>
      </div>
      </div>
    `;

    const body = document.getElementById('receipt-body');
    if (body) {
      body.innerHTML = bodyHtml;
      body.scrollTop = 0;
    }

    const titleEl = document.getElementById('receipt-modal-title');
    const iconEl = document.getElementById('receipt-modal-icon');
    if (titleEl) titleEl.textContent = headerTitle;
    if (iconEl) {
      iconEl.innerHTML = '<img src="/images/unifras-mark.png" width="40" height="30" alt="" />';
    }

    // Bind salin buttons
    document.getElementById('pp-copy-va')?.addEventListener('click', function () {
      const num = document.getElementById('pp-va-number')?.textContent || '';
      copyToClipboard(num.replace(/\D/g, ''), this, 'Tersalin');
    });
    document.getElementById('pp-copy-sn')?.addEventListener('click', function () {
      const snVal = document.getElementById('pp-sn-value')?.textContent || '';
      copyToClipboard(snVal, this, 'Tersalin');
    });

    // Delegasi: tombol "Salin" kode transaksi pada daftar riwayat (tahan re-render).
    el.historyModalBody.addEventListener('click', function (ev) {
      const btn = ev.target.closest('.hist-copy-btn');
      if (!btn) return;
      const kode = btn.dataset.copy || '';
      if (!kode) return;
      copyToClipboard(kode, btn, 'Tersalin');
    });
    document.querySelectorAll('.pp-copy-btn[data-copy]').forEach(btn => {
      btn.addEventListener('click', function () {
        copyToClipboard(this.dataset.copy, this, 'Tersalin');
      });
    });
    document.getElementById('pp-btn-done')?.addEventListener('click', () => {
      closeModal(el.receiptModal);
      stopPaymentTimer();
    });

    // Mulai countdown untuk QRIS / VA / Snap / Manual Bank
    if (needsTimer) {
      startPaymentTimer(document.getElementById('pp-countdown'), instruksi?.expires_at);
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
    openModal(el.receiptModal, el.receiptClose, el.btnPay);
  }

  let paymentReturnSequence = 0;

  // 13b. Notifikasi kembali dari Midtrans (?status=selesai|belum|gagal&ref=XXX)
  async function showPaymentReturnNotice(status, ref) {
    const sequence = ++paymentReturnSequence;
    const box = el.checkoutError;
    box.style.display = 'block';
    el.statusInputRef.value = ref;
    openModal(el.statusModal, el.statusClose);
    el.statusResultBox.setAttribute('role', 'status');
    el.statusResultBox.setAttribute('aria-live', 'polite');
    el.statusResultBox.setAttribute('aria-busy', 'true');
    const attempts = 12;
    const pause = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
    let latest = null;
    let lookupFailed = false;
    let verificationUnavailable = false;

    const show = (message, tone = 'neutral') => {
      const colors = {
        neutral: ['var(--surface-muted)', 'var(--text-main)'],
        success: ['var(--success-soft)', 'var(--success)'],
        warning: ['rgba(255,191,0,0.12)', '#B45309'],
        error: ['var(--danger-soft)', 'var(--danger)'],
      }[tone];
      box.style.backgroundColor = colors[0];
      box.style.color = colors[1];
      box.textContent = `${message} (Ref: ${ref})`;
      el.statusResultBox.className = `status-result-box ${tone === 'error' ? 'is-error' : tone === 'success' ? 'is-success' : 'is-loading'}`;
      el.statusResultBox.textContent = box.textContent;
    };

    show('Memeriksa konfirmasi pembayaran dari Midtrans...');

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        const response = await fetch(`/api/transactions/${encodeURIComponent(ref)}`, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
        const data = await response.json();
        if (sequence !== paymentReturnSequence) return;
        if (!response.ok || !data.success || !data.transaction) {
          lookupFailed = true;
          if (response.status === 404) break;
        } else {
          latest = data.transaction;
          lookupFailed = false;
          verificationUnavailable = data.payment_verification?.state === 'unavailable';
          mergeGuestTransaction(latest);

          const payment = String(latest.payment_status || 'PENDING').toUpperCase();
          const product = String(latest.ppob_status || 'PENDING').toUpperCase();
          if (product === 'SUCCESS' && payment !== 'REFUNDED') {
            show(`Pembayaran terkonfirmasi dan pesanan sukses. SN/Token: ${latest.serial_number || 'tersedia di riwayat transaksi.'}`, 'success');
            break;
          }
          if (payment === 'REFUNDED' || ['FAILED', 'EXPIRED', 'CANCELLED'].includes(payment) || product === 'FAILED') {
            const message = payment === 'PAID' && product === 'FAILED'
              ? `Pembayaran terkonfirmasi. ${alasanPengisianGagal(latest)} Status refund: ${statusRefund(latest).toLowerCase()}.`
              : `Status transaksi: ${statusTransaksi(latest).label}.`;
            const refundWaiting = ['PENDING', 'PROCESSING', 'QUEUED', 'REQUESTED'].includes(String(latest.refund_status || '').toUpperCase());
            show(message, refundWaiting ? 'warning' : 'error');
            if (!refundWaiting) break;
          } else if (payment === 'PAID') {
            show('Pembayaran terkonfirmasi. Pesanan sedang diproses; status akan diperbarui otomatis.', 'success');
          } else {
            show(verificationUnavailable ? 'Konfirmasi Midtrans belum bisa diakses. Kami akan mencoba memeriksa lagi...' : 'Menunggu konfirmasi pembayaran dari Midtrans...', 'warning');
          }
        }
      } catch {
        lookupFailed = true;
      }

      if (sequence !== paymentReturnSequence) return;

      if (attempt < attempts - 1) await pause(5000);
    }

    if (sequence !== paymentReturnSequence) return;

    if (latest) {
      const payment = String(latest.payment_status || 'PENDING').toUpperCase();
      const product = String(latest.ppob_status || 'PENDING').toUpperCase();
      if (payment === 'PAID' && !['SUCCESS', 'FAILED'].includes(product)) {
        show('Pembayaran sudah terkonfirmasi. Pengisian masih diproses; cek riwayat lagi sebentar untuk hasil akhir.', 'success');
      } else if (payment === 'PENDING') {
        show(verificationUnavailable || lookupFailed ? 'Konfirmasi Midtrans belum bisa diperiksa. Jangan bayar ulang dulu; cek status transaksi lagi sebentar.' : 'Pembayaran belum terkonfirmasi oleh Midtrans. Jangan bayar ulang dulu; cek status transaksi lagi sebentar.', 'warning');
      }
    } else if (lookupFailed) {
      show('Status pembayaran belum bisa dipastikan. Coba periksa kode transaksi lagi.', 'warning');
    } else if (status === 'gagal') {
      show('Pembayaran gagal atau dibatalkan.', 'error');
    } else if (status === 'belum') {
      show('Pembayaran belum selesai. Kamu bisa melanjutkan pembayaran dari halaman riwayat.', 'warning');
    }
    el.statusResultBox.setAttribute('aria-busy', 'false');
    if (el.statusResultBox.classList.contains('is-loading')) el.statusResultBox.className = 'status-result-box';
  }

  // 14. Check Status Feature
  async function handleCheckStatus() {
    const ref = el.statusInputRef.value.trim();
    if (!ref) {
      el.statusInputRef.focus();
      el.statusInputRef.setAttribute('aria-invalid', 'true');
      el.statusResultBox.className = 'status-result-box is-error';
      el.statusResultBox.textContent = 'Masukkan kode referensi transaksi terlebih dahulu.';
      return;
    }

    paymentReturnSequence += 1;
    el.btnCheckStatus.disabled = true;
    el.statusInputRef.removeAttribute('aria-invalid');
    el.statusResultBox.className = 'status-result-box is-loading';
    el.statusResultBox.setAttribute('aria-busy', 'true');
    el.statusResultBox.textContent = 'Memeriksa status transaksi…';

    try {
      const res = await fetch(`/api/transactions/${encodeURIComponent(ref)}`, { cache: 'no-store', signal: AbortSignal.timeout(12000) });
      const data = await res.json();

      if (data.success && data.transaction) {
        const t = data.transaction;
        mergeGuestTransaction(t);
        const st = statusTransaksi(t);
        el.statusResultBox.className = 'status-result-box is-success';
        el.statusResultBox.innerHTML = `
          <div class="receipt-box status-receipt-box">
            <div class="summary-row"><span>Ref ID</span><span class="summary-val font-mono">${escapeHtml(t.reference_id)}</span></div>
            <div class="summary-row"><span>Status Pembayaran</span><span class="summary-val">${escapeHtml(t.payment_status)}</span></div>
            ${data.payment_verification?.state === 'unavailable' ? '<p>Konfirmasi Midtrans belum bisa diperiksa. Jangan bayar ulang dulu; coba cek kembali sebentar lagi.</p>' : ''}
            <div class="summary-row"><span>Status Pengisian</span><span class="status-pill ${escapeHtml(st.cls)}">${escapeHtml(st.label)}</span></div>
            ${String(t.ppob_status).toUpperCase() === 'FAILED' ? `<div class="summary-row"><span>Status Refund</span><span class="summary-val">${escapeHtml(statusRefund(t))}</span></div><p>${escapeHtml(alasanPengisianGagal(t))}</p>` : ''}
            <div class="summary-row"><span>Nominal</span><span class="summary-val font-mono">Rp ${Number(t.amount).toLocaleString('id-ID')}</span></div>
            ${t.serial_number ? `<div class="summary-row"><span>SN / Token</span><span class="summary-val font-mono status-serial">${escapeHtml(t.serial_number)}</span></div>` : ''}
          </div>
        `;
      } else {
        el.statusResultBox.className = 'status-result-box is-error';
        el.statusResultBox.textContent = data.message || 'Transaksi tidak ditemukan.';
      }
    } catch (e) {
      el.statusResultBox.className = 'status-result-box is-error';
      el.statusResultBox.textContent = `Status belum bisa diperiksa. Coba lagi. (${e.message})`;
    } finally {
      el.btnCheckStatus.disabled = false;
      el.statusResultBox.setAttribute('aria-busy', 'false');
    }
  }

  // 15. Open History Modal
  async function openHistoryModal() {
    openModal(el.historyModal, el.historyClose);
    el.historyModalBody.setAttribute('aria-busy', 'true');
    el.historyModalBody.innerHTML = '<div class="state-box">Memuat riwayat transaksi kamu...</div>';

    const portalBase = getPortalBase();
    const loginUrl = portalBase + '/login?redirect=' + encodeURIComponent(window.location.href);

    try {
      const res = await fetch('/api/riwayat');
      if (res.status === 401) {
        const guestOrders = await refreshGuestOrders();
        if (guestOrders.length > 0) {
          let html = `
            <div style="background: rgba(7, 90, 210, 0.08); border: 1px solid rgba(7, 90, 210, 0.2); border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; font-size: 14px; color: var(--text-main); line-height: 1.5;">
              <strong>Transaksi Peramban (Tamu):</strong> Transaksi di bawah ini tercatat di browser Anda. 
              <a href="${loginUrl}" style="color: var(--brand-accent); font-weight: 700; text-decoration: underline; margin-left: 4px;">Masuk atau Buat Akun</a> agar otomatis tersimpan permanen di akun Anda!
            </div>
          `;
          guestOrders.forEach(t => {
            const st = statusTransaksi(t);
            const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
            html += `
              <div class="history-item-card">
                <div>
                  <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                  <div style="font-size: 14px; color: var(--text-muted); margin-top: 3px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                    <span>Kode: <span class="font-mono" style="font-weight: 600; color: var(--text-main);">${t.reference_id || '-'}</span></span>
                    <button type="button" class="hist-copy-btn" data-copy="${t.reference_id || ''}" title="Salin kode transaksi" style="font-size: 14px; padding: 2px 7px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface-muted); color: var(--text-muted); cursor: pointer;">Salin</button>
                  </div>
                  <div style="font-size: 14px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
                </div>
                <div style="text-align: right;">
                  <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                  <span class="status-pill ${st.cls}" style="margin-top: 4px;">${st.label}</span>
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
          serverTxs = await refreshTransactions(data.transactions);
        }
      }

      const guestOrders = await refreshGuestOrders();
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
          const st = statusTransaksi(t);
          const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          html += `
            <div class="history-item-card">
              <div>
                <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                <div style="font-size: 14px; color: var(--text-muted); margin-top: 3px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  <span>Kode: <span class="font-mono" style="font-weight: 600; color: var(--text-main);">${t.reference_id || '-'}</span></span>
                  <button type="button" class="hist-copy-btn" data-copy="${t.reference_id || ''}" title="Salin kode transaksi" style="font-size: 14px; padding: 2px 7px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface-muted); color: var(--text-muted); cursor: pointer;">Salin</button>
                </div>
                <div style="font-size: 14px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
              </div>
              <div style="text-align: right;">
                <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                <span class="status-pill ${st.cls}" style="margin-top: 4px;">${st.label}</span>
              </div>
            </div>
          `;
        });
        el.historyModalBody.innerHTML = html;
      } else {
        el.historyModalBody.innerHTML = '<div class="state-box">Belum ada riwayat transaksi akun ini.</div>';
      }
    } catch (e) {
      const guestOrders = await refreshGuestOrders();
      if (guestOrders.length > 0) {
        let html = '';
        guestOrders.forEach(t => {
          const st = statusTransaksi(t);
          const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
          html += `
            <div class="history-item-card">
              <div>
                <div style="font-weight: 700; color: var(--text-main);">${t.product_name || t.product_code}</div>
                <div style="font-size: 14px; color: var(--text-muted); margin-top: 3px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                  <span>Kode: <span class="font-mono" style="font-weight: 600; color: var(--text-main);">${t.reference_id || '-'}</span></span>
                  <button type="button" class="hist-copy-btn" data-copy="${t.reference_id || ''}" title="Salin kode transaksi" style="font-size: 14px; padding: 2px 7px; border-radius: 999px; border: 1px solid var(--border); background: var(--surface-muted); color: var(--text-muted); cursor: pointer;">Salin</button>
                </div>
                <div style="font-size: 14px; color: var(--text-muted);">${t.target_number} &bull; ${dateStr}</div>
              </div>
              <div style="text-align: right;">
                <div class="font-mono" style="font-weight: 800; color: var(--brand-primary);">Rp ${Number(t.amount).toLocaleString('id-ID')}</div>
                <span class="status-pill ${st.cls}" style="margin-top: 4px;">${st.label}</span>
              </div>
            </div>
          `;
        });
        el.historyModalBody.innerHTML = html;
      } else {
        el.historyModalBody.innerHTML = `<div class="state-box">Gagal memuat riwayat: ${e.message}</div>`;
      }
    } finally {
      el.historyModalBody.setAttribute('aria-busy', 'false');
    }
  }

  // Event Listeners
  function bindEvents() {
    // Category Tabs
    document.querySelectorAll('.category-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {markFormInteraction(false);selectCategory(btn.dataset.category);});
    });

    el.productSearch?.addEventListener('input', () => {
      state.productSearch = el.productSearch.value;
      renderProducts();
    });
    el.mobileSummary?.addEventListener('click', () => {
      const summary = document.getElementById('order-summary');
      summary?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});
      summary?.focus({preventScroll:true});
    });
    // Target Input
    el.targetInput?.addEventListener('input', () => {markFormInteraction();handlePhoneInput();});
    el.targetExtraInput?.addEventListener('input', () => {markFormInteraction();renderPhoneValidation();updateSummary();saveFormDraft();});

    // Clear input button
    el.btnClearTarget?.addEventListener('click', () => {
      markFormInteraction();
      el.targetInput.value = '';
      state.targetNumber = '';
      checkInputClearVisibility();
      el.detectedBadge.style.display = 'none';
      renderPhoneValidation();
      updateSummary();
      saveFormDraft();
    });

    // Pay Button
    el.btnPay?.addEventListener('click', handleCheckout);

    // Receipt Modal
    el.receiptClose?.addEventListener('click', () => {
      closeModal(el.receiptModal);
      stopPaymentTimer();
    });
    el.btnCopySn?.addEventListener('click', () => {}); // legacy no-op (elemen dihapus dari HTML)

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
    const openStatusModal = (event) => {
      event?.preventDefault();
      el.statusResultBox.className = 'status-result-box';
      el.statusResultBox.textContent = '';
      el.statusInputRef.removeAttribute('aria-invalid');
      openModal(el.statusModal, el.statusInputRef);
    };
    el.btnOpenStatus?.addEventListener('click', openStatusModal);
    el.footerOpenStatus?.addEventListener('click', openStatusModal);
    el.statusClose?.addEventListener('click', () => closeModal(el.statusModal));
    el.statusLookupForm?.addEventListener('submit', (event) => {
      event.preventDefault();
      handleCheckStatus();
    });

    // History Modal
    el.btnOpenHistory?.addEventListener('click', openHistoryModal);
    el.historyClose?.addEventListener('click', () => {
      closeModal(el.historyModal);
    });

    // ESC menutup modal teratas; Tab tetap berada di dalam dialog aktif.
    window.addEventListener('keydown', (e) => {
      const activeModal = [...modalElements].reverse().find((modal) => modal.classList.contains('active'));
      if (e.key === 'Escape' && activeModal) {
        closeModal(activeModal);
        if (activeModal === el.receiptModal) stopPaymentTimer();
        return;
      }
      if (e.key !== 'Tab' || !activeModal) return;
      const focusables = [...activeModal.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])')]
        .filter((item) => item.getClientRects().length > 0);
      if (!focusables.length) {
        e.preventDefault();
        activeModal.querySelector('.modal-card')?.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!activeModal.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    // Overlay click-to-close (hanya klik di luar modal-card)
    [el.receiptModal, el.statusModal, el.historyModal].forEach((modal) => {
      modal?.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal(modal);
          if (modal === el.receiptModal) stopPaymentTimer();
        }
      });
    });

    // Style panel pembayaran dimuat via /js/payment-panel.css.js (css/cell.css adalah hasil build)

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
