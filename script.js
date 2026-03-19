const storageKey = "intro_theme";

function setTheme(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  const pressed = theme === "light";
  const btn = document.getElementById("themeBtn");
  if (btn) btn.setAttribute("aria-pressed", String(pressed));
}

function getInitialTheme() {
  const saved = localStorage.getItem(storageKey);
  if (saved === "light" || saved === "dark") return saved;
  const prefersLight = window.matchMedia?.("(prefers-color-scheme: light)")?.matches;
  return prefersLight ? "light" : "dark";
}

function initTheme() {
  const theme = getInitialTheme();
  setTheme(theme);
  const btn = document.getElementById("themeBtn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    const next = current === "light" ? "dark" : "light";
    localStorage.setItem(storageKey, next);
    setTheme(next);
  });
}

function initYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = String(new Date().getFullYear());
}

function initPrint() {
  const btn = document.getElementById("printBtn");
  if (!btn) return;
  btn.addEventListener("click", () => window.print());
}

function initNavMenu() {
  const toggle = document.querySelector(".nav__toggle");
  const list = document.getElementById("navList");
  if (!(toggle instanceof HTMLButtonElement) || !list) return;

  function setOpen(isOpen) {
    toggle.setAttribute("aria-expanded", String(isOpen));
    list.dataset.open = isOpen ? "true" : "false";
  }

  setOpen(false);

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  list.addEventListener("click", (e) => {
    const target = e.target;
    if (target instanceof HTMLAnchorElement) setOpen(false);
  });

  document.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof Node)) return;
    if (!list.contains(t) && !toggle.contains(t)) setOpen(false);
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });
}

function initSmoothScroll() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
  document.documentElement.style.scrollBehavior = "smooth";
}

function initScrollSpy() {
  const links = Array.from(document.querySelectorAll(".nav__link")).filter(
    (a) => a instanceof HTMLAnchorElement,
  );
  if (links.length === 0) return;

  const linkById = new Map();
  for (const a of links) {
    const href = a.getAttribute("href") || "";
    const id = href.startsWith("#") ? href.slice(1) : "";
    if (id) linkById.set(id, a);
  }

  const sections = Array.from(document.querySelectorAll("section[id]")).filter(
    (s) => s instanceof HTMLElement,
  );

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio || 0) - (a.intersectionRatio || 0))[0];

      if (!visible?.target) return;
      const id = visible.target.getAttribute("id");
      if (!id) return;

      for (const a of links) a.removeAttribute("aria-current");
      const active = linkById.get(id);
      if (active) active.setAttribute("aria-current", "true");
    },
    {
      root: null,
      rootMargin: "-30% 0px -60% 0px",
      threshold: [0.15, 0.25, 0.35],
    },
  );

  for (const s of sections) observer.observe(s);
}

initTheme();
initYear();
initPrint();
initNavMenu();
initSmoothScroll();
initScrollSpy();

