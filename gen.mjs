#!/usr/bin/env node
/**
 * Generates static HTML pages for the Ju-Jail SDK site.
 * Run from site/: node gen.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));

function page({
  title,
  description,
  path,
  body,
  lang = "en",
  scripts = [],
  docs = false,
}) {
  const extra = scripts
    .map((s) => `    <script src="${s}" type="module"></script>`)
    .join("\n");
  const main = docs
    ? `<div class="shell docs-layout">
        <div data-docs-nav></div>
        <article class="docs-content">${body}</article>
      </div>`
    : body;

  return `<!DOCTYPE html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://sdk.infrapilot.lat${path}" />
    <link rel="canonical" href="https://sdk.infrapilot.lat${path}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="/styles.css" />
    <script src="/theme.js"></script>
  </head>
  <body>
    <a class="skip-link" href="#conteudo">Skip to content</a>
    <div data-site-header></div>
    <main id="conteudo">${main}</main>
    <div data-site-footer></div>
    <script src="/chrome.js" type="module"></script>
    <script src="/copy.js" type="module"></script>
${extra}
  </body>
</html>
`;
}

function codePanel(id, label, code) {
  return `<div class="panel copyable">
  <div class="panel-head">
    <span>${label}</span>
    <span class="copy">
      <button type="button" class="copy-button" command="--copy" commandfor="${id}" aria-label="Copy ${label}">Copy</button>
      <span class="tip" role="status"></span>
    </span>
  </div>
  <pre id="${id}" class="code" tabindex="0"><code>${code}</code></pre>
</div>`;
}

function write(rel, html) {
  const full = join(root, rel);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
  process.stdout.write(`wrote ${rel}\n`);
}

// --- Docs pages (English as primary OSS language) ---

const docs = [
  {
    file: "docs/index.html",
    path: "/docs/",
    title: "Documentation — Ju-Jail SDK",
    description: "Developer documentation for @ju-jail2/sdk and the self-hosted Ju-Jail Runtime.",
    body: `
<header class="page-hero">
  <h1>Documentation</h1>
  <p>Ju-Jail is a self-hosted Firecracker sandbox runtime with a TypeScript SDK for server-side consumers. Docs are in English; the product landing remains bilingual-friendly.</p>
</header>
<p>Start here:</p>
<ul>
  <li><a href="/docs/getting-started/installation">Installation</a> — host requirements and Firecracker binaries</li>
  <li><a href="/docs/getting-started/self-hosting">Self-hosting</a> — supervisor, API, health checks</li>
  <li><a href="/docs/getting-started/quickstart">Quickstart</a> — first sandbox with the SDK</li>
  <li><a href="/examples/">Examples</a> — copy-paste recipes</li>
  <li><a href="/api/">API Reference</a> — TypeDoc from public exports</li>
</ul>
<div class="callout warn">
  <p><strong>Security.</strong> The SDK is server-side only. Keep the API origin on loopback. Remote use requires Cloudflare Access and Go-side JWT validation; do not expose the API until the real Cloudflare smoke has passed.</p>
</div>`,
  },
  {
    file: "docs/getting-started/installation.html",
    path: "/docs/getting-started/installation",
    title: "Installation — Ju-Jail",
    description: "Install Ju-Jail Runtime prerequisites: Linux, KVM, Firecracker, jailer, guest artifacts.",
    body: `
<header class="page-hero"><h1>Installation</h1>
<p>Prepare a Linux host before installing <code>@ju-jail2/sdk</code>. The SDK alone cannot create sandboxes.</p></header>
<h2>Host requirements</h2>
<ul>
  <li>Linux <strong>x86_64</strong> (amd64) with KVM (<code>/dev/kvm</code>, API version 12)</li>
  <li>cgroups v2 mounted at <code>/sys/fs/cgroup</code></li>
  <li>Go <strong>1.27.5</strong> to build the <code>runner</code> binary from source</li>
  <li>Official Firecracker and jailer <strong>v1.17.0</strong> static PIE binaries</li>
</ul>
<h2>Build the Runtime</h2>
<p>From the <code>runner/</code> directory of <a href="https://github.com/JuruSysadmin/ju-jail">JuruSysadmin/ju-jail</a>:</p>
${codePanel("inst-build", "shell", `cd runner
go build -o bin/runner ./cmd/runner
./bin/runner doctor`)}
<p><code>doctor</code> checks Linux architecture, KVM, cgroups v2, TUN access, and whether <code>firecracker</code> / <code>jailer</code> are on <code>PATH</code>. Exit code <code>0</code> means prerequisites are satisfied.</p>
<h2>Firecracker and jailer</h2>
<p>Use the official static PIE release v1.17.0 (not dynamically linked distro packages). The supported layout is:</p>
<pre class="code"><code>/opt/ju-jail/firecracker/v1.17.0/firecracker
/opt/ju-jail/firecracker/v1.17.0/jailer</code></pre>
<p>Verify checksums before install. Procedure: <code>runner/docs/firecracker-binary-compatibility.md</code>.</p>
<h2>Guest artifacts</h2>
<ul>
  <li>Kernel: Amazon Linux microVM <strong>6.18.65+</strong></li>
  <li>Rootfs: Ubuntu <strong>24.04</strong> ext4 (offline profile)</li>
  <li>Manifest: guest-boot artifacts JSON for the operator</li>
</ul>
<p>See <code>runner/docs/first-boot-artifacts.md</code> and <code>first-boot-artifacts.json</code>.</p>
<h2>SDK package</h2>
${codePanel("inst-npm", "shell", `npm install @ju-jail2/sdk`)}
<p>Requires <strong>Node.js 24+</strong>. Use only in Route Handlers, Server Actions, or Node scripts on the same host as the Runtime.</p>`,
  },
  {
    file: "docs/getting-started/self-hosting.html",
    path: "/docs/getting-started/self-hosting",
    title: "Self-hosting — Ju-Jail",
    description: "Start the Ju-Jail supervisor and loopback HTTP API.",
    body: `
<header class="page-hero"><h1>Self-hosting</h1>
<p>Two processes: a privileged <code>supervisor</code> that owns Firecracker/jailer, and an unprivileged <code>api</code> on loopback.</p></header>
<h2>1. Verify the host</h2>
${codePanel("sh-doctor", "shell", `bin/runner doctor
# or JSON:
bin/runner doctor --json`)}
<h2>2. Supervisor config</h2>
<p>Example operator config (UIDs, paths, and unit names are operator-chosen):</p>
${codePanel(
  "sh-json",
  "JSON",
  `{
  "socket": "/run/ju-jail/supervisor.sock",
  "workspace": "/var/lib/ju-jail/work",
  "cgroup": "/sys/fs/cgroup/system.slice/ju-jail-supervisor.service",
  "manifest": "/etc/ju-jail/guest-boot-artifacts.json",
  "kernel": "/var/lib/ju-jail/artifacts/vmlinux",
  "rootfs": "/var/lib/ju-jail/artifacts/guest-rootfs.ext4",
  "firecracker": "/opt/ju-jail/firecracker/v1.17.0/firecracker",
  "jailer": "/opt/ju-jail/firecracker/v1.17.0/jailer",
  "auth_mode": "local",
  "frontend_uid": 944,
  "frontend_gid": 944,
  "guest_uid": 943,
  "guest_gid": 943,
  "max_sandboxes": 2,
  "default_ttl_seconds": 120,
  "max_ttl_seconds": 300
}`,
)}
<p>Run the supervisor under a systemd unit with <code>Delegate=cpu memory pids</code>, dedicated UIDs, and protected directories. Details: <code>runner/docs/phase-8-http-api.md</code>.</p>
<h2>3. Start supervisor and API</h2>
${codePanel(
  "sh-start",
  "shell",
  `runner supervisor --config /etc/ju-jail/supervisor.json
runner api --listen 127.0.0.1:8080 --supervisor-socket /run/ju-jail/supervisor.sock --auth-mode local`,
)}
<p>The API listens on a literal loopback address only. The SDK requires an HTTPS <code>baseUrl</code> (for example behind Cloudflare Access).</p>
<h2>4. Health and readiness</h2>
${codePanel(
  "sh-health",
  "shell",
  `curl -i http://127.0.0.1:8080/healthz
curl -i http://127.0.0.1:8080/readyz
# both return 204 on success`,
)}
<div class="callout warn">
  <p>Local mode has no authentication and is only for trusted development. Keep it on loopback and never route it through a public tunnel. Remote use requires <a href="https://github.com/JuruSysadmin/ju-jail/blob/main/docs/cloudflare-access.md">Cloudflare Access</a>, Go-side JWT validation, and a passed real Cloudflare smoke.</p>
</div>`,
  },
  {
    file: "docs/getting-started/quickstart.html",
    path: "/docs/getting-started/quickstart",
    title: "Quickstart — Ju-Jail SDK",
    description: "Create a sandbox, run /bin/echo, and stop.",
    body: `
<header class="page-hero"><h1>Quickstart</h1>
<p>Three steps: Runtime up, SDK installed, first command in a microVM.</p></header>
<ol class="steps">
  <li><p>Install and start the Runtime (<a href="/docs/getting-started/self-hosting">self-hosting</a>) until <code>/readyz</code> returns 204.</p></li>
  <li><p>Install the SDK.</p>${codePanel("qs-npm", "shell", `npm install @ju-jail2/sdk`)}</li>
  <li><p>Create a sandbox and run <code>/bin/echo</code> (available in the Ubuntu guest).</p>
${codePanel(
  "qs-ts",
  "TypeScript",
  `import { Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  ttlSeconds: 60,
});

try {
  const result = await sandbox.runCommand("/bin/echo", [
    "Hello from Ju-Jail",
  ]);
  console.log(result.stdout.toString("utf8"), result.exitCode);
} finally {
  await sandbox.stop();
}`,
)}
<aside class="demo-out" aria-label="Expected output">
  <p class="demo-label">Demonstration — expected output</p>
  <pre tabindex="0"><code>Hello from Ju-Jail
0</code></pre>
</aside>
  </li>
</ol>
<p>Guest executables used in smokes: <code>/bin/echo</code>, <code>/bin/cat</code>, <code>/bin/sh</code>, <code>/usr/bin/sha256sum</code>. Do not assume Python or Node inside the guest unless your image includes them.</p>`,
  },
  {
    file: "docs/sandbox/create-and-get.html",
    path: "/docs/sandbox/create-and-get.html",
    title: "Create and get — Ju-Jail SDK",
    description: "Sandbox.create and Sandbox.get.",
    body: `
<header class="page-hero"><h1>Create and get</h1>
<p><code>Sandbox.create</code> returns a ready handle. <code>Sandbox.get</code> reloads a snapshot by id.</p></header>
${codePanel(
  "cg-create",
  "TypeScript",
  `import { Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  profile: "offline",
  ttlSeconds: 60,
  // idempotencyKey: "optional-stable-key",
});

console.log(sandbox.id, sandbox.state, sandbox.expiresAt);

const again = await Sandbox.get(sandbox.id, {
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
});
console.log(again.state);`,
)}
<ul>
  <li>Default profile: <code>offline</code> (no guest network).</li>
  <li><code>state</code> and <code>expiresAt</code> are snapshots from the last create/get response.</li>
  <li><code>baseUrl</code> and <code>timeoutMs</code> are required on client options.</li>
</ul>`,
  },
  {
    file: "docs/sandbox/lifecycle.html",
    path: "/docs/sandbox/lifecycle.html",
    title: "Lifecycle — Ju-Jail SDK",
    description: "TTL, stop, and cleanup_pending.",
    body: `
<header class="page-hero"><h1>Lifecycle</h1>
<p>The Runtime owns the microVM independently of the HTTP request that created it.</p></header>
<ul>
  <li><strong>TTL</strong> — <code>ttlSeconds</code> bounds sandbox lifetime.</li>
  <li><strong>stop()</strong> — DELETE; <code>204</code> confirms release. <code>202</code> means cleanup still pending (<code>JuJailError</code> kind <code>cleanup_pending</code>); retry <code>stop</code> explicitly.</li>
  <li>The SDK does not automatically replay mutations with indeterminate outcomes.</li>
</ul>
${codePanel(
  "lc-stop",
  "TypeScript",
  `import { JuJailError, Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  ttlSeconds: 60,
});
try {
  // ... work ...
} finally {
  try {
    await sandbox.stop();
  } catch (error) {
    if (error instanceof JuJailError && error.kind === "cleanup_pending") {
      // poll Sandbox.get / retry stop after retryAfterSeconds
    } else {
      throw error;
    }
  }
}`,
)}`,
  },
  {
    file: "docs/sandbox/resource-limits.html",
    path: "/docs/sandbox/resource-limits.html",
    title: "Resource limits — Ju-Jail",
    description: "Admission, CPU, memory, storage quotas.",
    body: `
<header class="page-hero"><h1>Resource limits</h1>
<p>Limits are enforced by the Runtime, not by inventing SDK knobs.</p></header>
<ul>
  <li>Admission: pool size <code>max_sandboxes</code> (1–16); each slot reserves 1 CPU and 512 MiB on the host in the Phase 8 config model.</li>
  <li>Per-VM CPU, memory, swap, and tasks via cgroups v2.</li>
  <li>Workspace storage quotas (streaming phase).</li>
  <li>Small files API: up to 16 KiB per read/write.</li>
  <li>Streaming: up to 40 MiB per transfer.</li>
  <li>HTTP: header/body limits, concurrency caps, ~130s HTTP deadline on the API.</li>
</ul>
<p>Sources: <code>phase-8-http-api.md</code>, <code>resource-admission.md</code>, <code>guest-streaming.md</code>.</p>`,
  },
  {
    file: "docs/operations/commands.html",
    path: "/docs/operations/commands.html",
    title: "Commands — Ju-Jail SDK",
    description: "runCommand executable and args.",
    body: `
<header class="page-hero"><h1>Commands</h1>
<p><code>runCommand(executable, args?, options?)</code> sends a path and argument vector — no shell.</p></header>
${codePanel(
  "op-cmd",
  "TypeScript",
  `const result = await sandbox.runCommand("/bin/echo", ["Hello from Ju-Jail"], {
  timeoutMs: 5_000, // guest execution timeout (ms)
  // cwd, env, signal optional
});
// result.exitCode may be non-zero without throwing
console.log(result.stdout.toString("utf8"), result.stderr.toString("utf8"));`,
)}
<p>Guest <code>timeoutMs</code> is independent of the HTTP <code>timeoutMs</code> on the client.</p>`,
  },
  {
    file: "docs/operations/files.html",
    path: "/docs/operations/files.html",
    title: "Files — Ju-Jail SDK",
    description: "writeFile and readFile for small payloads.",
    body: `
<header class="page-hero"><h1>Files</h1>
<p>Small files (≤ 16 KiB on the HTTP API): <code>writeFile</code> / <code>readFile</code>.</p></header>
${codePanel(
  "op-files",
  "TypeScript",
  `await sandbox.writeFile("note.txt", "hello\\n");
const bytes = await sandbox.readFile("note.txt");
console.log(bytes.toString("utf8"));`,
)}
<p>Paths are relative to the guest workspace. For larger payloads use <a href="/docs/operations/streaming.html">streaming</a>.</p>`,
  },
  {
    file: "docs/operations/streaming.html",
    path: "/docs/operations/streaming.html",
    title: "Streaming — Ju-Jail SDK",
    description: "upload and download via HTTPS transfer leases.",
    body: `
<header class="page-hero"><h1>Streaming</h1>
<p><code>upload</code> / <code>download</code> transfer up to 40 MiB over HTTPS leases (direct object storage). The SDK verifies size and SHA-256 before success.</p></header>
${codePanel(
  "op-stream",
  "TypeScript",
  `import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";

await sandbox.upload("workbook.xlsx", createReadStream("./input.xlsx"));

const staging = await mkdtemp("./.ju-jail-download-");
const temporary = join(staging, "result");
try {
  await sandbox.download(
    "workbook.xlsx",
    createWriteStream(temporary, { flags: "wx", mode: 0o600 }),
  );
  await rename(temporary, "./result.xlsx");
} finally {
  await rm(staging, { recursive: true, force: true });
}`,
)}
<p>Publish the destination file only after <code>download</code> resolves. A failure may leave partial bytes.</p>`,
  },
  {
    file: "docs/operations/pty.html",
    path: "/docs/operations/pty.html",
    title: "PTY — Ju-Jail SDK",
    description: "Interactive guest PTY over WebSocket with sandbox.pty.create.",
    body: `
<header class="page-hero"><h1>PTY</h1>
<p><code>sandbox.pty.create</code> opens <code>GET /v1/sandboxes/{id}/pty</code> as <code>wss</code> (Cloudflare Access Service Token). Requires <code>sandbox:exec</code> and ownership. One guest operation at a time; session ends at 30 minutes or sandbox TTL.</p></header>
<h2>Wire protocol</h2>
<ul>
  <li><strong>Binary</strong> — PTY bytes (guest ↔ client)</li>
  <li><strong>Text resize</strong> — <code>{"type":"resize","cols":N,"rows":M}</code> (client → server)</li>
  <li><strong>Text exit</strong> — <code>{"type":"exit","exit_code":N}</code> (server → client)</li>
  <li><strong>Query</strong> — <code>cols</code> / <code>rows</code> (1–512, defaults 80×24)</li>
</ul>
${codePanel(
  "op-pty",
  "TypeScript",
  `import { UpstreamPtyError } from "@ju-jail2/sdk";

const pty = await sandbox.pty.create({
  cols: 80,
  rows: 24,
  onData: (data) => process.stdout.write(data),
  onExit: (code) => console.log("exit", code),
});
pty.send("uname -a\\n");
pty.resize(120, 40);
await pty.close();`,
)}
<p>Open or frame failures throw <code>UpstreamPtyError</code> (<code>kind: "transport"</code>), not a generic HTTP 502.</p>`,
  },
  {
    file: "docs/operations/cancellation.html",
    path: "/docs/operations/cancellation.html",
    title: "Cancellation — Ju-Jail SDK",
    description: "AbortSignal cancellation semantics.",
    body: `
<header class="page-hero"><h1>Cancellation</h1>
<p>Pass <code>signal</code> on any operation. Abort closes the HTTP operation; promises may still await stream finalizers.</p></header>
${codePanel(
  "op-cancel",
  "TypeScript",
  `import { JuJailError, Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  ttlSeconds: 60,
});
const controller = new AbortController();

try {
  const download = sandbox.download("proof.bin", /* Writable */, {
    signal: controller.signal,
  });
  controller.abort();
  await download;
} catch (error) {
  if (error instanceof JuJailError && error.kind === "cancelled") {
    console.log("cancelled");
  } else {
    throw error;
  }
} finally {
  await sandbox.stop();
}`,
)}`,
  },
  {
    file: "docs/guides/nextjs.html",
    path: "/docs/guides/nextjs.html",
    title: "Next.js — Ju-Jail SDK",
    description: "Use @ju-jail2/sdk from Route Handlers.",
    body: `
<header class="page-hero"><h1>Next.js</h1>
<p>Call the SDK only on the server. Keep the Runtime on loopback of that host.</p></header>
${codePanel(
  "g-next",
  "TypeScript",
  `import { Sandbox } from "@ju-jail2/sdk";

export async function POST() {
  const sandbox = await Sandbox.create({
    baseUrl: process.env.JU_JAIL_URL!,
    timeoutMs: 135_000,
    ttlSeconds: 60,
  });
  try {
    const result = await sandbox.runCommand("/bin/echo", ["ok"]);
    return Response.json({
      exitCode: result.exitCode,
      stdout: result.stdout.toString("utf8"),
    });
  } finally {
    await sandbox.stop();
  }
}`,
)}`,
  },
  {
    file: "docs/guides/ai-agents.html",
    path: "/docs/guides/ai-agents.html",
    title: "AI Agents — Ju-Jail SDK",
    description: "Pattern for agent tools using sandboxes.",
    body: `
<header class="page-hero"><h1>AI Agents</h1>
<p>Agents own prompts and tools; Ju-Jail owns isolation. Expose a server-side tool that creates a sandbox, runs work, then stops.</p></header>
${codePanel(
  "g-agent",
  "TypeScript",
  `import { Sandbox } from "@ju-jail2/sdk";

/** Example tool handler — not part of @ju-jail2/sdk */
export async function runInSandbox(argv: string[]) {
  const sandbox = await Sandbox.create({
    baseUrl: process.env.JU_JAIL_BASE_URL!,
    timeoutMs: 135_000,
    ttlSeconds: 120,
  });
  try {
    return await sandbox.runCommand("/bin/echo", argv);
  } finally {
    await sandbox.stop();
  }
}`,
)}
<p>Do not ship Runtime credentials or loopback URLs to the browser.</p>`,
  },
  {
    file: "docs/guides/large-files.html",
    path: "/docs/guides/large-files.html",
    title: "Large files & spreadsheets — Ju-Jail",
    description: "Process large workbooks with streaming uploads and downloads.",
    body: `
<header class="page-hero"><h1>Large files &amp; spreadsheets</h1>
<p>Use <code>upload</code> / <code>download</code> for workbooks up to the API limit (40 MiB). Integrity is checked with size and SHA-256 on the transfer lease.</p></header>
<ol>
  <li>Upload the spreadsheet with <code>upload</code>.</li>
  <li>Run a guest tool that exists on your image (for example <code>/usr/bin/sha256sum</code> for integrity checks). Do not assume LibreOffice/Python unless provisioned.</li>
  <li>Download results with <code>download</code> to a private temp file, then <code>rename</code> into place.</li>
</ol>
${codePanel(
  "g-xlsx",
  "TypeScript",
  `import { createHash } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";
import { Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  ttlSeconds: 120,
});
try {
  await sandbox.upload("input.xlsx", createReadStream("./input.xlsx"));
  const sum = await sandbox.runCommand("/usr/bin/sha256sum", [
    "/run/ju-jail-files/workspace/input.xlsx",
  ]);
  console.log(sum.stdout.toString("utf8"));

  const staging = await mkdtemp("./.ju-jail-download-");
  const temporary = join(staging, "out");
  try {
    await sandbox.download(
      "input.xlsx",
      createWriteStream(temporary, { flags: "wx", mode: 0o600 }),
    );
    await rename(temporary, "./verified.xlsx");
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
} finally {
  await sandbox.stop();
}`,
)}
<p>Local smoke evidence (not a production SLA): 30 MiB upload/download on the order of hundreds of MiB/s on the development host — see <code>guest-streaming.md</code>.</p>`,
  },
  {
    file: "docs/infrastructure/architecture.html",
    path: "/docs/infrastructure/architecture.html",
    title: "Architecture — Ju-Jail",
    description: "SDK to Firecracker to Guest Agent.",
    body: `
<header class="page-hero"><h1>Architecture</h1>
<p>The SDK hides sockets, jailer, vsock, and cleanup behind a small TypeScript surface.</p></header>
<figure class="arch">
  <figcaption>Next.js / AI Agents → TypeScript SDK → HTTP API → Runtime Supervisor → Firecracker / Jailer → virtio-vsock → Guest Agent → Linux workload</figcaption>
</figure>
<ul>
  <li>Privilege split: supervisor owns VMM; API runs unprivileged on loopback.</li>
  <li>Isolation: one Firecracker microVM per sandbox.</li>
  <li>Lifecycle: admission, TTL, reap, cleanup even if the client disconnects.</li>
  <li>Files: small PUT/GET and HTTPS transfer leases with SHA-256.</li>
</ul>`,
  },
  {
    file: "docs/infrastructure/networking.html",
    path: "/docs/infrastructure/networking.html",
    title: "Networking — Ju-Jail",
    description: "Offline default and controlled networking.",
    body: `
<header class="page-hero"><h1>Networking</h1>
<p>The <code>offline</code> profile keeps the guest without a network device. Opt-in networking is policy-driven on the Runtime; the public SDK does not expose port publishing or public HTTPS URLs.</p></header>
<p>Internal sockets are generation-scoped. See <code>runner/docs/guest-networking.md</code>.</p>`,
  },
  {
    file: "docs/infrastructure/security.html",
    path: "/docs/infrastructure/security.html",
    title: "Security — Ju-Jail",
    description: "Server-side SDK, explicit local mode and Cloudflare Access for remote API use.",
    body: `
<header class="page-hero"><h1>Security</h1></header>
<ul>
  <li>SDK is <strong>server-side</strong> (Node.js 24+).</li>
  <li>Local mode is <strong>unauthenticated</strong> and must be explicitly configured for trusted development.</li>
  <li>Cloudflare Access mode verifies signed JWTs in Go and applies principal scopes and sandbox ownership.</li>
  <li>The origin remains on <strong>loopback</strong>; Access and Tunnel provide remote transport and defense in depth.</li>
  <li>Do not expose the API remotely until the real Cloudflare smoke has passed.</li>
</ul>
<p>The documentation site may be public; the Runtime API must not be.</p>`,
  },
];

