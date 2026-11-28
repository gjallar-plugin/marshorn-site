document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const isOpen = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    links.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Bilingual switcher (EN / 繁中) with URL ?lang=zh support and localStorage persistence
  const langButtons = document.querySelectorAll("[data-set-lang]");
  const setLanguage = (lang) => {
    const normalized = lang === "zh" ? "zh" : "en";
    document.documentElement.setAttribute("data-lang", normalized);
    document.documentElement.setAttribute("lang", normalized === "zh" ? "zh-Hant" : "en");
    langButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-set-lang") === normalized);
    });
    try {
      localStorage.setItem("gjallar_site_lang", normalized);
    } catch (_) {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get("lang");
  let initialLang = "en";
  if (queryLang === "zh" || queryLang === "en") {
    initialLang = queryLang;
  } else {
    try {
      const saved = localStorage.getItem("gjallar_site_lang");
      if (saved === "zh" || saved === "en") {
        initialLang = saved;
      }
    } catch (_) {
      // Default to English
    }
  }
  setLanguage(initialLang);

  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setLanguage(btn.getAttribute("data-set-lang"));
    });
  });

  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
