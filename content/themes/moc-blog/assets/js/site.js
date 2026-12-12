const searchInput = document.querySelector("#site-search");

if (searchInput) {
  const searchIndex = document.querySelector("#search-index");
  const results = document.querySelector("#search-results");
  const status = document.querySelector("#search-status");
  const items = [...searchIndex.querySelectorAll("[data-search-item]")].map((card) => ({
    card,
    text: normalizeSearchText(card.dataset.searchText),
  }));

  function normalizeSearchText(text) {
    return text.toLocaleLowerCase("vi").normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");
  }

  function renderResults() {
    const query = normalizeSearchText(searchInput.value.trim());
    results.replaceChildren();

    if (!query) {
      status.textContent = "Nhập từ khóa để tìm bài viết.";
      return;
    }

    const matches = items.filter(({ text }) => text.includes(query));

    matches.slice(0, 12).forEach(({ card }) => results.append(card.cloneNode(true)));
    status.textContent = matches.length
      ? `${matches.length} bài viết phù hợp${matches.length > 12 ? " (hiển thị 12 bài đầu tiên)" : ""}.`
      : "Chưa tìm thấy bài viết phù hợp. Hãy thử từ khóa khác.";
  }

  searchInput.addEventListener("input", renderResults);
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      searchInput.value = "";
      renderResults();
    }
  });

  document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      searchInput.focus();
    }
  });
}
