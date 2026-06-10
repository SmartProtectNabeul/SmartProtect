/* ===================================================
   SMART PROTECT NABEUL — Product Detail Page JS
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  if (!productId) {
    window.location.href = 'produits.html';
    return;
  }

  const products = SPStore.getProducts();
  const product = products.find(p => p.id === productId);

  if (!product) {
    document.getElementById('detailContent').innerHTML = `
      <div style="text-align:center;padding:80px 20px;color:var(--gray-500)">
        <div style="font-size:3rem;margin-bottom:16px">❌</div>
        <h2>Produit non trouvé</h2>
        <a href="produits.html" class="btn btn-primary mt-24">Voir les produits</a>
      </div>`;
    return;
  }

  /* Update page title */
  document.title = `${product.name} — Smart Protect Nabeul`;

  /* Breadcrumb */
  document.getElementById('breadcrumbProduct').textContent = product.name;

  /* Render main detail */
  const content = document.getElementById('detailContent');
  if (!content) return;

  const specsHTML = product.specs ? Object.entries(product.specs).map(([k, v]) => `
    <tr>
      <td style="padding:10px 16px;font-weight:600;color:var(--gray-400);font-size:.85rem;white-space:nowrap">${k}</td>
      <td style="padding:10px 16px;color:var(--gray-300);font-size:.88rem">${v}</td>
    </tr>`).join('') : '';

  const featuresHTML = (product.features || []).map(f => `
    <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;background:rgba(30,136,229,.1);border:1px solid rgba(30,136,229,.2);border-radius:999px;font-size:.8rem;color:var(--accent-glow);margin:4px">
      ✓ ${f}
    </span>`).join('');

  const badgeHTML = product.badge ? `
    <span class="product-badge badge-${product.badge}" style="position:static">
      ${product.badge === 'new' ? '🆕 Nouveau' : product.badge === 'promo' ? '🔥 Promo' : '⭐ Populaire'}
    </span>` : '';

  const oldPriceHTML = product.oldPrice ? `
    <div style="display:flex;align-items:center;gap:12px;margin-top:6px">
      <span style="font-size:1rem;color:var(--gray-500);text-decoration:line-through">${product.oldPrice} DT</span>
      <span style="background:var(--danger);color:white;font-size:.75rem;font-weight:700;padding:2px 8px;border-radius:4px">
        -${Math.round((1 - product.price / product.oldPrice) * 100)}%
      </span>
    </div>` : '';

  const availColor = product.availability === 'En stock' ? 'var(--success)' : 'var(--warning)';

  content.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start" class="detail-grid">
      <!-- Gallery -->
      <div>
        <div style="background:rgba(10,22,40,.7);border:1px solid rgba(30,136,229,.2);border-radius:20px;
          overflow:hidden;display:flex;align-items:center;justify-content:center;height:380px;padding:20px">
          <img id="mainProductImg" src="${product.image || 'assets/camera_ip.png'}"
            alt="${product.name}"
            onerror="this.src='assets/camera_ip.png'"
            style="max-height:100%;max-width:100%;object-fit:contain;transition:transform .3s">
        </div>
        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
          ${[product.image, 'assets/camera_dome.png', 'assets/dvr_recorder.png'].map((img, i) => `
            <div onclick="document.getElementById('mainProductImg').src='${img || 'assets/camera_ip.png'}'"
              style="width:72px;height:72px;border-radius:10px;background:rgba(10,22,40,.7);
                border:2px solid ${i===0?'var(--accent-light)':'rgba(30,136,229,.2)'};
                cursor:pointer;display:flex;align-items:center;justify-content:center;padding:6px;
                transition:.2s;overflow:hidden"
              onmouseover="this.style.borderColor='var(--accent-light)'"
              onmouseout="this.style.borderColor='${i===0?'var(--accent-light)':'rgba(30,136,229,.2)'}'">
              <img src="${img || 'assets/camera_ip.png'}" style="max-width:100%;max-height:100%;object-fit:contain"
                onerror="this.src='assets/camera_ip.png'">
            </div>`).join('')}
        </div>
      </div>

      <!-- Info -->
      <div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">
          ${badgeHTML}
          <span style="font-size:.78rem;font-weight:600;color:var(--accent-glow);text-transform:uppercase;letter-spacing:1px">
            ${getCategoryLabel(product.category)}
          </span>
        </div>

        <h1 style="font-size:1.9rem;font-weight:900;line-height:1.25;margin-bottom:16px">${product.name}</h1>

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px">
          <span style="color:${availColor};font-size:.85rem;font-weight:600">
            ${product.availability === 'En stock' ? '● ' : '○ '}${product.availability}
          </span>
          <span style="color:var(--gray-600);font-size:.8rem">| Réf: ${product.id}</span>
        </div>

        <div style="font-family:var(--font-head);font-size:2.4rem;font-weight:900;color:var(--gold);margin:20px 0 4px">
          ${product.price} DT
        </div>
        ${oldPriceHTML}

        <p style="color:var(--gray-400);font-size:.92rem;line-height:1.8;margin:20px 0">${product.description}</p>

        <div style="margin-bottom:24px">${featuresHTML}</div>

        <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:24px">
          <button class="btn btn-primary btn-lg btn-full"
            onclick="Cart.addItem(${JSON.stringify(product).replace(/"/g, '&quot;')})">
            🛒 Ajouter au panier
          </button>
          <button class="btn btn-whatsapp btn-full"
            onclick="quickOrderProduct(${JSON.stringify(product).replace(/"/g, '&quot;')})">
            📲 Commander via WhatsApp
          </button>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div style="padding:14px;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.2);border-radius:10px">
            <div style="font-size:.75rem;color:var(--gray-500);margin-bottom:4px">🛡️ Garantie</div>
            <div style="font-size:.85rem;font-weight:600;color:var(--success)">${product.warranty}</div>
          </div>
          <div style="padding:14px;background:rgba(30,136,229,.08);border:1px solid rgba(30,136,229,.2);border-radius:10px">
            <div style="font-size:.75rem;color:var(--gray-500);margin-bottom:4px">🔧 Installation</div>
            <div style="font-size:.85rem;font-weight:600;color:var(--accent-glow)">${product.installation}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Specs Table -->
    ${specsHTML ? `
    <div style="margin-top:48px">
      <h2 style="font-size:1.4rem;font-weight:800;margin-bottom:20px">
        📋 Caractéristiques techniques
      </h2>
      <div style="background:rgba(13,33,70,.5);border:1px solid rgba(30,136,229,.12);border-radius:16px;overflow:hidden">
        <table style="width:100%;border-collapse:collapse">
          <tbody>${specsHTML}</tbody>
        </table>
      </div>
    </div>` : ''}`;

  /* Related products */
  const relatedContainer = document.getElementById('relatedProducts');
  if (relatedContainer) {
    const related = products
      .filter(p => p.id !== product.id && (p.category === product.category ||
        (p.tags && product.tags && p.tags.some(t => product.tags.includes(t)))))
      .slice(0, 4);

    if (related.length) {
      relatedContainer.innerHTML = related.map(p => renderProductCard(p)).join('');
      setTimeout(() => {
        relatedContainer.querySelectorAll('.animate-on-scroll').forEach(el => el.classList.add('visible'));
      }, 100);
    } else {
      document.getElementById('relatedSection').style.display = 'none';
    }
  }

  /* Responsive grid fix */
  const styleTag = document.createElement('style');
  styleTag.textContent = `@media(max-width:768px){.detail-grid{grid-template-columns:1fr!important;gap:28px!important}}`;
  document.head.appendChild(styleTag);
});

function quickOrderProduct(product) {
  const message = encodeURIComponent(
    `Bonjour Smart Protect,\n\n` +
    `Je souhaite commander :\n` +
    `• ${product.name} (Quantité: 1)\n\n` +
    `Prix : ${product.price} DT\n\n` +
    `Merci de me contacter.`
  );
  window.open(`https://wa.me/21658885966?text=${message}`, '_blank');
}
