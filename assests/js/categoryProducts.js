document.addEventListener("DOMContentLoaded", async () => {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("category");
  const container = document.getElementById("productsContainer");

  if (!raw) {
    container.innerHTML =
      '<div class="col-12 text-center text-danger">No category specified.</div>';
    return;
  }

  const category = decodeURIComponent(raw).trim().toLowerCase();
  document.getElementById("categoryTitle").textContent =
    category.charAt(0).toUpperCase() + category.slice(1);

  await loadProductsByCategory(category);
});

async function loadProductsByCategory(category) {
  const container = document.getElementById("productsContainer");
  container.innerHTML = '<div class="col-12 text-center">Loading...</div>';
  try {
    const resp = await axios.get(
      `https://dummyjson.com/products/category/${category}`
    );
    const products = resp.data?.products || [];
    renderProducts(products, container);
  } catch (err) {
    console.error("Error loading category:", err);
    container.innerHTML =
      '<div class="col-12 text-center text-danger">Failed to load products.</div>';
  }
}

function renderProducts(products, container) {
  if (!products.length) {
    container.innerHTML =
      '<div class="col-12 text-center text-muted">No products found.</div>';
    return;
  }

  container.innerHTML = products
    .map(
      (p) => `
      <div class="col-12 col-sm-6 col-md-4 col-lg-3">
        <div class="card h-100 product-card">
          <img src="${p.thumbnail}" class="card-img-top" alt="${escapeHtml(p.title)}">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(p.title)}</h5>
            <p class="card-text text-muted">${escapeHtml(truncate(p.description, 100))}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="fw-bold text-success">$${p.price}</span>
              <a href="product.html?id=${p.id}" class="btn btn-sm btn-success">View</a>
            </div>
          </div>
        </div>
      </div>`
    )
    .join("");
}

function truncate(str, n) {
  return str && str.length > n ? str.substr(0, n - 1) + "..." : str;
}

function escapeHtml(text) {
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
