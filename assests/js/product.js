function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

async function fetchProduct(id) {
  try {
    const res = await axios.get(`https://dummyjson.com/products/${id}`);
    return res.data;
  } catch (err) {
    console.error("Failed to fetch product", err);
    return null;
  }
}

function renderProduct(p) {
  const container = document.getElementById("productContainer");
  if (!p) {
    container.innerHTML =
      '<div class="alert alert-danger">Product not found.</div>';
    return;
  }

  const imagesHtml = (
    p.images || [
      p.thumbnail || "https://via.placeholder.com/600x400?text=No+Image",
    ]
  )
    .map(
      (img) =>
        `<div class="col-12 mb-2"><img src="${img}" class="img-fluid rounded" alt="${escapeHtml(
          p.title
        )}"></div>`
    )
    .join("");

  container.innerHTML = `
    <div class="row">
      <div class="col-md-6">
        <div class="product-gallery row">${imagesHtml}</div>
      </div>
      <div class="col-md-6">
        <h2 class="text-success">${escapeHtml(p.title)}</h2>
        <p class="text-muted">Category: <span class="text-capitalize">${escapeHtml(
          p.category
        )}</span></p>
        <p class="fw-bold fs-4 text-success">$${
          p.price
        } <small class="text-warning ms-2">⭐ ${p.rating}</small></p>
        <p>${escapeHtml(p.description)}</p>
        <p class="small text-muted">Brand: ${escapeHtml(p.brand || "")}</p>
        <div class="d-flex gap-2 mt-3">
          <a href="products.html" class="btn btn-outline-secondary">Back to list</a>
          <button id="buyBtn" class="btn btn-success">Buy now</button>
        </div>
      </div>
    </div>`;

  document.getElementById("buyBtn").addEventListener("click", () => {
    alert("Checkout not implemented in this demo.");
  });
}

function escapeHtml(text) {
  if (!text) return "";
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

(async function () {
  const id = getQueryParam("id");
  if (!id) {
    document.getElementById("productContainer").innerHTML =
      '<div class="alert alert-warning">No product id provided.</div>';
    return;
  }
  const p = await fetchProduct(id);
  renderProduct(p);
})();
