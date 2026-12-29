/* ==========================================================================
   OLVANE — Shared Storefront Controller (Bag, Wishlist, Search, Modals, Nav)
   ========================================================================== */
(function () {
  /* Tap-vs-scroll guard: agar pointer 10px se zyada hila (scroll/drag)
     to uske turant baad fire hone wala click card/modal NA khole.
     Asli tap (bina hile) pehle ki tarah kaam karta hai. */
  if (!window.__olvaneTapGuard) {
    window.__olvaneTapGuard = true;
    window.__olvaneSuppressClickUntil = 0;
    let _tapId = null, _tapX = 0, _tapY = 0, _tapMoved = 0;
    document.addEventListener('pointerdown', (e) => {
      _tapId = e.pointerId; _tapX = e.clientX; _tapY = e.clientY; _tapMoved = 0;
    }, true);
    document.addEventListener('pointermove', (e) => {
      if (e.pointerId !== _tapId) return;
      _tapMoved = Math.max(_tapMoved, Math.hypot(e.clientX - _tapX, e.clientY - _tapY));
    }, true);
    const _tapEnd = (e) => {
      if (e.pointerId !== _tapId) return;
      const moved = Math.max(_tapMoved, Math.hypot(e.clientX - _tapX, e.clientY - _tapY));
      // pointercancel = browser ne scroll le liya; ye tap kabhi nahi hai
      if (moved > 10 || e.type === 'pointercancel') {
        window.__olvaneSuppressClickUntil = performance.now() + 400;
      }
      _tapId = null; _tapMoved = 0;
    };
    document.addEventListener('pointerup', _tapEnd, true);
    document.addEventListener('pointercancel', _tapEnd, true);
    document.addEventListener('click', (e) => {
      if (performance.now() >= window.__olvaneSuppressClickUntil) return;
      // Modal/drawer ke andar ke buttons (360 angle, close, add) roke nahi jayenge
      if (e.target.closest && e.target.closest('.garment-modal, .garment-modal-backdrop, .drawer, .drawer-backdrop')) return;
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }
  const BAG_KEY = 'olvane_bag_v2';
  const LEGACY_BAG_KEY = 'olvane_bag_v1';
  const SAVED_KEY = 'olvane_saved_v1';
  const EMAIL_KEY = 'olvane_email_v1';

  const fmtINR = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');

  function resolveProduct(idOrObj) {
    if (!idOrObj) return null;
    const cat = window.OLVANE_DATA ? window.OLVANE_DATA.getCatalogue() : [];
    if (typeof idOrObj === 'string') {
      return cat.find(x => x.id === idOrObj || x.pieceId === idOrObj) || null;
    }
    const found = cat.find(x => x.id === idOrObj.id || x.pieceId === idOrObj.id || x.name.toLowerCase() === String(idOrObj.name || '').toLowerCase());
    return found || idOrObj;
  }

  function loadBag() {
    try {
      const v2 = JSON.parse(localStorage.getItem(BAG_KEY) || 'null');
      if (Array.isArray(v2)) return v2.filter(x => x && x.id && x.qty > 0);
      const legacy = JSON.parse(localStorage.getItem(LEGACY_BAG_KEY) || 'null');
      if (Array.isArray(legacy) && legacy.length) {
        const grouped = [];
        legacy.forEach(raw => {
          const prod = resolveProduct(raw);
          const id = prod ? prod.id : (raw.id || raw.name);
          const existing = grouped.find(g => g.id === id);
          if (existing) existing.qty += 1;
          else grouped.push({
            id,
            name: prod ? prod.name : raw.name,
            price: prod ? prod.price : Number(raw.price || 0),
            kick: prod ? prod.kick : (raw.kick || 'OLVANE'),
            qty: 1
          });
        });
        saveBag(grouped);
        return grouped;
      }
    } catch (_) {}
    return [];
  }

  function saveBag(bag) {
    try { localStorage.setItem(BAG_KEY, JSON.stringify(bag)); } catch (_) {}
  }

  function loadSaved() {
    try {
      const arr = JSON.parse(localStorage.getItem(SAVED_KEY) || 'null');
      return new Set(Array.isArray(arr) ? arr : []);
    } catch (_) {
      return new Set();
    }
  }

  function saveSaved(set) {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(set))); } catch (_) {}
  }

  function loadEmail() {
    try { return localStorage.getItem(EMAIL_KEY) || null; } catch (_) { return null; }
  }

  function saveEmail(email) {
    try {
      if (email) localStorage.setItem(EMAIL_KEY, email);
      else localStorage.removeItem(EMAIL_KEY);
    } catch (_) {}
  }

  const state = {
    bag: loadBag(),
    saved: loadSaved(),
    userEmail: loadEmail(),
    drawerMode: null
  };

  function cropSvg(sheet, box, alt) {
    return `<svg viewBox="0 0 ${box.w} ${box.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${alt}"><svg x="0" y="0" width="${box.w}" height="${box.h}" viewBox="${box.x} ${box.y} ${box.w} ${box.h}"><image href="${sheet.src}" width="${sheet.w}" height="${sheet.h}" /></svg></svg>`;
  }

  function renderMediaMarkup(prod, preferSide) {
    if (!prod) return '';
    if (preferSide === 'back' && prod.back) {
      return `<img class="primary-img" src="${prod.back}" alt="${prod.name} back view" loading="lazy" decoding="async" />`;
    }
    if (preferSide === 'front' && prod.front) {
      return `<img class="primary-img" src="${prod.front}" alt="${prod.name}" loading="lazy" decoding="async" />`;
    }
    if (prod.front) {
      const backImg = prod.back ? `<img class="hover-back" src="${prod.back}" alt="${prod.name} back drape" loading="lazy" decoding="async" />` : '';
      return `<img class="primary-img" src="${prod.front}" alt="${prod.name}" loading="lazy" decoding="async" />${backImg}`;
    }
    if (prod.sheetBox && window.OLVANE_DATA) {
      return cropSvg(window.OLVANE_DATA.SHEETS.pieces, prod.sheetBox, prod.name);
    }
    return '';
  }

  function showToast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function totalCount() {
    return state.bag.reduce((s, item) => s + Number(item.qty || 1), 0);
  }

  function subtotal() {
    return state.bag.reduce((s, item) => s + Number(item.price || 0) * Number(item.qty || 1), 0);
  }

  function syncUI() {
    const bagEl = document.getElementById('bagLabel');
    if (bagEl) bagEl.textContent = `BAG (${totalCount()})`;
    const heart = document.getElementById('headerHeartPath');
    if (heart) {
      if (state.saved.size > 0) {
        heart.setAttribute('fill', '#3B0D18');
        heart.setAttribute('stroke', '#3B0D18');
      } else {
        heart.setAttribute('fill', 'none');
        heart.setAttribute('stroke', 'currentColor');
      }
    }
    const signBtn = document.getElementById('signinBtn');
    if (signBtn) {
      const labelSpan = signBtn.querySelector('.lux-icon-label') || signBtn;
      labelSpan.textContent = state.userEmail ? state.userEmail.split('@')[0] : 'Sign in';
    }
    document.querySelectorAll('[data-fav]').forEach(btn => {
      const id = btn.dataset.fav;
      const prod = resolveProduct(id);
      const on = state.saved.has(id) || (prod && (state.saved.has(prod.id) || (prod.pieceId && state.saved.has(prod.pieceId))));
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (typeof window.__olvaneOnStoreChange === 'function') {
      window.__olvaneOnStoreChange(state);
    }
  }

  let lastAddKey = '';
  let lastAddTime = 0;

  function addToBag(idOrObj, qty = 1) {
    const prod = resolveProduct(idOrObj);
    if (!prod) return;
    const now = performance.now();
    if (lastAddKey === prod.id && now - lastAddTime < 220) return;
    lastAddKey = prod.id;
    lastAddTime = now;
    const existing = state.bag.find(x => x.id === prod.id);
    if (existing) existing.qty += qty;
    else state.bag.push({
      id: prod.id,
      name: prod.name,
      price: prod.price,
      kick: prod.kick || 'OLVANE',
      qty
    });
    saveBag(state.bag);
    syncUI();
    showToast(`Added ${prod.name}`);
    if (state.drawerMode === 'bag') renderDrawer('bag');
  }

  function setQty(idx, delta) {
    const item = state.bag[idx];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) state.bag.splice(idx, 1);
    saveBag(state.bag);
    syncUI();
    if (state.drawerMode === 'bag') renderDrawer('bag');
  }

  function removeFromBag(idx) {
    state.bag.splice(idx, 1);
    saveBag(state.bag);
    syncUI();
    if (state.drawerMode === 'bag') renderDrawer('bag');
  }

  function clearBag() {
    state.bag = [];
    saveBag(state.bag);
    syncUI();
  }

  function toggleWishlist(id) {
    const prod = resolveProduct(id);
    const key = prod ? prod.id : id;
    const altKey = prod && prod.pieceId ? prod.pieceId : null;
    if (state.saved.has(key) || (altKey && state.saved.has(altKey))) {
      state.saved.delete(key);
      if (altKey) state.saved.delete(altKey);
      showToast('Removed from Wishlist');
    } else {
      state.saved.add(key);
      showToast('Saved to Wishlist');
    }
    saveSaved(state.saved);
    syncUI();
    if (state.drawerMode === 'saved') renderDrawer('saved');
  }

  function isSaved(id) {
    const prod = resolveProduct(id);
    return state.saved.has(id) || Boolean(prod && (state.saved.has(prod.id) || (prod.pieceId && state.saved.has(prod.pieceId))));
  }

  function productHref(id) {
    return 'product.html?id=' + encodeURIComponent(id);
  }

  // Ensure Shared Drawer & Quick View DOM exist cleanly on every page
  function ensureOverlays() {
    if (!document.getElementById('drawerBackdrop')) {
      document.body.insertAdjacentHTML('beforeend', `
        <div class="drawer-backdrop" id="drawerBackdrop"></div>
        <aside class="drawer" id="drawer" aria-hidden="true" aria-label="Olvane Atelier Panel">
          <div class="drawer-head">
            <h2 id="drawerTitle">BAG</h2>
            <button type="button" class="drawer-close" id="drawerClose">CLOSE</button>
          </div>
          <div class="drawer-body" id="drawerBody"></div>
          <div class="drawer-foot" id="drawerFoot"></div>
        </aside>
        <div class="garment-modal-backdrop" id="garmentModalBackdrop" aria-hidden="true">
          <div class="garment-modal" id="garmentModal" role="dialog" aria-modal="true" aria-label="Product Quick View">
            <div class="garment-modal-stage" id="garmentModalStage"></div>
            <div class="garment-modal-info" id="garmentModalInfo"></div>
          </div>
        </div>
      `);
    }

    const backdrop = document.getElementById('drawerBackdrop');
    const closeBtn = document.getElementById('drawerClose');
    const bodyEl = document.getElementById('drawerBody');
    const footEl = document.getElementById('drawerFoot');
    const modalBackdrop = document.getElementById('garmentModalBackdrop');

    backdrop?.addEventListener('click', closeDrawer);
    closeBtn?.addEventListener('click', closeDrawer);

    bodyEl?.addEventListener('click', (e) => {
      const inc = e.target.closest('[data-qty-inc]');
      if (inc) { setQty(Number(inc.dataset.qtyInc), 1); return; }
      const dec = e.target.closest('[data-qty-dec]');
      if (dec) { setQty(Number(dec.dataset.qtyDec), -1); return; }
      const rem = e.target.closest('[data-remove-bag]');
      if (rem) { removeFromBag(Number(rem.dataset.removeBag)); return; }
      const addSaved = e.target.closest('[data-add-saved]');
      if (addSaved) { addToBag(addSaved.dataset.addSaved, 1); return; }
      const remSaved = e.target.closest('[data-rem-saved]');
      if (remSaved) { toggleWishlist(remSaved.dataset.remSaved); return; }
      const jmpLook = e.target.closest('[data-jump-look]');
      if (jmpLook) {
        if (typeof window.__olvaneJumpLook === 'function') {
          closeDrawer();
          window.__olvaneJumpLook(Number(jmpLook.dataset.jumpLook));
        } else {
          window.location.href = 'index.html#runwaySection';
        }
        return;
      }
      const jmpRail = e.target.closest('[data-jump-rail]');
      if (jmpRail) {
        if (typeof window.__olvaneJumpRail === 'function') {
          closeDrawer();
          window.__olvaneJumpRail(Number(jmpRail.dataset.jumpRail));
        } else {
          window.location.href = 'index.html#railView';
        }
        return;
      }
      if (e.target.closest('#signinSubmit')) {
        const email = (document.getElementById('signinEmail')?.value || '').trim();
        if (!email) { showToast('Please enter an email address'); return; }
        state.userEmail = email;
        saveEmail(email);
        syncUI();
        showToast(`Signed in as ${email}`);
        closeDrawer();
        return;
      }
      if (e.target.closest('#signoutBtn')) {
        state.userEmail = null;
        saveEmail(null);
        syncUI();
        showToast('Signed out');
        closeDrawer();
      }
    });

    footEl?.addEventListener('click', (e) => {
      if (e.target.closest('#checkoutBtn')) {
        window.location.href = 'checkout.html';
      }
    });

    modalBackdrop?.addEventListener('click', (e) => {
      if (e.target === modalBackdrop || e.target.closest('#closeGarmentModal') || e.target.closest('#closeGarmentModalTop')) {
        closeQuickView();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeQuickView();
        closeDrawer();
      }
    });
  }

  function openDrawer(mode) {
    ensureOverlays();
    state.drawerMode = mode;
    renderDrawer(mode);
    document.getElementById('drawerBackdrop')?.classList.add('open');
    const dr = document.getElementById('drawer');
    dr?.classList.add('open');
    dr?.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    state.drawerMode = null;
    document.getElementById('drawerBackdrop')?.classList.remove('open');
    const dr = document.getElementById('drawer');
    dr?.classList.remove('open');
    dr?.setAttribute('aria-hidden', 'true');
  }

  function renderDrawer(mode) {
    const titleEl = document.getElementById('drawerTitle');
    const bodyEl = document.getElementById('drawerBody');
    const footEl = document.getElementById('drawerFoot');
    if (!titleEl || !bodyEl || !footEl) return;
    footEl.innerHTML = '';

    if (mode === 'bag') {
      titleEl.textContent = `SHOPPING BAG (${totalCount()})`;
      if (!state.bag.length) {
        bodyEl.innerHTML = `<p style="font-size:13.5px;color:var(--muted);line-height:1.7;">Your bag is currently empty. Explore the <a href="collection.html" style="text-decoration:underline;color:var(--burgundy);">Banarasi Saree Catalogue</a> or runway edit to add a weave.</p>`;
      } else {
        bodyEl.innerHTML = state.bag.map((item, idx) => `
          <div class="drawer-item">
            <div style="flex:1;min-width:0;">
              <a href="${productHref(item.id)}" class="drawer-item-title">${item.name}</a>
              <div class="drawer-item-sub">${item.kick || 'OLVANE'} · ${fmtINR(item.price)}</div>
              <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
                <div class="qty-box">
                  <button type="button" data-qty-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-qty-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="drawer-btn" data-remove-bag="${idx}">Remove</button>
              </div>
            </div>
            <div style="font-size:13px;font-weight:500;">${fmtINR(item.price * item.qty)}</div>
          </div>
        `).join('');
        footEl.innerHTML = `
          <div>
            <div style="font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);">Subtotal</div>
            <div style="font-size:16px;font-weight:500;">${fmtINR(subtotal())}</div>
          </div>
          <a href="checkout.html" class="lux-btn primary" id="checkoutBtn">PROCEED TO CHECKOUT</a>
        `;
      }
    } else if (mode === 'saved') {
      const cat = window.OLVANE_DATA ? window.OLVANE_DATA.getCatalogue() : [];
      const items = cat.filter(x => isSaved(x.id));
      titleEl.textContent = `WISHLIST (${items.length})`;
      if (!items.length) {
        bodyEl.innerHTML = `<p style="font-size:13.5px;color:var(--muted);line-height:1.7;">No saved weaves yet. Tap the heart icon on any saree or companion piece to keep it here.</p>`;
      } else {
        bodyEl.innerHTML = items.map(item => `
          <div class="drawer-item">
            <div>
              <a href="${productHref(item.id)}" class="drawer-item-title">${item.name}</a>
              <div class="drawer-item-sub">${item.weave} · ${fmtINR(item.price)}</div>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="drawer-btn" data-add-saved="${item.id}">+ Bag</button>
              <button type="button" class="drawer-btn" data-rem-saved="${item.id}">Remove</button>
            </div>
          </div>
        `).join('');
      }
    } else if (mode === 'search') {
      titleEl.textContent = 'SEARCH OLVANE CATALOGUE';
      bodyEl.innerHTML = `
        <input type="search" class="search-input" id="searchInput" placeholder="Search Katan, Jangla, Tissue, Organza, Meenakari..." />
        <div id="searchResults"></div>
      `;
      const input = document.getElementById('searchInput');
      const resEl = document.getElementById('searchResults');
      const cat = window.OLVANE_DATA ? window.OLVANE_DATA.getCatalogue() : [];
      function drawResults(q) {
        const term = q.trim().toLowerCase();
        const hits = cat.filter(x => !term || x.name.toLowerCase().includes(term) || x.weave.toLowerCase().includes(term) || x.description.toLowerCase().includes(term));
        resEl.innerHTML = hits.map(item => `
          <div class="drawer-item">
            <div>
              <a href="${productHref(item.id)}" class="drawer-item-title">${item.name}</a>
              <div class="drawer-item-sub">${item.weave} · ${fmtINR(item.price)}</div>
            </div>
            <a href="${productHref(item.id)}" class="drawer-btn">View</a>
          </div>
        `).join('') || '<p style="font-size:12.5px;color:var(--muted);">No matching weaves found.</p>';
      }
      drawResults('');
      input?.addEventListener('input', () => drawResults(input.value));
      setTimeout(() => input?.focus(), 60);
    } else if (mode === 'signin') {
      titleEl.textContent = 'CLIENT ACCESS';
      if (state.userEmail) {
        bodyEl.innerHTML = `
          <p style="font-size:13.5px;color:var(--muted);line-height:1.7;">Signed in locally as <strong style="color:var(--charcoal);">${state.userEmail}</strong>. Your shopping bag and wishlist are saved on this browser.</p>
          <p style="font-size:12px;color:var(--muted);margin-top:8px;">Note: Server-side account sync requires backend authentication setup.</p>
          <button type="button" class="lux-btn" style="width:100%;margin-top:16px;" id="signoutBtn">Sign Out</button>
        `;
      } else {
        bodyEl.innerHTML = `
          <p style="font-size:13.5px;color:var(--muted);line-height:1.7;">Enter your email to save your local atelier session alongside your shopping bag and wishlist.</p>
          <input type="email" class="search-input" id="signinEmail" placeholder="Email address" />
          <button type="button" class="lux-btn primary" style="width:100%;" id="signinSubmit">Continue</button>
        `;
      }
    }
  }

  let modalProduct = null;
  let modalPose = 'garment360';
  let qvRaf = null;
  const qvOrbit = {
    yaw: 0, pitch: 0, roll: 0, zoom: 1, panX: 0, panY: 0,
    tYaw: 0, tPitch: 0, tRoll: 0, tZoom: 1, tPanX: 0, tPanY: 0,
    autoSpin: false
  };

  function wrap360(deg) { return ((deg % 360) + 360) % 360; }
  function wrap180(deg) {
    let d = ((deg + 180) % 360 + 360) % 360 - 180;
    return d;
  }

  function computeOrbitFaces(yawDeg, has3Angles) {
    if (!has3Angles) {
      const a = wrap180(yawDeg);
      const clamped = Math.max(-52, Math.min(52, a));
      return {
        front: { op: 1, rotY: clamped, mirror: false },
        sideR: { op: 0, rotY: 0, mirror: false },
        back:  { op: 0, rotY: 0, mirror: false },
        sideL: { op: 0, rotY: 0, mirror: true }
      };
    }
    const y = wrap360(yawDeg);
    // Nearest face only, full opacity. A short 12-degree crossfade runs
    // around each midpoint (45/135/225/315) so two faces never sit at
    // half opacity together and ghost over each other.
    const centers = [0, 90, 180, 270];
    const names = ['front', 'sideR', 'back', 'sideL'];
    const mirrors = [false, false, false, true];
    const out = {};
    names.forEach((n, i) => { out[n] = { op: 0, rotY: 0, mirror: mirrors[i] }; });
    const idx = Math.floor(((y + 45) % 360) / 90) % 4;
    const d = wrap180(y - centers[idx]);
    const ad = Math.abs(d);
    if (ad <= 39) {
      out[names[idx]] = { op: 1, rotY: d * 0.56, mirror: mirrors[idx] };
    } else {
      const nIdx = (idx + (d > 0 ? 1 : 3)) % 4;
      const nd = wrap180(y - centers[nIdx]);
      let t = (ad - 39) / 12;              // 0 at 39deg, 0.5 at midpoint
      t = t * t * (3 - 2 * t);             // smoothstep
      out[names[idx]] = { op: 1 - t, rotY: d * 0.56, mirror: mirrors[idx] };
      out[names[nIdx]] = { op: t, rotY: nd * 0.56, mirror: mirrors[nIdx] };
    }
    return out;
  }

  const CHAR_LOOK_LIST = [
    { idx: 0, id: 'crimson-katan', label: '01 Crimson' },
    { idx: 1, id: 'emerald-jangla', label: '02 Emerald' },
    { idx: 2, id: 'ivory-tissue', label: '03 Ivory' },
    { idx: 3, id: 'peacock-meenakari', label: '04 Peacock' },
    { idx: 4, id: 'marigold-organza', label: '05 Marigold' },
    { idx: 5, id: 'plum-brocade', label: '06 Plum' }
  ];

  function renderQuickView() {
    const stage = document.getElementById('garmentModalStage');
    const info = document.getElementById('garmentModalInfo');
    if (!stage || !info || !modalProduct) return;

    const has3Angles = Boolean(modalProduct.front && modalProduct.back && modalProduct.side);
    const hasModel = Boolean(modalProduct.charSrc || modalProduct.modelBox);
    const hasFolded = Boolean(modalProduct.sheetBox);
    if (modalPose === 'drape3d') modalPose = hasModel ? 'model' : (has3Angles ? 'garment360' : 'folded');
    if (modalPose === 'model' && !hasModel) {
      modalPose = has3Angles ? 'garment360' : (hasFolded ? 'folded' : 'garment360');
    } else if (modalPose === 'garment360' && !modalProduct.front) {
      modalPose = hasFolded ? 'folded' : (hasModel ? 'model' : 'garment360');
    }

    const isModelPose = modalPose === 'model' && hasModel;
    const hasCharAngles = Boolean(modalProduct.charSrc && modalProduct.charSideSrc && modalProduct.charBackSrc);
    const modelOrbit = isModelPose && hasCharAngles;
    const threeActive = has3Angles && modalPose === 'garment360';
    const orbitActive = threeActive || modelOrbit;

    let facesHtml = '';
    if (modelOrbit) {
      facesHtml = `
        <div class="orbit-face" data-of="front"><img src="${modalProduct.charSrc}" alt="${modalProduct.name} character front" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="sideR" style="opacity:0;"><img src="${modalProduct.charSideSrc}" alt="${modalProduct.name} character right side" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="back" style="opacity:0;"><img src="${modalProduct.charBackSrc}" alt="${modalProduct.name} character back pallu" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="sideL" style="opacity:0;"><img src="${modalProduct.charSideSrc}" alt="${modalProduct.name} character left side" style="transform:scaleX(-1);" decoding="sync" draggable="false" /></div>
      `;
    } else if (isModelPose) {
      const charImgHtml = modalProduct.charSrc
        ? `<img src="${modalProduct.charSrc}" alt="${modalProduct.name} draped character" decoding="sync" draggable="false" />`
        : cropSvg(window.OLVANE_DATA.SHEETS.models, modalProduct.modelBox, modalProduct.name + ' draped character');
      facesHtml = `<div class="orbit-face" data-of="front">${charImgHtml}</div>`;
    } else if (threeActive) {
      facesHtml = `
        <div class="orbit-face" data-of="front"><img src="${modalProduct.front}" alt="${modalProduct.name} front" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="sideR" style="opacity:0;"><img src="${modalProduct.side}" alt="${modalProduct.name} right side" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="back" style="opacity:0;"><img src="${modalProduct.back}" alt="${modalProduct.name} back pallu" decoding="sync" draggable="false" /></div>
        <div class="orbit-face" data-of="sideL" style="opacity:0;"><img src="${modalProduct.side}" alt="${modalProduct.name} left side" style="transform:scaleX(-1);" decoding="sync" draggable="false" /></div>
      `;
    } else if (hasFolded && window.OLVANE_DATA) {
      facesHtml = `<div class="orbit-face" data-of="front">${cropSvg(window.OLVANE_DATA.SHEETS.pieces, modalProduct.sheetBox, modalProduct.name + ' folded weave')}</div>`;
    } else {
      facesHtml = `<div class="orbit-face" data-of="front">${renderMediaMarkup(modalProduct, 'front')}</div>`;
    }

    const charSwitcherHtml = hasModel ? `
      <div class="orbit-char-bar" aria-label="Switch Character">
        ${CHAR_LOOK_LIST.map(c => `<button type="button" class="orbit-chip ${modalProduct.id === c.id ? 'on' : ''}" data-qv-char="${c.id}" data-qv-look="${c.idx}">${c.label}</button>`).join('')}
      </div>
    ` : '';

    stage.innerHTML = `
      <div class="orbit-stage-top">
        <span class="orbit-telemetry" id="qvTelemetry">YAW 0° · CROSSHAIR OR TOUCH DRAG</span>
        <button type="button" class="orbit-stage-close" id="closeGarmentModalTop" aria-label="Close 360 Studio">×</button>
      </div>
      ${charSwitcherHtml}
      <div class="orbit-viewport" id="qvOrbitViewport">
        <div class="orbit-crosshair" id="qvCrosshair" aria-hidden="true">
          <span class="orbit-crosshair-h" id="qvCrossH"></span>
          <span class="orbit-crosshair-v" id="qvCrossV"></span>
          <span class="orbit-crosshair-dot" id="qvCrossDot"></span>
        </div>
        <div class="orbit-rig" id="qvOrbitRig">${facesHtml}</div>
        <div class="orbit-sheen" id="qvOrbitSheen" aria-hidden="true"></div>
      </div>
      <div class="orbit-bar">
        <button type="button" class="orbit-chip" data-qv-angle="front">Front 0°</button>
        ${orbitActive ? `
          <button type="button" class="orbit-chip" data-qv-angle="sideR">Side 90°</button>
          <button type="button" class="orbit-chip" data-qv-angle="back">Back 180°</button>
          <button type="button" class="orbit-chip" data-qv-angle="sideL">Left 270°</button>
        ` : `
          <button type="button" class="orbit-chip" data-qv-angle="left45">Left -32°</button>
          <button type="button" class="orbit-chip" data-qv-angle="right45">Right +32°</button>
        `}
        <button type="button" class="orbit-chip" data-qv-angle="tircha">Tircha</button>
        ${isModelPose ? `
          <button type="button" class="orbit-chip" data-qv-angle="focusFace">Face &amp; Zari</button>
          <button type="button" class="orbit-chip" data-qv-angle="focusPleats">Pleats Zoom</button>
        ` : ''}
        <button type="button" class="orbit-chip ${qvOrbit.autoSpin ? 'on' : ''}" id="qvSpinBtn">Auto Orbit</button>
        <button type="button" class="orbit-chip" data-qv-angle="reset">Reset</button>
      </div>
    `;

    const poseTabs = [];
    if (hasModel) poseTabs.push(`<button type="button" class="orbit-chip ${modalPose === 'model' ? 'on' : ''}" data-qv-pose="model">${hasCharAngles ? '360° Character' : 'Character Look'}</button>`);
    if (modalProduct.front) poseTabs.push(`<button type="button" class="orbit-chip ${modalPose === 'garment360' ? 'on' : ''}" data-qv-pose="garment360">360° Saree Hanger</button>`);
    if (hasFolded) poseTabs.push(`<button type="button" class="orbit-chip ${modalPose === 'folded' ? 'on' : ''}" data-qv-pose="folded">Folded Zari</button>`);

    info.innerHTML = `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
          <p class="lux-eyebrow" style="margin:0;">${modalProduct.weave}</p>
          <button type="button" class="drawer-close" id="closeGarmentModal">CLOSE</button>
        </div>
        <h3 class="lux-heading" style="font-size:28px;margin-top:8px;">${modalProduct.name}</h3>
        <div style="font-size:16px;font-weight:500;color:var(--burgundy);margin-top:8px;">${fmtINR(modalProduct.price)}</div>
        ${poseTabs.length > 1 ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">${poseTabs.join('')}</div>` : ''}
        <p style="font-size:13px;line-height:1.65;color:var(--muted);margin-top:12px;">${modalProduct.description}</p>
        ${modelOrbit ? '<p style="font-size:11px;line-height:1.5;color:var(--muted);margin-top:6px;">Drag to rotate the character a full 360° — front, side and back pallu views of the same draped look.</p>' : (isModelPose ? '<p style="font-size:11px;line-height:1.5;color:var(--muted);margin-top:6px;">Real studio front portrait only (no hanger swap).</p>' : '')}
        <div class="orbit-sliders">
          <label class="orbit-slider-item">
            <span>Vertical Tilt (Look Angle)</span>
            <input type="range" id="qvPitchSlider" min="-24" max="24" step="1" value="${Math.round(qvOrbit.tPitch)}" />
          </label>
          <label class="orbit-slider-item">
            <span>Tircha Tilt</span>
            <input type="range" id="qvRollSlider" min="-24" max="24" step="1" value="${Math.round(qvOrbit.tRoll)}" />
          </label>
          <label class="orbit-slider-item">
            <span>Zoom (Detail)</span>
            <input type="range" id="qvZoomSlider" min="1" max="3" step="0.05" value="${qvOrbit.tZoom.toFixed(2)}" />
          </label>
        </div>
        <ul class="garment-modal-facts">${(modalProduct.details || []).map(d => `<li>· ${d}</li>`).join('')}</ul>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:18px;">
        <button type="button" class="lux-btn primary" style="flex:1;" id="qvAddBtn">Add to Bag</button>
        <a href="${productHref(modalProduct.id)}" class="lux-btn" style="flex:1;">Full Details</a>
      </div>
    `;

    const vp = document.getElementById('qvOrbitViewport');
    const rig = document.getElementById('qvOrbitRig');
    const sheenEl = document.getElementById('qvOrbitSheen');
    const telEl = document.getElementById('qvTelemetry');
    const crossEl = document.getElementById('qvCrosshair');
    const crossH = document.getElementById('qvCrossH');
    const crossV = document.getElementById('qvCrossV');
    const crossDot = document.getElementById('qvCrossDot');
    const pitchSlider = document.getElementById('qvPitchSlider');
    const rollSlider = document.getElementById('qvRollSlider');
    const zoomSlider = document.getElementById('qvZoomSlider');
    const fFront = rig?.querySelector('[data-of="front"]');
    const fSideR = rig?.querySelector('[data-of="sideR"]');
    const fBack = rig?.querySelector('[data-of="back"]');
    const fSideL = rig?.querySelector('[data-of="sideL"]');

    function updateCrosshair(clientX, clientY) {
      if (!vp || !crossEl) return;
      const r = vp.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, clientX - r.left));
      const y = Math.max(0, Math.min(r.height, clientY - r.top));
      if (crossH) crossH.style.top = y.toFixed(1) + 'px';
      if (crossV) crossV.style.left = x.toFixed(1) + 'px';
      if (crossDot) {
        crossDot.style.left = x.toFixed(1) + 'px';
        crossDot.style.top = y.toFixed(1) + 'px';
      }
      crossEl.classList.add('on');
    }

    const activePtrs = new Map();
    let pinchStartDist = 0;
    let pinchStartZoom = 1;
    let lastTapAt = 0;

    vp?.addEventListener('pointerdown', (e) => {
      activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      updateCrosshair(e.clientX, e.clientY);
      qvOrbit.autoSpin = false;
      document.getElementById('qvSpinBtn')?.classList.remove('on');
      vp.classList.add('grabbing');
      try { vp.setPointerCapture(e.pointerId); } catch (_) {}
      if (activePtrs.size === 2) {
        const pts = Array.from(activePtrs.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        pinchStartZoom = qvOrbit.tZoom;
      } else if (activePtrs.size === 1) {
        const now = performance.now();
        if (now - lastTapAt < 280) {
          qvOrbit.tZoom = qvOrbit.tZoom > 1.35 ? 1 : 1.9;
          if (qvOrbit.tZoom === 1) { qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; }
          if (zoomSlider) zoomSlider.value = qvOrbit.tZoom.toFixed(2);
          lastTapAt = 0;
        } else {
          lastTapAt = now;
        }
      }
    });
    vp?.addEventListener('pointermove', (e) => {
      updateCrosshair(e.clientX, e.clientY);
      const prev = activePtrs.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePtrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (activePtrs.size === 2) {
        const pts = Array.from(activePtrs.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinchStartDist > 10) {
          qvOrbit.tZoom = Math.max(1, Math.min(3, pinchStartZoom * (dist / pinchStartDist)));
          if (zoomSlider) zoomSlider.value = qvOrbit.tZoom.toFixed(2);
        }
        return;
      }
      if (e.altKey) {
        qvOrbit.tPanX = Math.max(-160, Math.min(160, qvOrbit.tPanX + dx));
        qvOrbit.tPanY = Math.max(-160, Math.min(160, qvOrbit.tPanY + dy));
      } else if (e.shiftKey) {
        qvOrbit.tRoll = Math.max(-24, Math.min(24, wrap180(qvOrbit.tRoll + dx * 0.4)));
        qvOrbit.tPitch = Math.max(-24, Math.min(24, wrap180(qvOrbit.tPitch - dy * 0.35)));
      } else {
        qvOrbit.tYaw = orbitActive
          ? (qvOrbit.tYaw + dx * 0.9)
          : Math.max(-36, Math.min(36, wrap180(qvOrbit.tYaw + dx * 0.45)));
        qvOrbit.tPitch = Math.max(-24, Math.min(24, wrap180(qvOrbit.tPitch - dy * 0.35)));
      }
      if (pitchSlider) pitchSlider.value = String(Math.round(wrap180(qvOrbit.tPitch)));
      if (rollSlider) rollSlider.value = String(Math.round(wrap180(qvOrbit.tRoll)));
    });
    function stopOrbDrag(e) {
      activePtrs.delete(e.pointerId);
      if (activePtrs.size < 2) pinchStartDist = 0;
      if (activePtrs.size === 0) {
        vp.classList.remove('grabbing');
        if (e.pointerType !== 'mouse') crossEl?.classList.remove('on');
      }
      if (vp.hasPointerCapture(e.pointerId)) {
        try { vp.releasePointerCapture(e.pointerId); } catch (_) {}
      }
    }
    vp?.addEventListener('pointerup', stopOrbDrag);
    vp?.addEventListener('pointercancel', stopOrbDrag);
    vp?.addEventListener('pointerleave', () => { if (activePtrs.size === 0) crossEl?.classList.remove('on'); });
    vp?.addEventListener('wheel', (e) => {
      e.preventDefault();
      qvOrbit.tZoom = Math.max(1, Math.min(3, qvOrbit.tZoom - e.deltaY * 0.0014));
      if (zoomSlider) zoomSlider.value = qvOrbit.tZoom.toFixed(2);
    }, { passive: false });

    pitchSlider?.addEventListener('input', () => { qvOrbit.tPitch = Number(pitchSlider.value); });
    rollSlider?.addEventListener('input', () => { qvOrbit.tRoll = Number(rollSlider.value); });
    zoomSlider?.addEventListener('input', () => { qvOrbit.tZoom = Number(zoomSlider.value); });

    stage.querySelectorAll('[data-qv-char]').forEach(btn => {
      btn.addEventListener('click', () => {
        const nextId = btn.dataset.qvChar;
        const lookIdx = Number(btn.dataset.qvLook);
        if (typeof window.__olvaneJumpLook === 'function' && Number.isFinite(lookIdx)) {
          window.__olvaneJumpLook(lookIdx, false);
        }
        const nextProd = resolveProduct(nextId);
        if (nextProd) {
          modalProduct = nextProd;
          renderQuickView();
        }
      });
    });

    stage.querySelectorAll('[data-qv-angle]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.qvAngle;
        qvOrbit.autoSpin = false;
        document.getElementById('qvSpinBtn')?.classList.remove('on');
        if (mode === 'front') { qvOrbit.tYaw = 0; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; qvOrbit.tZoom = 1; }
        else if (mode === 'right45') { qvOrbit.tYaw = 32; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; }
        else if (mode === 'left45') { qvOrbit.tYaw = -32; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; }
        else if (mode === 'sideR') { qvOrbit.tYaw = 90; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; }
        else if (mode === 'back') { qvOrbit.tYaw = 180; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; }
        else if (mode === 'sideL') { qvOrbit.tYaw = 270; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; }
        else if (mode === 'low') { qvOrbit.tPitch = 22; qvOrbit.tYaw = 18; qvOrbit.tRoll = 0; qvOrbit.tZoom = 1.08; }
        else if (mode === 'tircha') { qvOrbit.tYaw = 28; qvOrbit.tPitch = 12; qvOrbit.tRoll = -10; qvOrbit.tZoom = 1.08; }
        else if (mode === 'top') { qvOrbit.tPitch = -22; qvOrbit.tYaw = 14; qvOrbit.tRoll = 0; qvOrbit.tZoom = 1.08; }
        else if (mode === 'focusFace') { qvOrbit.tYaw = 0; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tZoom = 2.05; qvOrbit.tPanX = 0; qvOrbit.tPanY = 135; }
        else if (mode === 'focusPallu') { qvOrbit.tYaw = 180; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tZoom = 1.75; qvOrbit.tPanX = 0; qvOrbit.tPanY = -10; }
        else if (mode === 'focusPleats') { qvOrbit.tYaw = 16; qvOrbit.tPitch = 14; qvOrbit.tRoll = 0; qvOrbit.tZoom = 2.0; qvOrbit.tPanX = 0; qvOrbit.tPanY = -135; }
        else if (mode === 'reset') { qvOrbit.tYaw = 0; qvOrbit.tPitch = 0; qvOrbit.tRoll = 0; qvOrbit.tZoom = 1; qvOrbit.tPanX = 0; qvOrbit.tPanY = 0; }
        if (pitchSlider) pitchSlider.value = String(Math.round(wrap180(qvOrbit.tPitch)));
        if (rollSlider) rollSlider.value = String(Math.round(wrap180(qvOrbit.tRoll)));
        if (zoomSlider) zoomSlider.value = qvOrbit.tZoom.toFixed(2);
      });
    });

    document.getElementById('qvSpinBtn')?.addEventListener('click', (e) => {
      qvOrbit.autoSpin = !qvOrbit.autoSpin;
      e.currentTarget.classList.toggle('on', qvOrbit.autoSpin);
    });

    info.querySelectorAll('[data-qv-pose]').forEach(btn => {
      btn.addEventListener('click', () => {
        modalPose = btn.dataset.qvPose;
        renderQuickView();
      });
    });

    document.getElementById('qvAddBtn')?.addEventListener('click', () => {
      addToBag(modalProduct.id, 1);
      closeQuickView();
    });

    if (qvRaf) cancelAnimationFrame(qvRaf);
    let lastT = performance.now();
    function tickOrbit(now) {
      if (!document.getElementById('garmentModalBackdrop')?.classList.contains('open')) {
        qvRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.004, (now - lastT) / 1000));
      lastT = now;
      const isDragging = activePtrs.size > 0;
      if (qvOrbit.autoSpin && !isDragging) {
        if (orbitActive) qvOrbit.tYaw += dt * 42;
        else qvOrbit.tYaw = Math.sin(now * 0.0012) * 30;
      }
      const k = 1 - Math.exp(-dt * 10);
      qvOrbit.yaw += (qvOrbit.tYaw - qvOrbit.yaw) * k;
      qvOrbit.pitch += (qvOrbit.tPitch - qvOrbit.pitch) * k;
      qvOrbit.roll += (qvOrbit.tRoll - qvOrbit.roll) * k;
      qvOrbit.zoom += (qvOrbit.tZoom - qvOrbit.zoom) * k;
      qvOrbit.panX += (qvOrbit.tPanX - qvOrbit.panX) * k;
      qvOrbit.panY += (qvOrbit.tPanY - qvOrbit.panY) * k;

      if (rig) {
        const atRest = Math.abs(wrap180(qvOrbit.yaw)) < 0.08
          && Math.abs(qvOrbit.pitch) < 0.08
          && Math.abs(qvOrbit.roll) < 0.08
          && Math.abs(qvOrbit.zoom - 1) < 0.008
          && Math.abs(qvOrbit.panX) < 0.4
          && Math.abs(qvOrbit.panY) < 0.4;

        const faces = computeOrbitFaces(qvOrbit.yaw, orbitActive);
        if (fFront) { fFront.style.opacity = faces.front.op.toFixed(3); fFront.style.transform = atRest ? 'none' : `rotateY(${faces.front.rotY.toFixed(2)}deg)`; }
        if (fSideR) { fSideR.style.opacity = faces.sideR.op.toFixed(3); fSideR.style.transform = `rotateY(${faces.sideR.rotY.toFixed(2)}deg)`; }
        if (fBack)  { fBack.style.opacity = faces.back.op.toFixed(3);  fBack.style.transform = `rotateY(${faces.back.rotY.toFixed(2)}deg)`; }
        if (fSideL) { fSideL.style.opacity = faces.sideL.op.toFixed(3); fSideL.style.transform = `rotateY(${faces.sideL.rotY.toFixed(2)}deg)`; }
        rig.style.transform = atRest
          ? 'none'
          : `translate3d(${qvOrbit.panX.toFixed(1)}px, ${qvOrbit.panY.toFixed(1)}px, 0) rotateX(${qvOrbit.pitch.toFixed(2)}deg) rotateZ(${qvOrbit.roll.toFixed(2)}deg) scale(${qvOrbit.zoom.toFixed(3)})`;
      }
      if (sheenEl) {
        const sx = Math.sin(qvOrbit.yaw * Math.PI / 180) * 18;
        const sy = -Math.sin(qvOrbit.pitch * Math.PI / 180) * 18;
        sheenEl.style.transform = `translate3d(${sx.toFixed(1)}%, ${sy.toFixed(1)}%, 0)`;
      }
      if (telEl) {
        const deg = Math.round(wrap360(qvOrbit.yaw));
        const pDeg = Math.round(wrap180(qvOrbit.pitch));
        const rDeg = Math.round(wrap180(qvOrbit.roll));
        telEl.textContent = `YAW ${deg}° · PITCH ${pDeg >= 0 ? '+' : ''}${pDeg}° · TILT ${rDeg}° · ${qvOrbit.zoom.toFixed(1)}×`;
      }
      qvRaf = requestAnimationFrame(tickOrbit);
    }
    qvRaf = requestAnimationFrame(tickOrbit);
  }

  function openQuickView(id, initialAngle) {
    ensureOverlays();
    modalProduct = resolveProduct(id);
    modalPose = initialAngle?.pose || 'garment360';
    qvOrbit.yaw = initialAngle?.yaw ?? 0;
    qvOrbit.tYaw = initialAngle?.yaw ?? 0;
    qvOrbit.pitch = initialAngle?.pitch ?? 0;
    qvOrbit.tPitch = initialAngle?.pitch ?? 0;
    qvOrbit.roll = initialAngle?.roll ?? 0;
    qvOrbit.tRoll = initialAngle?.roll ?? 0;
    qvOrbit.zoom = initialAngle?.zoom ?? 1;
    qvOrbit.tZoom = initialAngle?.zoom ?? 1;
    qvOrbit.panX = qvOrbit.tPanX = 0;
    qvOrbit.panY = qvOrbit.tPanY = 0;
    qvOrbit.autoSpin = Boolean(initialAngle?.autoSpin);
    if (!modalProduct) return;
    renderQuickView();
    const bd = document.getElementById('garmentModalBackdrop');
    bd?.classList.add('open');
    bd?.setAttribute('aria-hidden', 'false');
  }

  function closeQuickView() {
    if (qvRaf) { cancelAnimationFrame(qvRaf); qvRaf = null; }
    qvOrbit.autoSpin = false;
    const bd = document.getElementById('garmentModalBackdrop');
    bd?.classList.remove('open');
    bd?.setAttribute('aria-hidden', 'true');
  }

  function renderSharedChrome(activeNav) {
    const topSlot = document.getElementById('olvaneChromeTop');
    if (topSlot) {
      topSlot.innerHTML = `
        <div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>
        <div class="lux-topbar" id="topAnnouncement">
          <span><b>VARANASI HANDLOOM</b> · COMPLIMENTARY INSURED SHIPPING ACROSS INDIA · GI-CERTIFIED PURE ZARI</span>
          <a href="collection.html" class="lux-topbar-link">Explore Catalogue →</a>
          <button type="button" class="lux-topbar-close" id="topbarCloseBtn" aria-label="Dismiss announcement">×</button>
        </div>
        <header class="lux-header">
          <button type="button" class="lux-menu-btn" id="mobileMenuBtn" aria-label="Open menu">
            <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16" stroke-linecap="round"/></svg>
          </button>
          <nav class="lux-nav" aria-label="Primary Navigation">
            <a href="index.html" class="${activeNav === 'home' ? 'is-active' : ''}">Home</a>
            <a href="collection.html" class="${activeNav === 'collection' ? 'is-active' : ''}">Collection</a>
            <a href="atelier.html" class="${activeNav === 'atelier' ? 'is-active' : ''}">Atelier</a>
            <a href="journal.html" class="${activeNav === 'journal' ? 'is-active' : ''}">Journal</a>
            <a href="contact.html" class="${activeNav === 'contact' ? 'is-active' : ''}">Contact</a>
          </nav>
          <a href="index.html" class="lux-brand">OLVANE</a>
          <div class="lux-actions">
            <button type="button" class="lux-icon-btn" id="signinBtn"><span class="lux-icon-label">Sign in</span></button>
            <button type="button" class="lux-icon-btn" id="searchBtn" aria-label="Search">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5" stroke-linecap="round"/></svg>
            </button>
            <button type="button" class="lux-icon-btn" id="savedBtn" aria-label="Wishlist">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path id="headerHeartPath" d="M12 20.4l-1.2-1.1C6.2 15.1 3.5 12.6 3.5 9.4A4.6 4.6 0 018.1 4.8c1.6 0 3.1.8 3.9 2 .8-1.2 2.3-2 3.9-2a4.6 4.6 0 014.6 4.6c0 3.2-2.7 5.7-7.3 9.9L12 20.4z"/></svg>
            </button>
            <button type="button" class="lux-bag-pill" id="bagBtn"><span id="bagLabel">BAG (0)</span></button>
          </div>
        </header>
        <div class="lux-mobile-nav" id="mobileNavDrawer" aria-hidden="true">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="lux-brand" style="color:var(--gold-light);padding-left:0;">OLVANE</span>
              <button type="button" class="drawer-close" style="color:var(--ivory);border-color:rgba(223,196,139,.4);" id="mobileMenuClose">CLOSE</button>
            </div>
            <div class="lux-mobile-links">
              <a href="index.html">Home &amp; Runway</a>
              <a href="collection.html">Banarasi Collection</a>
              <a href="atelier.html">Varanasi Atelier</a>
              <a href="journal.html">Kashi Weaves Journal</a>
              <a href="contact.html">Contact Atelier</a>
              <a href="checkout.html">Shopping Bag &amp; Checkout</a>
            </div>
          </div>
          <div style="font-size:10px;letter-spacing:.18em;text-transform:uppercase;color:rgba(250,247,242,.6);">Varanasi · Pure Mulberry Silk &amp; Zari</div>
        </div>
      `;
    }

    const footSlot = document.getElementById('olvaneChromeFooter');
    if (footSlot) {
      footSlot.innerHTML = `
        <footer class="lux-footer" id="siteFooter">
          <div class="lux-footer-grid">
            <div>
              <div class="lux-footer-brand">OLVANE</div>
              <p class="lux-lead" style="color:rgba(250,247,242,.74);font-size:13px;max-width:340px;">Handwoven Banarasi silk sarees crafted in small numbered runs by master karigars in Varanasi—pure mulberry Katan, Kora organza, and antique tested zari.</p>
              <div style="margin-top:14px;display:inline-block;padding:6px 12px;border:1px solid rgba(200,162,90,.42);font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--gold-light);">GI-Certified · Varanasi Handloom</div>
            </div>
            <div>
              <h3>Banarasi Collection</h3>
              <ul class="lux-footer-links">
                <li><a href="collection.html?weave=Katan%20Silk">Katan Mulberry Silk</a></li>
                <li><a href="collection.html?weave=Jangla%20%26%20Brocade">Jangla &amp; Brocade</a></li>
                <li><a href="collection.html?weave=Tissue%20Silk">Spun-Gold Tissue</a></li>
                <li><a href="collection.html?weave=Kora%20Organza">Kora Silk Organza</a></li>
                <li><a href="collection.html?weave=Meenakari">Peacock Meenakari</a></li>
              </ul>
            </div>
            <div>
              <h3>Atelier &amp; Policies</h3>
              <ul class="lux-footer-links">
                <li><a href="atelier.html">Varanasi Atelier</a></li>
                <li><a href="journal.html">Kashi Weaves Journal</a></li>
                <li><a href="contact.html">Contact &amp; Inquiries</a></li>
                <li><a href="shipping.html">Shipping Policy</a></li>
                <li><a href="returns.html">Return &amp; Exchange</a></li>
                <li><a href="privacy.html">Privacy Policy</a></li>
                <li><a href="terms.html">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h3>Private Dispatch</h3>
              <p style="font-size:12.5px;line-height:1.65;color:rgba(250,247,242,.74);margin:0 0 12px;">Receive atelier notes on bridal Banarasi edits and newly loomed weaves.</p>
              <form id="newsletterForm" style="display:flex;gap:8px;">
                <label for="newsletterEmail" class="sr-only">Email address</label>
                <input type="email" id="newsletterEmail" placeholder="Your email address" required style="flex:1;padding:10px 12px;background:rgba(250,247,242,.08);border:1px solid rgba(200,162,90,.35);color:var(--ivory);font-size:12.5px;" />
                <button type="submit" class="lux-btn gold" style="padding:10px 16px;">JOIN</button>
              </form>
            </div>
          </div>
          <div class="lux-footer-bottom">
            <span>© 2026 OLVANE ATELIER · VARANASI, UTTAR PRADESH</span>
            <span>PURE MULBERRY SILK · HANDWOVEN IN KASHI</span>
            <button type="button" id="backToTopBtn" style="color:var(--gold-light);letter-spacing:.16em;text-transform:uppercase;font-size:10px;">Back to Top ↑</button>
          </div>
        </footer>
      `;
    }

    ensureOverlays();

    document.getElementById('topbarCloseBtn')?.addEventListener('click', () => {
      const tb = document.getElementById('topAnnouncement');
      if (tb) tb.style.display = 'none';
    });
    document.getElementById('bagBtn')?.addEventListener('click', () => openDrawer('bag'));
    document.getElementById('savedBtn')?.addEventListener('click', () => openDrawer('saved'));
    document.getElementById('searchBtn')?.addEventListener('click', () => openDrawer('search'));
    document.getElementById('signinBtn')?.addEventListener('click', () => openDrawer('signin'));
    document.getElementById('backToTopBtn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    const mDrawer = document.getElementById('mobileNavDrawer');
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
      mDrawer?.classList.add('open');
      mDrawer?.setAttribute('aria-hidden', 'false');
    });
    document.getElementById('mobileMenuClose')?.addEventListener('click', () => {
      mDrawer?.classList.remove('open');
      mDrawer?.setAttribute('aria-hidden', 'true');
    });

    document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = document.getElementById('newsletterEmail');
      const email = (inp?.value || '').trim();
      if (!email) return;
      showToast(`Subscribed ${email} (local preview; connect backend mailer for live dispatch)`);
      if (inp) inp.value = '';
    });

    // Global product card delegation
    document.addEventListener('click', (e) => {
      if (performance.now() < (window.__olvaneSuppressClickUntil || 0)) return;
      const addBtn = e.target.closest('[data-store-add]');
      if (addBtn) { addToBag(addBtn.dataset.storeAdd, 1); return; }
      const favBtn = e.target.closest('[data-fav]');
      if (favBtn && !favBtn.closest('#rail')) { toggleWishlist(favBtn.dataset.fav); return; }
      const qvBtn = e.target.closest('[data-quick-view]');
      if (qvBtn) { openQuickView(qvBtn.dataset.quickView); }
    });

    initScrollPolish();
    syncUI();
  }

  function initScrollPolish() {
    const progEl = document.getElementById('scrollProgress');
    if (progEl && !initScrollPolish._bound) {
      initScrollPolish._bound = true;
      let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
      const update = () => {
        const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        progEl.style.transform = `scaleX(${pct.toFixed(4)})`;
      };
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', () => { measure(); update(); }, { passive: true });
      window.addEventListener('load', () => { measure(); update(); });
      update();
    }

    const reveals = document.querySelectorAll('.reveal-up:not(.in)');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.08 });
      reveals.forEach(el => io.observe(el));
    } else {
      reveals.forEach(el => el.classList.add('in'));
    }
  }

  function renderProductCard(prod) {
    const saved = isSaved(prod.id);
    const hasBack = Boolean(prod.front && prod.back);
    return `
      <article class="lux-card reveal-up">
        <div class="lux-card-media ${hasBack ? 'has-back' : ''}">
          <a href="${productHref(prod.id)}" aria-label="${prod.name}" style="display:block;width:100%;height:100%;">
            ${renderMediaMarkup(prod)}
          </a>
          <button type="button" class="lux-card-fav" data-fav="${prod.id}" aria-pressed="${saved}" aria-label="Save ${prod.name}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.4l-1.2-1.1C6.2 15.1 3.5 12.6 3.5 9.4A4.6 4.6 0 018.1 4.8c1.6 0 3.1.8 3.9 2 .8-1.2 2.3-2 3.9-2a4.6 4.6 0 014.6 4.6c0 3.2-2.7 5.7-7.3 9.9L12 20.4z"/></svg>
          </button>
          <div class="lux-card-quick">
            <button type="button" class="lux-qbtn" data-quick-view="${prod.id}">Quick View</button>
            <button type="button" class="lux-qbtn dark" data-store-add="${prod.id}">+ Bag</button>
          </div>
        </div>
        <div class="lux-card-info">
          <span class="lux-card-kick">${prod.weave}</span>
          <a href="${productHref(prod.id)}" class="lux-card-title">${prod.name}</a>
          <span class="lux-card-price">${fmtINR(prod.price)}</span>
        </div>
      </article>
    `;
  }

  window.OLVANE_STORE = {
    state,
    fmtINR,
    addToBag,
    setQty,
    removeFromBag,
    clearBag,
    toggleWishlist,
    isSaved,
    totalCount,
    subtotal,
    openDrawer,
    closeDrawer,
    openQuickView,
    closeQuickView,
    renderSharedChrome,
    renderMediaMarkup,
    renderProductCard,
    productHref,
    resolveProduct,
    computeOrbitFaces,
    showToast,
    syncUI,
    initScrollPolish
  };
})();
