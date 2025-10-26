const CATEGORIES_PER_PAGE = 12;
let allCategories = [];
let currentPage = 1;

window.addEventListener("DOMContentLoaded", async () => {
  await fetchCategories();
  renderCategories();
  renderPagination();
});

async function fetchCategories() {
  try {
    const resp = await axios.get("https://dummyjson.com/products/categories");
    const categories = Array.isArray(resp.data)
      ? resp.data
      : (resp.data && resp.data.categories) || [];

    allCategories = categories
      .map((category) => {
        if (typeof category === "string") {
          return { slug: category, name: category };
        }
        if (category && typeof category === "object") {
          const slug =
            category.slug ||
            (category.url ? category.url.split("/").pop() : "") ||
            (category.name || "").toLowerCase().replace(/\s+/g, "-");
          const name = category.name || slug;
          return { slug, name };
        }
        return null;
      })
      .filter(Boolean);
  } catch (err) {
    console.error("Error loading categories", err);
    const container = document.getElementById("categoriesContainer");
    if (container) {
      container.innerHTML =
        '<div class="col-12 text-center text-danger">Failed to load categories.</div>';
    }
    allCategories = [];
  }
}

function renderCategories() {
  const container = document.getElementById("categoriesContainer");
  if (!container) return;

  const start = (currentPage - 1) * CATEGORIES_PER_PAGE;
  const end = start + CATEGORIES_PER_PAGE;
  const pageCats = allCategories.slice(start, end);

  if (!pageCats.length) {
    container.innerHTML =
      '<div class="col-12 text-center">No categories found.</div>';
    return;
  }

  container.innerHTML = pageCats
    .map((cat) => {
      const hue = Math.floor(Math.random() * 360);
      const bg = `hsl(${hue}, 70%, 90%)`;
      const border = `hsl(${hue}, 70%, 60%)`;
      return `
      <div class="col-6 col-md-3 mb-4 text-center">
        <div class="category-circle" style="
            width: 200px;
            height: 200px;
            margin: auto;
            border-radius: 50%;
            background-color: ${bg};
            border: 3px solid ${border};
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            padding: 20px;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);"
            onclick="window.location.href='categoryProducts.html?category=${encodeURIComponent(
              cat.slug
            )}'">
            <h3 class="text-capitalize m-0 text-dark" style="font-size: 1.1rem; word-wrap: break-word;">${escapeHtml(
              cat.name
            )}</h3>
        </div>
      </div>`;
    })
    .join("");
}

function renderPagination() {
  const totalPages = Math.ceil(allCategories.length / CATEGORIES_PER_PAGE);
  const pagination = document.getElementById("pagination");
  if (!pagination) return;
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
      renderCategories();
      renderPagination();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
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
