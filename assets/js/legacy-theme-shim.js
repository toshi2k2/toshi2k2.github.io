(function () {
  // Match the primary pages' declared palettes on generated pages as well.
  if (!document.querySelector('meta[name="color-scheme"]')) {
    document.head.insertAdjacentHTML("beforeend", '<meta name="color-scheme" content="light dark">');
  }
  var storageKey = "theme";
  var root = document.documentElement;
  var mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function getSetting() {
    var stored;
    try { stored = localStorage.getItem(storageKey); } catch { return "system"; }
    if (stored === "light" || stored === "dark") {
      return stored;
    }
    return "system";
  }

  function resolveTheme(setting) {
    if (setting === "system") {
      return mediaQuery.matches ? "dark" : "light";
    }
    return setting;
  }

  function updateHighlight(theme) {
    var light = document.getElementById("highlight_theme_light");
    var dark = document.getElementById("highlight_theme_dark");
    if (!light || !dark) {
      return;
    }
    if (theme === "dark") {
      light.media = "none";
      dark.media = "";
    } else {
      dark.media = "none";
      light.media = "";
    }
  }

  function updateToggle(theme) {
    var toggle = document.querySelector("[data-theme-toggle]");
    var label = toggle && toggle.querySelector("[data-theme-label]");
    if (!toggle) {
      return;
    }
    toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    if (label) {
      label.textContent = theme === "dark" ? "Dark" : "Light";
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    updateToggle(theme);
    updateHighlight(theme);
  }

  function setThemeSetting(setting) {
    try {
      if (setting === "system") localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey, setting);
    } catch { /* Keep the session theme. */ }
    applyTheme(resolveTheme(setting));
  }

  window.determineThemeSetting = getSetting;
  window.determineComputedTheme = function () {
    return resolveTheme(getSetting());
  };
  window.setThemeSetting = setThemeSetting;

  applyTheme(resolveTheme(getSetting()));

  mediaQuery.addEventListener("change", function () {
    if (getSetting() === "system") applyTheme(resolveTheme("system"));
  });

  // The generated archives load this script before their shared header exists.
  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;
    updateToggle(root.dataset.theme);
    toggle.setAttribute("aria-label", "Dark mode");
    toggle.addEventListener("click", function () {
      setThemeSetting(root.dataset.theme === "dark" ? "light" : "dark");
    });
    var nav = document.querySelector(".site-nav");
    nav.id = "site-nav";
    var publications = nav.querySelector('a[href="/publications/"]').closest("li");
    var research = nav.querySelector('a[href="/research/"]').closest("li");
    publications.before(research);
    var talks = nav.querySelector('a[href="/misc/"]');
    talks.textContent = "Talks";
    talks.closest("li").insertAdjacentHTML("afterend", '<li><a href="/news/">News</a></li><li><a href="/cv/">CV</a></li>');
    document.querySelectorAll('a[href="/assets/pdf/PK_CVApr24.pdf"]').forEach(function (link) {
      link.href = "/cv/";
    });
    document.querySelector(".site-header").removeAttribute("id");
    document.body.id = "top";
    var footer = document.querySelector(".footer .container");
    if (footer) {
      footer.innerHTML = '<span>© 2026 Prakhar Kaushik</span><a href="/projects/">Projects</a><a href="/repositories/">Code</a><a href="#top">Back to top ↑</a>';
    }
    var icon = document.querySelector('link[rel~="icon"]');
    if (icon) icon.href = "/assets/img/coaster.png";
    toggle.insertAdjacentHTML("beforebegin", '<button type="button" data-search-open aria-label="Search site" hidden>Search</button>');
    toggle.insertAdjacentHTML("afterend", '<button type="button" class="menu-toggle" aria-controls="site-nav" aria-expanded="false" hidden>Menu</button>');
    var script = document.createElement("script");
    script.src = "/assets/js/reader.js?v=20261230";
    document.head.appendChild(script);
  });
})();
