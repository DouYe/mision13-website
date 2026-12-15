/* MISIÓN13 — Interactive Storefront, Multi-Currency Engine & Live D1 Wishlist Telemetry (v3) */
(function () {
  const DATA = window.MISION13_PREVIEW;
  if (!DATA) return;

  const I18N = {
    es: {
      pageTitle: "MISIÓN13 — Tienda Oficial de Figuras Articuladas (Vista Previa)",
      previewBadge: "PREVIEW",
      navCatalog: "Catálogo",
      navBuilder: "Arma Tu Pack",
      navUpcoming: "En Desarrollo",
      navSquad: "Escuadrón",
      navEpisodes: "Episodios",
      navFaq: "FAQ",
      ariaNav: "Navegación principal",
      ariaCartBtn: "Abrir carrito",
      ariaCartDrawer: "Carrito de compras",
      ariaClose: "Cerrar",
      ariaPay: "Métodos de pago",
      heroEyebrow: "COLECCIÓN OFICIAL · +5.34M EN YOUTUBE",
      heroH1: "FIGURAS ARTICULADAS <span>HECHAS PARA JUGAR.</span>",
      heroLead: "Escuadrón Base 13, <strong>Filo Oscuro</strong>, <strong>Clone #8</strong>, <strong>Aracno</strong> y <strong>Unidad 9</strong>: +30 poses, Tarjeta VIP #013 (<strong>15% OFF ×3</strong> + 6 códigos = <strong>1 figura GRATIS</strong>) y envío rastreado.",
      heroCta1: "Ver Catálogo →",
      heroCta2: "Armar Mi Pack",
      metric1: "Fans en @mision13",
      metric2: "Poses y movimientos",
      metric3Val: "30 DÍAS",
      metric3: "Garantía de reemplazo",
      heroFloatTag: "MÁS POPULAR · ENVÍO + BASE GRATIS",
      heroFloatTitle: "Pack Trío RGB + Base \"13\"",
      heroFloatBtn: "Ver Pack",
      heroLivePill: "★ EDICIÓN OFICIAL · @MISION13",
      trust1T: "Escuadrón Base 100% armado",
      trust1P: "Base 13, Trío RGB y Pack 6× llegan armados; Jefes son kit fácil de 10 min.",
      trust2T: "Garantía gratis 30 días",
      trust2P: "¿Llegó una pieza dañada o faltante? Te la reponemos sin costo en 24h.",
      trust3T: "Tarjeta VIP #013 en cada caja",
      trust3P: "15% OFF ×3 usos + junta 6 códigos únicos = 1 figura GRATIS ($0 envío).",
      trust4T: "Envío rápido y sin aduanas",
      catKicker: "TIENDA OFICIAL MISIÓN13 · LOTE 1 DEFINITIVO",
      catTitle: "Elige Tu Escuadrón, Jefes y Packs",
      catSub: "Precios oficiales definitivos. Toca cualquier figura para ver qué trae la caja, cambiar color o comparar packs con envío gratis.",
      bldKicker: "¿QUIERES OTROS COLORES? · ARMA TU ESCUADRÓN",
      bldTitle: "Arma Tu Propio Pack del Escuadrón 13",
      bldSub: "Combina cualquiera de los 6 colores del Lote 1: Pack de 2 incluye Base Gratis, Pack de 3 incluye Envío + Base Gratis, ¡y el Pack de 6 ahorra {save6} frente a dos Packs de 3!",
      bldPickPrompt: "Toca tus colores favoritos:",
      bldTotalLbl: "Tu pack personalizado",
      bldAddBtn: "Añadir Pack al Carrito",
      upKicker: "LABORATORIO MISIÓN13 · EN DESARROLLO (LOTE 2)",
      upTitle: "Próximos Lanzamientos — Vota con tu Wishlist",
      upSub: "Estos 16 modelos del catálogo están en desarrollo. Toca \"Añadir a Wishlist\" en los que más quieras: ¡registramos tus votos en vivo para decidir cuáles fabricar primero!",
      upRankBtn: "📊 Ver Ranking",
      wlAdd: "♡ Añadir a Wishlist",
      wlAdded: "♥ En tu Wishlist · ¡Votado!",
      wlModalKicker: "TELEMETRÍA EN VIVO · CLOUDFLARE D1",
      wlModalTitle: "Ranking Wishlist — Próximos Productos",
      parKicker: "PARA PADRES Y FANS",
      parTitle: "De la pantalla al juego real",
      parSub: "Pensadas para despertar la imaginación con batallas de escritorio, poses épicas y videos stop-motion — lejos del celular y respaldadas por garantía real.",
      par1T: "Creatividad sin pantallas",
      par1P: "Inventa historias, dibuja poses reales o graba tus propios cortos stop-motion en casa.",
      par2T: "Transparencia total en cada caja",
      par2P: "Indicamos claro qué llega 100% armado (Escuadrón 13) y qué es kit rápido sin herramientas (Jefes y Mechas).",
      par3T: "Garantía de 30 días y soporte directo",
      par3P: "¿Llegó algo dañado o faltante? Escríbenos a 23dream.studio@gmail.com y enviamos repuesto gratis.",
      parCta: "Elegir Mi Escuadrón →",
      sqKicker: "ARCHIVO OFICIAL · 6 COLORES LOTE 1",
      sqTitle: "Conoce al Escuadrón",
      sqSub: "Inspecciona cada personaje del Escuadrón Base 13 y añádelo directo a tu colección.",
      sqRating: "RATING",
      sqGear: "EQUIPO:",
      statPow: "PODER",
      statSpd: "VELOCIDAD",
      statCtl: "CONTROL",
      sqBuyBtn: "Ver esta figura →",
      epKicker: "FIGURAS REALES EN ACCIÓN · @MISION13",
      epTitle: "Mira las figuras reales en nuestros episodios",
      epSub: "Capítulos grabados con figuras físicas reales — toca cualquiera para verlo en YouTube.",
      dropKicker: "PRÓXIMOS LANZAMIENTOS & CANALES",
      dropTitle: "Únete a +6.1M fans oficiales",
      dropSub: "Anunciamos nuevos personajes, ganadores de Wishlist y fechas de lanzamiento primero en nuestros 3 canales oficiales.",
      faqKicker: "ENVÍOS, TARJETA VIP Y DUDAS",
      faqTitle: "Preguntas Frecuentes",
      footerNote: "Tienda oficial MISIÓN13 (Vista Previa) · Garantía 30 días · Sistema articulado inspirado en Dummy 13 (Gabriel Rosiak / Lucky 13 Toys, CC BY 4.0).",
      footerSupport: "Soporte: 23dream.studio@gmail.com",
      footerLive: "Sitio actual mision13.com",
      footerPrivacy: "Privacidad",
      footerTerms: "Términos",
      cartTitle: "Tu Carrito",
      upsellTitle: "Base Stop-Motion \"13\" (60% OFF)",
      mysteryTitle: "+1 Figura Sorpresa Base 13",
      vipCouponLbl: "🎟️ Probar código Tarjeta VIP (-15% OFF)",
      cartSubtotal: "Total estimado",
      cartCheckout: "Finalizar Compra (Vista Previa)",
      cartDemoNote: "Vista previa interactiva — no realiza cobros reales.",
      chkKicker: "MODO VISTA PREVIA",
      chkTitle: "Así se verá el checkout final",
      chkDesc: "Esta página es una vista previa interactiva con nuestros precios finales. Al abrir la tienda real, este botón llevará directo al checkout seguro de Shopify.",
      chkClose: "Seguir explorando",
      dirTitle: "Probar Secciones en Vivo",
      dirSub: "Activa o desactiva módulos o consulta el ranking de Wishlist en tiempo real:",
      preStore: "Tienda Pura",
      preFull: "Hub Completo",
      themeHybrid: "☀️ Tienda Clara",
      themeDark: "🌙 Modo Oscuro",
      togBuilder: "Arma Tu Pack",
      togUpcoming: "En Desarrollo (Wishlist)",
      togParents: "Para Padres y Juego Real",
      togSquad: "Conoce al Escuadrón",
      togEpisodes: "Episodios YouTube",
      togDrops: "Próximos Lanzamientos",
      togFaq: "Preguntas Frecuentes",
      dockWlBtn: "📊 Ver Ranking Wishlist",
      dirBtn: "Secciones",
      addBtn: "+ Añadir",
      emptyCart: "Tu carrito está vacío. Añade una figura o elige un Pack con envío gratis garantizado.",
      watchYt: "Ver en YouTube →",
      specHeight: "Tamaño",
      specJoints: "Poses",
      specReady: "Formato",
      specAges: "Edad",
      inBoxHead: "Qué viene adentro:",
      addToCartFull: "Añadir al Carrito",
      modalTrust1: "✓ Reemplazo gratis 30 días",
      modalTrustPreAsm: "✓ 100% Armada · Lista para jugar",
      modalTrustSnap: "✓ Kit encaje rápido (10m, 0 herramientas)",
      cats: { all: "Todo", bundles: "Packs (Envío Gratis)", core: "Escuadrón 13", bosses: "Jefes Boss", accessories: "Accesorios" }
    },
    en: {
      pageTitle: "MISIÓN13 — Official Articulated Action Figures Store (Preview)",
      previewBadge: "PREVIEW",
      navCatalog: "Shop",
      navBuilder: "Build a Pack",
      navUpcoming: "In Development",
      navSquad: "The Squad",
      navEpisodes: "Episodes",
      navFaq: "FAQ",
      ariaNav: "Main navigation",
      ariaCartBtn: "Open cart",
      ariaCartDrawer: "Shopping cart",
      ariaClose: "Close",
      ariaPay: "Payment methods",
      heroEyebrow: "OFFICIAL COLLECTION · 5.34M+ ON YOUTUBE",
      heroH1: "ACTION FIGURES <span>BUILT FOR PLAY.</span>",
      heroLead: "Core Squad 13, <strong>Filo Oscuro</strong>, <strong>Clone #8</strong>, <strong>Aracno</strong> &amp; <strong>Unidad 9</strong>: 30+ poses, VIP Card #013 (<strong>15% OFF ×3</strong> + 6 codes = <strong>1 FREE figure</strong>), and tracked shipping.",
      heroCta1: "Shop Collection →",
      heroCta2: "Build a Pack",
      metric1: "@mision13 Fans",
      metric2: "Movable joints",
      metric3Val: "30-DAY",
      metric3: "Free replacement",
      heroFloatTag: "MOST POPULAR · FREE SHIP + STAND",
      heroFloatTitle: "RGB Trio Pack + Free \"13\" Stand",
      heroFloatBtn: "See Pack",
      heroLivePill: "★ OFFICIAL EDITION · @MISION13",
      trust1T: "Core Squad Pre-Assembled",
      trust1P: "Squad 13, RGB Trio & 6-Pack arrive pre-built; Bosses are easy 10-min snap kits.",
      trust2T: "30-Day Free Replacement",
      trust2P: "Missing or damaged part? Email us and we ship a free replacement in 24h.",
      trust3T: "VIP Card #013 in Every Box",
      trust3P: "15% OFF ×3 uses + collect 6 unique codes = 1 FREE figure ($0 shipping).",
      trust4T: "Fast Tracked Delivery",
      catKicker: "OFFICIAL MISIÓN13 STORE · FINAL BATCH 1",
      catTitle: "Pick Your Squad, Bosses & Bundles",
      catSub: "Locked official launch pricing. Tap any item to inspect box contents, switch colors, or compare free-shipping bundles.",
      bldKicker: "WANT CUSTOM COLORS? · BUILD YOUR SQUAD",
      bldTitle: "Build Your Own Squad 13 Pack",
      bldSub: "Mix any of the 6 Batch 1 colors: 2-Pack includes a Free Stand, 3-Pack unlocks Free Ship + Stand, and 6-Pack saves {save6} vs. two 3-Packs!",
      bldPickPrompt: "Tap your favorite colors:",
      bldTotalLbl: "Your custom pack",
      bldAddBtn: "Add Pack to Cart",
      upKicker: "MISIÓN13 LAB · IN DEVELOPMENT (WAVE 2)",
      upTitle: "Coming Soon — Vote with Your Wishlist",
      upSub: "These 16 catalog prototypes are in development. Tap \"Add to Wishlist\" on the ones you want most—we track live votes to decide what goes into production next!",
      upRankBtn: "📊 View Ranking",
      wlAdd: "♡ Add to Wishlist",
      wlAdded: "♥ On Wishlist · Voted!",
      wlModalKicker: "LIVE TELEMETRY · CLOUDFLARE D1",
      wlModalTitle: "Wishlist Leaderboard — Upcoming Catalog",
      parKicker: "FOR PARENTS & KIDS",
      parTitle: "From Screen Time to Real Play Time",
      parSub: "Made to spark imagination with desk battles, epic poses, and stop-motion videos—off the phone and backed by a real guarantee.",
      par1T: "Screen-Free Creativity",
      par1P: "Invent stories, sketch action poses, or film your own stop-motion shorts right at your desk.",
      par2T: "100% Honest Box Specs",
      par2P: "Clearly labeled: Core Squad 13 arrives pre-assembled; Boss/Mecha editions are tool-free snap-build kits.",
      par3T: "30-Day Guarantee & Direct Support",
      par3P: "Anything damaged in transit? Email 23dream.studio@gmail.com and we replace it free—zero hassle.",
      parCta: "Pick Your Squad →",
      sqKicker: "OFFICIAL ARCHIVE · 6 BATCH 1 COLORS",
      sqTitle: "Meet the Squad",
      sqSub: "Inspect each Core Squad 13 character and add your favorites to your lineup.",
      sqRating: "RATING",
      sqGear: "GEAR:",
      statPow: "POWER",
      statSpd: "SPEED",
      statCtl: "CONTROL",
      sqBuyBtn: "See this figure →",
      epKicker: "REAL FIGURES IN ACTION · @MISION13",
      epTitle: "See the real figures in our episodes",
      epSub: "Episodes filmed with real physical figures — tap any to watch on YouTube.",
      dropKicker: "UPCOMING DROPS & CHANNELS",
      dropTitle: "Join 6.1M+ official fans",
      dropSub: "New characters, Wishlist winners, and launch dates drop first across our 3 official channels.",
      faqKicker: "SHIPPING, VIP CARD & FAQ",
      faqTitle: "Frequently Asked Questions",
      footerNote: "MISIÓN13 Official Store Preview · 30-Day Guarantee · Articulated system inspired by Dummy 13 (Gabriel Rosiak / Lucky 13 Toys, CC BY 4.0).",
      footerSupport: "Support: 23dream.studio@gmail.com",
      footerLive: "Live site mision13.com",
      footerPrivacy: "Privacy",
      footerTerms: "Terms",
      cartTitle: "Your Cart",
      upsellTitle: "Official \"13\" Stand (60% OFF)",
      mysteryTitle: "+1 Mystery Base 13 Figure",
      vipCouponLbl: "🎟️ Test VIP Card Code (-15% OFF)",
      cartSubtotal: "Estimated Total",
      cartCheckout: "Checkout (Preview)",
      cartDemoNote: "Interactive preview — no real payment is processed.",
      chkKicker: "PREVIEW MODE",
      chkTitle: "How Final Checkout Works",
      chkDesc: "This is an interactive preview using our locked launch prices. At launch, this button opens secure Shopify Checkout.",
      chkClose: "Keep exploring",
      dirTitle: "Live Section Controls",
      dirSub: "Toggle modules ON/OFF or inspect live D1 Wishlist vote counts:",
      preStore: "Pure Store",
      preFull: "Full Hub",
      themeHybrid: "☀️ Hybrid Light",
      themeDark: "🌙 Full Dark",
      togBuilder: "Squad Pack Builder",
      togUpcoming: "In Development (Wishlist)",
      togParents: "For Parents & Real Play",
      togSquad: "Meet the Squad",
      togEpisodes: "YouTube Episodes",
      togDrops: "Upcoming Drops",
      togFaq: "FAQ Accordion",
      dockWlBtn: "📊 View Wishlist Ranking",
      dirBtn: "Sections",
      addBtn: "+ Add",
      emptyCart: "Your cart is empty. Add a figure or pick a Hero Bundle for guaranteed free shipping.",
      watchYt: "Watch on YouTube →",
      specHeight: "Size",
      specJoints: "Poses",
      specReady: "Format",
      specAges: "Ages",
      inBoxHead: "What's inside:",
      addToCartFull: "Add to Cart",
      modalTrust1: "✓ 30-day free replacement",
      modalTrustPreAsm: "✓ Pre-assembled · Ready to play",
      modalTrustSnap: "✓ Easy snap-build (~10m, no tools)",
      cats: { all: "All", bundles: "Free-Ship Packs", core: "Squad 13", bosses: "Bosses", accessories: "Accessories" }
    }
  };

  let savedWishlist = [];
  try { savedWishlist = JSON.parse(localStorage.getItem("m13_wishlist_skus") || "[]"); } catch (_) {}

  let state = {
    lang: DATA.defaultLang || "es",
    currency: DATA.defaultCurrency || "MXN",
    theme: "hybrid",
    category: "all",
    baseColorId: "red",
    dummy9ColorId: "purple",
    builderTier: "tier3",
    builderPicks: ["red", "blue", "green", "white", "black", "yellow"],
    builderActiveSlot: 0,
    activeSquadIdx: 0,
    vip15On: false,
    cart: [],
    myWishlist: new Set(Array.isArray(savedWishlist) ? savedWishlist : []),
    wishlistCounts: {},
    wishlistCountries: {},
    wishlistSource: "local",
    sections: { packBuilder: true, upcoming: true, parents: true, squad: true, episodes: true, drops: true, faq: true }
  };

  function t(key) {
    return (I18N[state.lang] && I18N[state.lang][key]) || I18N.es[key] || key;
  }

  function formatAmt(val) {
    const c = DATA.currencies[state.currency] || DATA.currencies.USD;
    const num = Math.max(0, Number(val) || 0);
    if (c.decimals === 0) return c.symbol + Math.round(num).toLocaleString("en-US") + c.suffix;
    let str = num.toFixed(c.decimals);
    if (c.commaDecimal) str = str.replace(".", ",");
    return c.symbol + str + c.suffix;
  }

  function getPrice(priceObj) {
    if (!priceObj) return 0;
    return priceObj[state.currency] != null ? priceObj[state.currency] : priceObj.USD;
  }

  function getFreeShipThresh() {
    return DATA.freeShipping[state.currency] || DATA.freeShipping.USD;
  }

  function getFlatShip() {
    return DATA.flatShipping[state.currency] || DATA.flatShipping.USD;
  }

  function interpCur(str) {
    if (typeof str !== "string") return "";
    const t3 = DATA.bundleTiers.find((x) => x.id === "tier3");
    const t6 = DATA.bundleTiers.find((x) => x.id === "tier6");
    const save6Val = t3 && t6 ? Math.max(0, 2 * getPrice(t3.prices) - getPrice(t6.prices)) : 10;
    const standProd = DATA.products.find((p) => p.id === "action-stand-13");
    return str
      .replace(/\{save6\}/g, formatAmt(save6Val))
      .replace(/\{standFull\}/g, formatAmt(standProd ? getPrice(standProd.prices) : 9.99))
      .replace(/\{standAddon\}/g, formatAmt(getPrice(DATA.standUpsellPrices)))
      .replace(/\{freeShip\}/g, formatAmt(getFreeShipThresh()))
      .replace(/\{flatShip\}/g, formatAmt(getFlatShip()));
  }

  function renderPayBadgesHtml() {
    const list = state.currency === "MXN"
      ? ["VISA", "Mastercard", "Apple Pay", "PayPal", "OXXO"]
      : ["VISA", "Mastercard", "Apple Pay", "PayPal"];
    return list.map((b) => `<span>${b}</span>`).join("");
  }

  function renderAnnounce() {
    const bar = document.getElementById("announce-bar");
    const thresh = formatAmt(getFreeShipThresh());
    bar.textContent = state.lang === "es"
      ? `🚚 PACKS CON ENVÍO GRATIS (O DESDE ${thresh}) · 🎁 TARJETA VIP #013: 15% OFF ×3 + 6 CÓDIGOS = 1 FIGURA GRATIS`
      : `🚚 FREE SHIPPING ON PACKS (OR OVER ${thresh}) · 🎁 VIP CARD #013: 15% OFF ×3 + 6 CODES = 1 FREE FIGURE`;

    const trustShip = document.getElementById("trust-ship-text");
    if (trustShip) {
      trustShip.textContent = state.lang === "es"
        ? `MX 2–5 días · US/ES 5–12 días — Packs con envío GRATIS garantizado (o pedidos desde ${thresh}).`
        : `MX 2–5 days · US/ES 5–12 days — Guaranteed FREE shipping on Packs (or orders over ${thresh}).`;
    }
  }

  function applyStaticText() {
    document.documentElement.lang = state.lang;
    document.title = t("pageTitle");
    document.querySelectorAll("[data-t]").forEach((el) => {
      const val = t(el.dataset.t);
      if (typeof val === "string") el.textContent = interpCur(val);
    });
    document.querySelectorAll("[data-t-html]").forEach((el) => {
      const val = t(el.dataset.tHtml);
      if (typeof val === "string") el.innerHTML = val;
    });
    const m3 = document.getElementById("metric-gift-val");
    if (m3) m3.textContent = t("metric3Val");

    const navEl = document.getElementById("main-nav");
    if (navEl) navEl.setAttribute("aria-label", t("ariaNav"));
    const cartBtn = document.getElementById("open-cart-btn");
    if (cartBtn) cartBtn.setAttribute("aria-label", t("ariaCartBtn"));
    const cartDrawer = document.getElementById("cart-drawer");
    if (cartDrawer) cartDrawer.setAttribute("aria-label", t("ariaCartDrawer"));
    document.querySelectorAll(".icon-close").forEach((b) => b.setAttribute("aria-label", t("ariaClose")));
    const cartPay = document.getElementById("cart-pay-badges");
    if (cartPay) {
      cartPay.setAttribute("aria-label", t("ariaPay"));
      cartPay.innerHTML = renderPayBadgesHtml();
    }

    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("is-active", b.dataset.lang === state.lang));
    document.querySelectorAll("[data-cur]").forEach((b) => b.classList.toggle("is-active", b.dataset.cur === state.currency));
    document.body.classList.toggle("theme-hybrid", state.theme === "hybrid");
    document.querySelectorAll("[data-theme]").forEach((b) => b.classList.toggle("is-active", b.dataset.theme === state.theme));
    renderAnnounce();
  }

  /* ---------- Live D1 Wishlist Telemetry API ---------- */
  async function wishlistFetch(method, payload) {
    const endpoints = window.location.hostname === "preview.mision13.com" || window.location.hostname === "mision13.com"
      ? [DATA.wishlistApiPrimary]
      : [DATA.wishlistApiFallback, DATA.wishlistApiPrimary];
    for (const ep of endpoints) {
      try {
        const opts = { method, headers: { "Content-Type": "application/json" } };
        if (payload) opts.body = JSON.stringify(payload);
        const res = await fetch(ep, opts);
        if (res.ok) return await res.json();
      } catch (_) {}
    }
    return null;
  }

  async function syncWishlistCounts() {
    const data = await wishlistFetch("GET");
    if (data && data.totals) {
      state.wishlistCounts = data.totals;
      state.wishlistCountries = data.by_country || {};
      state.wishlistSource = "live_d1";
      renderUpcoming();
    }
  }

  async function toggleWishlist(sku) {
    const wasWished = state.myWishlist.has(sku);
    const action = wasWished ? "remove" : "add";
    if (wasWished) {
      state.myWishlist.delete(sku);
      state.wishlistCounts[sku] = Math.max(0, (state.wishlistCounts[sku] || 1) - 1);
    } else {
      state.myWishlist.add(sku);
      state.wishlistCounts[sku] = (state.wishlistCounts[sku] || 0) + 1;
    }
    try { localStorage.setItem("m13_wishlist_skus", JSON.stringify(Array.from(state.myWishlist))); } catch (_) {}
    renderUpcoming();

    const resp = await wishlistFetch("POST", { sku, action, lang: state.lang });
    if (resp && typeof resp.count === "number") {
      state.wishlistCounts[sku] = resp.count;
      state.wishlistSource = "live_d1";
      renderUpcoming();
    }
  }

  function renderUpcoming() {
    const grid = document.getElementById("upcoming-grid");
    const totalPill = document.getElementById("wishlist-total-pill");
    if (!grid || !DATA.upcomingProducts) return;

    let grandTotal = 0;
    DATA.upcomingProducts.forEach((u) => { grandTotal += Number(state.wishlistCounts[u.sku] || 0); });
    if (totalPill) {
      totalPill.textContent = state.lang === "es"
        ? `♡ ${grandTotal} votos en vivo · ${state.myWishlist.size} en tu lista`
        : `♡ ${grandTotal} live votes · ${state.myWishlist.size} saved`;
    }

    grid.innerHTML = "";
    DATA.upcomingProducts.forEach((u) => {
      const wished = state.myWishlist.has(u.sku);
      const votes = Number(state.wishlistCounts[u.sku] || 0);
      const card = document.createElement("article");
      card.className = "upcoming-card";
      const isDarkImg = u.sku === "688-H1";

      card.innerHTML = `
        <div class="upcoming-media${isDarkImg ? " is-dark-media" : ""}">
          <img src="${u.image}" alt="${u.title[state.lang]}" loading="lazy" />
          <span class="upcoming-dev-pill">${u.tag[state.lang]}</span>
          <span class="upcoming-vote-pill">${votes > 0 ? "🔥 " + votes : "♡ 0"}</span>
        </div>
        <div class="upcoming-body">
          <div class="upcoming-sku">${u.category[state.lang]} · REF ${u.sku}</div>
          <h3 class="upcoming-title">${u.title[state.lang]}</h3>
          <p class="upcoming-blurb">${u.blurb[state.lang]}</p>
          <button type="button" class="wishlist-btn${wished ? " is-wished" : ""}" data-wl-sku="${u.sku}">
            ${wished ? t("wlAdded") : t("wlAdd")}
          </button>
        </div>
      `;

      card.querySelector(".upcoming-media").addEventListener("click", () => openUpcomingModal(u.sku));
      card.querySelector(".upcoming-title").addEventListener("click", () => openUpcomingModal(u.sku));
      card.querySelector("[data-wl-sku]").addEventListener("click", () => toggleWishlist(u.sku));
      grid.appendChild(card);
    });
  }

  function openUpcomingModal(sku) {
    const u = DATA.upcomingProducts.find((x) => x.sku === sku);
    if (!u) return;
    const modal = document.getElementById("product-modal");
    const box = document.getElementById("modal-content");
    const gallery = u.gallery && u.gallery.length ? u.gallery : [u.image];
    let gIdx = 0;

    function paint() {
      const wished = state.myWishlist.has(u.sku);
      const votes = Number(state.wishlistCounts[u.sku] || 0);
      box.innerHTML = `
        <div class="modal-grid">
          <div>
            <img class="modal-img" src="${gallery[gIdx]}" alt="${u.title[state.lang]}" style="background:${u.sku === "688-H1" ? "#0c0e14" : "#ffffff"};" />
            ${gallery.length > 1 ? `
              <div class="modal-thumbs">
                ${gallery.map((g, i) => `<button type="button" class="modal-thumb-btn${i === gIdx ? " is-active" : ""}" data-ug="${i}"><img src="${g}" alt="" /></button>`).join("")}
              </div>` : ""}
          </div>
          <div>
            <div class="section-kicker" style="color:#f59e0b;">${u.tag[state.lang]} · REF ${u.sku}</div>
            <h2 style="font-family:var(--font-display);font-size:26px;margin:0 0 8px;">${u.title[state.lang]}</h2>
            <p style="font-size:14px;color:var(--muted);margin:0 0 14px;">${u.blurb[state.lang]}</p>
            <div style="padding:12px 14px;border-radius:12px;background:rgba(245,158,11,0.1);border:1px solid rgba(245,158,11,0.35);font-size:13px;margin-bottom:16px;">
              ${state.lang === "es"
                ? `<strong>🚧 En Desarrollo (Lote 2 · 2027)</strong><br/>Este modelo aún no está a la venta. Votos actuales de la comunidad: <strong>${votes}</strong>. Añádelo a tu Wishlist para priorizar su fabricación.`
                : `<strong>🚧 In Development (Wave 2 · 2027)</strong><br/>Not yet for sale. Current community votes: <strong>${votes}</strong>. Add to Wishlist to move it to the front of our next factory run.`}
            </div>
            <button type="button" class="wishlist-btn${wished ? " is-wished" : ""}" id="modal-wl-btn" style="padding:13px 16px;font-size:14px;">
              ${wished ? t("wlAdded") : t("wlAdd")} (${votes})
            </button>
          </div>
        </div>
      `;
      box.querySelectorAll("[data-ug]").forEach((b) => b.addEventListener("click", () => { gIdx = Number(b.dataset.ug); paint(); }));
      document.getElementById("modal-wl-btn").addEventListener("click", async () => {
        await toggleWishlist(u.sku);
        paint();
      });
    }

    paint();
    document.getElementById("overlay").classList.add("is-open");
    modal.classList.add("is-open");
  }

  async function openWishlistStatsModal() {
    await syncWishlistCounts();
    const modal = document.getElementById("wishlist-stats-modal");
    const sub = document.getElementById("wl-modal-sub");
    const body = document.getElementById("wl-leaderboard-body");
    const sorted = [...DATA.upcomingProducts].sort((a, b) => (state.wishlistCounts[b.sku] || 0) - (state.wishlistCounts[a.sku] || 0));
    const total = sorted.reduce((s, x) => s + (state.wishlistCounts[x.sku] || 0), 0);
    const cStr = Object.entries(state.wishlistCountries).slice(0, 5).map(([k, v]) => `${k}: ${v}`).join(" · ");
    sub.textContent = state.lang === "es"
      ? `Total acumulado: ${total} votos (${state.wishlistSource === "live_d1" ? "conectado a Cloudflare D1 en vivo" : "modo local"}). ${cStr ? "Top países: " + cStr : ""}`
      : `Total votes: ${total} (${state.wishlistSource === "live_d1" ? "live Cloudflare D1" : "local mode"}). ${cStr ? "Top countries: " + cStr : ""}`;

    body.innerHTML = sorted.map((u, i) => `
      <div class="wl-rank-row">
        <span class="wl-rank-num">#${i + 1}</span>
        <img src="${u.image}" alt="${u.title[state.lang]}" />
        <div style="min-width:0;">
          <div style="font-weight:700;font-size:13px;">${u.title[state.lang]}</div>
          <div style="font-size:11px;color:var(--muted);">REF ${u.sku} · ${u.category[state.lang]}</div>
        </div>
        <span class="wl-rank-votes">🔥 ${state.wishlistCounts[u.sku] || 0}</span>
      </div>
    `).join("");

    document.getElementById("director-panel").classList.remove("is-open");
    document.getElementById("overlay").classList.add("is-open");
    modal.classList.add("is-open");
  }

  /* ---------- Catalog & Filter Pills ---------- */
  function renderFilters() {
    const host = document.getElementById("filter-bar");
    const cats = I18N[state.lang].cats;
    const keys = ["all", "bundles", "core", "bosses", "accessories"];
    host.innerHTML = "";
    keys.forEach((k) => {
      const count = k === "all" ? DATA.products.length : DATA.products.filter((p) => p.category === k).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill" + (state.category === k ? " is-active" : "");
      btn.textContent = `${cats[k]} (${count})`;
      btn.addEventListener("click", () => {
        state.category = k;
        renderFilters();
        renderProducts();
      });
      host.appendChild(btn);
    });
  }

  function renderProducts() {
    const grid = document.getElementById("product-grid");
    const list = state.category === "all" ? DATA.products : DATA.products.filter((p) => p.category === state.category);
    grid.innerHTML = "";

    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "product-card" + (state.category === "all" && p.featured ? " is-featured" : "");

      let displayImg = p.image;
      let activeColorObj = null;
      let variantList = null;
      if (p.hasColorSwatches) {
        variantList = DATA.coreColors;
        activeColorObj = variantList.find((c) => c.id === state.baseColorId) || variantList[0];
        displayImg = activeColorObj.img;
      } else if (p.hasDummy9Variants && DATA.dummy9Variants) {
        variantList = DATA.dummy9Variants;
        activeColorObj = variantList.find((c) => c.id === state.dummy9ColorId) || variantList[0];
        displayImg = activeColorObj.img;
      }

      const media = document.createElement("div");
      media.className = "product-media";
      const badgeFull = interpCur(p.badge[state.lang]);
      const badgeShort = interpCur((p.badgeShort && p.badgeShort[state.lang]) || badgeFull);
      media.innerHTML = `
        <img src="${displayImg}" alt="${p.title[state.lang]}" loading="lazy" />
        <span class="card-badge tone-${p.badgeTone || "slate"}">
          <span class="badge-desktop">${badgeFull}</span>
          <span class="badge-mobile">${badgeShort}</span>
        </span>
        <span class="card-num">${p.num}</span>
      `;
      media.addEventListener("click", () => openProductModal(p.id, activeColorObj ? activeColorObj.id : null));

      const body = document.createElement("div");
      body.className = "product-body";

      const title = document.createElement("h3");
      title.className = "product-title";
      title.textContent = activeColorObj ? `${p.title[state.lang]} — ${activeColorObj[state.lang]}` : p.title[state.lang];
      title.addEventListener("click", () => openProductModal(p.id, activeColorObj ? activeColorObj.id : null));

      const sub = document.createElement("p");
      sub.className = "product-sub";
      sub.textContent = interpCur(p.subtitle[state.lang]);

      const formatTag = document.createElement("div");
      formatTag.className = "format-chip " + (p.preAssembled ? "is-ready" : "is-kit");
      formatTag.textContent = p.specs.ready[state.lang];

      body.appendChild(title);
      body.appendChild(sub);
      body.appendChild(formatTag);

      if (variantList) {
        const sw = document.createElement("div");
        sw.className = "card-swatches";
        variantList.forEach((col) => {
          const isSelected = p.hasDummy9Variants ? col.id === state.dummy9ColorId : col.id === state.baseColorId;
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "swatch-dot" + (isSelected ? " is-active" : "") + (col.id === "white" || col.id === "clear" ? " is-light-swatch" : "");
          dot.style.background = col.hex;
          dot.title = `${col[state.lang]} (${col.sku})`;
          dot.setAttribute("aria-label", col[state.lang]);
          dot.addEventListener("click", (e) => {
            e.stopPropagation();
            if (p.hasDummy9Variants) state.dummy9ColorId = col.id;
            else state.baseColorId = col.id;
            renderProducts();
          });
          sw.appendChild(dot);
        });
        body.appendChild(sw);
      }

      const foot = document.createElement("div");
      foot.className = "product-foot";
      foot.innerHTML = `
        <div class="price-stack">
          <span class="price-now">${formatAmt(getPrice(p.prices))}</span>
          ${p.compare ? `<span class="price-was">${formatAmt(getPrice(p.compare))}</span>` : ""}
        </div>
      `;
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary btn-sm";
      addBtn.textContent = t("addBtn");
      addBtn.addEventListener("click", () => {
        addToCart({
          key: p.id + (activeColorObj ? ":" + activeColorObj.id : ""),
          kind: "product",
          productId: p.id,
          colorId: activeColorObj ? activeColorObj.id : null,
          image: displayImg
        });
      });
      foot.appendChild(addBtn);

      body.appendChild(foot);
      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  /* ---------- Interactive Squad Pack Builder (1, 2, 3, or 6!) ---------- */
  function renderBuilder() {
    const tiersHost = document.getElementById("builder-tiers");
    const colorsHost = document.getElementById("builder-colors");
    const slotsHost = document.getElementById("builder-slots");
    const tipHost = document.getElementById("builder-tip");
    const priceEl = document.getElementById("builder-price");
    const activeTier = DATA.bundleTiers.find((x) => x.id === state.builderTier) || DATA.bundleTiers[2];

    if (state.builderActiveSlot >= activeTier.count) state.builderActiveSlot = 0;

    tiersHost.innerHTML = "";
    DATA.bundleTiers.forEach((tier) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tier-btn" + (tier.id === state.builderTier ? " is-active" : "");
      const name = state.lang === "es"
        ? (tier.count === 1 ? "1 Figura" : `Pack de ${tier.count}`)
        : (tier.count === 1 ? "1 Figure" : `${tier.count}-Pack`);
      const curP = getPrice(tier.prices);
      const cmpP = getPrice(tier.compare);
      btn.innerHTML = `
        <span class="tier-tag">${interpCur(state.lang === "es" ? tier.tagEs : tier.tagEn)}</span>
        <div class="tier-name">${name}</div>
        <div class="tier-price">${formatAmt(curP)} ${cmpP > curP ? `<span class="price-was">${formatAmt(cmpP)}</span>` : ""}</div>
      `;
      btn.addEventListener("click", () => {
        state.builderTier = tier.id;
        state.builderActiveSlot = 0;
        renderBuilder();
      });
      tiersHost.appendChild(btn);
    });

    const activeSlice = state.builderPicks.slice(0, activeTier.count);
    const counts = {};
    activeSlice.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });

    colorsHost.innerHTML = "";
    DATA.coreColors.forEach((col) => {
      const n = counts[col.id] || 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "color-pick-btn" + (n > 0 ? " is-selected" : "");
      btn.innerHTML = `
        <span class="color-chip${col.id === "white" ? " is-light-swatch" : ""}" style="background:${col.hex}"></span>
        <span style="flex:1;text-align:left;">${col[state.lang]}</span>
        ${n > 0 ? `<span class="pick-check">${n > 1 ? "×" + n : "✓"}</span>` : ""}
      `;
      btn.addEventListener("click", () => {
        state.builderPicks[state.builderActiveSlot] = col.id;
        state.builderActiveSlot = (state.builderActiveSlot + 1) % activeTier.count;
        renderBuilder();
      });
      colorsHost.appendChild(btn);
    });

    slotsHost.innerHTML = "";
    const gridCols = activeTier.count === 6 ? 3 : activeTier.count;
    slotsHost.style.gridTemplateColumns = `repeat(${gridCols}, minmax(0, 1fr))`;
    for (let i = 0; i < activeTier.count; i++) {
      const col = DATA.coreColors.find((c) => c.id === state.builderPicks[i]) || DATA.coreColors[i % DATA.coreColors.length];
      const isEditing = i === state.builderActiveSlot;
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "slot-card is-filled" + (isEditing ? " is-editing" : "");
      slot.innerHTML = `
        <div class="slot-img-wrap">
          <img src="${col.img}" alt="${col[state.lang]}" />
          <span class="slot-step-pill">${isEditing ? (state.lang === "es" ? `Editando #${i + 1}` : `Picking #${i + 1}`) : `#${i + 1}`}</span>
        </div>
        <div class="slot-label">${col[state.lang]}</div>
      `;
      slot.addEventListener("click", () => {
        state.builderActiveSlot = i;
        renderBuilder();
      });
      slotsHost.appendChild(slot);
    }

    if (tipHost) {
      tipHost.style.display = "block";
      if (activeTier.count < 3) {
        tipHost.innerHTML = state.lang === "es"
          ? `💡 <strong>Tip:</strong> Con el <strong>Pack de 3</strong> te llevas <strong>Envío GRATIS garantizado + Base "13" GRATIS + 3 Tarjetas VIP</strong> → <button type="button" class="tip-link-btn" id="tip-upgrade-3">Cambiar a Pack de 3</button>`
          : `💡 <strong>Tip:</strong> Upgrade to the <strong>3-Pack</strong> for <strong>Guaranteed FREE Shipping + FREE "13" Stand + 3 VIP Cards</strong> → <button type="button" class="tip-link-btn" id="tip-upgrade-3">Switch to 3-Pack</button>`;
        const upBtn = document.getElementById("tip-upgrade-3");
        if (upBtn) upBtn.addEventListener("click", () => { state.builderTier = "tier3"; state.builderActiveSlot = 2; renderBuilder(); });
      } else if (activeTier.count === 3) {
        tipHost.innerHTML = interpCur(state.lang === "es"
          ? `🎉 <strong>¡Envío GRATIS garantizado!</strong> 3 figuras armadas + Base "13" GRATIS + 3 Tarjetas VIP #013 (o ahorra {save6} más en el <button type="button" class="tip-link-btn" id="tip-upgrade-6">Pack de 6</button>).`
          : `🎉 <strong>Guaranteed FREE Shipping!</strong> 3 pre-built figures + FREE "13" Stand + 3 VIP Cards (or save {save6} extra with the <button type="button" class="tip-link-btn" id="tip-upgrade-6">6-Pack</button>).`);
        const up6 = document.getElementById("tip-upgrade-6");
        if (up6) up6.addEventListener("click", () => { state.builderTier = "tier6"; state.builderActiveSlot = 0; renderBuilder(); });
      } else {
        tipHost.innerHTML = state.lang === "es"
          ? `👑 <strong>¡Pack Completo 6×!</strong> 6 figuras armadas + 2 Bases GRATIS + <strong>6 códigos VIP = 1 figura extra GRATIS</strong> + Envío GRATIS garantizado.`
          : `👑 <strong>Full 6-Pack!</strong> 6 pre-built figures + 2 FREE Stands + <strong>6 unique VIP codes = 1 extra FREE figure</strong> + Guaranteed FREE Shipping.`;
      }
    }
    priceEl.textContent = formatAmt(getPrice(activeTier.prices));
  }

  document.getElementById("builder-add-btn").addEventListener("click", () => {
    const tier = DATA.bundleTiers.find((x) => x.id === state.builderTier) || DATA.bundleTiers[2];
    const picks = state.builderPicks.slice(0, tier.count);
    const firstCol = DATA.coreColors.find((x) => x.id === picks[0]) || DATA.coreColors[0];
    if (tier.count === 1) {
      addToCart({ key: `squad-base:${picks[0]}`, kind: "product", productId: "squad-base", colorId: picks[0], image: firstCol.img });
    } else {
      addToCart({ key: `bundle:${tier.id}:${picks.join("-")}`, kind: "bundle", tierId: tier.id, picks, image: firstCol.img });
    }
  });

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
      b.addEventListener("click", () => { state.activeSquadIdx = idx; renderSquad(); });
      tabs.appendChild(b);
    });

    const imgEl = document.getElementById("squad-img");
    imgEl.src = active.image;
    imgEl.alt = `${active.name[state.lang]} — MISIÓN13`;
    document.getElementById("squad-portrait").style.borderColor = active.accent + "88";
    document.getElementById("squad-badge").textContent = active.badge[state.lang];
    document.getElementById("squad-name").textContent = active.name[state.lang];
    document.getElementById("squad-overall").textContent = active.featured ? "★ " + active.overall : String(active.overall);
    document.getElementById("squad-weapon").textContent = active.weapon[state.lang];
    document.getElementById("squad-bio").textContent = active.bio[state.lang];
    document.getElementById("stat-pow-v").textContent = active.stats.power;
    document.getElementById("stat-spd-v").textContent = active.stats.speed;
    document.getElementById("stat-ctl-v").textContent = active.stats.control;
    document.getElementById("stat-pow-b").style.cssText = `width:${active.stats.power}%;background:${active.barColor};`;
    document.getElementById("stat-spd-b").style.cssText = `width:${active.stats.speed}%;background:${active.barColor};`;
    document.getElementById("stat-ctl-b").style.cssText = `width:${active.stats.control}%;background:${active.barColor};`;
    document.getElementById("squad-buy-btn").onclick = () => openProductModal(active.productId, active.colorId || null);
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
          <img src="https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg" alt="${ep.title[state.lang]}" loading="lazy" />
          <div class="ep-play"><span>▶</span></div>
        </div>
        <div class="ep-body">
          <span class="ep-tag">${ep.tag[state.lang]}</span>
          <h3>${ep.title[state.lang]}</h3>
          <p>${ep.blurb[state.lang]}</p>
          <span class="ep-cta">${t("watchYt")}</span>
        </div>
      `;
      host.appendChild(a);
    });
  }

  function renderFaq() {
    const host = document.getElementById("faq-list");
    host.innerHTML = "";
    const freeStr = formatAmt(getFreeShipThresh());
    const flatStr = formatAmt(getFlatShip());
    (DATA.faq[state.lang] || DATA.faq.es).forEach((item, idx) => {
      const d = document.createElement("details");
      d.className = "faq-item";
      if (idx === 0) d.open = true;
      const ans = item.a.replace(/\{freeShip\}/g, freeStr).replace(/\{flatShip\}/g, flatStr);
      d.innerHTML = `<summary><span>${item.q}</span><span class="faq-ico" aria-hidden="true"></span></summary><p>${ans}</p>`;
      host.appendChild(d);
    });
  }

  /* ---------- Quick-View Product Modal ---------- */
  function openProductModal(productId, selectedColorId) {
    const p = DATA.products.find((x) => x.id === productId);
    if (!p) return;
    let chosenColor = selectedColorId || (p.hasDummy9Variants ? state.dummy9ColorId : state.baseColorId) || (p.hasDummy9Variants ? "purple" : "red");
    let modalTierId = p.hasColorSwatches ? "tier1" : null;
    let modalPicks = [chosenColor, chosenColor === "red" ? "blue" : "red", chosenColor === "green" ? "white" : "green", "white", "black", "yellow"];
    let modalSlotIdx = 0;
    let activeGalleryIdx = 0;
    const modal = document.getElementById("product-modal");
    const box = document.getElementById("modal-content");

    function buildModalInBox(tierCount) {
      if (!p.hasColorSwatches || tierCount === 1) return p.inBox[state.lang].map(interpCur);
      const names = modalPicks.slice(0, tierCount).map((id) => (DATA.coreColors.find((x) => x.id === id) || DATA.coreColors[0])[state.lang]);
      const stands = tierCount === 6 ? 2 : 1;
      if (state.lang === "es") {
        return [
          `${tierCount}× Figuras Escuadrón Base 13 armadas (${names.join(" + ")})`,
          `${stands}× Base Stop-Motion oficial "13" GRATIS incluida`,
          `${tierCount}× Tarjetas VIP #013 (15% OFF ×3 usos + cuenta ${tierCount}/6 para figura GRATIS)`,
          tierCount >= 3 ? "Envío GRATIS garantizado (incluso con código 15% OFF)" : "Armas clásicas (katana, hacha, pistola) + 3 pares de manos c/u"
        ];
      }
      return [
        `${tierCount}× Pre-assembled Core Squad 13 figures (${names.join(" + ")})`,
        `${stands}× FREE Official "13" Action Stand included`,
        `${tierCount}× VIP Cards #013 (15% OFF ×3 uses + counts ${tierCount}/6 toward FREE figure)`,
        tierCount >= 3 ? "Guaranteed FREE shipping (even with 15% OFF code)" : "Classic weapons + 3 pairs of swap hands each"
      ];
    }

    function paint() {
      const activeTier = p.hasColorSwatches ? (DATA.bundleTiers.find((x) => x.id === modalTierId) || DATA.bundleTiers[0]) : null;
      const tierCount = activeTier ? activeTier.count : 1;
      if (modalSlotIdx >= tierCount) modalSlotIdx = 0;

      const activeColorId = p.hasColorSwatches
        ? (modalPicks[modalSlotIdx] || chosenColor)
        : (p.hasDummy9Variants ? chosenColor : null);
      const colObj = p.hasColorSwatches
        ? (DATA.coreColors.find((c) => c.id === activeColorId) || DATA.coreColors[0])
        : (p.hasDummy9Variants && DATA.dummy9Variants
            ? (DATA.dummy9Variants.find((c) => c.id === activeColorId) || DATA.dummy9Variants[0])
            : null);
      const baseImg = colObj ? colObj.img : p.image;
      const gallery = colObj ? [baseImg, ...(p.gallery || []).filter((g) => g !== baseImg)] : (p.gallery && p.gallery.length ? p.gallery : [baseImg]);
      if (activeGalleryIdx >= gallery.length) activeGalleryIdx = 0;
      const shownImg = gallery[activeGalleryIdx] || baseImg;

      const shownPrice = activeTier ? getPrice(activeTier.prices) : getPrice(p.prices);
      const shownCompare = activeTier ? getPrice(activeTier.compare) : getPrice(p.compare);
      const fullTitle = colObj && tierCount === 1
        ? `${p.title[state.lang]} — ${colObj[state.lang]}`
        : p.hasColorSwatches && tierCount > 1
          ? (state.lang === "es" ? `${p.title.es} — Pack de ${tierCount}` : `${p.title.en} — ${tierCount}-Pack`)
          : p.title[state.lang];
      const specHeight = p.hasColorSwatches && tierCount > 1 ? `${tierCount}× 14 cm` : p.specs.height;
      const inBoxRows = buildModalInBox(tierCount);
      const trustFormat = p.preAssembled ? t("modalTrustPreAsm") : t("modalTrustSnap");

      const tierHtml = p.hasColorSwatches
        ? `
          <div class="modal-tier-list" id="modal-tiers" style="grid-template-columns:repeat(2,minmax(0,1fr));">
            ${DATA.bundleTiers.map((tr) => {
              const lbl = state.lang === "es" ? (tr.count === 1 ? "1 Figura" : `Pack de ${tr.count}`) : (tr.count === 1 ? "1 Figure" : `${tr.count}-Pack`);
              const tag = interpCur(state.lang === "es" ? tr.modalTagEs : tr.modalTagEn);
              return `<button type="button" class="modal-tier-btn${tr.id === modalTierId ? " is-active" : ""}" data-mtier="${tr.id}"><small>${tag}</small><strong>${lbl}</strong><span>${formatAmt(getPrice(tr.prices))}</span></button>`;
            }).join("")}
          </div>
          ${tierCount > 1 ? `<div class="modal-slot-pills">${Array.from({ length: tierCount }, (_, idx) => {
            const c = DATA.coreColors.find((x) => x.id === modalPicks[idx]) || DATA.coreColors[0];
            return `<button type="button" class="modal-slot-pill${idx === modalSlotIdx ? " is-editing" : ""}" data-mslot="${idx}"><span class="color-chip${c.id === "white" ? " is-light-swatch" : ""}" style="background:${c.hex};width:11px;height:11px;"></span><span>#${idx + 1} ${c[state.lang]}</span></button>`;
          }).join("")}</div>` : ""}
          <div class="card-swatches" id="modal-swatches"></div>
        `
        : (p.hasDummy9Variants ? `<div class="card-swatches" id="modal-swatches" style="margin-bottom:12px;"></div>` : "");

      box.innerHTML = `
        <div class="modal-grid">
          <div>
            <img class="modal-img" src="${shownImg}" alt="${fullTitle}" />
            ${gallery.length > 1 ? `<div class="modal-thumbs">${gallery.map((g, i) => `<button type="button" class="modal-thumb-btn${i === activeGalleryIdx ? " is-active" : ""}" data-gidx="${i}"><img src="${g}" alt="${fullTitle} ${i + 1}" /></button>`).join("")}</div>` : ""}
          </div>
          <div>
            <div class="section-kicker">${interpCur(p.badge[state.lang])}</div>
            <h2 style="font-family:var(--font-display);font-size:26px;margin:0 0 6px;">${fullTitle}</h2>
            <div class="price-stack" style="margin-bottom:10px;">
              <span class="price-now" style="font-size:24px;">${formatAmt(shownPrice)}</span>
              ${shownCompare > shownPrice ? `<span class="price-was" style="font-size:15px;">${formatAmt(shownCompare)}</span>` : ""}
            </div>
            <p style="font-size:14px;color:var(--muted);margin:0 0 10px;">${interpCur(p.desc[state.lang])}</p>
            ${tierHtml}
            <div class="spec-grid">
              <div class="spec-cell"><small>${t("specHeight")}</small><strong>${specHeight}</strong></div>
              <div class="spec-cell"><small>${t("specJoints")}</small><strong>${p.specs.joints[state.lang]}</strong></div>
              <div class="spec-cell"><small>${t("specReady")}</small><strong>${p.specs.ready[state.lang]}</strong></div>
              <div class="spec-cell"><small>${t("specAges")}</small><strong>${p.specs.ages[state.lang]}</strong></div>
            </div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;">${t("inBoxHead")}</div>
            <ul class="inbox-list">${inBoxRows.map((li) => `<li>${li}</li>`).join("")}</ul>
            <button class="btn btn-primary btn-full" type="button" id="modal-add-btn">${t("addToCartFull")} — ${formatAmt(shownPrice)}</button>
            <div class="modal-trust-bar"><span>${t("modalTrust1")}</span><span>${trustFormat}</span></div>
            <div class="pay-badges" aria-label="${t("ariaPay")}">${renderPayBadgesHtml()}</div>
          </div>
        </div>
      `;

      box.querySelectorAll("[data-gidx]").forEach((btn) => btn.addEventListener("click", () => { activeGalleryIdx = Number(btn.dataset.gidx); paint(); }));
      box.querySelectorAll("[data-mtier]").forEach((btn) => btn.addEventListener("click", () => { modalTierId = btn.dataset.mtier; modalSlotIdx = 0; activeGalleryIdx = 0; paint(); }));
      box.querySelectorAll("[data-mslot]").forEach((btn) => btn.addEventListener("click", () => { modalSlotIdx = Number(btn.dataset.mslot); activeGalleryIdx = 0; paint(); }));
      if (p.hasColorSwatches || p.hasDummy9Variants) {
        const sw = document.getElementById("modal-swatches");
        const vList = p.hasDummy9Variants ? DATA.dummy9Variants : DATA.coreColors;
        vList.forEach((col) => {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.className = "swatch-dot" + (col.id === activeColorId ? " is-active" : "") + (col.id === "white" || col.id === "clear" ? " is-light-swatch" : "");
          dot.style.background = col.hex;
          dot.title = `${col[state.lang]} (${col.sku})`;
          dot.addEventListener("click", () => {
            if (p.hasDummy9Variants) {
              chosenColor = col.id;
              state.dummy9ColorId = col.id;
            } else {
              modalPicks[modalSlotIdx] = col.id;
              chosenColor = col.id;
              state.baseColorId = col.id;
              if (tierCount > 1) modalSlotIdx = (modalSlotIdx + 1) % tierCount;
            }
            activeGalleryIdx = 0;
            renderProducts();
            paint();
          });
          sw.appendChild(dot);
        });
      }
      document.getElementById("modal-add-btn").addEventListener("click", () => {
        closeAllOverlays();
        if (p.hasColorSwatches && tierCount > 1) {
          const picks = modalPicks.slice(0, tierCount);
          const firstCol = DATA.coreColors.find((x) => x.id === picks[0]) || DATA.coreColors[0];
          addToCart({ key: `bundle:${activeTier.id}:${picks.join("-")}`, kind: "bundle", tierId: activeTier.id, picks, image: firstCol.img });
        } else {
          addToCart({ key: p.id + (colObj ? ":" + colObj.id : ""), kind: "product", productId: p.id, colorId: colObj ? colObj.id : null, image: baseImg });
        }
      });
    }

    paint();
    document.getElementById("overlay").classList.add("is-open");
    modal.classList.add("is-open");
  }

  /* ---------- Exact Multi-Currency Cart Engine (Zero 15% OFF Free-Shipping Cliff!) ---------- */
  function getCartItemUnitPrice(it) {
    if (it.kind === "upsell-stand") return getPrice(DATA.standUpsellPrices);
    if (it.kind === "upsell-mystery") return getPrice(DATA.mysteryBumpPrices);
    if (it.kind === "bundle") {
      const tier = DATA.bundleTiers.find((x) => x.id === it.tierId) || DATA.bundleTiers[2];
      return getPrice(tier.prices);
    }
    const p = DATA.products.find((x) => x.id === it.productId);
    return p ? getPrice(p.prices) : 0;
  }

  function getCartItemTitle(it) {
    if (it.kind === "upsell-stand") return state.lang === "es" ? "Base Stop-Motion \"13\" (Extra 60% OFF)" : "Official \"13\" Stand (60% OFF Add-On)";
    if (it.kind === "upsell-mystery") return state.lang === "es" ? "+1 Figura Sorpresa Base 13 (Extra)" : "+1 Mystery Base 13 Figure (Add-On)";
    if (it.kind === "bundle") {
      const tier = DATA.bundleTiers.find((x) => x.id === it.tierId) || DATA.bundleTiers[2];
      const names = (it.picks || []).map((id) => (DATA.coreColors.find((x) => x.id === id) || DATA.coreColors[0])[state.lang]);
      return state.lang === "es" ? `Mi Pack (${tier.count}×): ${names.join(" + ")}` : `Custom Pack (${tier.count}×): ${names.join(" + ")}`;
    }
    const p = DATA.products.find((x) => x.id === it.productId);
    if (!p) return "";
    if (it.colorId) {
      const c = DATA.coreColors.find((x) => x.id === it.colorId) || (DATA.dummy9Variants && DATA.dummy9Variants.find((x) => x.id === it.colorId));
      return c ? `${p.title[state.lang]} (${c[state.lang]})` : p.title[state.lang];
    }
    return p.title[state.lang];
  }

  function pruneOrphanUpsells() {
    const hasRegularFigure = state.cart.some((it) => {
      if (it.kind === "bundle") return true;
      if (it.kind === "product" && it.productId !== "action-stand-13") return true;
      return false;
    });
    if (!hasRegularFigure) {
      state.cart = state.cart.filter((it) => it.kind !== "upsell-stand" && it.kind !== "upsell-mystery");
    }
  }

  function computeCartTotals() {
    pruneOrphanUpsells();
    const count = state.cart.reduce((s, i) => s + i.qty, 0);
    let rawMerch = 0;
    let discountableMerch = 0;
    let hasStandAlready = false;
    let hasMysteryAlready = false;
    let hasFigure = false;
    let hasFreeShipBundle = false;

    state.cart.forEach((it) => {
      const lineAmt = getCartItemUnitPrice(it) * it.qty;
      rawMerch += lineAmt;
      if (it.kind !== "upsell-mystery" && it.kind !== "upsell-stand") {
        discountableMerch += lineAmt;
      }
      if (it.kind === "upsell-stand") hasStandAlready = true;
      else if (it.kind === "upsell-mystery") hasMysteryAlready = true;
      else if (it.kind === "product") {
        const p = DATA.products.find((x) => x.id === it.productId);
        if (p) {
          if (p.id === "action-stand-13" || p.includesStand) hasStandAlready = true;
          if (p.id !== "action-stand-13") hasFigure = true;
          if (p.freeShipBundle) hasFreeShipBundle = true;
        }
      } else if (it.kind === "bundle") {
        hasFigure = true;
        const tier = DATA.bundleTiers.find((x) => x.id === it.tierId);
        if (tier && tier.includesStand) hasStandAlready = true;
        if (tier && tier.freeShipBundle) hasFreeShipBundle = true;
      }
    });

    const vipDiscount = state.vip15On ? Number((discountableMerch * 0.15).toFixed(2)) : 0;
    const merchAfterDiscount = Number(Math.max(0, rawMerch - vipDiscount).toFixed(2));
    const freeThresh = getFreeShipThresh();
    // Hero Bundles use Shopify's Dedicated Free-Shipping Profile -> NEVER trigger a cliff when 15% OFF is applied!
    const isFreeShip = count > 0 && (hasFreeShipBundle || merchAfterDiscount >= freeThresh);
    const shipFee = count === 0 || isFreeShip ? 0 : getFlatShip();
    const remaining = count === 0 ? freeThresh : (isFreeShip ? 0 : Number(Math.max(0, freeThresh - merchAfterDiscount).toFixed(2)));
    const grandTotal = Number((merchAfterDiscount + shipFee).toFixed(2));

    return { count, rawMerch, vipDiscount, merchAfterDiscount, freeThresh, isFreeShip, hasFreeShipBundle, shipFee, remaining, grandTotal, hasStandAlready, hasMysteryAlready, hasFigure };
  }

  function addToCart(item) {
    const existing = state.cart.find((x) => x.key === item.key);
    if (existing) existing.qty += 1;
    else state.cart.push({ ...item, qty: 1 });
    renderCart();
    openCart();
  }

  function renderCart() {
    const totals = computeCartTotals();
    document.getElementById("header-cart-count").textContent = String(totals.count);
    document.getElementById("cart-subtotal").textContent = formatAmt(totals.grandTotal);
    const vipCb = document.getElementById("vip15-toggle");
    if (vipCb) vipCb.checked = state.vip15On;

    const discRow = document.getElementById("cart-discount-row");
    if (totals.vipDiscount > 0) {
      discRow.style.display = "flex";
      discRow.innerHTML = state.lang === "es"
        ? `<span>🎟️ Tarjeta VIP #013 (-15% OFF)</span><strong>−${formatAmt(totals.vipDiscount)}</strong>`
        : `<span>🎟️ VIP Card #013 (-15% OFF)</span><strong>−${formatAmt(totals.vipDiscount)}</strong>`;
    } else {
      discRow.style.display = "none";
    }

    const shipRow = document.getElementById("cart-ship-row");
    if (totals.count === 0) {
      shipRow.style.display = "none";
    } else {
      shipRow.style.display = "flex";
      shipRow.innerHTML = state.lang === "es"
        ? `<span>Envío rastreado (${state.currency === "MXN" ? "2–5 días" : "5–12 días"})</span><strong style="color:${totals.isFreeShip ? "#10b981" : "inherit"};">${totals.isFreeShip ? "GRATIS" : formatAmt(totals.shipFee)}</strong>`
        : `<span>Tracked shipping (${state.currency === "MXN" ? "2–5d" : "5–12d"})</span><strong style="color:${totals.isFreeShip ? "#10b981" : "inherit"};">${totals.isFreeShip ? "FREE" : formatAmt(totals.shipFee)}</strong>`;
    }

    const pct = totals.isFreeShip ? 100 : Math.min(100, Math.round((totals.merchAfterDiscount / totals.freeThresh) * 100));
    document.getElementById("ship-fill").style.width = pct + "%";
    document.getElementById("ship-msg").innerHTML = totals.isFreeShip
      ? (state.lang === "es" ? "🎉 <strong>¡ENVÍO GRATIS garantizado!</strong>" : "🎉 <strong>Guaranteed FREE SHIPPING unlocked!</strong>")
      : (state.lang === "es"
          ? `Te faltan <strong>${formatAmt(totals.remaining)}</strong> para <strong>ENVÍO GRATIS</strong> (o elige un Pack)`
          : `Add <strong>${formatAmt(totals.remaining)}</strong> more for <strong>FREE SHIPPING</strong> (or pick a Pack)`);

    // Smart Cart Add-Ons (only shown when user has a figure in cart!)
    const upsellEl = document.getElementById("cart-upsell");
    if (totals.hasStandAlready || !totals.hasFigure) {
      upsellEl.style.display = "none";
    } else {
      upsellEl.style.display = "flex";
      document.getElementById("upsell-sub").textContent = state.lang === "es"
        ? `Solo +${formatAmt(getPrice(DATA.standUpsellPrices))} (normal ${formatAmt(getPrice(DATA.products.find(p => p.id === "action-stand-13").prices))}) · 0 envío extra`
        : `Only +${formatAmt(getPrice(DATA.standUpsellPrices))} (reg. ${formatAmt(getPrice(DATA.products.find(p => p.id === "action-stand-13").prices))}) · No extra ship`;
      document.getElementById("upsell-add-btn").textContent = t("addBtn");
    }

    const mystEl = document.getElementById("cart-mystery-upsell");
    if (totals.hasMysteryAlready || !totals.hasFigure) {
      mystEl.style.display = "none";
    } else {
      mystEl.style.display = "flex";
      document.getElementById("mystery-sub").textContent = state.lang === "es"
        ? `Color sorpresa armada + 1 Tarjeta VIP por +${formatAmt(getPrice(DATA.mysteryBumpPrices))}`
        : `Pre-built surprise color + 1 VIP Card for +${formatAmt(getPrice(DATA.mysteryBumpPrices))}`;
      document.getElementById("mystery-add-btn").textContent = t("addBtn");
    }

    const list = document.getElementById("cart-items");
    if (!state.cart.length) {
      list.innerHTML = `<p style="font-size:13px;color:var(--muted);text-align:center;margin:28px 0;">${t("emptyCart")}</p>`;
      return;
    }
    list.innerHTML = "";
    state.cart.forEach((it) => {
      const unitP = getCartItemUnitPrice(it);
      const title = getCartItemTitle(it);
      const maxQty = it.kind === "upsell-mystery" ? 1 : (it.kind === "upsell-stand" ? 2 : 99);
      const atMax = it.qty >= maxQty;
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <img src="${it.image}" alt="${title}" />
        <div>
          <div style="font-size:13px;font-weight:700;line-height:1.3;">${title}</div>
          <div style="font-size:13px;color:#ff6b74;font-weight:700;margin-top:2px;">${formatAmt(unitP * it.qty)}</div>
          <div class="cart-qty">
            <button type="button" data-dec="${it.key}">−</button>
            <span style="font-size:12px;font-weight:700;">${it.qty}</span>
            <button type="button" data-inc="${it.key}"${atMax ? " disabled title=\"Max 1 per order\"" : ""}>+</button>
          </div>
        </div>
      `;
      row.querySelector("[data-dec]").addEventListener("click", () => {
        it.qty -= 1;
        if (it.qty <= 0) state.cart = state.cart.filter((x) => x.key !== it.key);
        renderCart();
      });
      row.querySelector("[data-inc]").addEventListener("click", () => {
        if (it.qty < maxQty) { it.qty += 1; renderCart(); }
      });
      list.appendChild(row);
    });
  }

  function openCart() {
    document.getElementById("overlay").classList.add("is-open");
    document.getElementById("cart-drawer").classList.add("is-open");
  }

  function closeAllOverlays() {
    document.getElementById("overlay").classList.remove("is-open");
    document.getElementById("cart-drawer").classList.remove("is-open");
    document.getElementById("product-modal").classList.remove("is-open");
    document.getElementById("checkout-modal").classList.remove("is-open");
    const wlM = document.getElementById("wishlist-stats-modal");
    if (wlM) wlM.classList.remove("is-open");
  }

  /* ---------- Director Live Section Toggles ---------- */
  function applySections() {
    Object.entries(state.sections).forEach(([key, on]) => {
      document.querySelectorAll(`[data-section="${key}"]`).forEach((el) => el.classList.toggle("is-hidden", !on));
      document.querySelectorAll(`[data-nav-section="${key}"]`).forEach((el) => el.classList.toggle("is-hidden", !on));
      document.querySelectorAll(`[data-toggle-sec="${key}"]`).forEach((cb) => (cb.checked = on));
    });
  }

  document.querySelectorAll("[data-toggle-sec]").forEach((cb) => {
    cb.addEventListener("change", () => { state.sections[cb.dataset.toggleSec] = cb.checked; applySections(); });
  });

  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.dataset.preset;
      state.sections = p === "storeOnly"
        ? { packBuilder: true, upcoming: true, parents: true, squad: false, episodes: false, drops: false, faq: true }
        : { packBuilder: true, upcoming: true, parents: true, squad: true, episodes: true, drops: true, faq: true };
      applySections();
    });
  });

  document.getElementById("director-toggle-btn").addEventListener("click", () => {
    document.getElementById("director-panel").classList.toggle("is-open");
  });

  /* ---------- Global Bindings ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllOverlays();
      document.getElementById("director-panel").classList.remove("is-open");
    }
  });

  document.querySelectorAll("[data-lang]").forEach((btn) => btn.addEventListener("click", () => { state.lang = btn.dataset.lang; renderAll(); }));
  document.querySelectorAll("[data-cur]").forEach((btn) => btn.addEventListener("click", () => { state.currency = btn.dataset.cur; renderAll(); }));
  document.querySelectorAll("[data-theme]").forEach((btn) => btn.addEventListener("click", () => { state.theme = btn.dataset.theme; applyStaticText(); }));
  document.getElementById("open-cart-btn").addEventListener("click", openCart);
  document.getElementById("close-cart-btn").addEventListener("click", closeAllOverlays);
  document.getElementById("close-modal-btn").addEventListener("click", closeAllOverlays);
  document.getElementById("close-checkout-btn").addEventListener("click", closeAllOverlays);
  document.getElementById("close-checkout-btn-2").addEventListener("click", closeAllOverlays);
  document.getElementById("close-wishlist-stats-btn").addEventListener("click", closeAllOverlays);
  document.getElementById("open-wishlist-stats-btn").addEventListener("click", openWishlistStatsModal);
  document.getElementById("dock-wishlist-stats-btn").addEventListener("click", openWishlistStatsModal);
  document.getElementById("overlay").addEventListener("click", closeAllOverlays);
  document.getElementById("hero-inspect-collector").addEventListener("click", () => openProductModal("pack-trio-rgb"));
  document.getElementById("vip15-toggle").addEventListener("change", (e) => { state.vip15On = e.target.checked; renderCart(); });
  document.getElementById("upsell-add-btn").addEventListener("click", () => {
    addToCart({ key: "upsell-stand", kind: "upsell-stand", image: "assets/prod-real-stand13-hero.jpg" });
  });
  document.getElementById("mystery-add-btn").addEventListener("click", () => {
    addToCart({ key: "upsell-mystery", kind: "upsell-mystery", image: "assets/squad-yellow.jpg" });
  });

  document.getElementById("checkout-demo-btn").addEventListener("click", () => {
    const totals = computeCartTotals();
    const summary = document.getElementById("checkout-summary");
    if (!state.cart.length) {
      summary.innerHTML = `<div>${t("emptyCart")}</div>`;
    } else {
      const itemsHtml = state.cart.map((it) => `<div>• ${it.qty}× ${getCartItemTitle(it)} — <strong>${formatAmt(getCartItemUnitPrice(it) * it.qty)}</strong></div>`).join("");
      const vipLbl = state.lang === "es" ? "Tarjeta VIP (-15% OFF)" : "VIP Card (-15% OFF)";
      const discHtml = totals.vipDiscount > 0 ? `<div style="color:#10b981;margin-top:4px;">• 🎟️ ${vipLbl} — <strong>−${formatAmt(totals.vipDiscount)}</strong></div>` : "";
      const shipLbl = state.lang === "es" ? "Envío rastreado" : "Tracked shipping";
      const shipVal = totals.isFreeShip ? (state.lang === "es" ? "GRATIS" : "FREE") : formatAmt(totals.shipFee);
      summary.innerHTML = itemsHtml + discHtml + `<div style="margin-top:4px;">• 🚚 ${shipLbl} — <strong style="color:${totals.isFreeShip ? "#10b981" : "inherit"};">${shipVal}</strong></div><div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);"><strong>Total (${state.currency}): ${formatAmt(totals.grandTotal)}</strong></div>`;
    }
    document.getElementById("cart-drawer").classList.remove("is-open");
    document.getElementById("checkout-modal").classList.add("is-open");
  });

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
    applySections();
  }

  renderAll();
  syncWishlistCounts();
})();
