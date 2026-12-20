(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("navDrawer");
  const pages = ["home", "about", "experience", "work", "skills", "contact"];

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* Theme */
  function updateThemeButton() {
    const isDark = root.dataset.theme !== "light";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );
  }
  updateThemeButton();

  themeToggle.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch (_) {}
    updateThemeButton();
  });

  /* Navigation */
  function show(id, push) {
    if (pages.indexOf(id) < 0) id = "home";

    pages.forEach((p) => {
      const el = document.getElementById(p);
      if (el) el.classList.toggle("active", p === id);
    });

    document
      .querySelectorAll(".nav-links button, .nav-panel button[data-go]")
      .forEach((b) => {
        if (b.dataset.go === id) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });

    if (push) history.replaceState(null, "", "#" + id);
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeDrawer();
  }

  function openDrawer() {
    drawer.hidden = false;
    requestAnimationFrame(() => drawer.classList.add("open"));
    menuBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    setTimeout(() => {
      drawer.hidden = true;
    }, 280);
  }

  menuBtn.addEventListener("click", openDrawer);
  document.getElementById("navClose").addEventListener("click", closeDrawer);
  drawer.addEventListener("click", (e) => {
    if (e.target === drawer) closeDrawer();
  });

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-go]");
    if (t) {
      e.preventDefault();
      show(t.dataset.go, true);
    }
  });

  window.addEventListener("hashchange", () =>
    show(location.hash.slice(1) || "home")
  );
  if (location.hash) show(location.hash.slice(1));
  else show("home");

  /* Project filters */
  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      document.querySelectorAll(".filter").forEach((item) => {
        item.setAttribute("aria-pressed", String(item === button));
      });
      document.querySelectorAll(".project").forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });
})();
