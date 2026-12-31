// Run in the head so an explicit preference is applied before first paint.
(function () {
  const root = document.documentElement;
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  let saved;
  try { saved = localStorage.getItem("theme"); } catch { /* Storage may be disabled. */ }

  function apply() {
    const dark = saved === "dark" || (saved !== "light" && system.matches);
    root.dataset.theme = dark ? "dark" : "light";
    const button = document.querySelector("[data-theme-toggle]");
    if (!button) return;
    button.hidden = false;
    button.setAttribute("aria-pressed", String(dark));
    button.title = dark ? "Use light mode" : "Use dark mode";
    button.querySelector("[data-theme-label]").textContent = button.title;
  }

  apply();
  system.addEventListener("change", apply);
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
      saved = root.dataset.theme === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", saved); } catch { /* Keep the session theme. */ }
      apply();
    });
  });
})();
