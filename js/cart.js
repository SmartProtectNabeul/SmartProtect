/* ===================================================
   SMART PROTECT NABEUL — Cart System
   =================================================== */

const Cart = (() => {
  const STORAGE_KEY = 'sp_cart';

  function getItems() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadge();
    renderCartPanel();
  }

  function addItem(product, qty = 1) {
    const items = getItems();
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty = Math.min(existing.qty + qty, 99);
    } else {
      items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image || 'assets/camera_ip.png',
        qty,
      });
    }
    saveItems(items);
    showToast(`✅ ${product.name} ajouté au panier`, 'success');
    openPanel();
  }

  function removeItem(id) {
    saveItems(getItems().filter(i => i.id !== id));
  }

  function updateQty(id, qty) {
    const items = getItems();
    const item = items.find(i => i.id === id);
    if (item) {
      if (qty < 1) {
        removeItem(id);
        return;
      }
      item.qty = Math.min(qty, 99);
      saveItems(items);
    }
  }

  function clearCart() {
    saveItems([]);
  }

  function getTotal() {
    return getItems().reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  function getCount() {
    return getItems().reduce((sum, i) => sum + i.qty, 0);
  }

  /* ─── Badge ─── */
  function updateBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = getCount();
    badges.forEach(b => {
      b.textContent = count;
      b.style.display = count === 0 ? 'none' : 'flex';
    });
  }

  /* ─── Panel Rendering ─── */
  function renderCartPanel() {
    const panel = document.getElementById('cartPanel');
    if (!panel) return;

    const items = getItems();
    const cartItems = panel.querySelector('.cart-items');
    const cartFooter = panel.querySelector('.cart-panel-footer');
    const totalEl = panel.querySelector('.cart-total-amount');

    if (items.length === 0) {
      cartItems.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <h3>Votre panier est vide</h3>
          <p style="color:var(--gray-500);font-size:.85rem">Ajoutez des produits pour commencer</p>
          <a href="produits.html" class="btn btn-primary btn-sm mt-16">Voir les produits</a>
        </div>`;
      if (cartFooter) cartFooter.style.display = 'none';
      return;
    }

    if (cartFooter) cartFooter.style.display = 'block';

    cartItems.innerHTML = items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <img class="cart-item-img" src="${item.image}" alt="${item.name}"
          onerror="this.src='assets/camera_ip.png'">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${(item.price * item.qty).toFixed(2)} DT</div>
          <div class="cart-qty-controls">
            <button class="qty-btn" onclick="Cart.updateQty('${item.id}', ${item.qty - 1})">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="Cart.updateQty('${item.id}', ${item.qty + 1})">+</button>
          </div>
        </div>
        <button class="cart-item-remove" onclick="Cart.removeItem('${item.id}')" title="Supprimer">✕</button>
      </div>
    `).join('');

    if (totalEl) totalEl.textContent = getTotal().toFixed(2) + ' DT';
  }

  /* ─── Panel Open/Close ─── */
  function openPanel() {
    const panel = document.getElementById('cartPanel');
    const overlay = document.getElementById('cartOverlay');
    if (panel) panel.classList.add('open');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closePanel() {
    const panel = document.getElementById('cartPanel');
    const overlay = document.getElementById('cartOverlay');
    if (panel) panel.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  /* ─── Checkout → WhatsApp ─── */
  function checkout(customerName, customerPhone, customerAddress) {
    const items = getItems();
    if (items.length === 0) {
      showToast('Votre panier est vide', 'warning');
      return;
    }

    const itemLines = items.map(i => `• ${i.name} (Quantité: ${i.qty})`).join('\n');
    const total = getTotal().toFixed(2);

    const message = encodeURIComponent(
      `Bonjour Smart Protect,\n\n` +
      `Je souhaite commander :\n\n` +
      `${itemLines}\n\n` +
      `Montant total : ${total} DT\n\n` +
      `Nom : ${customerName || '---'}\n` +
      `Téléphone : ${customerPhone || '---'}\n` +
      `Adresse : ${customerAddress || '---'}\n\n` +
      `Merci de me contacter.`
    );

    const waURL = `https://wa.me/21658885966?text=${message}`;
    window.open(waURL, '_blank');
    clearCart();
    closePanel();
    showToast('✅ Commande envoyée via WhatsApp !', 'success');
  }

  /* ─── Toast ─── */
  function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 3200);
  }

  /* ─── Init ─── */
  function init() {
    updateBadge();
    renderCartPanel();

    /* Cart button toggles */
    document.querySelectorAll('.cart-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const panel = document.getElementById('cartPanel');
        if (panel && panel.classList.contains('open')) {
          closePanel();
        } else {
          openPanel();
        }
      });
    });

    /* Overlay click closes */
    document.getElementById('cartOverlay')?.addEventListener('click', closePanel);
    document.querySelector('.cart-close-btn')?.addEventListener('click', closePanel);

    /* Checkout button */
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
      openCheckoutModal();
    });
  }

  /* ─── Checkout Modal ─── */
  function openCheckoutModal() {
    const items = getItems();
    if (items.length === 0) {
      showToast('Votre panier est vide', 'warning');
      return;
    }

    let modal = document.getElementById('checkoutModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'checkoutModal';
      modal.className = 'checkout-overlay';
      modal.innerHTML = `
        <div class="modal-box" style="max-width:460px">
          <h2 style="font-size:1.3rem;margin-bottom:20px">
            <span style="color:var(--accent-glow)">📦</span> Finaliser la commande
          </h2>
          <div style="background:rgba(37,211,102,.08);border:1px solid rgba(37,211,102,.2);border-radius:12px;padding:14px;margin-bottom:20px;font-size:.85rem;color:var(--gray-300)">
            <strong style="color:#25D366">📲 Via WhatsApp</strong><br>
            Votre commande sera envoyée directement sur WhatsApp au <strong>+216 58 885 966</strong>
          </div>
          <div class="form-group">
            <label class="form-label">Votre nom *</label>
            <input id="co-name" class="form-input" placeholder="Prénom et nom" type="text">
          </div>
          <div class="form-group">
            <label class="form-label">Votre téléphone *</label>
            <input id="co-phone" class="form-input" placeholder="+216 XX XXX XXX" type="tel">
          </div>
          <div class="form-group">
            <label class="form-label">Votre adresse</label>
            <input id="co-address" class="form-input" placeholder="Ville, rue..." type="text">
          </div>
          <div style="display:flex;gap:12px;margin-top:8px">
            <button class="btn btn-outline btn-full" onclick="document.getElementById('checkoutModal').classList.remove('open')">
              Annuler
            </button>
            <button class="btn btn-whatsapp btn-full" onclick="Cart.confirmCheckout()">
              📲 Commander
            </button>
          </div>
        </div>`;
      document.body.appendChild(modal);
      modal.addEventListener('click', e => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }
    setTimeout(() => modal.classList.add('open'), 10);
  }

  function confirmCheckout() {
    const name = document.getElementById('co-name')?.value.trim();
    const phone = document.getElementById('co-phone')?.value.trim();
    const address = document.getElementById('co-address')?.value.trim();
    if (!name || !phone) {
      showToast('Veuillez renseigner votre nom et téléphone', 'warning');
      return;
    }
    document.getElementById('checkoutModal')?.classList.remove('open');
    checkout(name, phone, address);
  }

  return {
    getItems, addItem, removeItem, updateQty, clearCart,
    getTotal, getCount, openPanel, closePanel,
    renderCartPanel, updateBadge, checkout, confirmCheckout,
    showToast, init,
  };
})();

window.Cart = Cart;
