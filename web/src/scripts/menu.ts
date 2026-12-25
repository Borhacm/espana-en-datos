// Menú de secciones en pantallas estrechas (layouts/Base.astro). Se cierra con Escape, al pulsar fuera o al seguir un enlace.
import { track } from "@bocalma/ds/analytics/core";

const btn = document.querySelector<HTMLButtonElement>("[data-menu]");
const nav = document.getElementById("site-nav");

if (btn && nav) {
  const isOpen = () => btn.getAttribute("aria-expanded") === "true";
  const set = (open: boolean) => {
    btn.setAttribute("aria-expanded", String(open));
    nav.toggleAttribute("data-open", open);
  };
  btn.addEventListener("click", () => {
    set(!isOpen());
    if (isOpen()) track("menu_open", {});
  });
  nav.addEventListener("click", (e) => { if ((e.target as Element).closest("a")) set(false); });
  document.addEventListener("click", (e) => {
    const t = e.target as Node;
    if (isOpen() && !nav.contains(t) && !btn.contains(t)) set(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isOpen()) return;
    set(false);
    btn.focus();
  });
}
