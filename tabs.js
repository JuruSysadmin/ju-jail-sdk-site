(() => {
  function activate(root, tab) {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    for (const button of tabs) {
      const selected = button === tab;
      button.setAttribute("aria-selected", selected ? "true" : "false");
      button.tabIndex = selected ? 0 : -1;
    }
    for (const panel of panels) {
      const match = panel.id === tab.getAttribute("aria-controls");
      panel.hidden = !match;
    }
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  function bind(root) {
    const tablist = root.querySelector('[role="tablist"]');
    if (!tablist) return;
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    tablist.addEventListener("click", (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (!(tab instanceof HTMLButtonElement) || !tabs.includes(tab)) return;
      activate(root, tab);
    });
    tablist.addEventListener("keydown", (event) => {
      const current = document.activeElement;
      if (!(current instanceof HTMLButtonElement) || !tabs.includes(current)) {
        return;
      }
      const index = tabs.indexOf(current);
      let next = -1;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        next = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        next = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = tabs.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      tabs[next].focus();
      activate(root, tabs[next]);
    });
  }

  for (const root of document.querySelectorAll("[data-tabs]")) {
    bind(root);
  }
})();