for (const doc of docs) {
  write(
    doc.file,
    page({
      title: doc.title,
      description: doc.description,
      path: doc.path,
      body: doc.body,
      docs: true,
    }),
  );
}

// --- Examples page ---
write(
  "examples/index.html",
  page({
    title: "Examples — Ju-Jail SDK",
    description: "Navigable examples for @ju-jail2/sdk using real public methods.",
    path: "/examples/",
    scripts: ["/tabs.js"],
    body: `
<header class="page-hero shell">
  <h1>Examples</h1>
  <p>All snippets use public <code>@ju-jail2/sdk</code> APIs. Outputs are labeled demonstrations. Guest binaries: <code>/bin/echo</code>, <code>/bin/cat</code>, <code>/bin/sh</code>, <code>/usr/bin/sha256sum</code>.</p>
</header>
<div class="shell" data-tabs>
  <div class="tabs" role="tablist" aria-label="Examples">
    <button type="button" role="tab" id="tab-qs" aria-controls="panel-qs" aria-selected="true">Quickstart</button>
    <button type="button" role="tab" id="tab-cmd" aria-controls="panel-cmd" aria-selected="false" tabindex="-1">Commands</button>
    <button type="button" role="tab" id="tab-files" aria-controls="panel-files" aria-selected="false" tabindex="-1">Files</button>
    <button type="button" role="tab" id="tab-stream" aria-controls="panel-stream" aria-selected="false" tabindex="-1">Streaming</button>
    <button type="button" role="tab" id="tab-pty" aria-controls="panel-pty" aria-selected="false" tabindex="-1">PTY</button>
    <button type="button" role="tab" id="tab-cancel" aria-controls="panel-cancel" aria-selected="false" tabindex="-1">Cancellation</button>
    <button type="button" role="tab" id="tab-err" aria-controls="panel-err" aria-selected="false" tabindex="-1">Errors</button>
    <button type="button" role="tab" id="tab-next" aria-controls="panel-next" aria-selected="false" tabindex="-1">Next.js</button>
    <button type="button" role="tab" id="tab-ai" aria-controls="panel-ai" aria-selected="false" tabindex="-1">AI Agents</button>
  </div>

  <div role="tabpanel" id="panel-qs" aria-labelledby="tab-qs">
    <p class="section-lede">Prerequisite: Runtime <code>/readyz</code> returns 204.</p>
    ${codePanel(
      "ex-qs",
      "TypeScript",
      `import { Sandbox } from "@ju-jail2/sdk";

const sandbox = await Sandbox.create({
  baseUrl: process.env.JU_JAIL_BASE_URL!,
  timeoutMs: 135_000,
  ttlSeconds: 60,
});
try {
  const result = await sandbox.runCommand("/bin/echo", ["Hello from Ju-Jail"]);
  console.log(result.stdout.toString("utf8"));
} finally {
  await sandbox.stop();
}`,
    )}
    <aside class="demo-out"><p class="demo-label">Demonstration — expected output</p><pre><code>Hello from Ju-Jail</code></pre></aside>
  </div>

  <div role="tabpanel" id="panel-cmd" aria-labelledby="tab-cmd" hidden>
    <p class="section-lede">Executable + args; non-zero exit codes are returned, not thrown.</p>
    ${codePanel(
      "ex-cmd",
      "TypeScript",
      `const result = await sandbox.runCommand("/bin/sh", [
  "-c",
  "printf 'out\\\\n'; printf 'err\\\\n' >&2; exit 7",
]);
console.log(result.exitCode, result.stdout.toString(), result.stderr.toString());`,
    )}
    <aside class="demo-out"><p class="demo-label">Demonstration — expected output</p><pre><code>7 out
err
</code></pre></aside>
  </div>

  <div role="tabpanel" id="panel-files" aria-labelledby="tab-files" hidden>
    <p class="section-lede">Small files via writeFile / readFile (API limit 16 KiB).</p>
    ${codePanel(
      "ex-files",
      "TypeScript",
      `await sandbox.writeFile("hello.txt", "Olá do Ju-Jail\\n");
const bytes = await sandbox.readFile("hello.txt");
const cat = await sandbox.runCommand("/bin/cat", [
  "/run/ju-jail-files/workspace/hello.txt",
]);
console.log(bytes.toString("utf8"), cat.stdout.toString("utf8"));`,
    )}
  </div>

  <div role="tabpanel" id="panel-stream" aria-labelledby="tab-stream" hidden>
    <p class="section-lede">upload / download with Node streams over HTTPS transfer leases; SDK verifies SHA-256.</p>
    ${codePanel(
      "ex-stream",
      "TypeScript",
      `import { createReadStream, createWriteStream } from "node:fs";
import { mkdtemp, rename, rm } from "node:fs/promises";
import { join } from "node:path";

await sandbox.upload("data.bin", createReadStream("./data.bin"));
const staging = await mkdtemp("./.ju-jail-download-");
const temporary = join(staging, "out");
try {
  await sandbox.download(
    "data.bin",
    createWriteStream(temporary, { flags: "wx", mode: 0o600 }),
  );
  await rename(temporary, "./data.out.bin");
} finally {
  await rm(staging, { recursive: true, force: true });
}`,
    )}
  </div>

  <div role="tabpanel" id="panel-pty" aria-labelledby="tab-pty" hidden>
    <p class="section-lede"><code>sandbox.pty.create</code> — interactive WebSocket PTY (<code>wss</code>).</p>
    ${codePanel(
      "ex-pty",
      "TypeScript",
      `const pty = await sandbox.pty.create({
  cols: 80,
  rows: 24,
  onData: (data) => process.stdout.write(data),
  onExit: (code) => console.log("exit", code),
});
pty.send("uname -a\\n");
pty.resize(120, 40);
await pty.close();`,
    )}
  </div>

  <div role="tabpanel" id="panel-cancel" aria-labelledby="tab-cancel" hidden>
    <p class="section-lede">AbortSignal → <code>JuJailError</code> kind <code>cancelled</code>.</p>
    ${codePanel(
      "ex-cancel",
      "TypeScript",
      `import { JuJailError } from "@ju-jail2/sdk";
import { Writable } from "node:stream";

const controller = new AbortController();
try {
  await sandbox.download(
    "proof.bin",
    new Writable({
      write(_c, _e, done) {
        controller.abort();
        done();
      },
    }),
    { signal: controller.signal },
  );
} catch (error) {
  if (error instanceof JuJailError && error.kind === "cancelled") {
    console.log("cancelled");
  } else throw error;
}`,
    )}
  </div>

  <div role="tabpanel" id="panel-err" aria-labelledby="tab-err" hidden>
    <p class="section-lede">Distinguish kinds: capacity, timeout, cancelled, cleanup_pending, indeterminate, …</p>
    ${codePanel(
      "ex-err",
      "TypeScript",
      `import { JuJailError, Sandbox } from "@ju-jail2/sdk";

try {
  await Sandbox.create({
    baseUrl: process.env.JU_JAIL_BASE_URL!,
    timeoutMs: 135_000,
    ttlSeconds: 60,
  });
} catch (error) {
  if (error instanceof JuJailError) {
    console.log(error.kind, error.status, error.requestId, error.outcomeUnknown);
  } else throw error;
}`,
    )}
  </div>

  <div role="tabpanel" id="panel-next" aria-labelledby="tab-next" hidden>
    <p class="section-lede">App Router Route Handler — server only.</p>
    ${codePanel(
      "ex-next",
      "TypeScript",
      `import { Sandbox } from "@ju-jail2/sdk";

export async function POST() {
  const sandbox = await Sandbox.create({
    baseUrl: process.env.JU_JAIL_URL!,
    timeoutMs: 135_000,
    ttlSeconds: 60,
  });
  try {
    const result = await sandbox.runCommand("/bin/echo", ["ok"]);
    return Response.json({
      exitCode: result.exitCode,
      stdout: result.stdout.toString("utf8"),
    });
  } finally {
    await sandbox.stop();
  }
}`,
    )}
  </div>

  <div role="tabpanel" id="panel-ai" aria-labelledby="tab-ai" hidden>
    <p class="section-lede">Server-side tool wrapper — pattern only, not an SDK method.</p>
    ${codePanel(
      "ex-ai",
      "TypeScript",
      `import { Sandbox } from "@ju-jail2/sdk";

export async function agentTool(args: string[]) {
  const sandbox = await Sandbox.create({
    baseUrl: process.env.JU_JAIL_BASE_URL!,
    timeoutMs: 135_000,
    ttlSeconds: 90,
  });
  try {
    return await sandbox.runCommand("/bin/echo", args);
  } finally {
    await sandbox.stop();
  }
}`,
    )}
  </div>
</div>`,
  }),
);

write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://sdk.infrapilot.lat/</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/</loc></url>
  <url><loc>https://sdk.infrapilot.lat/examples/</loc></url>
  <url><loc>https://sdk.infrapilot.lat/api/</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/getting-started/installation</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/getting-started/self-hosting</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/getting-started/quickstart</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/guides/large-files.html</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/operations/pty.html</loc></url>
  <url><loc>https://sdk.infrapilot.lat/docs/infrastructure/security.html</loc></url>
</urlset>
`,
);

write(
  "robots.txt",
  `User-agent: *
Allow: /

Sitemap: https://sdk.infrapilot.lat/sitemap.xml
`,
);

process.stdout.write("gen done\n");
