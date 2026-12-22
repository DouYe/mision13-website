// Loaded inside the www recovery frame, only after the visitor requests a copy.
// No storage enumeration, writes, network calls, account data or vote identifiers.
(() => {
  "use strict";
  if (location.origin !== "https://www.mision13.com" || location.pathname !== "/previous-wishlist" ||
      window.parent === window) return;
  const rows = window.M13_FIRST_LOOK;
  const prefix = new URLSearchParams(location.search).has("qa") ? "m13_check_first_1_" : "m13_first_1_";
  let picks = null;
  try {
    if (Array.isArray(rows) && rows.length === 29) {
      picks = rows.filter(({sku}) => {
        const raw = localStorage.getItem(prefix + sku);
        try { return JSON.parse(raw)?.active === true; }
        catch { return false; }
      }).map(row => row.sku);
    }
  } catch { /* Report denied storage separately from an empty list. */ }
  window.parent.postMessage({type:"m13-previous-picks",picks},"https://mision13.com");
})();
