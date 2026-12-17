/* MISIÓN13 · Demo catalog. The preview never sends a cart or personal details. */
(function () {
  const DATA = window.MISION13_PREVIEW;
  // The stylesheet is render-blocking. If it failed, keep the static recovery
  // message instead of exposing unstyled overlays and unusable cart controls.
  if (!DATA || (window.getComputedStyle &&
      !window.getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim())) return;
  const I18N = {
    "es": {
      "pageTitle": "MISIÓN13 · Vista previa de la colección",
      "previewBadge": "VISTA PREVIA",
      "navCatalog": "Catálogo",
      "navBuilder": "Packs",
      "navUpcoming": "En desarrollo",
      "navSquad": "Escuadrón",
      "navFaq": "Preguntas",
      "ariaNav": "Navegación principal",
      "ariaCartBtn": "Abrir carrito de prueba",
      "ariaCartDrawer": "Carrito de prueba",
      "ariaClose": "Cerrar",
      "currency": "Moneda de ejemplo",
      "samplePrices": "Precios de referencia",
      "automatic": "Automática",
      "language": "Idioma",
      "noPhoto": "Sin foto",
      "failedPhoto": "No se pudo cargar la foto",
      "photo": "Foto",
      "familyPhoto": "Figuras MISIÓN13 en una escena de escritorio",
      "counted": "Solo se cuentan los soportes de stop motion de la lista.",
      "unitGear": "Accesorios de Unidad 9 por confirmar.",
      "clearCart": "Vaciar carrito",
      "undo": "Deshacer",
      "undoEdit": "Deshacer cambio",
      "undoRemove": "Recuperar artículo",
      "switchVariant": "Cambiar versión",
      "combined": "Cantidades sumadas",
      "restored": "Carrito restaurado",
      "sessionWarning": "No pudimos guardar los cambios en esta pestaña. Si recargas, podrías perderlos.",
      "figures": "Figuras",
      "stands": "Soportes",
      "outsideMarket": "Tu mercado no tiene precios locales. Mostramos un ejemplo en USD.",
      "cartEdit": "Editar selección",
      "remove": "Quitar",
      "removed": "Artículo eliminado",
      "limit": "Máximo de 50 por versión",
      "unit": "por unidad",
      "countries": {"MXN":"México","USD":"Estados Unidos","EUR":"España","CLP":"Chile","PEN":"Perú"},
      "announcement": "Vista previa · Precios orientativos · Sin pedidos ni pagos",
      "heroEyebrow": "MISIÓN13 · COLECCIÓN 01",
      "heroH1": "ELIGE A TU <span>ESCUADRÓN.</span>",
      "heroLead": "Compara los seis colores de <strong>Base 13</strong>, descubre a los jefes y mira qué incluye cada pack. La tienda sigue en preparación.",
      "heroCta1": "Ver catálogo →",
      "heroCta2": "Comparar packs",
      "metric1": "Colores Base 13",
      "metric2": "Modelos de jefe",
      "metric3": "Combinaciones de pack",
      "heroFloatTag": "3 FIGURAS + 1 SOPORTE",
      "heroFloatTitle": "Trío RGB",
      "heroFloatBtn": "Ver pack",
      "heroLivePill": "IMAGEN DE REFERENCIA",
      "trust1T": "Individuales",
      "trust1P": "Elige un color del Escuadrón Base 13.",
      "trust2T": "Jefes",
      "trust2P": "Filo Oscuro, Clone 8, Aracno y Unidad 9.",
      "trust3T": "Packs fijos",
      "trust3P": "Revisa los colores y la cantidad de soportes de cada pack.",
      "trust4T": "Envío por confirmar",
      "trust4P": "Los precios son ejemplos. Las tarifas y fechas aún pueden cambiar.",
      "catKicker": "CATÁLOGO DE MUESTRA",
      "catTitle": "Figuras, packs y accesorios",
      "catSub": "Toca una imagen para ver los detalles. Las imágenes son ilustrativas. Los colores, los acabados y los accesorios finales pueden variar.",
      "bldKicker": "GUÍA DE PACKS",
      "bldTitle": "Compara las combinaciones",
      "bldSub": "Elige un pack para ver sus figuras y soportes. Los colores de cada combinación son fijos.",
      "bldTotalLbl": "Precio de ejemplo",
      "bldAddBtn": "Añadir pack",
      "upKicker": "LABORATORIO MISIÓN13",
      "upTitle": "¿Qué modelo te interesa?",
      "upSub": "Explora 16 ideas y guarda tus favoritas. Tus votos orientan el diseño. No se aceptan reservas.",
      "voteNotice": "El navegador guarda una referencia aleatoria por voto. En la vista previa pública se envía con el modelo para contar o retirar tu voto. Los totales públicos combinan los grupos pequeños.",
      "upRankBtn": "Ver resultados",
      "wlAdd": "♡ Añadir a mi lista",
      "wlAdded": "♥ Quitar de mi lista",
      "wlModalKicker": "IDEAS EN DESARROLLO",
      "wlModalTitle": "Votos de la comunidad",
      "parKicker": "PARA FAMILIAS",
      "parTitle": "Del boceto al movimiento",
      "parSub": "Imagina una escena de escritorio, dibuja las poses y explora personajes para tu próximo corto.",
      "par1T": "Planifica la escena",
      "par1P": "Elige dos personajes y piensa en qué cambia entre el primer cuadro y el último.",
      "par2T": "Edad y seguridad",
      "par2P": "Estos modelos pueden contener piezas pequeñas. La edad recomendada y las advertencias de cada producto están pendientes de revisión.",
      "par3T": "Disponibilidad",
      "par3P": "Aún no hay existencias a la venta. No envíes direcciones ni datos de pago.",
      "parCta": "Explorar figuras →",
      "sqKicker": "ARCHIVO DE PERSONAJES",
      "sqTitle": "Conoce al Escuadrón",
      "sqSub": "Compara a los seis personajes en la historia. Las puntuaciones son ficticias.",
      "sqRating": "NIVEL",
      "statPow": "PODER",
      "statSpd": "VELOCIDAD",
      "statCtl": "CONTROL",
      "sqBuyBtn": "Ver esta figura →",
      "epKicker": "EPISODIOS · @MISION13",
      "epTitle": "El Escuadrón en acción",
      "epSub": "Mira las historias en YouTube. Las figuras de los episodios pueden ser distintas a los modelos del catálogo.",
      "dropKicker": "MISIÓN13 STUDIO",
      "dropTitle": "Sigue las historias",
      "dropSub": "Encuentra más episodios en nuestros canales.",
      "faqKicker": "SOBRE ESTA VISTA PREVIA",
      "faqTitle": "Preguntas frecuentes",
      "footerNote": "Vista previa de MISIÓN13 · Referencia del diseño articulado",
      "footerSupport": "Soporte de MISIÓN13 Studio",
      "footerLive": "Visitar mision13.com",
      "footerPrivacy": "Privacidad",
      "footerTerms": "Términos",
      "cartTitle": "Carrito de prueba",
      "cartSubtotal": "Subtotal de ejemplo",
      "cartCheckout": "Revisar selección",
      "cartDemoNote": "Solo productos. Sin cálculo de envío ni cobro.",
      "chkKicker": "VISTA PREVIA",
      "chkTitle": "Tu selección",
      "chkDesc": "Este resumen es una simulación. No reserva existencias ni genera pedidos o cobros.",
      "chkClose": "Seguir explorando",
      "addBtn": "+ Añadir",
      "emptyCart": "Tu carrito de prueba está vacío.",
      "watchYt": "Ver en YouTube →",
      "addToCartFull": "Añadir a la prueba",
      "illustration": "Referencia visual",
      "standOnly": "Un soporte para figuras. La figura se vende por separado.",
      "oneFigure": "Una figura del color seleccionado.",
      "oneSet": "Una unidad del color seleccionado.",
      "unpictured": "Imagen pendiente",
      "model": "Modelo",
      "variant": "Versión",
      "stand": "soporte",
      "local": "Lista local · Sin voto público",
      "saved": "en tu lista",
      "saving": "Guardando…",
      "changed": "Tu selección cambió. Revísala y elige de nuevo si quieres.",
      "failed": "No pudimos confirmar tu cambio. Inténtalo de nuevo.",
      "stale": "No se pudo actualizar el recuento.",
      "votes": "Votos registrados",
      "sparse": "Aún hay pocos datos para ordenar los modelos.",
      "tied": "Las ideas con los mismos votos comparten puesto.",
      "storage": "Activa el almacenamiento local para guardar tu lista.",
      "pending": "La votación mide interés. No hay fecha de lanzamiento.",
      "more": "Aumentar cantidad",
      "less": "Reducir cantidad",
      "cats": {
        "all": "Todo",
        "bundles": "Packs",
        "core": "Base 13",
        "bosses": "Jefes",
        "accessories": "Accesorios"
      }
    },
    "en": {
      "pageTitle": "MISIÓN13 · Collection preview",
      "previewBadge": "PREVIEW",
      "navCatalog": "Catalog",
      "navBuilder": "Packs",
      "navUpcoming": "In development",
      "navSquad": "Squad",
      "navFaq": "FAQ",
      "ariaNav": "Main navigation",
      "ariaCartBtn": "Open demo cart",
      "ariaCartDrawer": "Demo cart",
      "ariaClose": "Close",
      "currency": "Example currency",
      "samplePrices": "Sample prices",
      "automatic": "Automatic",
      "language": "Language",
      "noPhoto": "No photo",
      "failedPhoto": "Photo unavailable",
      "photo": "Photo",
      "familyPhoto": "MISIÓN13 figures in a tabletop scene",
      "counted": "Only listed stop-motion stands are counted.",
      "unitGear": "Unidad 9 accessories are unconfirmed.",
      "clearCart": "Clear cart",
      "undo": "Undo",
      "undoEdit": "Undo change",
      "undoRemove": "Undo removal",
      "switchVariant": "Change version",
      "combined": "Quantities combined",
      "restored": "Cart restored",
      "sessionWarning": "Changes couldn’t be saved in this tab. Reloading may lose them.",
      "figures": "Figures",
      "stands": "Stands",
      "outsideMarket": "Local prices are unavailable for this market. Showing a USD example.",
      "cartEdit": "Edit selection",
      "remove": "Remove",
      "removed": "Item removed",
      "limit": "Maximum of 50 per variant",
      "unit": "each",
      "countries": {"MXN":"Mexico","USD":"United States","EUR":"Spain","CLP":"Chile","PEN":"Peru"},
      "announcement": "Preview · Sample prices · Orders and payments closed",
      "heroEyebrow": "MISIÓN13 · COLLECTION 01",
      "heroH1": "PICK YOUR <span>SQUAD.</span>",
      "heroLead": "Explore the six <strong>Base 13</strong> colors, meet the Bosses and see what's in each pack. The store is still in development.",
      "heroCta1": "View catalog →",
      "heroCta2": "Compare packs",
      "metric1": "Base 13 colors",
      "metric2": "Boss models",
      "metric3": "Pack combinations",
      "heroFloatTag": "3 FIGURES + 1 STAND",
      "heroFloatTitle": "RGB Trio",
      "heroFloatBtn": "View pack",
      "heroLivePill": "REFERENCE IMAGE",
      "trust1T": "Single figures",
      "trust1P": "Choose one of six Base 13 colors.",
      "trust2T": "Bosses",
      "trust2P": "Filo Oscuro, Clone 8, Aracno and Unidad 9.",
      "trust3T": "Fixed packs",
      "trust3P": "Check the colors and number of stands in each pack.",
      "trust4T": "Shipping to be confirmed",
      "trust4P": "Prices are examples. Rates and dates may change.",
      "catKicker": "PREVIEW CATALOG",
      "catTitle": "Figures, packs and accessories",
      "catSub": "Tap an image for details. These are reference images. Final colors, finishes and accessories may vary.",
      "bldKicker": "PACK GUIDE",
      "bldTitle": "Compare the lineups",
      "bldSub": "Select a pack to see its figures and stands. Each combination has fixed colors.",
      "bldTotalLbl": "Sample price",
      "bldAddBtn": "Add pack",
      "upKicker": "MISIÓN13 LAB",
      "upTitle": "Which ideas do you like?",
      "upSub": "Explore 16 ideas and save your favorites. Votes guide design decisions. Reservations are closed.",
      "voteNotice": "Your browser stores a random reference for each vote. On the public preview, it is sent with the model to count or remove your vote. Small groups are combined in public totals.",
      "upRankBtn": "View results",
      "wlAdd": "♡ Add to wishlist",
      "wlAdded": "♥ Remove from list",
      "wlModalKicker": "IDEAS IN DEVELOPMENT",
      "wlModalTitle": "Community votes",
      "parKicker": "FOR FAMILIES",
      "parTitle": "From sketch to motion",
      "parSub": "Plan a tabletop scene, sketch a pose and explore characters for your next short.",
      "par1T": "Plan a scene",
      "par1P": "Choose two characters and imagine what changes from the first frame to the last.",
      "par2T": "Age and safety",
      "par2P": "These models may contain small parts. Age guidance and warnings for each product are under review.",
      "par3T": "Availability",
      "par3P": "Sales are closed. Please do not send addresses or payment information.",
      "parCta": "Explore figures →",
      "sqKicker": "CHARACTER FILES",
      "sqTitle": "Meet the Squad",
      "sqSub": "Compare the six story characters. Their ratings are fictional.",
      "sqRating": "RATING",
      "statPow": "POWER",
      "statSpd": "SPEED",
      "statCtl": "CONTROL",
      "sqBuyBtn": "See this figure →",
      "epKicker": "EPISODES · @MISION13",
      "epTitle": "The Squad in action",
      "epSub": "Watch on YouTube. The figures in these episodes may differ from the preview models.",
      "dropKicker": "MISIÓN13 STUDIO",
      "dropTitle": "Follow the stories",
      "dropSub": "Find more episodes on our channels.",
      "faqKicker": "ABOUT THIS PREVIEW",
      "faqTitle": "Frequently asked questions",
      "footerNote": "MISIÓN13 preview · Articulated design reference",
      "footerSupport": "MISIÓN13 Studio support",
      "footerLive": "Visit mision13.com",
      "footerPrivacy": "Privacy",
      "footerTerms": "Terms",
      "cartTitle": "Demo cart",
      "cartSubtotal": "Sample subtotal",
      "cartCheckout": "Review selection",
      "cartDemoNote": "Merchandise only. No shipping quote or payment.",
      "chkKicker": "PREVIEW",
      "chkTitle": "Your selection",
      "chkDesc": "This is a demo summary. It does not reserve stock, create an order or take payment.",
      "chkClose": "Keep exploring",
      "addBtn": "+ Add",
      "emptyCart": "Your demo cart is empty.",
      "watchYt": "Watch on YouTube →",
      "addToCartFull": "Add to demo cart",
      "illustration": "Visual reference",
      "standOnly": "One display stand. Figure sold separately.",
      "oneFigure": "One figure in the selected color.",
      "oneSet": "One set in the selected color.",
      "unpictured": "Image pending",
      "model": "Model",
      "variant": "Version",
      "stand": "stand",
      "local": "Local wishlist · No public vote",
      "saved": "saved",
      "saving": "Saving…",
      "changed": "Your selection changed. Review it and choose again if needed.",
      "failed": "We could not confirm your change. Try again.",
      "stale": "Unable to refresh vote counts.",
      "votes": "Recorded votes",
      "sparse": "Too few votes to rank these ideas yet.",
      "tied": "Ideas with equal votes share a rank.",
      "storage": "Enable browser storage to save your picks.",
      "pending": "Votes measure interest. There is no launch date.",
      "more": "Increase quantity",
      "less": "Decrease quantity",
      "cats": {
        "all": "All",
        "bundles": "Packs",
        "core": "Base 13",
        "bosses": "Bosses",
        "accessories": "Accessories"
      }
    }
  };

  const byId = id => document.getElementById(id);
  // Market and language are independent. The edge only supplies a price-list hint.
  // A supported explicit selection always wins, including when storage is blocked.
  const formats = new Map([["USD","en-US"],["MXN","es-MX"],["EUR","es-ES"],["PEN","es-PE"],["CLP","es-CL"]]);
  const browserTags = typeof navigator === "undefined" ? [] :
    [navigator.language, ...(navigator.languages || [])].filter(Boolean);
  const prefKey = key => qaMode ? "m13_check_" + key : key;
  const readPref = key => { try { return localStorage.getItem(prefKey(key)); } catch { return null; } };
  const writePref = (key, value) => { try { localStorage.setItem(prefKey(key),value); } catch {} };
  const params = new URLSearchParams(window.location.search || "");
  const qaMode = params.has("qa");
  const language = [(params.get("lang") || "").toLowerCase(), readPref("mision13_lang"),
    ...browserTags.map(tag => tag.toLowerCase().split("-")[0])].find(v => v === "es" || v === "en");
  const hint = document.documentElement.dataset.market;
  const localeMarket = () => {
    for (const tag of browserTags) {
      try {
        const region = new Intl.Locale(tag).region;
        if (region) return [...formats].find(([,locale]) => locale.endsWith("-" + region))?.[0];
      } catch {}
    }
  };
  const explicitMarket = [(params.get("currency") || "").toUpperCase(), readPref("m13_preview_currency")]
    .find(code => formats.has(code));
  const guessedMarket = formats.has(hint) ? hint : (hint === "other" ? null : localeMarket());
  let automaticMarket = !explicitMarket;
  const state = {
    lang: language || DATA.defaultLang, currency: explicitMarket || guessedMarket || DATA.defaultCurrency,
    theme: readPref("m13_preview_theme") === "dark" ? "dark" : "hybrid",
    category: "all", activeSquadIdx: 0, currentPack: "M13-BUNDLE-TRIO-RGB",
    selections: new Map(), cart: new Map()
  };
  const t = key => I18N[state.lang][key];
  const label = pair => pair[state.lang];
  const moneyFormats = new Map([...formats].map(([currency,locale]) => {
    const digits = currency === "CLP" || currency === "MXN" ? 0 : 2;
    return [currency, new Intl.NumberFormat(locale, {
      style:"currency", currency, currencyDisplay:"code", minimumFractionDigits:digits, maximumFractionDigits:digits
    })];
  }));
  const money = n => moneyFormats.get(state.currency).format(n);
  const bySku = new Map();
  for (const product of DATA.products) {
    for (const variant of product.variants) {
      if (bySku.has(variant.sku)) throw new Error("Duplicate catalog SKU");
      bySku.set(variant.sku, { ...variant, product });
    }
    state.selections.set(product.id, product.variants[0].sku);
  }
  // A tab may retain demo quantities on refresh. Never restore prices or personal data.
  const cartKey = qaMode ? "m13_check_cart" : "m13_demo_cart_1";
  const maxPerVariant = 50;
  let sessionWarning = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey));
    if (Array.isArray(saved)) for (const entry of saved.slice(0, bySku.size)) {
      if (!Array.isArray(entry) || entry.length !== 2) continue;
      const [sku,qty] = entry;
      if (bySku.has(sku) && Number.isInteger(qty) && qty > 0 && qty <= maxPerVariant) state.cart.set(sku,qty);
    }
  } catch {}
  // Only stored cart lines supply these defaults. Never remember a separate browsing history.
  for (const sku of state.cart.keys()) {
    const item = bySku.get(sku);
    state.selections.set(item.product.id, sku);
    if (item.components) state.currentPack = sku;
  }
  function rememberCart() {
    try {
      if (state.cart.size) sessionStorage.setItem(cartKey,JSON.stringify([...state.cart]));
      else sessionStorage.removeItem(cartKey);
      sessionWarning = false;
    } catch {
      sessionWarning = true;
      // Prefer an empty reload to showing a stale selection after a failed write.
      try { sessionStorage.removeItem(cartKey); } catch {}
    }
  }
  const packs = [...bySku.values()].filter(item => item.components);
  const parts = item => item.components.map(sku => bySku.get(sku));
  // A bundle counts as one cart line. Show what the buyer would actually receive.
  function physicalSummary() {
    let figures = 0, stands = 0;
    for (const [sku,qty] of state.cart) {
      const item = bySku.get(sku);
      for (const p of item.components ? parts(item) : [item]) {
        if (p.product.category === "accessories") stands += qty;
        else figures += qty;
      }
    }
    return t("figures") + " " + figures + " · " + t("stands") + " " + stands;
  }
  let lastChange;
  function rememberEdit(label, sku) {
    lastChange = {label, sku, lines:new Map(state.cart), choices:new Map(state.selections), pack:state.currentPack};
  }
  function syncChoice(sku) {
    const item = bySku.get(sku);
    const key = item.product.id;
    if (state.selections.get(key) !== sku) {
      state.selections.set(key, sku);
      const card = byId("card-" + key);
      if (card) paintCard(card, item);
    }
    if (item.components && state.currentPack !== sku) {
      state.currentPack = sku;
      renderBuilder();
    }
  }
  const title = item => label(item.product.title) + (item.label ? " · " + label(item.label) : "");
  const price = item => item.product.prices[state.currency];
  const unitCents = item => Math.round(price(item) * 100);
  const cost = (item, qty) => money(unitCents(item) * qty / 100);
  const subtotal = () => [...state.cart].reduce((sum, [sku, qty]) => sum + unitCents(bySku.get(sku)) * qty, 0) / 100;
  const escape = text => String(text).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t("pageTitle");
    // A visitor can have the previous markup during a rolling asset update.
    byId("language-group")?.setAttribute("aria-label", t("language"));
    byId("hero-trio")?.setAttribute("alt",label(bySku.get("M13-BUNDLE-TRIO-RGB").product.title) + " · MISIÓN13");
    byId("family-photo")?.setAttribute("alt",t("familyPhoto"));
    document.querySelectorAll("[data-t]").forEach(el => el.textContent = t(el.dataset.t));
    document.querySelectorAll("[data-t-html]").forEach(el => el.innerHTML = t(el.dataset.tHtml));
    for (const [id, key] of [["main-nav", "ariaNav"], ["cart-drawer", "ariaCartDrawer"],
                            ["currency", "currency"], ["product-modal", "model"], ["checkout-modal", "chkTitle"], ["wishlist-stats-modal", "wlModalTitle"]]) {
      byId(id).setAttribute("aria-label", t(key));
    }
    document.querySelectorAll(".icon-close").forEach(b => b.setAttribute("aria-label", t("ariaClose")));
    for (const id of ["currency","cart-currency"]) {
      const sel = byId(id);
      const automaticLabel = t("automatic") + " · " + (guessedMarket || DATA.defaultCurrency);
      const code = byId(id + "-code");
      if (code) {
        // Older native options derive the value from the label. Never rename them.
        for (const opt of sel.options || []) {
          opt.textContent = opt.value === "auto" ? automaticLabel : opt.value + " · " + t("countries")[opt.value];
        }
        code.textContent = state.currency;
      }
      sel.value = state.currency;
      sel.setAttribute("aria-label",t("currency"));
      sel.title = automaticMarket ? automaticLabel : t("countries")[state.currency] + " · " + state.currency;
    }
    byId("market-note").textContent = automaticMarket && !guessedMarket ? t("outsideMarket") :
      t("samplePrices") + " · " + t("countries")[state.currency] + " (" + state.currency + ")" +
      (automaticMarket ? " · " + t("automatic") : "");
    document.querySelectorAll('a[href^="https://mision13.com/"]').forEach(a => {
      const link = new URL(a.href);
      link.searchParams.set("lang", state.lang);
      if (qaMode) link.searchParams.set("qa","1");
      a.href = link.href;
    });
    for (const key of ["lang","theme"]) {
      document.querySelectorAll(`[data-${key}]`).forEach(b => {
        if (key === "theme") {
          const light = b.dataset.theme === "hybrid";
          b.title = state.lang === "en" ? (light ? "Light theme" : "Dark theme") : (light ? "Tema claro" : "Tema oscuro");
          b.setAttribute("aria-label",b.title);
        }
        b.classList.toggle("is-active", b.dataset[key] === state[key]);
        b.setAttribute("aria-pressed", String(b.dataset[key] === state[key]));
      });
    }
    document.body.classList.toggle("theme-hybrid", state.theme === "hybrid");
  }

  // A vote is scoped to one idea and one add/remove cycle. A failed attempt keeps
  // its UUID for safe retries. Never write a public vote from a local preview.
  const live = !qaMode && window.location.origin === "https://preview.mision13.com";
  const ideas = DATA.upcomingProducts;
  const pending = new Set();
  const failures = new Map();
  const selected = new Set();
  const recognized = sku => ideas.some(idea => idea.sku === sku);
  const storageKey = sku => (qaMode ? "m13_check_vote_" : "m13_vote_2_") + sku;
  const isId = id => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id);
  const legacy = qaMode ? "m13_check_legacy" : "m13_wishlist_skus";
  function loadSelection() {
    selected.clear();
    let old;
    try { old = JSON.parse(localStorage.getItem(legacy)); } catch {}
    for (const { sku } of ideas) {
      try {
        const record = JSON.parse(localStorage.getItem(storageKey(sku)));
        if (record ? record.active === true : Array.isArray(old) && old.includes(sku)) selected.add(sku);
      } catch {}
    }
  }
  loadSelection();
  let counts = null;
  let refreshFailed = false;
  let revision = 0;
  const voteCount = sku => counts?.get(sku) ?? 0;
  const validCount = x => Number.isSafeInteger(x) && x >= 0;

  async function requestVotes(payload) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8500);
    try {
      const response = await fetch("/api/wishlist", {
        method: payload ? "POST" : "GET", cache: "no-store", credentials: "omit",
        redirect: "error", signal: controller.signal,
        ...(payload && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      });
      if (payload && response.status === 409) {
        const conflict = await response.json();
        if (conflict?.error === "retired_selection") return {retired:true};
      }
      if (!response.ok) throw Error("Unavailable");
      const data = await response.json();
      if (!data || data.error || data.note === "no_db") throw Error("Offline");
      return data;
    } finally { clearTimeout(timeout); }
  }

  async function syncWishlistCounts() {
    if (!live || pending.size) return;
    const seq = ++revision;
    try {
      const data = await requestVotes();
      if (seq !== revision) return;
      if (!data.totals || typeof data.totals !== "object" || Array.isArray(data.totals)) throw Error("No totals");
      const next = new Map();
      for (const { sku } of ideas) {
        const n = data.totals[sku] ?? 0;
        if (!validCount(n)) throw Error("Invalid count");
        next.set(sku, n);
      }
      counts = next;
      refreshFailed = false;
    } catch {
      if (seq !== revision) return;
      refreshFailed = true;
    }
    renderUpcoming();
    if (byId("wishlist-stats-modal").classList.contains("is-open")) renderRanking();
  }

  async function toggleWishlist(sku) {
    if (!recognized(sku) || pending.has(sku)) return;
    const active = selected.has(sku);
    const action = active ? "remove" : "add";
    pending.add(sku);
    failures.delete(sku);
    revision++;
    updateWish(sku);
    let storage = true;
    try {
      const key = storageKey(sku);
      let record;
      try { record = JSON.parse(localStorage.getItem(key)); } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
      }
      // A second tab can act before this tab receives the storage event.
      if (typeof record?.active === "boolean" && record.active !== active) {
        loadSelection();
        failures.set(sku,"changed");
        return;
      }
      const oldId = isId(record?.id) ? record.id : null;
      // Without an ID a legacy selection can be cleared locally only.
      const id = oldId || (!active && live ? crypto.randomUUID() : null);
      localStorage.setItem(key, JSON.stringify({ active, id }));
      if (live && id) {
        storage = false;
        const data = await requestVotes({ sku, action, lang: state.lang, vote_id: id });
        // An explicitly retired reference can never be accepted. Reset it only
        // on confirmed conflict. A network failure still retries the same ID.
        storage = true;
        const newest = JSON.parse(localStorage.getItem(key));
        if (newest?.id !== id || newest.active !== active || data.retired) {
          if (data.retired && newest?.id === id && newest.active === active) {
            localStorage.setItem(key,JSON.stringify({active:false,id:null}));
          }
          loadSelection();
          failures.set(sku,"changed");
          return;
        }
        storage = false;
        if (data.ok !== true || data.sku !== sku || data.action !== action || !validCount(data.count)) throw Error("Unconfirmed");
        if (counts) counts.set(sku, data.count);
      }
      storage = true;
      localStorage.setItem(key, JSON.stringify({ active: !active, id: active ? null : id }));
      if (active) selected.delete(sku);
      else selected.add(sku);
    } catch {
      failures.set(sku, storage ? "storage" : "failed");
    } finally {
      pending.delete(sku);
      updateWish(sku);
      if (live && !pending.size && (!counts || failures.size || refreshFailed)) syncWishlistCounts();
    }
  }

  function updateWish(sku) {
    const saved = selected.has(sku);
    const busy = pending.has(sku);
    for (const el of document.querySelectorAll(`[data-wl-sku="${sku}"]`)) {
      el.disabled = busy;
      el.setAttribute("aria-pressed", String(saved));
      el.classList.toggle("is-wished", saved);
      el.textContent = t(busy ? "saving" : saved ? "wlAdded" : "wlAdd");
      el.nextElementSibling.textContent = failures.has(sku) ? t(failures.get(sku)) : "";
    }
    document.querySelectorAll(`[data-score="${sku}"]`).forEach(el => {
      el.textContent = counts ? "♡ " + voteCount(sku) : "♡";
    });
    const note = !live ? t("local") : refreshFailed ? t("stale") : counts
      ? t("votes") + " · " + [...counts.values()].reduce((a,b) => a+b, 0) : "…";
    byId("wishlist-total-pill").textContent = `${note} · ${selected.size} ${t("saved")}`;
  }

  const wishButton = sku => `<button class="wishlist-btn" type="button" data-wl-sku="${sku}"></button><small role="status"></small>`;
  function renderUpcoming() {
    const grid = byId("upcoming-grid");
    if (!grid.childElementCount || grid.lang !== state.lang) {
      grid.lang = state.lang;
      grid.innerHTML = ideas.map(u => `
        <article class="upcoming-card">
          <button type="button" class="upcoming-media" data-idea="${u.sku}" aria-label="${escape(label(u.title))}">
            <img src="${u.image}" alt="${escape(label(u.title))}" loading="lazy" />
            <span class="upcoming-dev-pill">${label(u.category)}</span>
            <span class="upcoming-vote-pill" data-score="${u.sku}"></span>
          </button>
          <div class="upcoming-body">
            <div class="upcoming-sku">REF ${u.sku}</div>
            <h3 class="upcoming-title" data-idea="${u.sku}">${label(u.title)}</h3>
            <p class="upcoming-blurb">${label(u.blurb)}</p>
            ${wishButton(u.sku)}
          </div>
        </article>`).join("");
    }
    ideas.forEach(u => updateWish(u.sku));
  }

  function openUpcomingModal(sku) {
    const idea = ideas.find(u => u.sku === sku);
    if (!idea) return;
    const pictures = idea.gallery || [idea.image];
    byId("product-modal").setAttribute("aria-label",label(idea.title));
    byId("modal-amount").textContent = t("illustration");
    const box = byId("modal-content");
    box.innerHTML = `<div class="modal-grid"><div>
      <div class="idea-gallery"><img class="modal-img" id="idea-image" src="${pictures[0]}" alt="${escape(label(idea.title))}" /></div>
      ${pictures.length > 1 ? `<div class="modal-thumbs">${pictures.map((g,i) => `<button type="button" class="modal-thumb-btn" data-ug="${i}" aria-label="${t("photo")} ${i+1}" aria-pressed="${i === 0}"><img src="${g}" alt="" /></button>`).join("")}</div>` : ""}
      </div><div><div class="section-kicker">${label(idea.category)} · ${sku}</div>
      <h2>${label(idea.title)}</h2><p>${label(idea.blurb)}</p><p>${t("pending")}</p>
      ${wishButton(sku)}</div></div>`;
    const thumbs = box.querySelectorAll("[data-ug]");
    thumbs.forEach(b => b.onclick = () => {
      thumbs.forEach(thumb => thumb.setAttribute("aria-pressed",String(thumb === b)));
      const image = byId("idea-image");
      image.alt = label(idea.title) + " · " + t("photo") + " " + (Number(b.dataset.ug)+1);
      image.src = pictures[Number(b.dataset.ug)];
    });
    updateWish(sku);
    openOverlay("product-modal");
  }

  function rankIdeas() {
    const ordered = ideas.filter(u => voteCount(u.sku) > 0).sort((a,b) => voteCount(b.sku) - voteCount(a.sku));
    const total = ordered.reduce((sum,u) => sum + voteCount(u.sku), 0);
    const sparse = total < 5 || ordered.length < 2;
    let rank = 0;
    return { sparse, total, rows: ordered.map((u, i) => {
      const n = voteCount(u.sku);
      if (!i || n !== voteCount(ordered[i-1].sku)) rank = i+1;
      return { u, n, rank: sparse ? null : rank };
    }) };
  }

  function renderRanking() {
    const { rows, sparse, total } = rankIdeas();
    byId("wl-modal-sub").textContent = !live ? t("local") : refreshFailed ? t("stale")
      : !counts ? "…" : `${t("votes")} · ${total}. ${t(sparse ? "sparse" : "tied")}`;
    byId("wl-leaderboard-body").innerHTML = rows.map(({u, n, rank}) => `
      <div class="wl-rank-row"><span class="wl-rank-num">${rank ? "#" + rank : "–"}</span>
      <img src="${u.image}" alt=""><strong>${label(u.title)}</strong>
      <span class="wl-rank-votes">♡ ${n}</span></div>`).join("");
  }
  /* ---------- Meet the Squad ---------- */
  function renderSquad() {
    const tabs = document.getElementById("squad-tabs");
    const active = DATA.squad[state.activeSquadIdx] || DATA.squad[0];
    tabs.innerHTML = "";
    DATA.squad.forEach((m, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "squad-tab" + (idx === state.activeSquadIdx ? " is-active" : "");
      b.innerHTML = `<span class="color-chip${m.id === "white" ? " is-light-swatch" : ""}" style="background:${m.accent}"></span><span>${m.name[state.lang]}</span>`;
      b.setAttribute("aria-pressed",String(idx === state.activeSquadIdx));
      b.addEventListener("click", () => {
        state.activeSquadIdx = idx;
        renderSquad();
        tabs.children[idx].focus({preventScroll:true});
      });
      tabs.appendChild(b);
    });

    const imgEl = document.getElementById("squad-img");
    imgEl.src = active.image;
    imgEl.alt = `${active.name[state.lang]} — MISIÓN13`;
    document.getElementById("squad-portrait").style.borderColor = active.accent + "88";
    document.getElementById("squad-badge").textContent = active.badge[state.lang];
    document.getElementById("squad-name").textContent = active.name[state.lang];
    document.getElementById("squad-overall").textContent = active.featured ? "★ " + active.overall : String(active.overall);
    document.getElementById("squad-bio").textContent = active.bio[state.lang];
    document.getElementById("stat-pow-v").textContent = active.stats.power;
    document.getElementById("stat-spd-v").textContent = active.stats.speed;
    document.getElementById("stat-ctl-v").textContent = active.stats.control;
    document.getElementById("stat-pow-b").style.cssText = `width:${active.stats.power}%;background:${active.barColor};`;
    document.getElementById("stat-spd-b").style.cssText = `width:${active.stats.speed}%;background:${active.barColor};`;
    document.getElementById("stat-ctl-b").style.cssText = `width:${active.stats.control}%;background:${active.barColor};`;
    document.getElementById("squad-buy-btn").onclick = () => openProductModal("M13-688-51-" + active.colorId.toUpperCase());
  }

  /* ---------- Episodes & FAQ ---------- */
  function renderEpisodes() {
    const host = document.getElementById("episodes-grid");
    host.innerHTML = "";
    DATA.episodes.forEach((ep) => {
      const a = document.createElement("a");
      a.className = "ep-card";
      a.href = ep.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.innerHTML = `
        <div class="ep-thumb">
          <img src="${ep.thumb}" alt="" loading="lazy" />
          <div class="ep-play"><span>▶</span></div>
        </div>
        <div class="ep-body">
          <span class="ep-tag">${ep.tag[state.lang]}</span>
          <h3>${ep.title[state.lang]}</h3>
          <p>${ep.blurb[state.lang]}</p>
          <span class="ep-cta">${t("watchYt")}</span>
        </div>
      `;
      const thumb = a.querySelector("img");
      if (thumb) thumb.onerror = () => {
        thumb.onerror = null;
        if (!thumb.src.endsWith("/squad-red.jpg")) thumb.src = "assets/squad-red.jpg";
      };
      host.appendChild(a);
    });
  }

  function renderFaq() {
    const host = document.getElementById("faq-list");
    host.innerHTML = "";
    (DATA.faq[state.lang] || DATA.faq.es).forEach((item, idx) => {
      const d = document.createElement("details");
      d.className = "faq-item";
      if (idx === 0) d.open = true;
      const ans = item.a;
      d.innerHTML = `<summary><span>${item.q}</span><span class="faq-ico" aria-hidden="true"></span></summary><p>${ans}</p>`;
      host.appendChild(d);
    });
  }


  function renderFilters() {
    const host = byId("filter-bar");
    host.innerHTML = Object.entries(t("cats")).map(([id, name]) => {
      const n = DATA.products.filter(p => id === "all" || p.category === id).length;
      return `<button type="button" class="filter-pill${id===state.category?" is-active":""}" data-filter="${id}" aria-pressed="${id===state.category}">${name} (${n})</button>`;
    }).join("");
    host.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => {
      state.category = b.dataset.filter;
      renderFilters();
      renderProducts();
      host.querySelector(`[data-filter="${state.category}"]`).focus();
    });
  }

  // A broken image must not erase the variant or hide the rest of a pack.
  function photoFailed(img) {
    if (img?.tagName !== "IMG") return;
    if (!img.closest(".product-media,.preview-photo,.slot-card")) {
      // Keep gallery and squad images mounted so the next selection can load.
      img.classList.add("photo-offline");
      return;
    }
    const tile = document.createElement("span");
    tile.className = "pending-photo";
    const small = img.closest(".compact,.parts-grid,.slot-card");
    tile.setAttribute("role","img");
    tile.setAttribute("aria-label", t("failedPhoto") + " · " + img.alt);
    if (!small) {
      const hint = document.createElement("small");
      hint.textContent = t("failedPhoto");
      tile.appendChild(hint);
    }
    tile.append(small ? t("noPhoto") : img.alt);
    img.replaceWith(tile);
  }
  document.addEventListener("error", e => photoFailed(e.target), true);
  document.addEventListener("load", e => {
    if (e.target?.tagName === "IMG") e.target.classList.remove("photo-offline");
  }, true);
  document.querySelectorAll("img").forEach(img => {
    if (img.complete && !img.naturalWidth) photoFailed(img);
  });

  // Build a pack thumbnail from actual components, so no photo implies a
  // different selection. Unphotographed colors use a labeled typographic tile.
  function imageFor(item, small = false) {
    if (item.components) {
      const cells = parts(item);
      return `<span class="parts-grid" style="--part-cols:${cells.length === 8 ? 4 : 2}">${cells.map(part => imageFor(part, true)).join("")}</span>`;
    }
    if (item.image) return `<img src="${item.image}" alt="${escape(title(item))}" loading="lazy">`;
    if (small) return `<span class="pending-photo">${t("noPhoto")}</span>`;
    return `<span class="pending-photo"><small>${t("unpictured")}</small>${label(item.label || item.product.title)}</span>`;
  }

  function packSize(item) {
    const pieces = parts(item);
    const stands = pieces.filter(p => p.product.category === "accessories").length;
    return (pieces.length - stands) + " " + t("figures").toLowerCase() + " + " +
      stands + " " + (stands === 1 ? t("stand") : t("stands").toLowerCase());
  }

  // A model may be shown using a stand. Count separately listed stands only.
  const hasUnit9 = item => item.product.id === "dummy-9" ||
    Boolean(item.components && parts(item).some(part => part.product.id === "dummy-9"));
  const gearNote = () => t("unitGear") + " " + t("counted");
  const firstUnit9 = () => [...state.cart.keys()].find(sku => hasUnit9(bySku.get(sku)));
  function contents(item, showNote = true) {
    const note = showNote && hasUnit9(item) ? " " + gearNote() : "";
    if (!item.components) {
      if (item.product.category === "accessories") return t("standOnly");
      return t(item.product.id === "spider-mech" ? "oneSet" : "oneFigure") + note;
    }
    const colors = [], others = [];
    for (const part of parts(item)) {
      if (part.product.category === "core") colors.push(label(part.label));
      else if (part.product.category !== "accessories") others.push(title(part));
    }
    return [packSize(item), "Base 13 (" + colors.join(", ") + ")", ...others].join(" · ") +
      (note ? "." + note : "");
  }

  function selector(item, inCart = 0) {
    const choices = item.product.variants;
    if (choices.length === 1) return "";
    const aria = inCart ? t("switchVariant") + " · " + title(item) : t("variant") + " · " + label(item.product.title);
    return `<label class="variant-picker">
      <span aria-hidden="true">${escape(label(item.label))}</span>
      <select class="variant-select" aria-label="${escape(aria)}">
       ${choices.map(v => {
          const same = item.sku === v.sku;
          const tooMany = inCart && !same && (state.cart.get(v.sku) || 0) + inCart > maxPerVariant;
          return `<option value="${v.sku}" ${same ? "selected" : tooMany ? "disabled" : ""}>${escape(label(v.label))}${tooMany ? " · " + t("limit") : ""}</option>`;
       }).join("")}
     </select></label>`;
  }

  function paintCard(card, item) {
    const p = item.product;
    const sku = item.sku;
    card.dataset.sku = sku;
    card.innerHTML = `<button type="button" class="product-media" aria-label="${escape(title(item))}">
        ${imageFor(item)}
        <span class="card-badge tone-crimson">${t("cats")[p.category]}</span>
      </button>
      <div class="product-body">
        <h3 class="product-title">${label(p.title)}</h3>
        <p class="product-sub">${item.components ? packSize(item) : hasUnit9(item) ? t("unitGear") : contents(item)}</p>
        ${selector(item)}
        <div class="product-foot">
          <div class="price-stack"><span class="price-now">${money(price(item))}</span></div>
          <button class="btn btn-primary btn-sm" type="button">${t("addBtn")}</button>
        </div>
      </div>`;
    card.querySelector(".product-media").onclick = card.querySelector(".product-title").onclick = () => openProductModal(sku);
    card.querySelector(".btn").setAttribute("aria-label", t("addBtn") + " · " + title(item));
    card.querySelector(".btn").onclick = () => addToCart(sku);
    const pick = card.querySelector("select");
    if (pick) pick.onchange = () => {
      syncChoice(pick.value);
      card.querySelector("select").focus({ preventScroll: true });
    };
  }

  function renderProducts() {
    const grid = byId("product-grid");
    grid.innerHTML = "";
    for (const p of DATA.products) {
      if (state.category !== "all" && p.category !== state.category) continue;
      const card = document.createElement("article");
      card.className = "product-card" + (state.category === "all" && p.id === "pack-trio-rgb" ? " is-featured" : "");
      card.id = "card-" + p.id;
      paintCard(card, bySku.get(state.selections.get(p.id)));
      grid.appendChild(card);
    }
  }

  function openProductModal(sku, update = false) {
    const item = bySku.get(sku);
    if (!item) return;
    const box = byId("modal-content");
    byId("product-modal").setAttribute("aria-label",title(item));
    byId("modal-amount").textContent = t("bldTotalLbl") + " · " + money(price(item));
    box.innerHTML = `<div class="modal-grid">
        <div class="preview-photo">${imageFor(item)}</div>
        <div><div class="section-kicker">${t("illustration")}</div>
        <h2>${label(item.product.title)}</h2>${selector(item)}
        <p class="modal-includes">${contents(item)}</p>
        <button class="btn btn-primary btn-full" id="modal-add-btn" type="button">${t("addToCartFull")} · ${money(price(item))}</button>
        <p class="product-sub safety">${t("par2P")}</p>
        <p class="product-sub">${sku}</p></div>
      </div>`;
    byId("modal-add-btn").onclick = () => addToCart(sku);
    const pick = box.querySelector("select");
    if (pick) pick.onchange = () => {
      syncChoice(pick.value);
      openProductModal(pick.value, true);
    };
    if (update) pick?.focus({ preventScroll: true });
    else openOverlay("product-modal");
  }

  function renderBuilder() {
    const host = byId("builder-tiers");
    const active = bySku.get(state.currentPack);
    host.innerHTML = packs.map(item => `
      <button type="button" class="tier-btn${active === item ? " is-active" : ""}" data-pack="${item.sku}" aria-pressed="${active === item}">
        <span class="tier-name">${title(item)}</span>
        <span class="tier-price">${money(price(item))}</span>
      </button>`).join("");
    host.querySelectorAll("button").forEach(b => b.onclick = () => {
      syncChoice(b.dataset.pack);
      host.querySelector(`[data-pack="${state.currentPack}"]`).focus({ preventScroll: true });
    });
    const slots = byId("builder-slots");
    slots.style.gridTemplateColumns = "repeat(" + Math.min(active.components.length, 4) + ",minmax(0,1fr))";
    slots.innerHTML = parts(active).map(p => `<div class="slot-card is-filled">
      ${imageFor(p)}<div class="slot-label">${p.product.category === "core" ? label(p.label) : label(p.product.title)}</div>
    </div>`).join("");
    byId("builder-tip").textContent = contents(active);
    byId("builder-price").textContent = money(price(active));
    byId("builder-add-btn").onclick = () => addToCart(active.sku);
  }

  function focusCart(sku, button) {
    const list = byId("cart-items");
    const row = [...list.querySelectorAll(".cart-item")].find(x => x.dataset.sku === sku);
    const target = row && row.querySelector(button);
    if (target) {
      const btn = target.disabled ? row.querySelector(button === "[data-dec]" ? "[data-inc]" : "[data-dec]") : target;
      btn.focus({preventScroll:true});
      if (button === "select") row.scrollIntoView({block:"nearest"});
      btn.scrollIntoView({block:"nearest"});
    }
    else byId("close-cart-btn").focus({preventScroll:true});
  }
  function addToCart(sku) {
    if (!bySku.has(sku)) return;
    lastChange = null;
    const n = Math.min(maxPerVariant, (state.cart.get(sku) || 0) + 1);
    // Last added is also the selected variant on a reload.
    state.cart.delete(sku);
    state.cart.set(sku,n);
    rememberCart();
    renderCart();
    openOverlay("cart-drawer");
    syncChoice(sku);
    const row = [...byId("cart-items").querySelectorAll(".cart-item")].find(x => x.dataset.sku === sku);
    row?.scrollIntoView({block:"nearest"});
    byId("cart-status").textContent = title(bySku.get(sku)) + " × " + n + (n === maxPerVariant ? " · " + t("limit") : "");
  }

  function replaceVariant(sku, to, qty) {
    const before = bySku.get(sku);
    const after = bySku.get(to);
    const already = state.cart.get(to) || 0;
    if (!before || !after || before.product !== after.product || sku === to ||
        !Number.isInteger(qty) || qty < 1 || qty !== state.cart.get(sku) ||
        already + qty > maxPerVariant) return false;
    rememberEdit("undoEdit", sku);
    state.cart.delete(sku);
    state.cart.delete(to);
    state.cart.set(to, already + qty);
    rememberCart();
    syncChoice(to);
    renderCart();
    focusCart(to, "select");
    byId("cart-status").textContent = (already ? t("combined") + " · " : "") +
      title(after) + " × " + (already + qty);
    return true;
  }
  function changeQuantity(sku, previous, qty, control) {
    const item = bySku.get(sku);
    if (!item || state.cart.get(sku) !== previous || !Number.isInteger(qty) ||
        qty < 0 || qty > maxPerVariant || qty === previous) return;
    if (qty === 0) {
      rememberEdit("undoRemove", sku);
      state.cart.delete(sku);
      const remaining = [...state.cart.keys()].reverse().find(key => bySku.get(key).product === item.product);
      if (remaining) syncChoice(remaining);
    } else {
      lastChange = null;
      state.cart.set(sku, qty);
    }
    rememberCart();
    renderCart();
    if (qty) focusCart(sku, control);
    else byId(state.cart.size ? "cart-undo" : "cart-clear").focus();
    byId("cart-status").textContent = title(item) + (qty ? " × " + qty : " · " + t("removed"));
  }

  function renderCart() {
    const count = [...state.cart.values()].reduce((sum, n) => sum + n, 0);
    byId("header-cart-count").textContent = count > 99 ? "99+" : String(count);
    byId("cart-check").hidden = !count && !lastChange;
    byId("cart-undo").hidden = !count || !lastChange;
    byId("cart-undo").textContent = lastChange ? t(lastChange.label) : "";
    byId("cart-storage").hidden = !sessionWarning;
    byId("cart-storage").textContent = sessionWarning ? t("sessionWarning") : "";
    byId("cart-units").textContent = count ? physicalSummary() : "";
    byId("cart-clear").textContent = t(count ? "clearCart" : "undo");
    byId("open-cart-btn").setAttribute("aria-label",t("ariaCartBtn") + " (" + count + ")");
    byId("cart-subtotal").textContent = money(subtotal());
    byId("checkout-demo-btn").disabled = !count;
    const list = byId("cart-items");
    list.innerHTML = !count ? `<p>${t("emptyCart")}</p>` : "";
    const noteSku = firstUnit9();
    for (const [sku, n] of state.cart) {
      const item = bySku.get(sku);
      const row = document.createElement("div");
      row.className = "cart-item";
      row.dataset.sku = sku;
      row.innerHTML = `<div class="preview-photo compact">${imageFor(item,true)}</div>
        <div><strong>${escape(label(item.product.title))}</strong>
        ${selector(item,n)}
        <div class="cart-ref">${sku}</div>
        ${item.components || item.product.category === "accessories" ? `<div class="cart-ref">${contents(item,false)}</div>` : ""}
        ${sku === noteSku ? `<div class="cart-ref">${gearNote()}</div>` : ""}
        <div class="cart-unit">${cost(item,1)} · ${t("unit")}</div>
        <div class="cart-qty">
          <button type="button" data-dec aria-label="${t("less")} · ${escape(title(item))}" ${n===1?"disabled":""}>−</button><span>${n}</span>
          <button type="button" data-inc aria-label="${t("more")} · ${escape(title(item))}" ${n===maxPerVariant?"disabled":""}>+</button>
          <strong>${cost(item,n)}</strong>
        </div>
        <button type="button" class="remove-line" data-remove aria-label="${t("remove")} · ${escape(title(item))}">${t("remove")}</button>
        ${n===maxPerVariant?`<span class="cart-ref"> · ${t("limit")}</span>`:""}
        </div>`;
      const pick = row.querySelector("select");
      if (pick) pick.onchange = () => {
        if (!replaceVariant(sku, pick.value, n)) pick.value = sku;
      };
      row.querySelector("[data-dec]").onclick = () => { if (n > 1) changeQuantity(sku,n,n-1,"[data-dec]"); };
      row.querySelector("[data-inc]").onclick = () => changeQuantity(sku,n,n+1,"[data-inc]");
      row.querySelector("[data-remove]").onclick = () => changeQuantity(sku,n,0);
      list.appendChild(row);
    }
  }

  function undoCartChange() {
    if (!lastChange) return;
    const restore = lastChange;
    lastChange = null;
    state.cart = restore.lines;
    state.selections = restore.choices;
    state.currentPack = restore.pack;
    rememberCart();
    renderProducts();
    renderBuilder();
    renderCart();
    byId("cart-status").textContent = t("restored") + " · " + physicalSummary();
    if (restore.sku) focusCart(restore.sku, restore.label === "undoEdit" ? "select" : "[data-inc]");
    else byId("close-cart-btn").focus();
  }
  byId("cart-undo").onclick = undoCartChange;
  byId("cart-clear").onclick = () => {
    if (!state.cart.size) { undoCartChange(); return; }
    rememberEdit("undo");
    state.cart.clear();
    rememberCart();
    renderCart();
    byId("cart-status").textContent = t("emptyCart");
    byId("cart-clear").focus({preventScroll:true});
  };
  function openSummary() {
    if (!state.cart.size) return;
    byId("checkout-summary").innerHTML = [...state.cart].map(([sku, qty]) => {
      const item = bySku.get(sku);
      return `<p>${qty}× ${title(item)}<br><small>${sku}</small>
        ${item.components || item.product.category === "accessories" ? `<br><small>${contents(item,false)}</small>` : ""}
        <br><strong>${cost(item,qty)}</strong></p>`;
    }).join("") + `<hr><p>${physicalSummary()}${firstUnit9() ? `<br><small>${gearNote()}</small>` : ""}</p>
        <strong>${t("cartSubtotal")} · ${money(subtotal())}</strong>`;
    openOverlay("checkout-modal");
  }

  let focusBefore, focusKey;
  const focusSource = () => {
    const active = document.activeElement;
    const card = active?.closest?.(".product-card");
    if (card) return "#" + card.id + (active.classList.contains("btn") ? " .btn" : " .product-media");
    return active?.id ? "#" + active.id : null;
  };
  function openOverlay(id) {
    if (!byId("overlay").classList.contains("is-open")) {
      focusBefore = document.activeElement;
      focusKey = focusSource();
    }
    document.querySelectorAll(".modal, #cart-drawer").forEach(el => {
      el.classList.toggle("is-open", el.id === id);
      el.inert = el.id !== id;
    });
    byId("overlay").classList.add("is-open");
    document.querySelectorAll("header, main, footer").forEach(el => el.inert = true);
    document.body.style.overflow = "hidden";
    const panel = byId(id).querySelector(".modal-card");
    if (panel) panel.scrollTop = 0;
    if (id === "cart-drawer") byId(id).scrollTop = 0;
    byId(id).querySelector(".icon-close").focus({preventScroll:true});
  }
  function closeAllOverlays() {
    if (!byId("overlay").classList.contains("is-open")) return;
    document.querySelectorAll(".modal, #cart-drawer, #overlay").forEach(el => el.classList.remove("is-open"));
    document.querySelectorAll(".modal, #cart-drawer").forEach(el => el.inert = true);
    document.querySelectorAll("header, main, footer").forEach(el => el.inert = false);
    document.body.style.overflow = "";
    byId("cart-status").textContent = "";
    if (lastChange) {
      lastChange = null;
      byId("cart-undo").hidden = true;
      byId("cart-check").hidden = !state.cart.size;
    }
    const back = focusBefore?.isConnected ? focusBefore : focusKey && document.querySelector(focusKey);
    (back || byId("open-cart-btn")).focus({preventScroll:true});
  }

  function renderAll() {
    applyStaticText();
    renderFilters();
    renderProducts();
    renderBuilder();
    renderUpcoming();
    renderSquad();
    renderEpisodes();
    renderFaq();
    renderCart();
  }
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeAllOverlays(); });
  document.addEventListener("click", e => {
    const wish = e.target.closest("[data-wl-sku]");
    const idea = e.target.closest("[data-idea]");
    if (wish) toggleWishlist(wish.dataset.wlSku);
    if (idea) openUpcomingModal(idea.dataset.idea);
    if (e.target.classList.contains("modal")) closeAllOverlays();
  });
  window.addEventListener("storage", e => {
    if (!e.key || e.key === legacy || e.key.startsWith(storageKey(""))) {
      loadSelection();
      renderUpcoming();
      syncWishlistCounts();
    }
  });
  function clearPreset(key) {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        history.replaceState(history.state,"",url);
      }
    } catch {}
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => {
    state.lang = b.dataset.lang;
    writePref("mision13_lang",state.lang);
    clearPreset("lang");
    renderAll();
  });
  document.querySelectorAll("[data-theme]").forEach(b => b.onclick = () => {
    state.theme = b.dataset.theme;
    writePref("m13_preview_theme",state.theme);
    applyStaticText();
  });
  document.querySelectorAll(".icon-close, #overlay, #close-checkout-btn-2").forEach(b => b.onclick = closeAllOverlays);
  byId("currency").onchange = byId("cart-currency").onchange = e => {
    const code = e.target.value;
    if (code === "auto") {
      state.currency = guessedMarket || DATA.defaultCurrency;
      automaticMarket = true;
      try { localStorage.removeItem(prefKey("m13_preview_currency")); } catch {}
    } else {
      if (!formats.has(code)) { e.target.value = state.currency; return; }
      state.currency = code;
      automaticMarket = false;
      writePref("m13_preview_currency",code);
    }
    clearPreset("currency");
    applyStaticText();
    renderProducts();
    renderBuilder();
    renderCart();
    byId("cart-status").textContent = "";
  };
  byId("edit-selection").onclick = () => openOverlay("cart-drawer");
  byId("open-cart-btn").onclick = () => openOverlay("cart-drawer");
  byId("hero-inspect-collector").onclick = () => openProductModal("M13-BUNDLE-TRIO-RGB");
  byId("open-wishlist-stats-btn").onclick = () => {
    renderRanking();
    openOverlay("wishlist-stats-modal");
    syncWishlistCounts();
  };
  byId("checkout-demo-btn").onclick = openSummary;
  renderAll();
  document.body.classList.add("app-ready");
  syncWishlistCounts();
})();
