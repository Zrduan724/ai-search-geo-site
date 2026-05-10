const currentPath = window.location.pathname.replace(/\/index\.html$/, "/");

document.querySelectorAll(".nav-links a").forEach((link) => {
  const linkPath = new URL(link.href).pathname.replace(/\/index\.html$/, "/");
  if (linkPath === currentPath) {
    link.setAttribute("aria-current", "page");
  }
});

const glossarySearch = document.querySelector("[data-glossary-search]");

if (glossarySearch) {
  const entries = [...document.querySelectorAll("[data-glossary-entry]")];

  glossarySearch.addEventListener("input", () => {
    const query = glossarySearch.value.trim().toLowerCase();

    entries.forEach((entry) => {
      const text = entry.textContent.toLowerCase();
      entry.hidden = query.length > 0 && !text.includes(query);
    });
  });
}

