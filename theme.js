(() => {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (!(meta instanceof HTMLMetaElement)) return;

  const key = "color-scheme";
  const allowed = new Set(["light dark", "light", "dark"]);

  function readStored() {
    try {
      const value = localStorage.getItem(key);
      return value !== null && allowed.has(value) ? value : null;
    } catch {
      return null;
    }
  }

  function writeStored(value) {
    try {
      if (value === "light dark") localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch {
      /* persistence is optional */
    }
  }

  function apply(value) {
    meta.content = value;
    const toggle = document.getElementById("theme-toggle");
    if (!(toggle instanceof HTMLButtonElement)) return;
    const label =
      value === "dark"
        ? "Use light theme"
        : value === "light"
          ? "Use system theme"
          : "Use dark theme";
    toggle.setAttribute("aria-label", label);
    toggle.dataset.scheme = value;
  }

  apply(readStored() ?? "light dark");

  // chrome.js may inject the toggle after this script runs
  const observer = new MutationObserver(() => {
    apply(meta.content);
    if (document.getElementById("theme-toggle")) observer.disconnect();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest("#theme-toggle");
    if (!(toggle instanceof HTMLButtonElement)) return;
    const next =
      meta.content === "light dark"
        ? "dark"
        : meta.content === "dark"
          ? "light"
          : "light dark";
    writeStored(next);
    apply(next);
  });
})();
