/* MISIÓN13 · Demo catalog. The preview never sends a cart or personal details. */
import {newCollection, collectionArt, mountCollection, previewPacks} from "./discover.js?v=d296f2f222be";
(function () {
  const DATA = window.MISION13_PREVIEW;
  // The stylesheet is render-blocking. If it failed, keep the static recovery
  // message instead of exposing unstyled overlays and unusable cart controls.
  if (!DATA || (window.getComputedStyle &&
      !window.getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim())) return;
  const I18N = {
    "es": {
      "offerKicker": "Simulador",
      "offerTitle": "¿Una, dos o tres?",
      "offerIntro": "Descuentos de prueba · Solo Base 13 individual",
      "regular": "Precio normal",
      "event": "Simular oferta",
      "eventLabel": "Ejemplo de oferta",
      "eventNotice": "Simulación de lanzamiento · Sin pedidos ni pagos",
      "alone": "Si lo pides solo",
      "noOrders": "Sin pedidos ni pagos.",
      "vsParts": "menos que por separado",
      "noStand": "Soporte por separado",
      "welcomeScope": "Ejemplo de bienvenida por email para adultos.",
      "pilotScope": "Solo cambia el precio de Base 13, Dúo, Trío y soporte. Es una simulación.",
      "welcome": "Bienvenida",
      "wed": "Miércoles",
      "both": "Con ambos",
      "previewOnly": "Catálogo de muestra. Las ofertas y los pedidos están desactivados.",
      "single": "Una figura",
      "justOne": "Elige 1 de 6 colores",
      "redBlue": "Rojo y azul + soporte",
      "rgbSet": "Rojo, azul y verde + soporte",
      "together": "Envío estándar incluido",
      "free": "Gratis",
      "shipping": "Envío estándar",
      "shippingFrom": "Envío estándar gratis desde",
      "noTax": "Estimación sin impuestos adicionales",
      "estimate": "Total estimado",
      "delivered": "Con envío",
      "choose": "Elegir color",
      "seeDuo": "Ver dúo",
      "seeTrio": "Ver trío",
      "moreSingle": "más que una con envío",
      "lessSingle": "menos que una con envío",
      "discountDemo": "Descuento de prueba",
      "separate": "Por separado",
      "difference": "Ahorro en productos",
      "remaining": "para el envío gratis",
      "addPack": "Cambiar al pack",
      "replaceSingle": "Conserva tu color y añade una figura y un soporte.",
      "addColor": "Una figura más con el mismo soporte.",
      "addSupport": "Mismos colores y un soporte más.",
      "sameParts": "Mismos colores y soporte.",
      "upgradePrice": "más con envío",
      "upgradeSaving": "menos con envío",
      "samePrice": "Mismo total con envío",
      "packChanged": "Pack seleccionado",
      "duoIncludes": "Dúo con soporte y envío estándar",
      "savedAlready": "Base 13 · Ahorro de prueba",
      "priceRegion": "Precios de ejemplo",
      "pageTitle": "MISIÓN13 · Vista previa de la colección",
      "previewBadge": "VISTA PREVIA",
      "navCatalog": "Catálogo",
      "navBuilder": "Packs",
      "navNew": "Novedades",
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
      "heroCta1": "Comparar precios →",
      "heroCta2": "Arma tu pack",
      "metric1": "Colores Base 13",
      "metric2": "Modelos de jefe",
      "metric3": "Packs personalizables",
      "heroFloatTag": "3 FIGURAS + 1 SOPORTE",
      "heroFloatTitle": "Trío RGB",
      "heroFloatBtn": "Ver pack",
      "heroLivePill": "IMAGEN DE REFERENCIA",
      "trust1T": "Individuales",
      "trust1P": "Elige uno de los seis colores de Base 13.",
      "trust2T": "Jefes",
      "trust2P": "Filo Oscuro, Clone 8, Aracno y Unidad 9.",
      "trust3T": "Packs a tu gusto",
      "trust3P": "Revisa los colores y la cantidad de soportes de cada pack.",
      "trust4T": "Envío estimado",
      "trust4P": "Los precios son ejemplos. Las tarifas y fechas aún pueden cambiar.",
      "catKicker": "CATÁLOGO DE MUESTRA",
      "catTitle": "Figuras, packs y accesorios",
      "catSub": "Toca una imagen para ver los detalles. Las imágenes son ilustrativas. Los colores, los acabados y los accesorios finales pueden variar.",
      "bldKicker": "GUÍA DE PACKS",
      "bldTitle": "Arma tu pack",
      "bldSub": "Elige una posición y luego un color. Puedes repetir colores.",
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
      "cartDemoNote": "Simulación sin cobro. No incluye impuestos adicionales.",
      "chkKicker": "VISTA PREVIA",
      "chkTitle": "Tu selección",
      "chkDesc": "Este resumen es una simulación. No reserva existencias ni genera pedidos o cobros.",
      "chkClose": "Seguir explorando",
      "openingEmail": "Recibir un aviso de apertura (18+)",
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
      "offerKicker": "Price preview",
      "offerTitle": "One, two or three?",
      "offerIntro": "Try extras on single Base 13 figures only",
      "regular": "Regular price",
      "event": "Try event prices",
      "eventLabel": "Event example",
      "eventNotice": "Simulated launch · Orders and payments closed",
      "alone": "On its own",
      "noOrders": "Preview only. No orders or payments.",
      "vsParts": "less than buying separately",
      "noStand": "Stand sold separately",
      "welcomeScope": "Email welcome example for adults.",
      "pilotScope": "Only Base 13, Duo, Trio and stand prices change in this example.",
      "welcome": "Email welcome",
      "wed": "Wednesday",
      "both": "With both",
      "previewOnly": "Sample catalog. Offers and orders are closed.",
      "single": "Single figure",
      "justOne": "Choose 1 of 6 colors",
      "redBlue": "Red and blue + stand",
      "rgbSet": "Red, blue and green + stand",
      "together": "Standard shipping included",
      "free": "Free",
      "shipping": "Standard shipping",
      "shippingFrom": "Free standard shipping from",
      "noTax": "Estimate before any additional taxes",
      "estimate": "Estimated total",
      "delivered": "With shipping",
      "choose": "Choose color",
      "seeDuo": "View Duo",
      "seeTrio": "View Trio",
      "moreSingle": "more than a single, shipped",
      "lessSingle": "less than a single, shipped",
      "discountDemo": "Sample discount",
      "separate": "Separately",
      "difference": "Item savings",
      "remaining": "to free shipping",
      "addPack": "Switch to pack",
      "replaceSingle": "Keep your color and add a figure and a stand.",
      "addColor": "One more figure with the same stand.",
      "addSupport": "Same colors plus a stand.",
      "sameParts": "Same colors and stand.",
      "upgradePrice": "more with shipping",
      "upgradeSaving": "less with shipping",
      "samePrice": "Same total with shipping",
      "packChanged": "Switched to pack",
      "duoIncludes": "Duo with stand and standard shipping",
      "savedAlready": "Base 13 · Sample savings",
      "priceRegion": "Example prices",
      "pageTitle": "MISIÓN13 · Collection preview",
      "previewBadge": "PREVIEW",
      "navCatalog": "Catalog",
      "navBuilder": "Packs",
      "navNew": "New arrivals",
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
      "heroCta1": "Compare prices →",
      "heroCta2": "Build a pack",
      "metric1": "Base 13 colors",
      "metric2": "Boss models",
      "metric3": "Customizable packs",
      "heroFloatTag": "3 FIGURES + 1 STAND",
      "heroFloatTitle": "RGB Trio",
      "heroFloatBtn": "View pack",
      "heroLivePill": "REFERENCE IMAGE",
      "trust1T": "Single figures",
      "trust1P": "Choose one of six Base 13 colors.",
      "trust2T": "Bosses",
      "trust2P": "Filo Oscuro, Clone 8, Aracno and Unidad 9.",
      "trust3T": "Customize your pack",
      "trust3P": "Check the colors and number of stands in each pack.",
      "trust4T": "Shipping estimates",
      "trust4P": "Prices are examples. Rates and dates may change.",
      "catKicker": "PREVIEW CATALOG",
      "catTitle": "Figures, packs and accessories",
      "catSub": "Tap an image for details. These are reference images. Final colors, finishes and accessories may vary.",
      "bldKicker": "PACK GUIDE",
      "bldTitle": "Build a pack",
      "bldSub": "Pick a position, then a color. Repeat a favorite or mix all six.",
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
      "cartDemoNote": "Preview only. No charge. Excludes additional taxes.",
      "chkKicker": "PREVIEW",
      "chkTitle": "Your selection",
      "chkDesc": "This is a demo summary. It does not reserve stock, create an order or take payment.",
      "chkClose": "Keep exploring",
      "openingEmail": "Get one email when we open (18+)",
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
  // Whole-peso shelf prices stay compact. Keep centavos on discounted amounts.
  const pesos = new Intl.NumberFormat("es-MX",{style:"currency", currency:"MXN", currencyDisplay:"code"});
  const money = n => state.currency==="MXN" && !Number.isInteger(n) ? pesos.format(n) :
    moneyFormats.get(state.currency).format(n);
  const bySku = new Map();
  for (const product of DATA.products) {
    for (const variant of product.variants) {
      if (bySku.has(variant.sku)) throw new Error("Duplicate catalog SKU");
      bySku.set(variant.sku, { ...variant, product });
    }
    state.selections.set(product.id, product.variants[0].sku);
  }
  const kit = previewPacks(DATA.products,bySku);
  const newSection = byId("new");
  const newCatalog = newSection && mountCollection(newSection,newCollection(),collectionArt);
  let expanded = !!newCatalog?.isRoute(location.hash);
  if(newSection) newSection.onCollectionToggle = full => {
    expanded = full;
    newCatalog.set(state.lang,state.currency,full,true);
    try { history.replaceState(null,"",location.pathname+location.search+(full?"#new":"")); } catch {}

  };
  window.addEventListener("hashchange",()=>{
    expanded=!!newCatalog?.isRoute(location.hash);
    newCatalog?.set(state.lang,state.currency,expanded,true);
    if(expanded){requestAnimationFrame(newCatalog.jump);return;}
    const destination=location.hash==="#packs" ? byId("pack-builder") :
      location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if(destination)requestAnimationFrame(()=>destination.scrollIntoView({block:"start"}));
  });
  // A tab may retain demo quantities on refresh. Never restore prices or personal data.
  const cartKey = qaMode ? "m13_check_cart" : "m13_demo_cart_1";
  const maxPerVariant = 50;
  let sessionWarning = false;
  try {
    const saved = JSON.parse(sessionStorage.getItem(cartKey));
    if (Array.isArray(saved)) for (const entry of saved.slice(0, 250)) {
      if (!Array.isArray(entry) || entry.length !== 2) continue;
      const [sku,qty] = entry;
      if (kit.restore(sku) && Number.isInteger(qty) && qty > 0 && qty <= maxPerVariant) state.cart.set(sku,qty);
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
      if (state.cart.size && chosenExample !== null) sessionStorage.setItem(offerKey, String(chosenExample));
      else sessionStorage.removeItem(offerKey);
      sessionWarning = false;
    } catch {
      sessionWarning = true;
      // Prefer an empty reload to showing a stale selection after a failed write.
      try { sessionStorage.removeItem(cartKey); sessionStorage.removeItem(offerKey); } catch {}
    }
  }
  const packs = () => ["pack-duo-base-13","pack-trio-rgb","pack-squad-6","pack-boss-duel","pack-boss-vault"]
    .map(id=>bySku.get(state.selections.get(id))).filter(Boolean);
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
      if (eligible(item) || item.product.bare) renderOffers();
      const card = byId("card-" + key);
      if (card) paintCard(card, item);
    }
    if (item.components && state.currentPack !== sku) {
      state.currentPack = sku;
      renderBuilder();
    }
  }
  const title = item => label(item.product.title) + (item.label ? " · " + label(item.label) : "");
  // Preview math only. No browser state is proof of eligibility at checkout.
  const duoSku = "M13-BUNDLE-DUO-RB", trioSku = "M13-BUNDLE-TRIO-RGB";
  const priceSource = item => item.bare ? item.product.bare : item.product;
  const regularCents = item => Math.round(priceSource(item).prices[state.currency] * 100);
  const delivery = () => DATA.delivery?.[state.currency];
  const offersReady = () => Boolean(byId("precios") && byId("cart-delivery") && delivery() &&
    DATA.products.every(p => Number.isFinite(p.eventPrices?.[state.currency]) && p.eventPrices[state.currency] > 0));
  const eligible = item => item.product.id === "squad-base";
  const offerKey = cartKey + "_example_v2";
  // Extra incentive examples are for local rehearsal. Query strings and saved carts cannot enable them.
  const localOfferLab = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(window.location.origin);
  const priceExamples = localOfferLab ? [0,5,10,15] : [0];
  const inExample = () => state.currency !== "MXN";
  let chosenExample = params.has("regular") ? -1 : null;
  if (chosenExample === null && offersReady() && state.cart.size) {
    try {
      const saved = sessionStorage.getItem(offerKey);
      if (["-1",...priceExamples.map(String)].includes(saved)) chosenExample=Number(saved);
      else if (saved !== null) sessionStorage.removeItem(offerKey);
    } catch {}
  }
  // A market change should not bring an ineligible discount into Mexico or
  // silently leave US visitors on the regular price after a Mexico preview.
  const exampleForMarket = () => inExample() ? chosenExample ?? (state.currency==="USD" ? 0 : -1) : -1;
  let examples = exampleForMarket();
  const eventCents = item => inExample(item)
    ? Math.round((priceSource(item).eventPrices?.[state.currency] ?? priceSource(item).prices[state.currency]) * 100)
    : regularCents(item);
  const sampleCents = (item, pct) => {
    if (!inExample() || !priceExamples.includes(pct)) return regularCents(item);
    const raw = eventCents(item);
    // Convert CLP to whole pesos before rounding a per-figure example.
    const step = state.currency === "CLP" ? 100 : 1;
    return eligible(item) ?
      raw - Math.round(raw / step * pct / 100) * step : raw;
  };
  const unitCents = item => sampleCents(item,examples);
  const price = item => unitCents(item) / 100;
  const amount = cents => money(cents / 100);
  const cost = (item, qty) => amount(unitCents(item) * qty);
  function quote(lines, pct = examples) {
    let regular = 0, goods = 0, hasPack = false, bases = 0;
    for (const [sku,n] of lines) {
      const item = bySku.get(sku);
      regular += (priceExamples.includes(pct) ? eventCents(item) : regularCents(item))*n;
      goods += sampleCents(item,pct)*n;
      if (item.components) hasPack = true;
      if (eligible(item)) bases += n;
    }
    const rate = delivery();
    const threshold = rate ? Math.round(rate.threshold * 100) : 0;
    const left = goods && !hasPack ? Math.max(0, threshold - goods) : 0;
    const shipping = left ? Math.round(rate.fee * 100) : 0;
    return { regular, goods, bases, saved:regular-goods, shipping, left, threshold, total:goods+shipping };
  }
  const subtotal = () => quote(state.cart).goods / 100;
  const oneOf = sku => new Map([[sku,1]]);
  const lineQuote = item => quote(oneOf(item.sku));
  const packParts = item => parts(item).reduce((sum,p) => sum+unitCents(p),0);
  const currentSingle = () => bySku.get(state.selections.get("squad-base"));
  const escape = text => String(text).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

  // The US opens on the same explicitly simulated launch proposal as the mobile demo.
  function optionButtons(scope, showExtras = true) {
    const mode = (key,value,on) => `<button type="button" id="${scope}-${key}" data-try="${value}" aria-pressed="${on}">${t(key)}</button>`;
    const choice = (key, value) => {
      const on = examples === value || examples === 15;
      return `<button type="button" id="${scope}-${key}" data-try="${value}" aria-pressed="${on}">
        <span aria-hidden="true">${on ? "✓" : "+"}</span>${t(key)} <b>−${value}%</b></button>`;
    };
    if (state.currency==="MXN") return "";
    const modes = `<div class="offer-choices offer-mode" role="group" aria-label="${t("priceRegion")}">${mode("regular",-1,examples<0)}${mode("event",0,examples>=0)}</div>`;
    if (!localOfferLab || examples < 0) return modes;
    return modes + (showExtras ? `<div class="try-label">${t("offerIntro")}</div>
      <div class="offer-choices" role="group" aria-label="${t("offerIntro")}">${choice("welcome",5)}${choice("wed",10)}</div>` : "");
  }
  function priceLabel() {
    return examples === 15 ? t("both") : examples === 5 ? t("welcome") : examples === 10 ? t("wed") : t("single");
  }
  function optionPrompt() {
    if (examples < 0) return t("noOrders");
    if (state.currency==="MXN") return state.lang==="es"?"Precio México · sin descuentos de evento":"Mexico prices · no event discounts";
    if (!localOfferLab || examples===0) return state.lang==="es"?"Ejemplo de lanzamiento · 25% de descuento · Sin pedidos":"Launch example · 25% off · Orders closed";
    return "Base 13 · " + priceLabel() + " · −" + examples + "% · " + cost(currentSingle(),1);
  }
  function bindExamples(host) {
    host.querySelectorAll("[data-try]").forEach(btn => btn.onclick = () => {
      const value = Number(btn.dataset.try);
      if (!offersReady() || ![-1,0,5,10].includes(value) || (!localOfferLab && value > 0)) return;
      if (value <= 0) {
        if (value === 0 && examples > 0) return;
        examples = value;
      } else {
        if (examples < 0) return;
        const active = examples === value || examples === 15;
        examples += active ? -value : value;
      }
      chosenExample = examples;
      if (state.cart.size) rememberCart();
      renderOffers();
      renderProducts();
      renderBuilder();
      renderCart();
      const message = optionPrompt();
      byId("price-status").textContent = message;
      byId("cart-status").textContent = message;
      byId(btn.id)?.focus({preventScroll:true});
    });
  }
  const positiveDelta = (delta,more,less) => delta === 0 ? t("samePrice") :
    amount(Math.abs(delta)) + " " + t(delta>0 ? more : less);

  function renderOffers() {
    if (!offersReady()) return;
    const base = currentSingle(), duo = bySku.get(state.selections.get("pack-duo-base-13")), trio = bySku.get(state.selections.get("pack-trio-rgb"));
    const region = automaticMarket && !guessedMarket ? t("outsideMarket") : t("countries")[state.currency];
    const single = lineQuote(base);
    byId("precios").hidden = false;
    byId("offer-region").textContent = t(examples < 0 ? "offerKicker" : "eventLabel") + " · " + region;
    const announcement = byId("announce-bar");
    if (announcement) announcement.textContent = examples < 0 ? t("announcement") : t("eventNotice");
    byId("offer-title").textContent = t("offerTitle");
    byId("compare-link").href = "#precios";
    const hero = byId("hero-prices");
    hero.hidden = false;
    hero.innerHTML = `<span>Base 13 <b>${cost(base,1)}</b> + ${amount(single.shipping)} ${t("shipping").toLowerCase()}</span>
      <span>${duo.bare ? label(duo.product.title) : t("duoIncludes")} <b>${cost(duo,1)}</b></span>`;
    const head = byId("price-options");
    head.innerHTML = `${optionButtons("lineup")}
      <div class="examples-label">${optionPrompt()}</div>`;
    bindExamples(head);
    const host = byId("price-lineup");
    host.innerHTML = [base,duo,trio].map((item,i) => {
      const q = lineQuote(item);
      const shots = i === 0 ? [item] : parts(item).filter(p=>eligible(p));
      const info = i ? positiveDelta(q.total-single.total,"moreSingle","lessSingle") :
        t("delivered") + " · " + amount(q.total);
      const partsNote = i ? (packParts(item)>q.goods ? `<span class="vs-parts">${amount(packParts(item)-q.goods)} ${t("vsParts")}</span>` : "") : `<span class="stand-note">${t("noStand")}</span>`;
      return `<article class="offer-card${i===1 ? " feature-duo" : ""}">
        <div class="offer-top"><div><h3>${label(item.product.title)}</h3>
          <p>${i ? shots.map(s=>label(s.label)).join(", ") + (item.bare ? " · "+t("noStand") : " + "+t("stand")) : t("justOne")}</p></div>
          <div class="figure-line" aria-hidden="true">${shots.map(part=>imageFor(part,true)).join("")}</div>
        </div>
        <div class="offer-value">${amount(q.goods)}</div>
        <div class="offer-freight${q.shipping ? "" : " zero-fee"}">${q.shipping ? "+ " + amount(q.shipping) + " " + t("shipping").toLowerCase() : t("together")}</div>
        <p class="offer-delta">${info}${partsNote}</p>
        <button type="button" id="price-view-${i}" data-price-view="${item.sku}" class="btn btn-full ${i===1 ? "btn-primary" : "offer-secondary"}">${t(["choose","seeDuo","seeTrio"][i])}<span aria-hidden="true">→</span></button>
      </article>`;
    }).join("");
    host.querySelectorAll("[data-price-view]").forEach(btn => btn.onclick = () => openProductModal(btn.dataset.priceView));
    byId("offer-terms").textContent = t("shippingFrom") + " " + money(delivery().threshold) +
      " · " + t("noTax") + ". " + t("previewOnly");
  }
  function shippingLabel(item, full = false) {
    if (!offersReady()) return "";
    const q = lineQuote(item);
    const note = q.shipping ? t("alone") + " · " + t("shipping") + " +" + amount(q.shipping) : t("together");
    const saved = item.components ? packParts(item) - q.goods : 0;
    const detail = full && saved > 0 ? `<p class="parts-value">${t("separate")} · ${amount(q.goods+saved)}<br>${t("difference")} · ${amount(saved)}</p>` : "";
    const deal = examples < 0 || !inExample(item) ? "" : `<span class="sample-line">${t("eventLabel")}${q.saved ? " · −" + examples + "%" : ""}</span>`;
    return `<div class="shipping-label">${deal}<span class="${q.shipping ? "" : "zero-fee"}">${note}</span>${full && q.shipping ? `<span>${t("delivered")} · ${amount(q.total)}</span>` : ""}${detail}</div>`;
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    newCatalog?.set(state.lang,state.currency,expanded);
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
      const name = label(ideas.find(idea => idea.sku === sku).title);
      el.setAttribute("aria-label", el.textContent.replace(/^[♡♥]\s*/, "") + " · " + name);
      el.nextElementSibling.textContent = failures.has(sku) ? t(failures.get(sku)) : "";
    }
    document.querySelectorAll(`[data-score="${sku}"]`).forEach(el => {
      const heart = saved ? "♥" : "♡";
      el.textContent = counts ? heart + " · " + votesLabel(voteCount(sku)) : heart;
      el.classList.toggle("is-wished",saved);
    });
    const note = !live ? t("local") : refreshFailed ? t("stale") : counts
      ? t("votes") + " · " + [...counts.values()].reduce((a,b) => a+b, 0) : "…";
    byId("wishlist-total-pill").textContent = `${note} · ${selected.size} ${t("saved")}`;
  }

  function votesLabel(n) {
    const word = state.lang === "es" ? "voto" : "vote";
    return n + " " + word + (n === 1 ? "" : "s");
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
      <span class="wl-rank-votes">${votesLabel(n)}</span></div>`).join("");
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

  // Colors indicate the option only. Never substitute a different product photo.
  const colorSamples = new Map([
    ["M13-688-Y2-WHTRED","white-red"], ["M13-688-Y3-WHTBLU","white-blue"],
    ["M13-688-C1-WHITE","white"], ["M13-688-C4-GRAY","gray"],
    ["M13-688-62-RED","red"], ["M13-688-64-BLUE","blue"],
    ["M13-688-92-RED","clear-red"]
  ]);
  function imageFor(item, small = false) {
    if (item.components) {
      const cells = parts(item);
      return `<span class="parts-grid" style="--part-cols:${cells.length === 8 ? 4 : cells.length===6 ? 3 : 2}">${cells.map(part => imageFor(part, true)).join("")}</span>`;
    }
    if (item.image) return `<img src="${item.image}" alt="${escape(title(item))}" loading="lazy">`;
    const sample = colorSamples.get(item.sku);
    if (sample) {
      const note = state.lang === "en" ? "Approximate color" : "Color aproximado";
      const description = escape([title(item), note, t(small ? "noPhoto" : "unpictured")].join(" · "));
      return `<span class="pending-photo sample-tile${small ? " is-small" : ""}" role="img" aria-label="${description}">
        <span class="color-sample ${sample}" aria-hidden="true"></span>
        ${small ? "" : `<span>${escape(label(item.label))}</span><small>${note}</small><span class="sample-status">${t("unpictured")}</span>`}
      </span>`;
    }
    if (small) return `<span class="pending-photo">${t("noPhoto")}</span>`;
    return `<span class="pending-photo"><small>${t("unpictured")}</small>${label(item.label || item.product.title)}</span>`;
  }

  function packSize(item) {
    const pieces = parts(item);
    const stands = pieces.filter(p => p.product.category === "accessories").length;
    return (pieces.length - stands) + " " + t("figures").toLowerCase() +
      (stands ? " + " + stands + " " + (stands === 1 ? t("stand") : t("stands").toLowerCase()) :
        state.lang==="es" ? " · Sin soporte" : " · No stand");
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

  // Only validated part combinations enter the tab's demo cart.
  const slotChoice = new Map();
  const swatches = ["#e51b35","#2466d5","#16a45c","#f4f7fa","#171925","#ffcb28"];
  function packPicker(item, inCart=false, visualSlots=false) {
    const es=state.lang==="es";
    const options=kit.options(item);
    const positions=options.filter(opt=>opt===kit.colors);
    const chosen=slotChoice.get(item.sku) ?? 0;
    const selected=item.components[chosen];
    const opponent=options.findIndex(opt=>opt!==kit.colors && opt.length>1);
    const change=es?"Elige el color":"Choose color";
    const figure=es?"Figura":"Figure";
    const button=(key,i,v,active,text,aria="")=>'<button type="button" data-kit="'+key+'" data-part="'+i+'" data-opt="'+v+'" aria-pressed="'+active+'"'+(aria?' aria-label="'+escape(aria)+'"':'')+'>'+text+'</button>';
    const positionsHTML=positions.map((_,i)=>{
      const part=bySku.get(item.components[i]);
      const name=label(part.label);
      const mark=swatches[kit.colors.indexOf(part.sku)];
      return button("slot",i,"",i===chosen,'<b style="--ink:'+mark+'"></b>'+(i+1)+' · '+name,figure+" "+(i+1)+", "+name+(es?". Cambiar":". Change"));
    }).join("");
    const palette=kit.colors.map((sku,i)=>{
      const name=label(bySku.get(sku).label);
      return button("color",chosen,sku,sku===selected,'<b style="--ink:'+swatches[i]+'"></b>'+name,figure+" "+(chosen+1)+", "+name);
    }).join("");
    let other="";
    if(opponent!==-1) {
      const heading=options[opponent].length===2?(es?"Acabado de Unidad 9":"Unidad 9 finish"):(es?"Elige un jefe":"Pick your opponent");
      other='<p>'+heading+'</p><div class="kit-boss">'+options[opponent].map(s=>{
        const rival=bySku.get(s);
        const name=rival.product.id==="dummy-9" ? "Unidad 9 · "+label(rival.label) : label(rival.product.title);
        return button("boss",opponent,s,item.components[opponent]===s,name);
      }).join("")+'</div>';
    }
    if(item.product.bare) {
      const count=item.product.variants[0].components.length-options.length;
      const withStand=count+" "+(count===1?t("stand"):t("stands").toLowerCase());
      other+='<div class="kit-stands">'+[0,1].map(n=>{
        const ver=kit.change(item,options.length,String(n));
        return button("stand",options.length,n,Boolean(n)!==Boolean(item.bare),
          (n?"+ "+withStand:(es?"Solo figuras":"Figures only"))+'<strong>'+money(price(ver))+'</strong>');
      }).join("")+'</div>';
    }
    const help=es?"Puedes repetir colores.":"Repeats welcome.";
    const html='<div class="kit-ui" data-kit-key="'+item.sku+'">'+
      '<div class="kit-head"><span>'+change+' · '+(chosen+1)+'</span>'+button("reset",-1,"",false,es?"Reiniciar":"Reset")+'</div>'+
      (visualSlots?'':'<div class="kit-slots">'+positionsHTML+'</div>')+'<div class="kit-colors">'+palette+'</div>'+
      '<small>'+help+'</small>'+other+'</div>';
    return inCart?'<details class="kit-edit"><summary>'+(es?"Editar pack":"Edit pack")+'</summary>'+html+'</details>':html;
  }
  function wirePicker(host,item,where,n=0) {
    if(!item.components)return;
    for(const b of host.querySelectorAll("[data-kit]")) b.onclick=()=>{
      const {kit:action,part,opt}=b.dataset;
      const index=Number(part);
      const next=action==="slot" ? item : kit.change(item,index,opt);
      if(!next)return;
      const length=kit.options(next).filter(opt=>opt===kit.colors).length;
      const position=action==="slot"?index:action==="color"?(index+1)%length:action==="reset"?0:slotChoice.get(item.sku)||0;
      const changed=next.sku!==item.sku;
      if(where==="cart" && changed && (state.cart.get(next.sku)||0)+n>maxPerVariant) {
        byId("cart-status").textContent=t("limit"); return;
      }
      slotChoice.set(next.sku,position);
      let target=host;
      if(where==="cart"){
        if (changed) {
          if(!replaceVariant(item.sku,next.sku,n))return;
          target=[...byId("cart-items").querySelectorAll(".cart-item")].find(row=>row.dataset.sku===next.sku);
        } else {
          host.querySelector(".kit-edit").outerHTML=packPicker(next,true);
          wirePicker(host,next,where,n);
        }
        if(target)target.querySelector(".kit-edit").open=true;
      }else{
        if(changed)syncChoice(next.sku);
        else if(where==="card")paintCard(host,next);
        else if(where==="builder")renderBuilder();
        if(where==="modal")openProductModal(next.sku,true);
      }
      const lookup='[data-kit="'+action+'"][data-opt="'+opt+'"]'+(action==="slot"?'[data-part="'+index+'"]':'');
      target?.querySelector(lookup)?.focus({preventScroll:true});
    };
  }

  function selector(item, inCart = 0) {
    if (item.components) return packPicker(item,Boolean(inCart));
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
        ${shippingLabel(item)}
        <div class="product-foot">
          <div class="price-stack"><span class="price-now">${money(price(item))}</span></div>
          <button class="btn btn-primary btn-sm" type="button">${t("addBtn")}</button>
        </div>
      </div>`;
    card.querySelector(".product-media").onclick = card.querySelector(".product-title").onclick = () => openProductModal(sku);
    card.querySelector(".btn").setAttribute("aria-label", t("addBtn") + " · " + title(item));
    card.querySelector(".btn").onclick = () => addToCart(sku);
    wirePicker(card,item,"card");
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
        ${shippingLabel(item,true)}
        <button class="btn btn-primary btn-full" id="modal-add-btn" type="button">${t("addToCartFull")} · ${money(price(item))}</button>
        <p class="product-sub safety">${t("par2P")}</p>
        ${item.custom?"":`<p class="product-sub">${sku}</p>`}</div>
      </div>`;
    byId("modal-add-btn").onclick = () => addToCart(sku);
    wirePicker(box,item,"modal");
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
    const short = state.lang==="es" ? ["Dúo","Trío RGB","Seis","Duelo Boss","Bóveda 3 + 3"] : ["Duo","RGB Trio","Six","Boss Duel","Vault 3 + 3"];
    host.innerHTML = packs().map((item,i) => `
      <button type="button" class="tier-btn${active === item ? " is-active" : ""}" data-pack="${item.sku}" aria-pressed="${active === item}">
        <span class="tier-name">${label(item.product.title)}</span><span class="tier-short">${short[i]}</span>
        <span class="tier-price">${money(price(item))}</span>
      </button>`).join("");
    host.querySelectorAll("button").forEach(b => b.onclick = () => {
      syncChoice(b.dataset.pack);
      host.querySelector(`[data-pack="${state.currentPack}"]`).focus({ preventScroll: true });
    });
    const slots = byId("builder-slots");
    slots.style.gridTemplateColumns = "repeat(" + Math.min(active.components.length, 4) + ",minmax(0,1fr))";
    const chosen=slotChoice.get(active.sku) ?? 0;
    const es=state.lang==="es";
    slots.innerHTML = parts(active).map((p,i) => {
      const editable=p.product.category==="core";
      const name=editable ? label(p.label) : p.product.category==="accessories" ? t("stand") :
        p.product.id==="dummy-9" ? "Unidad 9 · "+label(p.label) : label(p.product.title);
      if(!editable)return '<div class="slot-card is-filled">'+imageFor(p)+'<div class="slot-label">'+name+'</div></div>';
      const description=(es?"Figura ":"Figure ")+(i+1)+", "+name+(es?". Cambiar":". Change");
      return '<button class="slot-card is-filled'+(chosen===i?' is-editing':'')+'" type="button" data-position="'+i+
        '" aria-pressed="'+(chosen===i)+'" aria-label="'+escape(description)+'">'+imageFor(p)+
        '<span class="slot-label">'+(i+1)+' · '+name+'</span></button>';
    }).join("");
    slots.querySelectorAll("button").forEach(b=>b.onclick=()=>{
      const index=Number(b.dataset.position);
      slotChoice.set(active.sku,index);
      renderBuilder();
      slots.querySelector('[data-position="'+index+'"]').focus({preventScroll:true});
    });
    if(byId("builder-choice")){
      byId("builder-choice").innerHTML=packPicker(active,false,true);
      wirePicker(byId("builder-choice"),active,"builder");
    }
    byId("builder-tip").textContent = contents(active);
    byId("builder-price").textContent = money(price(active));
    if (byId("builder-offer")) byId("builder-offer").innerHTML = shippingLabel(active,true);
    byId("builder-add-btn").onclick = () => addToCart(active.sku);
  }

  function focusCart(sku, button) {
    const list = byId("cart-items");
    const row = [...list.querySelectorAll(".cart-item")].find(x => x.dataset.sku === sku);
    const target = row && (row.querySelector(button) || row.querySelector("[data-inc]"));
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

  // For a simple selection, offer one exact, reversible upgrade. Never drop
  // another color, an extra stand or an unrelated line to make a saving appear.
  function suggestedPack(lines) {
    if (!lines.size || lines.size > 4) return null;
    const selected = [];
    for (const [sku,qty] of lines) {
      if (qty !== 1) return null;
      const item = bySku.get(sku);
      selected.push(...(item.components || [sku]));
    }
    const unique = new Set(selected);
    if (unique.size !== selected.length || !selected.some(s=>eligible(bySku.get(s)))) return null;
    const hasStand = selected.some(s=>bySku.get(s).product.category==="accessories");
    const original = quote(lines);
    for (const sku of [duoSku,trioSku]) {
      if (lines.has(sku)) continue;
      const pack = bySku.get(sku);
      if (selected.some(part=>!pack.components.includes(part))) continue;
      const gains = pack.components.filter(key=>!unique.has(key)&&eligible(bySku.get(key))).length;
      if (gains>1) continue;
      const proposed = quote(oneOf(sku)), delta = proposed.total - original.total;
      if (!gains && hasStand && delta >= 0) continue;
      const key = gains ? hasStand ? "addColor" : "replaceSingle" : hasStand ? "sameParts" : "addSupport";
      return {sku,delta,proposed,key};
    }
    return null;
  }
  function deliveryHtml(q,bar=false) {
    const message = q.left ? amount(q.left)+" "+t("remaining") : t("together");
    const sample = examples >= 0 && !q.saved && [...state.cart.keys()].some(sku => inExample(bySku.get(sku)));
    return `${sample ? `<div class="sample-note">${t("eventLabel")}</div>` : ""}${q.saved ? `<div class="offer-row sample-line"><span>${t("savedAlready")} · ${examples}%</span><b>${amount(q.saved)}</b></div>` : ""}
      <div class="offer-row"><span>${t("shipping")}</span><b class="${q.shipping ? "" : "zero-fee"}">${q.shipping ? amount(q.shipping) : t("free")}</b></div>
      <div class="offer-row estimate"><span>${t("estimate")}</span><b>${amount(q.total)}</b></div>
      ${bar ? `<div class="shipping-progress${q.left ? "" : " met"}">
        <progress aria-hidden="true" max="${q.threshold}" value="${q.threshold-q.left}"></progress>${message}</div>` : ""}`;
  }
  function cartOffers(list) {
    const area = byId("cart-delivery");
    if (!offersReady()) return;
    area.hidden = !state.cart.size;
    const q = quote(state.cart);
    area.innerHTML = area.hidden ? "" : deliveryHtml(q,true);
    const pick = suggestedPack(state.cart);
    const box = document.createElement("div");
    box.className = "cart-offers";
    if (pick) {
      const next = bySku.get(pick.sku);
      const tile = document.createElement("div");
      tile.className = "cart-switch";
      const deltaText = positiveDelta(pick.delta,"upgradePrice","upgradeSaving");
      const buttonPrice = pick.delta ? (pick.delta < 0 ? "−" : "+") + amount(Math.abs(pick.delta)) : t("samePrice");
      tile.innerHTML = `<div class="switch-heading"><strong>${title(next)}</strong>
        <b>${amount(pick.proposed.total)}</b></div>
        <div>${t(next.sku===duoSku?"redBlue":"rgbSet")} · ${t("delivered")}</div>
        <div>${t(pick.key)}</div>
        <button type="button" class="btn btn-full offer-secondary" id="switch-pack" aria-label="${t("addPack")} · ${escape(deltaText)}">
          ${t("addPack")} · ${buttonPrice}
        </button>`;
      tile.querySelector("button").onclick = () => switchToPack(pick.sku);
      box.appendChild(tile);
    }
    const controls = document.createElement("div");
    controls.className = "cart-simulator";
    controls.innerHTML = `${optionButtons("cart", q.bases > 0)}
      <p>${examples < 0 ? t("noOrders") : t("previewOnly")}</p>`;
    bindExamples(controls);
    box.appendChild(controls);
    list.appendChild(box);
  }
  function switchToPack(sku) {
    if (!offersReady() || suggestedPack(state.cart)?.sku !== sku) return;
    const previous = state.cart.keys().next().value;
    rememberEdit("undoEdit",previous);
    state.cart = oneOf(sku);
    rememberCart();
    syncChoice(sku);
    renderCart();
    byId("cart-status").textContent = t("packChanged") + " · " + title(bySku.get(sku));
    byId("cart-undo").focus();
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
        ${item.custom?"":`<div class="cart-ref">${sku}</div>`}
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
      wirePicker(row,item,"cart",n);
      const pick = row.querySelector("select");
      if (pick) pick.onchange = () => {
        if (!replaceVariant(sku, pick.value, n)) pick.value = sku;
      };
      row.querySelector("[data-dec]").onclick = () => { if (n > 1) changeQuantity(sku,n,n-1,"[data-dec]"); };
      row.querySelector("[data-inc]").onclick = () => changeQuantity(sku,n,n+1,"[data-inc]");
      row.querySelector("[data-remove]").onclick = () => changeQuantity(sku,n,0);
      list.appendChild(row);
    }
    cartOffers(list);
  }

  function undoCartChange() {
    if (!lastChange) return;
    const restore = lastChange;
    lastChange = null;
    state.cart = restore.lines;
    state.selections = restore.choices;
    state.currentPack = restore.pack;
    renderOffers();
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
      return `<p>${qty}× ${title(item)}${item.custom?"":`<br><small>${sku}</small>`}
        ${item.components || item.product.category === "accessories" ? `<br><small>${contents(item,false)}</small>` : ""}
        <br><strong>${cost(item,qty)}</strong></p>`;
    }).join("") + `<hr><p>${physicalSummary()}${firstUnit9() ? `<br><small>${gearNote()}</small>` : ""}</p>
        <strong>${t("cartSubtotal")} · ${money(subtotal())}</strong>
        ${offersReady() ? deliveryHtml(quote(state.cart)) + `<p><small>${t("noTax")}. ${t("previewOnly")}</small></p>` : ""}`;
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
    renderOffers();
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
    examples=exampleForMarket();
    clearPreset("currency");
    applyStaticText();
    renderOffers();
    renderProducts();
    renderBuilder();
    renderCart();
    byId("cart-status").textContent = "";
  };
  byId("edit-selection").onclick = () => openOverlay("cart-drawer");
  byId("open-cart-btn").onclick = () => openOverlay("cart-drawer");
  byId("hero-inspect-collector").onclick = () => openProductModal(state.selections.get("pack-trio-rgb"));
  byId("open-wishlist-stats-btn").onclick = () => {
    renderRanking();
    openOverlay("wishlist-stats-modal");
    syncWishlistCounts();
  };
  byId("checkout-demo-btn").onclick = openSummary;
  renderAll();
  document.body.classList.add("app-ready");
  if(expanded)requestAnimationFrame(newCatalog.jump);
  else if(["#pack-builder","#packs"].includes(location.hash))requestAnimationFrame(()=>{
    byId("pack-builder")?.scrollIntoView({block:"start"});
  });
  syncWishlistCounts();
})();
