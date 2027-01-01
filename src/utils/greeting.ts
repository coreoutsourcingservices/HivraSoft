/* Namaste screen aur welcome popup: sirf tab, jab site home par khule ya home refresh ho.
   Kisi dusre page se home par aane par nahi. Refresh par ye value phir false ho jati hai. */
let leftFirstPage = false;

export function markLeftFirstPage() {
  leftFirstPage = true;
}

export function shouldGreet() {
  if (leftFirstPage || window.location.pathname !== "/") return false;

  const type = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
  if (type === "reload") return true;

  /* Poore page load se apni hi site ke kisi page se aaye (ya browser Back). */
  return type !== "back_forward" && !document.referrer.startsWith(window.location.origin);
}
