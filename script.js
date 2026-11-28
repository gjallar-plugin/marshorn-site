document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Header background once the page is scrolled
  const header = document.getElementById("site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (reduceMotion) {
    document.querySelectorAll(".anim-svg").forEach((svg) => {
      if (typeof svg.pauseAnimations === "function") svg.pauseAnimations();
    });
  }

  // Count-up numbers
  const countEls = Array.from(document.querySelectorAll(".count[data-count]"));
  const formatCount = (el, value) => {
    const decimals = Number(el.getAttribute("data-decimals") || 0);
    el.textContent = value.toFixed(decimals);
  };
  const runCount = (el) => {
    const target = Number(el.getAttribute("data-count"));
    if (reduceMotion || target === 0) {
      formatCount(el, target);
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      formatCount(el, target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  // Scroll reveal
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach((el) => el.classList.add("in-view"));
    countEls.forEach((el) => formatCount(el, Number(el.getAttribute("data-count"))));
  } else {
    countEls.forEach((el) => formatCount(el, 0));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          entry.target.querySelectorAll(".count[data-count]").forEach(runCount);
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Walkthrough stepper
  const wt = document.getElementById("wt");
  const wtSvg = document.getElementById("wt-svg");
  if (wt && wtSvg) {
    const steps = Array.from(wt.querySelectorAll(".wt-step"));
    const total = steps.length;
    const DURATION = 6500;
    let current = 1;
    let elapsed = 0;
    let last = null;
    let hovered = false;
    let visible = false;

    const go = (n) => {
      current = n;
      elapsed = 0;
      wtSvg.setAttribute("data-step", String(n));
      steps.forEach((btn) => {
        const active = Number(btn.getAttribute("data-step")) === n;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
        const bar = btn.querySelector(".wt-bar i");
        if (bar) bar.style.width = "0%";
      });
    };

    steps.forEach((btn) => {
      btn.addEventListener("click", () => go(Number(btn.getAttribute("data-step"))));
    });
    wt.addEventListener("mouseenter", () => { hovered = true; });
    wt.addEventListener("mouseleave", () => { hovered = false; });

    if (!reduceMotion) {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          visible = entries[0].isIntersecting;
        }, { threshold: 0.25 }).observe(wt);
      } else {
        visible = true;
      }

      const tick = (now) => {
        if (last === null) last = now;
        const dt = now - last;
        last = now;
        if (visible && !hovered && !document.hidden) {
          elapsed += dt;
          const bar = steps[current - 1].querySelector(".wt-bar i");
          if (bar) bar.style.width = `${Math.min(100, (elapsed / DURATION) * 100)}%`;
          if (elapsed >= DURATION) go((current % total) + 1);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
});
