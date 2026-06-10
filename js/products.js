/* ===================================================
   SMART PROTECT NABEUL — Products Page JS
   =================================================== */

document.addEventListener('DOMContentLoaded', () => {
  let currentPage = 1;
  const perPage = 12;
  let filtered = [];
  let currentCategory = 'all';
  let currentSort = 'default';
  let searchQuery = '';

  const grid = document.getElementById('productsGrid');
  const pagination = document.getElementById('pagination');

  /* URL param search */
  const urlParams = new URLSearchParams(window.location.search);
  const urlSearch = urlParams.get('search');
  if (urlSearch) {
    searchQuery = urlSearch.toLowerCase();
    const searchInput = document.getElementById('productSearch');
    if (searchInput) searchInput.value = urlSearch;
  }

  /* Render category filter tabs */
  const tabsContainer = document.getElementById('categoryTabs');
  if (tabsContainer && typeof SPData !== 'undefined') {
    tabsContainer.innerHTML = SPData.categories.map(cat => `
      <button class="filter-tab ${cat.id === 'all' ? 'active' : ''}"
        data-cat="${cat.id}">${cat.label}</button>
    `).join('');

    tabsContainer.addEventListener('click', e => {
      const tab = e.target.closest('.filter-tab');
      if (!tab) return;
      tabsContainer.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.cat;
      currentPage = 1;
      applyFilters();
    });
  }

  /* Search input */
  const searchInput = document.getElementById('productSearch');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value.toLowerCase().trim();
      currentPage = 1;
      applyFilters();
    });
  }

  /* Sort select */
  const sortSelect = document.getElementById('sortSelect');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      currentSort = sortSelect.value;
      applyFilters();
    });
  }

  /* Apply filters */
  function applyFilters() {
    const products = SPStore.getProducts();

    filtered = products.filter(p => {
      const matchCat = currentCategory === 'all' || p.category === currentCategory;
      const matchSearch = !searchQuery ||
        p.name.toLowerCase().includes(searchQuery) ||
        p.shortDesc.toLowerCase().includes(searchQuery) ||
        (p.category && p.category.toLowerCase().includes(searchQuery)) ||
        (p.tags && p.tags.some(t => t.includes(searchQuery)));
      return matchCat && matchSearch;
    });

    /* Sort */
    if (currentSort === 'price-asc') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    renderPage();
    renderPagination();
  }

  /* Render current page */
  function renderPage() {
    if (!grid) return;
    const start = (currentPage - 1) * perPage;
    const items = filtered.slice(start, start + perPage);

    if (items.length === 0) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:var(--gray-500)">
          <div style="font-size:3rem;margin-bottom:16px">🔍</div>
          <h3 style="color:var(--gray-400);margin-bottom:8px">Aucun produit trouvé</h3>
          <p>Essayez d'autres mots-clés ou catégories</p>
        </div>`;
      return;
    }

    grid.innerHTML = items.map(p => renderProductCard(p)).join('');

    /* Re-observe for animations */
    document.querySelectorAll('.animate-on-scroll:not(.visible)').forEach(el => {
      setTimeout(() => el.classList.add('visible'), 50);
    });
  }

  /* Render pagination */
  function renderPagination() {
    if (!pagination) return;
    const totalPages = Math.ceil(filtered.length / perPage);
    if (totalPages <= 1) { pagination.innerHTML = ''; return; }

    let pages = '';
    for (let i = 1; i <= totalPages; i++) {
      pages += `<button class="page-btn ${i === currentPage ? 'active' : ''}"
        onclick="goToPage(${i})">${i}</button>`;
    }

    pagination.innerHTML = `
      <button class="page-btn" onclick="goToPage(${currentPage - 1})"
        ${currentPage === 1 ? 'disabled style="opacity:.4"' : ''}>‹</button>
      ${pages}
      <button class="page-btn" onclick="goToPage(${currentPage + 1})"
        ${currentPage === totalPages ? 'disabled style="opacity:.4"' : ''}>›</button>`;
  }

  window.goToPage = function(page) {
    const total = Math.ceil(filtered.length / perPage);
    if (page < 1 || page > total) return;
    currentPage = page;
    renderPage();
    renderPagination();
    document.getElementById('productsSection')?.scrollIntoView({ behavior: 'smooth' });
  };

  /* Initial render */
  applyFilters();

  /* Result count */
  const countEl = document.getElementById('resultCount');
  const origApply = applyFilters;
  function applyFiltersWithCount() {
    origApply();
    if (countEl) countEl.textContent = `${filtered.length} produit${filtered.length !== 1 ? 's' : ''} trouvé${filtered.length !== 1 ? 's' : ''}`;
  }
  applyFiltersWithCount();

  /* Reinstall event listeners pointing to new function */
  if (searchInput) {
    searchInput.oninput = () => {
      searchQuery = searchInput.value.toLowerCase().trim();
      currentPage = 1;
      applyFiltersWithCount();
    };
  }
  if (sortSelect) {
    sortSelect.onchange = () => {
      currentSort = sortSelect.value;
      applyFiltersWithCount();
    };
  }
  if (tabsContainer) {
    tabsContainer.onclick = e => {
      const tab = e.target.closest('.filter-tab');
      if (!tab) return;
      tabsContainer.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentCategory = tab.dataset.cat;
      currentPage = 1;
      applyFiltersWithCount();
    };
  }
});
