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

  // Scroll reveal
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealEls.forEach((el) => el.classList.add("in-view"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // Decision demo: one request, several contexts, real engine outputs
  const demo = document.getElementById("decide-demo");
  if (demo) {
    const tabs = Array.from(demo.querySelectorAll(".decide-case"));
    const panes = Array.from(demo.querySelectorAll(".decide-pane"));
    const select = (index, moveFocus) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.classList.toggle("active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.setAttribute("tabindex", active ? "0" : "-1");
        if (active && moveFocus) tab.focus();
      });
      panes.forEach((pane, i) => {
        pane.classList.toggle("active", i === index);
        if (i === index) {
          pane.removeAttribute("hidden");
        } else {
          pane.setAttribute("hidden", "");
        }
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(i));
      tab.addEventListener("keydown", (event) => {
        const last = tabs.length - 1;
        let target = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") target = (i + 1) % tabs.length;
        else if (event.key === "ArrowUp" || event.key === "ArrowLeft") target = (i - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") target = 0;
        else if (event.key === "End") target = last;
        if (target !== null) {
          event.preventDefault();
          select(target, true);
        }
      });
    });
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
