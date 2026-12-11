const timers = new WeakMap();

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), {
    value: text,
  });
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.top = "-9999px";
  document.body.append(field);
  field.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  field.remove();
  if (previousFocus instanceof HTMLElement) {
    previousFocus.focus();
  }
  return ok;
}

function tipFor(button) {
  const wrap = button.closest(".copy");
  return wrap?.querySelector('[role="status"]') ?? null;
}

function report(button, ok) {
  const tip = tipFor(button);
  clearTimeout(timers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  const message = ok ? "Copiado" : "Falha ao copiar";
  if (tip) tip.textContent = "";
  void button.offsetWidth;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  requestAnimationFrame(() => {
    if (tip) tip.textContent = message;
  });
  timers.set(
    button,
    window.setTimeout(() => {
      button.removeAttribute("data-copied");
      button.removeAttribute("data-failed");
      if (tip) tip.textContent = "";
    }, 2000),
  );
}

async function copy(button, target) {
  // Form controls use .value; innerText keeps rendered line breaks.
  const text = target.matches?.("input, textarea")
    ? target.value.trim()
    : target.innerText.trim();
  if (!text) {
    report(button, false);
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    report(button, true);
  } catch {
    report(button, legacyCopy(text));
  }
}

document.addEventListener(
  "command",
  (event) => {
    if (!event.command?.startsWith("--copy")) return;
    const button = event.source;
    if (!(button instanceof HTMLButtonElement)) return;
    event.preventDefault();
    void copy(button, event.target);
  },
  true,
);

if (!("CommandEvent" in window)) {
  document.addEventListener("click", (event) => {
    if (event.defaultPrevented) return;
    const button = event.target.closest('button[command^="--copy"]');
    if (!(button instanceof HTMLButtonElement)) return;
    const target = document.getElementById(button.getAttribute("commandfor"));
    if (!target) return;
    event.preventDefault();
    void copy(button, target);
  });
}
