const limit = 10;

document.addEventListener("DOMContentLoaded", () => {
  fetchCategories(limit);
  getProducts(limit);
});

async function fetchCategories(limitCount = 10) {
  try {
    const response = await axios.get(
      `https://dummyjson.com/products/categories?limit=${limitCount}`
    );
    let categories = [];
    if (Array.isArray(response.data)) {
      categories = response.data.slice(0, limitCount);
      console.log(categories);
    } else if (response.data && Array.isArray(response.data.categories)) {
      categories = response.data.categories.slice(0, limitCount);
    }

    displayCategories(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    const container = document.getElementById("categoriesContainer");
    if (container) {
      container.innerHTML = `
        <div class="col-12 text-center text-danger">
          <p>Error loading categories. Please try again later.</p>
        </div>`;
    }
  }
}

function displayCategories(categories) {
  const categoriesContainer = document.getElementById("categoriesContainer");
  if (!categoriesContainer) return;

  const categoryElements = categories
    .map((category) => {
      let slug = "";
      let name = "";
      if (typeof category === "string") {
        slug = category;
        name = category;
      } else if (category && typeof category === "object") {
        slug =
          category.slug ||
          (category.url ? category.url.split("/").pop() : "") ||
          (category.name || "").toLowerCase().replace(/\s+/g, "-");
        name = category.name || slug;
      }

      const hue = Math.floor(Math.random() * 360);
      const backgroundColor = `hsl(${hue}, 70%, 90%)`;
      const borderColor = `hsl(${hue}, 70%, 60%)`;

      return `
        <div class="col-6 col-md-3 mb-4 text-center">
          <div class="category-circle" style="
              width: 200px;
              height: 200px;
              margin: auto;
              border-radius: 50%;
              background-color: ${backgroundColor};
              border: 3px solid ${borderColor};
              display: flex;
              align-items: center;
              justify-content: center;
              text-align: center;
              padding: 20px;
              cursor: pointer;
              transition: all 0.3s ease;
              box-shadow: 0 4px 8px rgba(0,0,0,0.1);"
              onmouseover="this.style.transform='scale(1.05)'"
              onmouseout="this.style.transform='scale(1)'"
              onclick="window.location.href='categoryProducts.html?category=${encodeURIComponent(
                slug
              )}'">
              <h3 class="text-capitalize m-0 text-dark" style="font-size: 1.1rem; word-wrap: break-word;">
                ${escapeHtml(name)}
              </h3>
          </div>
        </div>`;
    })
    .join("");

  categoriesContainer.innerHTML = categoryElements;
}

async function getProducts(limitCount = 10) {
  try {
    const response = await axios.get(
      `https://dummyjson.com/products?limit=${limitCount}`
    );
    const products =
      response.data && response.data.products
        ? response.data.products.slice(0, limitCount)
        : [];
    displayProducts(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    const container = document.getElementById("productsContainer");
    if (container) {
      container.innerHTML = `
        <div class="col-12 text-center text-danger">
          <p>Error loading products. Please try again later.</p>
        </div>`;
    }
  }
}

function truncate(str, n) {
  if (!str) return "";
  return str.length > n ? str.substr(0, n - 1) + "..." : str;
}

function displayProducts(products) {
  const productsContainer = document.getElementById("productsContainer");
  if (!productsContainer) return;

  const productCards = products
    .map((p) => {
      const image =
        p.thumbnail ||
        (p.images && p.images[0]) ||
        "https://via.placeholder.com/300x200?text=No+Image";
      return `
        <div class="col-12 col-sm-6 col-md-4 col-lg-3">
          <div class="card h-100 product-card">
            <img src="${image}" class="card-img-top" alt="${escapeHtml(
        p.title
      )}">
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
    })
    .join("");

  productsContainer.innerHTML = productCards;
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
