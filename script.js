(() => {
  "use strict";

  const root = document.documentElement;

  const themeToggle = document.getElementById("themeToggle");
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("navDrawer");
  const navClose = document.getElementById("navClose");
  const yearEl = document.getElementById("year");

  const pages = [
    "home",
    "about",
    "experience",
    "work",
    "skills",
    "contact"
  ];

  let drawerCloseTimer = null;
  let lastFocusedElement = null;

  // ----------------------------------
  // CURRENT YEAR
  // ----------------------------------

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ----------------------------------
  // THEME MANAGEMENT
  // ----------------------------------

  function updateThemeButton() {
    if (!themeToggle) return;

    const isDark = root.dataset.theme !== "light";

    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to light theme" : "Switch to dark theme"
    );

    themeToggle.setAttribute(
      "aria-pressed",
      String(!isDark)
    );
  }

  updateThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        root.dataset.theme === "light" ? "dark" : "light";

      root.dataset.theme = nextTheme;

      try {
        localStorage.setItem("theme", nextTheme);
      } catch (error) {
        // Theme still changes for the current page
        // if browser storage is unavailable.
      }

      updateThemeButton();
    });
  }

  // ----------------------------------
  // MOBILE NAVIGATION
  // ----------------------------------

  function getDrawerControls() {
    if (!drawer) return [];

    return Array.from(
      drawer.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => {
      return element.offsetParent !== null;
    });
  }

  function openDrawer() {
    if (!drawer || !menuBtn) return;

    // Prevent an old close timer from hiding the open drawer.
    clearTimeout(drawerCloseTimer);

    lastFocusedElement = document.activeElement;

    drawer.hidden = false;

    // Allow the browser to render before applying the open class.
    requestAnimationFrame(() => {
      drawer.classList.add("open");
    });

    menuBtn.setAttribute("aria-expanded", "true");
    menuBtn.setAttribute("aria-label", "Close navigation menu");

    document.body.style.overflow = "hidden";

    const controls = getDrawerControls();

    if (controls.length > 0) {
      controls[0].focus();
    }
  }

  function closeDrawer(restoreFocus = false) {
    if (!drawer || !menuBtn) return;

    clearTimeout(drawerCloseTimer);

    const focusWasInsideDrawer = drawer.contains(
      document.activeElement
    );

    drawer.classList.remove("open");

    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open navigation menu");

    document.body.style.overflow = "";

    // Return focus before hiding the drawer.
    if (restoreFocus || focusWasInsideDrawer) {
      menuBtn.focus();
    }

    drawerCloseTimer = setTimeout(() => {
      // Do not hide a drawer that has been reopened.
      if (!drawer.classList.contains("open")) {
        drawer.hidden = true;
      }
    }, 280);
  }

  if (menuBtn && drawer) {
    menuBtn.setAttribute("aria-controls", "navDrawer");

    menuBtn.addEventListener("click", () => {
      const isOpen =
        menuBtn.getAttribute("aria-expanded") === "true";

      if (isOpen) {
        closeDrawer(true);
      } else {
        openDrawer();
      }
    });
  }

  if (navClose) {
    navClose.addEventListener("click", () => {
      closeDrawer(true);
    });
  }

  // Close when the dark background is clicked.
  if (drawer) {
    drawer.addEventListener("click", (event) => {
      if (event.target === drawer) {
        closeDrawer(true);
      }
    });
  }

  // ----------------------------------
  // KEYBOARD ACCESSIBILITY
  // ----------------------------------

  document.addEventListener("keydown", (event) => {
    if (!drawer || drawer.hidden) return;

    // Escape closes the menu.
    if (event.key === "Escape") {
      event.preventDefault();
      closeDrawer(true);
      return;
    }

    // Keep keyboard focus inside the open mobile drawer.
    if (event.key === "Tab") {
      const controls = getDrawerControls();

      if (controls.length === 0) return;

      const first = controls[0];
      const last = controls[controls.length - 1];

      if (event.shiftKey) {
        if (
          document.activeElement === first ||
          !drawer.contains(document.activeElement)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (
          document.activeElement === last ||
          !drawer.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    }
  });

  // ----------------------------------
  // PAGE NAVIGATION
  // ----------------------------------

  function showPage(id) {
    if (!pages.includes(id)) {
      id = "home";
    }

    // Display the selected page.
    pages.forEach((page) => {
      const section = document.getElementById(page);

      if (section) {
        section.classList.toggle(
          "active",
          page === id
        );
      }
    });

    // Update active navigation buttons.
    document
      .querySelectorAll(
        ".nav-links button[data-go], .nav-panel button[data-go]"
      )
      .forEach((button) => {
        if (button.dataset.go === id) {
          button.setAttribute("aria-current", "page");
        } else {
          button.removeAttribute("aria-current");
        }
      });

    // Return the page to the top.
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    // Close the mobile drawer after navigation.
    closeDrawer();
  }

  function navigateTo(id) {
    if (!pages.includes(id)) return;

    const newHash = `#${id}`;

    if (window.location.hash === newHash) {
      // Clicking the currently selected page still closes the drawer.
      showPage(id);
      return;
    }

    // Let the browser create a history entry.
    window.location.hash = id;
  }

  // Handle all navigation controls using event delegation.
  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const navigationControl = target.closest("[data-go]");

    if (!navigationControl) return;

    const id = navigationControl.dataset.go;

    if (!pages.includes(id)) return;

    event.preventDefault();

    navigateTo(id);
  });

  // Update the displayed page when the URL hash changes.
  // This also makes browser Back and Forward work.
  window.addEventListener("hashchange", () => {
    const id = window.location.hash.slice(1) || "home";

    showPage(id);
  });

  // ----------------------------------
  // INITIAL PAGE
  // ----------------------------------

  const initialPage = window.location.hash.slice(1);

  if (pages.includes(initialPage)) {
    showPage(initialPage);
  } else {
    showPage("home");

    // Replace only an invalid or missing initial hash.
    if (window.location.hash !== "#home") {
      history.replaceState(
        null,
        "",
        `${window.location.pathname}${window.location.search}#home`
      );
    }
  }

  // ----------------------------------
  // PROJECT FILTERS
  // ----------------------------------

  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");

  filters.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      // Update the selected filter button.
      filters.forEach((filterButton) => {
        filterButton.setAttribute(
          "aria-pressed",
          String(filterButton === button)
        );
      });

      // Show matching projects.
      projects.forEach((project) => {
        const category = project.dataset.category;

        const shouldShow =
          selectedFilter === "all" ||
          category === selectedFilter;

        project.hidden = !shouldShow;
      });
    });
  });

})();