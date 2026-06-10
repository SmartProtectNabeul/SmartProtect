/* ===================================================
   SMART PROTECT NABEUL — Admin Panel JS
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── Sidebar navigation ─── */
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.admin-nav-item').forEach(i => i.classList.remove('active'));
      document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
      item.classList.add('active');
      const section = item.dataset.section;
      document.getElementById('section-' + section)?.classList.add('active');
      loadSection(section);
    });
  });

  /* Load default section */
  loadSection('dashboard');

  function loadSection(section) {
    switch(section) {
      case 'dashboard': loadDashboard(); break;
      case 'products': loadProducts(); break;
      case 'packs': loadPacks(); break;
      case 'promotions': loadPromotions(); break;
    }
  }

  /* ─── Dashboard ─── */
  function loadDashboard() {
    const products = SPStore.getProducts();
    const packs = SPStore.getPacks();
    const promos = SPStore.getPromotions();
    const cartItems = JSON.parse(localStorage.getItem('sp_cart') || '[]');

    document.getElementById('stat-products').textContent = products.length;
    document.getElementById('stat-packs').textContent = packs.length;
    document.getElementById('stat-promos').textContent = promos.length;
    document.getElementById('stat-orders').textContent = cartItems.length;
  }

  /* ─── Products CRUD ─── */
  function loadProducts() {
    const products = SPStore.getProducts();
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    tbody.innerHTML = products.map(p => `
      <tr>
        <td style="font-family:monospace;font-size:.75rem;color:var(--gray-500)">${p.id}</td>
        <td>
          <div style="display:flex;align-items:center;gap:10px">
            <img src="${p.image||'assets/camera_ip.png'}" style="width:36px;height:36px;object-fit:contain;border-radius:6px;background:rgba(10,22,40,.6);padding:2px" onerror="this.src='assets/camera_ip.png'">
            <span style="font-weight:600;font-size:.88rem">${p.name}</span>
          </div>
        </td>
        <td><span style="background:rgba(30,136,229,.1);padding:3px 10px;border-radius:99px;font-size:.75rem;color:var(--accent-glow)">${getCategoryLabel(p.category)}</span></td>
        <td style="font-weight:700;color:var(--gold)">${p.price} DT</td>
        <td><span style="color:var(--success);font-size:.82rem">● ${p.availability||'En stock'}</span></td>
        <td>
          <div style="display:flex;gap:8px">
            <button class="btn btn-sm btn-outline" onclick="editProduct('${p.id}')">✏️ Modifier</button>
            <button class="btn btn-sm btn-danger" onclick="deleteProduct('${p.id}')">🗑️ Supprimer</button>
          </div>
        </td>
      </tr>`).join('');
  }

  window.editProduct = function(id) {
    const product = SPStore.getProducts().find(p => p.id === id);
    if (!product) return;
    openProductModal(product);
  };

  window.deleteProduct = function(id) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      SPStore.deleteProduct(id);
      loadProducts();
      showAdminToast('Produit supprimé avec succès', 'success');
    }
  };

  window.openAddProductModal = function() {
    openProductModal(null);
  };

  function openProductModal(product) {
    const isEdit = !!product;
    let modal = document.getElementById('productModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'productModal';
      modal.className = 'modal-overlay';
      document.body.appendChild(modal);
      modal.addEventListener('click', e => {
        if (e.target === modal) modal.classList.remove('open');
      });
    }

    const cats = (typeof SPData !== 'undefined' ? SPData.categories : [])
      .filter(c => c.id !== 'all')
      .map(c => `<option value="${c.id}" ${product?.category===c.id?'selected':''}>${c.label}</option>`)
      .join('');

    modal.innerHTML = `
      <div class="modal-box" style="max-width:600px;max-height:90vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:24px">
          <h2 style="font-size:1.2rem">${isEdit ? '✏️ Modifier le produit' : '➕ Nouveau produit'}</h2>
          <button class="cart-close-btn" onclick="document.getElementById('productModal').classList.remove('open')">✕</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
          <div class="form-group" style="grid-column:1/-1">
            <label class="form-label">Nom du produit *</label>
            <input id="pm-name" class="form-input" value="${product?.name||''}" placeholder="Ex: Caméra IP 4MP">
          </div>
          <div class="form-group">
            <label class="form-label">Catégorie *</label>
            <select id="pm-cat" class="form-input">${cats}</select>
          </div>
          <div class="form-group">
            <label class="form-label">Prix (DT) *</label>
            <input id="pm-price" class="form-input" type="number" value="${product?.price||''}" placeholder="149">
          </div>
          <div class="form-group">
            <label class="form-label">Ancien prix (DT)</label>
            <input id="pm-old-price" class="form-input" type="number" value="${product?.oldPrice||''}" placeholder="199">
          </div>
          <div class="form-group">
            <label class="form-label">Badge</label>
            <select id="pm-badge" class="form-input">
              <option value="">Aucun</option>
              <option value="new" ${product?.badge==='new'?'selected':''}>Nouveau</option>
              <option value="promo" ${product?.badge==='promo'?'selected':''}>Promo</option>
              <option value="popular" ${product?.badge==='popular'?'selected':''}>Populaire</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Disponibilité</label>
            <select id="pm-avail" class="form-input">
              <option value="En stock" ${product?.availability==='En stock'?'selected':''}>En stock</option>
              <option value="Sur commande" ${product?.availability==='Sur commande'?'selected':''}>Sur commande</option>
              <option value="Rupture de stock" ${product?.availability==='Rupture de stock'?'selected':''}>Rupture de stock</option>
            </select>
          </div>
          <div class="form-group" style="grid-column:1/-1">
            <label class="form-label">Description courte *</label>
            <input id="pm-short-desc" class="form-input" value="${product?.shortDesc||''}" placeholder="Description courte">
          </div>
          <div class="form-group" style="grid-column:1/-1">
            <label class="form-label">Description complète</label>
            <textarea id="pm-desc" class="form-input" rows="3">${product?.description||''}</textarea>
          </div>
          <div class="form-group" style="grid-column:1/-1">
            <label class="form-label">Garantie</label>
            <input id="pm-warranty" class="form-input" value="${product?.warranty||''}" placeholder="2 ans de garantie">
          </div>
          <div class="form-group" style="grid-column:1/-1">
            <label class="form-label">Installation</label>
            <input id="pm-install" class="form-input" value="${product?.installation||''}" placeholder="Installation professionnelle disponible">
          </div>
        </div>
        <div style="display:flex;gap:12px;margin-top:8px">
          <button class="btn btn-outline btn-full" onclick="document.getElementById('productModal').classList.remove('open')">Annuler</button>
          <button class="btn btn-primary btn-full" onclick="saveProduct('${product?.id||''}')">
            ${isEdit ? '💾 Enregistrer' : '➕ Ajouter'}
          </button>
        </div>
      </div>`;
    setTimeout(() => modal.classList.add('open'), 10);
  }

  window.saveProduct = function(id) {
    const name = document.getElementById('pm-name').value.trim();
    const price = parseFloat(document.getElementById('pm-price').value);
    const category = document.getElementById('pm-cat').value;
    const shortDesc = document.getElementById('pm-short-desc').value.trim();

    if (!name || !price || !category || !shortDesc) {
      showAdminToast('Veuillez remplir tous les champs obligatoires', 'error');
      return;
    }

    const data = {
      name,
      price,
      category,
      shortDesc,
      oldPrice: parseFloat(document.getElementById('pm-old-price').value) || null,
      badge: document.getElementById('pm-badge').value || null,
      availability: document.getElementById('pm-avail').value,
      description: document.getElementById('pm-desc').value.trim(),
      warranty: document.getElementById('pm-warranty').value.trim(),
      installation: document.getElementById('pm-install').value.trim(),
      image: 'assets/camera_ip.png',
      specs: {},
      features: [],
      tags: [category],
    };

    if (id) {
      SPStore.updateProduct(id, data);
      showAdminToast('Produit modifié avec succès', 'success');
    } else {
      SPStore.addProduct(data);
      showAdminToast('Produit ajouté avec succès', 'success');
    }

    document.getElementById('productModal').classList.remove('open');
    loadProducts();
  };

  /* ─── Packs ─── */
  function loadPacks() {
    const packs = SPStore.getPacks();
    const tbody = document.getElementById('packsTableBody');
    if (!tbody) return;

    tbody.innerHTML = packs.map(p => `
      <tr>
        <td style="font-weight:700;font-size:1.2rem">${p.icon}</td>
        <td style="font-weight:600">${p.name}</td>
        <td style="color:var(--gray-400);font-size:.85rem">${p.tagline}</td>
        <td>${p.features.length} éléments</td>
        <td style="font-weight:700;color:var(--gold)">${p.price.toLocaleString('fr-TN')} DT</td>
        <td>
          ${p.popular ? '<span style="background:var(--gold);color:var(--primary);padding:3px 10px;border-radius:99px;font-size:.75rem;font-weight:700">⭐ Populaire</span>' : ''}
        </td>
      </tr>`).join('');
  }

  /* ─── Promotions ─── */
  function loadPromotions() {
    const promos = SPStore.getPromotions();
    const tbody = document.getElementById('promosTableBody');
    if (!tbody) return;

    tbody.innerHTML = promos.map(p => `
      <tr>
        <td><span style="background:${p.color||'var(--accent)'};color:white;padding:4px 12px;border-radius:8px;font-size:.8rem;font-weight:700">${p.discount}</span></td>
        <td style="font-weight:600">${p.title}</td>
        <td style="color:var(--gray-400);font-size:.85rem">${p.subtitle}</td>
        <td style="font-size:.82rem;color:var(--gray-500)">${new Date(p.endDate).toLocaleDateString('fr-FR')}</td>
        <td>${p.products?.length||0} produits</td>
      </tr>`).join('');
  }

  /* ─── Toast ─── */
  function showAdminToast(msg, type='info') {
    if (typeof Cart !== 'undefined') {
      Cart.showToast(msg, type);
    }
  }

  /* Export */
  window.adminExportProducts = function() {
    const data = JSON.stringify(SPStore.getProducts(), null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'smart-protect-products.json';
    a.click();
  };

  window.adminResetProducts = function() {
    if (confirm('Réinitialiser tous les produits aux données par défaut ?')) {
      localStorage.removeItem('sp_products');
      loadProducts();
      showAdminToast('Produits réinitialisés', 'success');
    }
  };
});
