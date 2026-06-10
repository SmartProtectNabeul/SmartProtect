/* ===================================================
   SMART PROTECT NABEUL — Main JS (shared across all pages)
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── Navbar scroll effect ─── */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  /* ─── Hamburger menu ─── */
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      const spans = hamburger.querySelectorAll('span');
      const isOpen = navMenu.classList.contains('open');
      spans[0].style.transform = isOpen ? 'translateY(7px) rotate(45deg)' : '';
      spans[1].style.opacity = isOpen ? '0' : '1';
      spans[2].style.transform = isOpen ? 'translateY(-7px) rotate(-45deg)' : '';
    });

    /* Close menu when a link is clicked */
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        hamburger.querySelectorAll('span').forEach(s => {
          s.style.transform = '';
          s.style.opacity = '';
        });
      });
    });
  }

  /* ─── Active nav link ─── */
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ─── Hero background ken-burns ─── */
  const heroBg = document.querySelector('.hero-bg');
  if (heroBg) {
    setTimeout(() => heroBg.classList.add('loaded'), 100);
  }

  /* ─── Back to top ─── */
  const backTop = document.querySelector('.back-to-top');
  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('visible', window.scrollY > 400);
    });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ─── Scroll Animations ─── */
  window.SPInitScrollAnimations = function() {
    const animatedEls = document.querySelectorAll('.animate-on-scroll:not(.visible)');
    if (animatedEls.length) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  
      animatedEls.forEach(el => observer.observe(el));
    }
  };
  window.SPInitScrollAnimations();


  /* ─── Counter animation ─── */
  function animateCounter(el, target, duration = 1600) {
    const isText = isNaN(parseInt(target));
    if (isText) { el.textContent = target; return; }
    const num = parseInt(target);
    const suffix = target.replace(/[0-9]/g, '');
    let start = 0;
    const step = Math.ceil(num / (duration / 16));
    const timer = setInterval(() => {
      start = Math.min(start + step, num);
      el.textContent = start + suffix;
      if (start >= num) clearInterval(timer);
    }, 16);
  }

  const statEls = document.querySelectorAll('[data-count]');
  if (statEls.length) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animateCounter(e.target, e.target.dataset.count);
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.5 });
    statEls.forEach(el => obs.observe(el));
  }

  /* ─── Cart init ─── */
  if (typeof Cart !== 'undefined') {
    Cart.init();
  }

  /* ─── Search overlay (global) ─── */
  setupGlobalSearch();
});

/* ─── Global Search ─── */
function setupGlobalSearch() {
  const searchInputs = document.querySelectorAll('.nav-search-input, [data-global-search]');
  searchInputs.forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = `produits.html?search=${encodeURIComponent(input.value.trim())}`;
      }
    });
  });
}

/* ─── Store / State Management ─── */
const SPStore = {
  /* Products & Packs strictly read from data.js now */
  getProducts: () => SPData.products,
  getPacks: () => SPData.packs,
  getProduct: (id) => SPData.products.find(p => p.id === id),
  getPack: (id) => SPData.packs.find(p => p.id === id),

  /* Cart remains in localStorage so it persists across pages */
  init: () => {
    if (!localStorage.getItem('sp_cart')) SPStore.saveCart([]);
  },
  saveCart: (cart) => localStorage.setItem('sp_cart', JSON.stringify(cart)),
  getCart: () => JSON.parse(localStorage.getItem('sp_cart') || '[]'),
  
  /* Promotions */
  getPromotions: () => SPData.promotions
};

/* ─── Shared: render product card ─── */
function renderProductCard(product, noAnimation) {
  const badgeHTML = product.badge ? `
    <span class="product-badge badge-${product.badge}">
      ${product.badge === 'new' ? 'Nouveau' : product.badge === 'promo' ? 'Promo' : 'Populaire'}
    </span>` : '';

  const oldPriceHTML = product.oldPrice ? `<span class="product-price-old">${product.oldPrice} DT</span>` : '';

  const cls = noAnimation ? 'product-card' : 'product-card animate-on-scroll';

  return `
    <div class="${cls}" onclick="window.location.href='produit-detail.html?id=${product.id}'">
      <div class="product-card-img">
        <img src="${product.image || 'assets/camera_ip.png'}" alt="${product.name}"
          onerror="this.src='assets/camera_ip.png'" loading="lazy">
      </div>
      ${badgeHTML}
      <div class="product-card-body">
        <div class="product-cat">${getCategoryLabel(product.category)}</div>
        <h3>${product.name}</h3>
        <p>${product.shortDesc}</p>
        <div class="product-price-row">
          <div>
            <span class="product-price">${product.price} DT</span>
            ${oldPriceHTML}
          </div>
          <button class="product-add-btn" title="Ajouter au panier"
            onclick="event.stopPropagation(); Cart.addItem(${JSON.stringify(product).replace(/"/g, '&quot;')})">
            +
          </button>
        </div>
      </div>
    </div>`;
}

/* ─── Get category label ─── */
function getCategoryLabel(catId) {
  if (typeof SPData === 'undefined') return catId;
  const cat = SPData.categories.find(c => c.id === catId);
  return cat ? cat.label : catId;
}

/* ─── Shared: render pack card ─── */
function renderPackCard(pack) {
  const featuresHTML = pack.features.map(f => `
    <div class="pack-feature">
      <div class="pack-feature-icon">${f.icon}</div>
      <span>${f.text}</span>
    </div>`).join('');

  const popularBadge = pack.popular ? `<div class="pack-popular-badge">⭐ Populaire</div>` : '';

  return `
    <div class="pack-card animate-on-scroll ${pack.popular ? 'popular' : ''}">
      ${popularBadge}
      <div class="pack-icon">${pack.icon}</div>
      <div class="pack-name">${pack.name}</div>
      <div class="pack-tagline">${pack.tagline}</div>
      <div class="pack-features">${featuresHTML}</div>
      <div class="pack-price">
        <div class="pack-price-amount">${pack.price.toLocaleString('fr-TN')} DT</div>
        <div class="pack-price-unit">Installation incluse · TVA incluse</div>
      </div>
      <button class="btn btn-whatsapp btn-full"
        onclick="orderPack(${JSON.stringify(pack).replace(/"/g, '&quot;')})">
        📲 Commander ce pack
      </button>
    </div>`;
}

/* ─── Order pack via WhatsApp ─── */
function orderPack(pack) {
  const featureList = pack.features.map(f => `• ${f.text}`).join('\n');
  const message = encodeURIComponent(
    `Bonjour Smart Protect,\n\n` +
    `Je souhaite commander le *${pack.name}*.\n\n` +
    `Inclus :\n${featureList}\n\n` +
    `Prix : ${pack.price} DT\n\n` +
    `Merci de me contacter pour planifier l'installation.`
  );
  window.open(`https://wa.me/21658885966?text=${message}`, '_blank');
}

/* ─── Countdown timer helper ─── */
function getTimeLeft(endDate) {
  const diff = new Date(endDate) - new Date();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const secs = Math.floor((diff % (1000 * 60)) / 1000);
  return { days, hours, mins, secs };
}
