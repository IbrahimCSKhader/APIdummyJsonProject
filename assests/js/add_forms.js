document.addEventListener("DOMContentLoaded", () => {
  const addProductForm = document.getElementById("addProductForm");
  if (addProductForm) {
    addProductForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("productTitle")?.value || "";
      const price = document.getElementById("productPrice")?.value || "";
      const category = document.getElementById("productCategory")?.value || "";

      Swal.fire({
        icon: "success",
        title: "Product Added",
        html: `<strong>${escapeHtml(title)}</strong><br>Category: ${escapeHtml(
          category
        )}<br>Price: $${escapeHtml(price)}`,
        confirmButtonColor: "#198754",
      });

      addProductForm.reset();
    });
  }

  const addCategoryForm = document.getElementById("addCategoryForm");
  if (addCategoryForm) {
    addCategoryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("categoryName")?.value || "";

      const slug = name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9\-]/g, "");

      if (window.allCategories && Array.isArray(window.allCategories)) {
        const exists = window.allCategories.some(
          (c) => String(c.slug).toLowerCase() === slug
        );
        if (exists) {
          Swal.fire({
            icon: "info",
            title: "Category already exists",
            text: `${name} is already in the list.`,
            confirmButtonColor: "#198754",
          });
          addCategoryForm.reset();
          return;
        }

        window.allCategories.push({ slug, name });
        const pageSize =
          typeof CATEGORIES_PER_PAGE !== "undefined" ? CATEGORIES_PER_PAGE : 12;
        window.currentPage =
          Math.ceil(window.allCategories.length / pageSize) || 1;
        if (typeof renderCategories === "function") renderCategories();
        if (typeof renderPagination === "function") renderPagination();
      }

      Swal.fire({
        icon: "success",
        title: "Category Added",
        text: `${name} (demo only, not saved to API)`,
        confirmButtonColor: "#198754",
      });

      addCategoryForm.reset();
    });
  }
});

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
