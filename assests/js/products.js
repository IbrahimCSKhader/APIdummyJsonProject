const PRODUCTS_PER_PAGE = 12;
let allProducts = [];
let currentPage = 1;
let currentSort = { price: "default", title: "default" };

window.addEventListener("DOMContentLoaded", async () => {
  await fetchAllProducts();
  renderProducts();
  renderPagination();
  setupSortHandlers();
});

async function fetchAllProducts() {
  try {
    const first = await axios.get("https://dummyjson.com/products?limit=100");
    allProducts = first.data.products || [];
  } catch (err) {
    document.getElementById(
      "productsContainer"
    ).innerHTML = `<div class="col-12 text-center text-danger">Failed to load products.</div>`;
  }
}

function renderProducts() {
  const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
  const end = start + PRODUCTS_PER_PAGE;
  let products = [...allProducts];

  if (currentSort.price !== "default") {
    products.sort((a, b) =>
      currentSort.price === "asc" ? a.price - b.price : b.price - a.price
    );
  }
  if (currentSort.title !== "default") {
    products.sort((a, b) => {
      const cmp = a.title.localeCompare(b.title);
      return currentSort.title === "asc" ? cmp : -cmp;
    });
  }

  const pageProducts = products.slice(start, end);
  const container = document.getElementById("productsContainer");
  if (!pageProducts.length) {
    container.innerHTML =
      '<div class="col-12 text-center">No products found.</div>';
    return;
  }
  container.innerHTML = pageProducts.map(productCard).join("");
}

function productCard(p) {
  const image =
    p.thumbnail ||
    (p.images && p.images[0]) ||
    "https://via.placeholder.com/300x200?text=No+Image";
  return `<div class="col-12 col-sm-6 col-md-4 col-lg-3">
    <div class="card h-100 product-card">
      <img src="${image}" class="card-img-top" alt="${escapeHtml(p.title)}">
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${escapeHtml(p.title)}</h5>
        <p class="card-text text-muted">${escapeHtml(
          truncate(p.description, 100)
        )}</p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
          <div>
            <span class="fw-bold text-success">$${p.price}</span>
            <small class="text-warning ms-2">⭐ ${p.rating}</small>
          </div>
          <a href="product.html?id=${
            p.id
          }" class="btn btn-sm btn-success">View</a>
        </div>
      </div>
      <div class="card-footer small text-muted">Category: <span class="text-capitalize">${escapeHtml(
        p.category
      )}</span></div>
    </div>
  </div>`;
}

function renderPagination() {
  const totalPages = Math.ceil(allProducts.length / PRODUCTS_PER_PAGE);
  const pagination = document.getElementById("pagination");
  let html = "";
  if (totalPages <= 1) {
    pagination.innerHTML = "";
    return;
  }

  html += `<li class="page-item ${currentPage === 1 ? "disabled" : ""}">
    <a class="page-link" href="#" data-page="prev">Previous</a>
  </li>`;

  function addPage(i) {
    html += `<li class="page-item ${i === currentPage ? "active" : ""}">
      <a class="page-link" href="#" data-page="${i}">${i}</a>
    </li>`;
  }

  const delta = 1;
  const range = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === 2 ||
      i === totalPages ||
      i === totalPages - 1 ||
      (i >= currentPage - delta && i <= currentPage + delta)
    ) {
      range.push(i);
    }
  }

  let last = 0;
  for (const i of range) {
    if (i - last > 1) {
      html += `<li class="page-item disabled"><span class="page-link">&hellip;</span></li>`;
    }
    addPage(i);
    last = i;
  }

  html += `<li class="page-item ${
    currentPage === totalPages ? "disabled" : ""
  }">
    <a class="page-link" href="#" data-page="next">Next</a>
  </li>`;

  pagination.innerHTML = html;

  pagination.querySelectorAll("a.page-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = link.dataset.page;
      if (target === "prev") {
        if (currentPage > 1) currentPage -= 1;
      } else if (target === "next") {
        if (currentPage < totalPages) currentPage += 1;
      } else {
        currentPage = parseInt(target);
      }
      renderProducts();
      renderPagination();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function setupSortHandlers() {
  document.getElementById("sortPrice").addEventListener("change", (e) => {
    currentSort.price = e.target.value;
    currentPage = 1;
    renderProducts();
    renderPagination();
  });
  document.getElementById("sortTitle").addEventListener("change", (e) => {
    currentSort.title = e.target.value;
    currentPage = 1;
    renderProducts();
    renderPagination();
  });
}

function truncate(str, n) {
  if (!str) return "";
  return str.length > n ? str.substr(0, n - 1) + "..." : str;
}
function escapeHtml(text) {
  if (!text) return "";
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
