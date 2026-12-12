(() => {
  const nav = [
    { href: "/", label: "Ju-Jail", logo: true },
    { href: "/docs/", label: "Documentation" },
    { href: "/api/", label: "API Reference" },
    { href: "/examples/", label: "Examples" },
    {
      href: "https://github.com/JuruSysadmin/ju-jail",
      label: "GitHub",
      external: true,
    },
    {
      href: "https://www.npmjs.com/package/@ju-jail2/sdk",
      label: "npm",
      external: true,
    },
  ];

  const docsNav = [
    {
      title: "Introduction",
      items: [{ href: "/docs/", label: "Overview" }],
    },
    {
      title: "Getting started",
      items: [
        { href: "/docs/getting-started/installation", label: "Installation" },
        { href: "/docs/getting-started/self-hosting", label: "Self-hosting" },
        { href: "/docs/getting-started/quickstart", label: "Quickstart" },
      ],
    },
    {
      title: "Sandbox",
      items: [
        { href: "/docs/sandbox/create-and-get", label: "Create and get" },
        { href: "/docs/sandbox/lifecycle", label: "Lifecycle" },
        { href: "/docs/sandbox/resource-limits", label: "Resource limits" },
      ],
    },
    {
      title: "Operations",
      items: [
        { href: "/docs/operations/commands", label: "Commands" },
        { href: "/docs/operations/files", label: "Files" },
        { href: "/docs/operations/streaming", label: "Streaming" },
        { href: "/docs/operations/pty", label: "PTY" },
        { href: "/docs/operations/cancellation", label: "Cancellation" },
      ],
    },
    {
      title: "Guides",
      items: [
        { href: "/docs/guides/nextjs", label: "Next.js" },
        { href: "/docs/guides/ai-agents", label: "AI Agents" },
        { href: "/docs/guides/large-files", label: "Large files" },
      ],
    },
    {
      title: "Infrastructure",
      items: [
        { href: "/docs/infrastructure/architecture", label: "Architecture" },
        { href: "/docs/infrastructure/networking", label: "Networking" },
        { href: "/docs/infrastructure/security", label: "Security" },
      ],
    },
  ];

  function normalizePath(pathname) {
    let path = pathname || "/";
    if (path.endsWith("/index.html")) path = path.slice(0, -10) || "/";
    if (path.endsWith(".html") && path !== "/index.html") {
      /* keep file path */
    } else if (!path.endsWith("/") && !path.includes(".")) {
      path += "/";
    }
    if (path === "/index.html" || path === "") path = "/";
    return path;
  }

  function stripHtml(path) {
    return path.replace(/\.html$/, "");
  }

  function isCurrent(href, pathname) {
    const current = stripHtml(normalizePath(pathname));
    const target = stripHtml(normalizePath(href));
    if (target === "/") return current === "/" || current === "/index";
    if (target === "/docs" || target === "/docs/") {
      return current === "/docs" || current === "/docs/" || current === "/docs/index";
    }
    if (target === "/api" || target === "/api/") {
      return current === "/api" || current.startsWith("/api/");
    }
    if (target === "/examples" || target === "/examples/") {
      return (
        current === "/examples" ||
        current === "/examples/" ||
        current.startsWith("/examples/")
      );
    }
    return current === target || current.startsWith(`${target}/`);
  }

  function renderHeader() {
    const path = location.pathname;
    const links = nav
      .filter((item) => !item.logo)
      .map((item) => {
        const attrs = item.external
          ? ' rel="noopener noreferrer" target="_blank"'
          : isCurrent(item.href, path)
            ? ' aria-current="page"'
            : "";
        return `<li><a href="${item.href}"${attrs}>${item.label}</a></li>`;
      })
      .join("");

    return `<div class="shell header-bar">
      <a class="logo" href="/"${isCurrent("/", path) ? ' aria-current="page"' : ""}>Ju-Jail</a>
      <nav aria-label="Principal">
        <ul>${links}</ul>
      </nav>
      <button type="button" id="theme-toggle" class="theme-toggle" aria-label="Usar tema escuro" data-scheme="light dark">
        <span class="theme-toggle-icon" aria-hidden="true"></span>
      </button>
    </div>`;
  }

  function renderFooter() {
    return `<div class="shell footer-inner">
      <p><strong>Ju-Jail</strong> · <a href="https://www.npmjs.com/package/@ju-jail2/sdk" rel="noopener noreferrer">@ju-jail2/sdk</a> v0.2.0 · Apache-2.0</p>
      <p><a href="https://github.com/JuruSysadmin/ju-jail" rel="noopener noreferrer">GitHub</a> · <a href="/docs/">Docs</a> · <a href="/api/">API</a></p>
    </div>`;
  }

  function renderDocsNav() {
    const path = location.pathname;
    const groups = docsNav
      .map((group) => {
        const items = group.items
          .map((item) => {
            const current = isCurrent(item.href, path)
              ? ' aria-current="page"'
              : "";
            return `<li><a href="${item.href}"${current}>${item.label}</a></li>`;
          })
          .join("");
        return `<div class="group">
          <p class="group-title">${group.title}</p>
          <ul>${items}</ul>
        </div>`;
      })
      .join("");
    return `<h2>Docs</h2>${groups}`;
  }

  function mount(selector, html, tag) {
    const host = document.querySelector(selector);
    if (!host) return;
    if (tag) {
      const el = document.createElement(tag);
      if (tag === "header") el.className = "site-header";
      if (tag === "footer") el.className = "site-footer";
      if (tag === "nav") {
        el.className = "docs-nav";
        el.setAttribute("aria-label", "Documentação");
      }
      el.innerHTML = html;
      host.replaceWith(el);
      return;
    }
    host.innerHTML = html;
  }

  mount("[data-site-header]", renderHeader(), "header");
  mount("[data-site-footer]", renderFooter(), "footer");
  mount("[data-docs-nav]", renderDocsNav(), "nav");
})();
