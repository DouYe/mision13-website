/* MISIÓN13 · Sanitized, unlisted mobile storefront & campaign preview demo.
 * Unlisted capability route only (SHA-256 digest checked); no login required.
 * Customer-facing demonstration only:
 *   - Combined #3 + #5 integrated coupon table with fixed 7-day UTC timers
 *   - Uniform additive order discounts (-15% + -10% = -25%, optional verified first-time -5% = -30%)
 *   - Genuine permanent proposed Six-Figure Squad $79.99 regular ($59.99 -25% / $55.99 -30%)
 *   - Synthetic @mision13.com test email identity verification (pending / qualifying / redeemed; no manual opt-out toggle)
 *   - Visible "Nuevos / New arrivals" section in default collection (12 rights-safe provisional previews, non-buyable)
 *   - Zero-payment in-memory sandbox checkout (zero real PII, zero forms, connect-src 'none')
 */

const HOSTS = new Set(["mision13.com", "www.mision13.com"]);
const DEMO_DIGEST = "504183bdc1d9274c0867dd60ffbb0704b9e9cc47284003fba87e8c554d005ede";
const ROBOTS = "noindex, nofollow, noarchive, nosnippet";

const NOT_FOUND_HEADERS = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": ROBOTS,
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

const DEMO_DATA = {
  launchTargetUtc: "2026-12-27T18:41:00Z",
  emailSignupPct: 5,
  rightsPendingCount: 5,
  testIdentities: [
    { key: "new", addr: "new@mision13.com", status: "qualifying", label: { es: "1.ª vez (califica −5%)", en: "First-time (qualifies −5%)" } },
    { key: "pending", addr: "pending@mision13.com", status: "pending", label: { es: "Sin verificar (pendiente)", en: "Unverified (pending)" } },
    { key: "used", addr: "used@mision13.com", status: "redeemed", label: { es: "Ya canjeado (sin extra)", en: "Already used (no extra)" } },
  ],
  markets: {
    USD: {
      code: "USD", label: "USD · US", symbol: "$", dec: 2, fee: 5.99, threshold: 33,
      country: { es: "Estados Unidos", en: "United States" },
      eta: { es: "7–15 días hábiles", en: "7–15 business days" },
      sampleAddr: { es: "Dirección de prueba · Los Angeles, CA 90001, EE. UU.", en: "Sample address · Los Angeles, CA 90001, USA" },
      taxNote: { es: "Impuesto estatal estimado en checkout real; envío estándar rastreado.", en: "State sales tax calculated at live checkout; tracked standard delivery." },
    },
    MXN: {
      code: "MXN", label: "MXN · MX", symbol: "MX$", dec: 0, fee: 119, threshold: 669,
      country: { es: "México", en: "Mexico" },
      eta: { es: "11–24 días hábiles", en: "11–24 business days" },
      sampleAddr: { es: "Dirección de prueba · Cuauhtémoc, CDMX 06600, México", en: "Sample address · Cuauhtémoc, CDMX 06600, Mexico" },
      taxNote: { es: "Envío internacional rastreado; pueden requerirse datos de importación (RFC/CURP) en aduana.", en: "Tracked international delivery; customs ID (RFC/CURP) may be requested upon import." },
    },
    EUR: {
      code: "EUR", label: "EUR · ES/EU", symbol: "€", dec: 2, fee: 4.99, threshold: 33,
      country: { es: "España / UE", en: "Spain / EU" },
      eta: { es: "7–15 días hábiles", en: "7–15 business days" },
      sampleAddr: { es: "Dirección de prueba · Madrid 28001, España", en: "Sample address · Madrid 28001, Spain" },
      taxNote: { es: "Envío rastreado a UE; IVA aplicable según normativa europea vigente.", en: "Tracked EU delivery; applicable EU VAT handled per current regulations." },
    },
    CLP: {
      code: "CLP", label: "CLP · CL", symbol: "CLP $", dec: 0, fee: 6000, threshold: 31990,
      country: { es: "Chile", en: "Chile" },
      eta: { es: "11–24 días hábiles", en: "11–24 business days" },
      sampleAddr: { es: "Dirección de prueba · Providencia, Santiago, Chile", en: "Sample address · Providencia, Santiago, Chile" },
      taxNote: { es: "Envío internacional rastreado; sujeto a IVA de importación (19%) y RUT en aduana.", en: "Tracked international delivery; subject to 19% import VAT and RUT verification." },
    },
    PEN: {
      code: "PEN", label: "PEN · PE", symbol: "S/ ", dec: 1, fee: 20, threshold: 125,
      country: { es: "Perú", en: "Peru" },
      eta: { es: "7–15 días hábiles", en: "7–15 business days" },
      sampleAddr: { es: "Dirección de prueba · Miraflores, Lima 15074, Perú", en: "Sample address · Miraflores, Lima 15074, Peru" },
      taxNote: { es: "Envío internacional rastreado; compras personales hasta USD 200 FOB exentas de arancel.", en: "Tracked international delivery; personal imports up to USD 200 FOB are duty-exempt." },
    },
  },
  // Two genuinely fixed 7-day additive order-discount windows (exact 604,800,000 ms each)
  events: [
    {
      id: "launch_drop",
      pct: 15,
      startUtc: "2026-12-27T18:41:00Z",
      endUtc: "2027-01-03T18:41:00Z",
      name: { es: "Lanzamiento", en: "Launch" },
    },
    {
      id: "new_year_eve",
      pct: 10,
      startUtc: "2026-12-27T19:00:00Z",
      endUtc: "2027-01-03T19:00:00Z",
      name: { es: "Año Nuevo", en: "New Year" },
    },
  ],
  defaultPresetId: "sim_7d",
  presets: [
    { id: "sim_7d", utc: "2026-12-27T19:01:00Z", label: { es: "Simulado · 7d (−25%)", en: "Simulated · 7d (−25%)" } },
    { id: "live", utc: null, label: { es: "Reloj real (hoy)", en: "Live Clock (Today)" } },
    { id: "sim_ny_only", utc: "2027-01-03T18:45:00Z", label: { es: "Simulado · Fin Lanzam. (−10%)", en: "Simulated · New Year Only (−10%)" } },
    { id: "sim_ended", utc: "2027-01-04T00:00:00Z", label: { es: "Simulado · Post-evento", en: "Simulated · After Sale" } },
  ],
  products: [
    {
      id: "squad-base",
      category: "core",
      isPack: false,
      badge: { es: "ESCUADRÓN BASE · 6 COLORES", en: "CORE SQUAD · 6 COLORS" },
      title: { es: "Figura Base 13", en: "Base 13 Figure" },
      subtitle: {
        es: "Figura articulada (~13.5 cm) · manos y accesorios incluidos",
        en: "Articulated figure (~13.5 cm) · hands & accessories included",
      },
      regular: { USD: 23.99, MXN: 479, EUR: 23.99, CLP: 22990, PEN: 84.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        { id: "red", swatch: "#e11d28", label: { es: "Rojo", en: "Red" }, images: ["/catalog/assets/squad-red.jpg"] },
        { id: "blue", swatch: "#2563eb", label: { es: "Azul", en: "Blue" }, images: ["/catalog/assets/squad-blue.jpg"] },
        { id: "green", swatch: "#16a34a", label: { es: "Verde", en: "Green" }, images: ["/catalog/assets/squad-green.jpg"] },
        { id: "white", swatch: "#e5e7eb", label: { es: "Blanco", en: "White" }, images: ["/catalog/assets/squad-white.jpg"] },
        { id: "black", swatch: "#262b36", label: { es: "Negro", en: "Black" }, images: ["/catalog/assets/real-squad-dark.jpg"] },
        { id: "yellow", swatch: "#eab308", label: { es: "Amarillo", en: "Yellow" }, images: ["/catalog/assets/squad-yellow.jpg"] },
      ],
    },
    {
      id: "pack-trio-rgb",
      category: "bundles",
      isPack: true,
      badge: { es: "PACK FAVORITO · 3 + SOPORTE", en: "FAN FAVORITE · 3 + STAND" },
      title: { es: "Trío RGB", en: "RGB Trio" },
      subtitle: {
        es: "Rojo + Azul + Verde + 1 soporte · envío gratis",
        en: "Red + Blue + Green + 1 stand · free shipping",
      },
      basisLabel: {
        es: "Por separado (3 Base 13 + 1 soporte)",
        en: "Individually (3 Base 13 + 1 stand)",
      },
      basis: { USD: 84.96, MXN: 1696, EUR: 84.96, CLP: 81960, PEN: 302.6 },
      regular: { USD: 49.99, MXN: 929, EUR: 49.99, CLP: 47990, PEN: 189.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "trio-rgb",
          label: { es: "Rojo · Azul · Verde", en: "Red · Blue · Green" },
          images: ["/catalog/assets/prod-real-trio-rgb.jpg"],
        },
      ],
    },
    {
      id: "pack-squad-6",
      category: "bundles",
      isPack: true,
      badge: { es: "COLECCIÓN FIJA · 6 COLORES + 2 SOPORTES", en: "FIXED LINEUP · 6 COLORS + 2 STANDS" },
      title: { es: "Escuadrón de seis", en: "Six-Figure Squad" },
      subtitle: {
        es: "Los 6 colores fijos Base 13 + 2 soportes (distinto del pack aleatorio) · envío gratis",
        en: "All 6 fixed Base 13 colors + 2 stands (distinct from random pack) · free shipping",
      },
      basisLabel: {
        es: "Por separado (6 Base 13 + 2 soportes)",
        en: "Individually (6 Base 13 + 2 stands)",
      },
      basis: { USD: 169.92, MXN: 3392, EUR: 169.92, CLP: 163920, PEN: 605.2 },
      // Genuine permanent proposed regular ($79.99 USD): cleanly below Boss Vault ($129.99) and stays <=$60 at -25% ($59.99) & -30% ($55.99)
      regular: { USD: 79.99, MXN: 1599, EUR: 79.99, CLP: 76990, PEN: 299.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "squad-6",
          label: { es: "6 Colores fijos + 2 Soportes", en: "6 Fixed Colors + 2 Stands" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/squad-blue.jpg",
            "/catalog/assets/squad-green.jpg",
            "/catalog/assets/squad-white.jpg",
            "/catalog/assets/real-squad-dark.jpg",
            "/catalog/assets/squad-yellow.jpg",
          ],
        },
      ],
    },
    {
      id: "pack-duo-base-13",
      category: "bundles",
      isPack: true,
      badge: { es: "PACK INICIAL", en: "STARTER PACK" },
      title: { es: "Dúo Base 13", en: "Base 13 Duo" },
      subtitle: {
        es: "Rojo + Azul + 1 soporte · envío gratis incluido",
        en: "Red + Blue + 1 stand · free shipping included",
      },
      basisLabel: {
        es: "Por separado (2 Base 13 + 1 soporte)",
        en: "Individually (2 Base 13 + 1 stand)",
      },
      basis: { USD: 60.97, MXN: 1217, EUR: 60.97, CLP: 58970, PEN: 217.7 },
      regular: { USD: 39.99, MXN: 799, EUR: 39.99, CLP: 37990, PEN: 149.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "duo-rb",
          label: { es: "Rojo + Azul + Soporte", en: "Red + Blue + Stand" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/squad-blue.jpg",
            "/catalog/assets/prod-real-stand13-hero.jpg",
          ],
        },
      ],
    },
    {
      id: "filo-oscuro",
      category: "bosses",
      isPack: false,
      badge: { es: "EDICIÓN JEFE", en: "BOSS EDITION" },
      title: { es: "Filo Oscuro", en: "Filo Oscuro" },
      subtitle: {
        es: "Armadura jefe (~14–15 cm) · espadas y manos incluidas",
        en: "Boss armor (~14–15 cm) · blades & extra hands included",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "redblk",
          swatch: "#b91c1c",
          label: { es: "Negro / Rojo", en: "Black / Red" },
          images: ["/catalog/assets/prod-real-filo-oscuro-hero.jpg"],
        },
      ],
    },
    {
      id: "clone-8",
      category: "bosses",
      isPack: false,
      badge: { es: "EDICIÓN TÁCTICA", en: "TACTICAL EDITION" },
      title: { es: "Clone 8", en: "Clone 8" },
      subtitle: {
        es: "Armadura táctica (~14–15 cm) · bufanda y accesorios",
        en: "Tactical armor (~14–15 cm) · scarf & gear included",
      },
      regular: { USD: 38.99, MXN: 779, EUR: 37.99, CLP: 37490, PEN: 146.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "matte-black",
          swatch: "#1f2937",
          label: { es: "Negro Mate", en: "Matte Black" },
          images: ["/catalog/assets/prod-real-clone8-hero.jpg"],
        },
      ],
    },
    {
      id: "spider-mech",
      category: "bosses",
      isPack: false,
      badge: { es: "EDICIÓN JEFE · MECHA", en: "BOSS EDITION · MECH" },
      title: { es: "Aracno Spider-Mech", en: "Aracno Spider-Mech" },
      subtitle: {
        es: "Brazos arácnidos articulados (~14–15 cm)",
        en: "Articulated spider-limb rig (~14–15 cm)",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "spider-black",
          swatch: "#111827",
          label: { es: "Negro Mate", en: "Matte Black" },
          images: ["/catalog/assets/prod-real-spidermech-hero.jpg"],
        },
      ],
    },
    {
      id: "dummy-9",
      category: "bosses",
      isPack: false,
      badge: { es: "CYBER MECHA · TRANSLÚCIDO", en: "CYBER MECH · TRANSLUCENT" },
      title: { es: "Unidad 9", en: "Unidad 9" },
      subtitle: {
        es: "Blindaje translúcido coleccionable · 2 acabados",
        en: "Collectible translucent armor · 2 finishes",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "purple",
          swatch: "#7c3aed",
          label: { es: "Morado Translúcido", en: "Translucent Purple" },
          images: ["/catalog/assets/prod-real-dummy9-hero.jpg"],
        },
        {
          id: "clear",
          swatch: "#cbd5e1",
          label: { es: "Cristal Translúcido", en: "Translucent Crystal" },
          images: ["/catalog/assets/prod-real-dummy9-clear-hero.jpg"],
        },
      ],
    },
    {
      id: "pack-boss-duel",
      category: "bundles",
      isPack: true,
      badge: { es: "PACK DUELO 1 + 1", en: "1 + 1 DUEL PACK" },
      title: { es: "Duelo Boss (1 + 1)", en: "Boss Duel (1 + 1)" },
      subtitle: {
        es: "Rojo + 1 Jefe a elegir + 1 soporte · envío gratis",
        en: "Red + your choice of 1 Boss + 1 stand · free shipping",
      },
      basisLabel: {
        es: "Por separado (1 Base 13 + 1 Jefe + 1 soporte)",
        en: "Individually (1 Base 13 + 1 Boss + 1 stand)",
      },
      basis: { USD: 74.97, MXN: 1487, EUR: 72.97, CLP: 72470, PEN: 275.7 },
      regular: { USD: 54.99, MXN: 939, EUR: 54.99, CLP: 52990, PEN: 209.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "duel-filo",
          label: { es: "Rojo + Filo Oscuro", en: "Red + Filo Oscuro" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/prod-real-filo-oscuro-hero.jpg",
            "/catalog/assets/prod-real-stand13-hero.jpg",
          ],
        },
        {
          id: "duel-aracno",
          label: { es: "Rojo + Aracno", en: "Red + Aracno" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/prod-real-spidermech-hero.jpg",
            "/catalog/assets/prod-real-stand13-hero.jpg",
          ],
        },
        {
          id: "duel-unidad9",
          label: { es: "Rojo + Unidad 9", en: "Red + Unidad 9" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/prod-real-dummy9-hero.jpg",
            "/catalog/assets/prod-real-stand13-hero.jpg",
          ],
        },
      ],
    },
    {
      id: "pack-boss-vault",
      category: "bundles",
      isPack: true,
      badge: { es: "BÓVEDA COLECCIONISTA · 3 + 3", en: "COLLECTOR VAULT · 3 + 3" },
      title: { es: "Bóveda Boss 3 + 3", en: "Boss Vault 3 + 3" },
      subtitle: {
        es: "Trío RGB + 3 Jefes + 2 soportes · envío gratis incluido",
        en: "RGB Trio + 3 Bosses + 2 stands · free shipping included",
      },
      basisLabel: {
        es: "Por separado (3 Base 13 + 3 Jefes + 2 soportes)",
        en: "Individually (3 Base 13 + 3 Bosses + 2 stands)",
      },
      basis: { USD: 211.92, MXN: 4202, EUR: 205.92, CLP: 204420, PEN: 779.2 },
      regular: { USD: 129.99, MXN: 2599, EUR: 129.99, CLP: 124990, PEN: 486.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "boss-vault",
          label: { es: "3 Base + 3 Jefes + 2 Soportes", en: "3 Base + 3 Bosses + 2 Stands" },
          images: [
            "/catalog/assets/squad-red.jpg",
            "/catalog/assets/squad-blue.jpg",
            "/catalog/assets/squad-green.jpg",
            "/catalog/assets/prod-real-filo-oscuro-hero.jpg",
            "/catalog/assets/prod-real-spidermech-hero.jpg",
            "/catalog/assets/prod-real-dummy9-hero.jpg",
          ],
        },
      ],
    },
    {
      id: "action-stand-13",
      category: "accessories",
      isPack: false,
      badge: { es: "ACCESORIO STOP-MOTION", en: "STOP-MOTION ACCESSORY" },
      title: { es: "Soporte para stop motion", en: "Stop-Motion Stand 13" },
      subtitle: {
        es: "Brazo articulado encajable (no incluye figura)",
        en: "Snap-fit articulated pose stand (figure not included)",
      },
      regular: { USD: 12.99, MXN: 259, EUR: 12.99, CLP: 12990, PEN: 47.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "stand-13",
          label: { es: "Base articulada", en: "Articulated stand" },
          images: ["/catalog/assets/prod-real-stand13-hero.jpg"],
        },
      ],
    },
  ],
  // 12 sanitized, rights-safe New Arrival / Draft preview candidates (visible directly in default "All" view AND "New arrivals" tab; non-buyable)
  newArrivals: [
    {
      id: "new-random-6pack",
      badge: { es: "NUEVO · BORRADOR PROVISIONAL", en: "NEW · PROVISIONAL DRAFT" },
      title: { es: "Pack Aleatorio 6 Figuras (Práctica)", en: "Random 6-Figure Practice Pack" },
      subtitle: {
        es: "6 figuras articuladas en colores aleatorios (sin soportes garantizados · distinto de Escuadrón de seis fijo).",
        en: "6 articulated figures in assorted random colors (stands not guaranteed · distinct from fixed Six-Figure Squad).",
      },
      priceLabel: { es: "Provisional USD $79.99", en: "Provisional USD $79.99" },
      statusNote: { es: "Vista previa · muestra QC, envío y stock por confirmar", en: "Preview only · QC sample, shipping & stock pending" },
      images: ["/catalog/assets/squad-green.jpg", "/catalog/assets/squad-yellow.jpg", "/catalog/assets/squad-white.jpg"],
    },
    {
      id: "new-robot-keychain",
      badge: { es: "NUEVO · COMPLEMENTO PROVISIONAL", en: "NEW · PROVISIONAL ADD-ON" },
      title: { es: "Llavero Robot Articulado", en: "Movable Articulated Robot Keychain" },
      subtitle: {
        es: "Mini robot metálico articulado pensado como complemento dentro de caja o compra individual con envío.",
        en: "Compact articulated metal robot charm planned as an in-box add-on or standalone paid-shipping item.",
      },
      priceLabel: { es: "USD $7.99 complemento · USD $9.99 + envío solo", en: "USD $7.99 add-on · USD $9.99 + shipping standalone" },
      statusNote: { es: "Vista previa · muestra física y pruebas 14+ pendientes", en: "Preview only · physical sample & 14+ compliance pending" },
      images: ["/catalog/assets/prod-real-stand13-hero.jpg"],
    },
    {
      id: "new-transform-kit",
      badge: { es: "NUEVO · CONCEPTO PROVISIONAL", en: "NEW · PROVISIONAL CONCEPT" },
      title: { es: "Kit Ligero de Transformación", en: "Lightweight Transformation Kit" },
      subtitle: {
        es: "2 cascos originales + 3 piezas de armadura encajables + 3 pares de manos intercambiables (~25 g).",
        en: "2 original helmets + 3 snap-on armor plates + 3 interchangeable hand pairs (~25 g).",
      },
      priceLabel: { es: "USD $9.99 complemento · USD $12.99 + envío solo", en: "USD $9.99 add-on · USD $12.99 + shipping standalone" },
      statusNote: { es: "Concepto · calibración de ajuste y seguridad pendientes", en: "Concept · fit calibration & safety verification pending" },
      images: ["/catalog/assets/prod-real-clone8-hero.jpg"],
    },
    {
      id: "new-arcane-sorcerer",
      badge: { es: "NUEVO · CLASE ORIGINAL (VISTA PREVIA)", en: "NEW · ORIGINAL CLASS (PREVIEW)" },
      title: { es: "Hechicero Arcano", en: "Arcane Sorcerer" },
      subtitle: {
        es: "Concepto de mago articulado original en paleta azul y armadura arcana (imagen de referencia temporal).",
        en: "Original articulated blue-mage fantasy class concept (temporary studio reference visual).",
      },
      priceLabel: { es: "Provisional USD $37.99", en: "Provisional USD $37.99" },
      statusNote: { es: "Vista previa · derechos escritos, muestra QC y flete pendientes", en: "Preview · written originality docs, QC & freight pending" },
      images: ["/catalog/assets/prod-real-filo-oscuro-hero.jpg"],
    },
    {
      id: "new-crimson-pyromancer",
      badge: { es: "NUEVO · CLASE ORIGINAL (VISTA PREVIA)", en: "NEW · ORIGINAL CLASS (PREVIEW)" },
      title: { es: "Piromante Carmesí", en: "Crimson Pyromancer" },
      subtitle: {
        es: "Concepto de piromante articulado carmesí con cuernos y armas de llama (imagen de referencia temporal).",
        en: "Original horned crimson flame-mage articulated concept (temporary studio reference visual).",
      },
      priceLabel: { es: "Provisional USD $37.99", en: "Provisional USD $37.99" },
      statusNote: { es: "Vista previa · derechos escritos, muestra QC y flete pendientes", en: "Preview · written originality docs, QC & freight pending" },
      images: ["/catalog/assets/prod-real-spidermech-hero.jpg"],
    },
    {
      id: "new-fantasy-5pack",
      badge: { es: "NUEVO · PACK PROVISIONAL (5 JEFES)", en: "NEW · PROVISIONAL BUNDLE (5 BOSSES)" },
      title: { es: "Pack 5 Clases Fantasía", en: "5-Class Fantasy Boss Pack" },
      subtitle: {
        es: "Set de 5 clases originales: Hechicero, Piromante, Paladín, Serafín y Arquero Sombra.",
        en: "5-figure original fantasy bundle: Sorcerer, Pyromancer, Paladin, Seraph & Shadow Archer.",
      },
      priceLabel: { es: "Provisional USD $89.99", en: "Provisional USD $89.99" },
      statusNote: { es: "Vista previa · peso real, envío y documentación pendientes", en: "Preview · measured weight, shipping & docs pending" },
      images: [
        "/catalog/assets/prod-real-filo-oscuro-hero.jpg",
        "/catalog/assets/prod-real-spidermech-hero.jpg",
        "/catalog/assets/prod-real-dummy9-hero.jpg",
      ],
    },
    {
      id: "new-abyssal-reaper",
      badge: { es: "NUEVO · JEFE FANTASÍA (VISTA PREVIA)", en: "NEW · FANTASY BOSS (PREVIEW)" },
      title: { es: "Segador Abisal", en: "Abyssal Reaper" },
      subtitle: {
        es: "Jefe articulado de fantasía oscura con alas y guadaña (evaluación de lote piloto).",
        en: "Dark-fantasy winged articulated boss with scythe (pilot batch evaluation).",
      },
      priceLabel: { es: "Provisional USD $38.99", en: "Provisional USD $38.99" },
      statusNote: { es: "Vista previa · muestra QC, flete y seguridad 14+ pendientes", en: "Preview · QC sample, shipping & 14+ safety pending" },
      images: ["/catalog/assets/real-squad-dark.jpg"],
    },
    {
      id: "new-gilded-claw",
      badge: { es: "NUEVO · MECHA (VISTA PREVIA)", en: "NEW · MECH (PREVIEW)" },
      title: { es: "Mecha Garra Dorada (Set 2 Piezas)", en: "Gilded Claw Mech (2-Piece Set)" },
      subtitle: {
        es: "Set mecha articulado prearmado con 4 garras dorsales de exhibición.",
        en: "Pre-assembled articulated 4-claw display mecha 2-piece set.",
      },
      priceLabel: { es: "Provisional USD $38.99", en: "Provisional USD $38.99" },
      statusNote: { es: "Vista previa · peso volumétrico y derechos pendientes", en: "Preview · volumetric weight & rights check pending" },
      images: ["/catalog/assets/prod-real-dummy9-hero.jpg"],
    },
    {
      id: "new-bastion-knights",
      badge: { es: "NUEVO · CABALLEROS (VISTA PREVIA)", en: "NEW · KNIGHTS (PREVIEW)" },
      title: { es: "Caballero Bastión y Espectral", en: "Bastion & Spectral Knights" },
      subtitle: {
        es: "Caballero blindado pesado y caballero esqueleto plateado con escudos y espadas.",
        en: "Heavy armored medieval knight and silver skeleton knight with shields & blades.",
      },
      priceLabel: { es: "Provisional USD $37.99", en: "Provisional USD $37.99" },
      statusNote: { es: "Vista previa · verificación de armado, stock y envío pendiente", en: "Preview · assembly state, stock & repeat shipping pending" },
      images: ["/catalog/assets/upcoming/up-688-j2-knight.jpg"],
    },
    {
      id: "new-trident-seraph",
      badge: { es: "NUEVO · EDICIÓN ALADA (VISTA PREVIA)", en: "NEW · WINGED EDITION (PREVIEW)" },
      title: { es: "Serafín Tridente y Kit Arsenal", en: "Trident Seraph & Arsenal Kit" },
      subtitle: {
        es: "Titán articulado con alas, tridente y set ampliado de accesorios intercambiables.",
        en: "Winged articulated titan with trident and expanded swappable gear kit.",
      },
      priceLabel: { es: "Provisional USD $29.99", en: "Provisional USD $29.99" },
      statusNote: { es: "Vista previa · confirmación de armado y flete pendiente", en: "Preview · assembled vs kit state & freight pending" },
      images: ["/catalog/assets/upcoming/up-688-ak2-undead.jpg"],
    },
    {
      id: "new-alloy-sentinel",
      badge: { es: "NUEVO · ALEACIÓN DIE-CAST (VISTA PREVIA)", en: "NEW · DIE-CAST ALLOY (PREVIEW)" },
      title: { es: "Centinela Aleación", en: "Alloy Sentinel" },
      subtitle: {
        es: "Guerrero articulado prearmado con piezas metálicas die-cast y armadura ABS (~137 g).",
        en: "Pre-assembled articulated warrior with die-cast metal + ABS armor (~137 g).",
      },
      priceLabel: { es: "Provisional USD $38.99", en: "Provisional USD $38.99" },
      statusNote: { es: "Vista previa · revisión de articulaciones y pruebas 14+ pendientes", en: "Preview · joint-tension sample & 14+ certs pending" },
      images: ["/catalog/assets/upcoming/up-688-96-mecha9solid.jpg"],
    },
    {
      id: "new-mono-3pack",
      badge: { es: "NUEVO · PACK TRIPLE PROVISIONAL", en: "NEW · PROVISIONAL 3-PACK" },
      title: { es: "Pack Triple Monocromo (Negro / Blanco / Gris)", en: "Monochrome 3-Pack (Black / White / Gray)" },
      subtitle: {
        es: "3 figuras articuladas en tonos neutros con accesorios múltiples (alternativa monocroma al Trío RGB).",
        en: "3 neutral-tone articulated figures with multi-piece gear (monochrome alternative to RGB Trio).",
      },
      priceLabel: { es: "Provisional USD $49.99", en: "Provisional USD $49.99" },
      statusNote: { es: "Vista previa · verificación de armado y flete pendiente", en: "Preview · assembly QC & repeat shipping pending" },
      images: [
        "/catalog/assets/real-squad-dark.jpg",
        "/catalog/assets/squad-white.jpg",
        "/catalog/assets/prod-real-clone8-hero.jpg",
      ],
    },
  ],
  concepts: [
    {
      id: "display-pod",
      tag: { es: "CONCEPTO · EXHIBIDOR", en: "CONCEPT · DISPLAY" },
      title: { es: "Cápsula Vitrina \"13\"", en: "\"13\" Display Pod" },
      blurb: {
        es: "Vitrina hexagonal con puertas transparentes y soporte integrado.",
        en: "Hexagonal showcase capsule with clear double doors and built-in stand.",
      },
      image: "/catalog/assets/prod-real-pod-hero.jpg",
    },
    {
      id: "royal-cavalry",
      tag: { es: "CONCEPTO · CABALLERÍA", en: "CONCEPT · CAVALRY" },
      title: { es: "Jinete Real y Corcel", en: "Royal Knight & Warhorse" },
      blurb: {
        es: "Caballero plateado con capa y corcel de guerra totalmente posable.",
        en: "Silver armored knight with cloak plus fully articulated warhorse mount.",
      },
      image: "/catalog/assets/upcoming/up-3009-8-cavalry.jpg",
    },
    {
      id: "beetle-mecha",
      tag: { es: "CONCEPTO · MECHA", en: "CONCEPT · MECHA" },
      title: { es: "Rey Escarabajo Mecha", en: "Insect King Beetle Mecha" },
      blurb: {
        es: "Escarabajo mecánico con alas desplegables y cañón dorsal.",
        en: "Mechanical rhinoceros beetle with unfolding wings and dorsal cannon.",
      },
      image: "/catalog/assets/upcoming/up-688-g1-beetle.jpg",
    },
    {
      id: "orc-warrior",
      tag: { es: "CONCEPTO · GUERRERO", en: "CONCEPT · WARRIOR" },
      title: { es: "Guerrero Orco Articulado", en: "Articulated Orcish Warrior" },
      blurb: {
        es: "Cabezas intercambiables, armadura tribal y garrote de combate.",
        en: "Swappable heads, tribal armor plates, and heavy battle club.",
      },
      image: "/catalog/assets/upcoming/up-688-b1-orc.jpg",
    },
    {
      id: "ghost-knights",
      tag: { es: "CONCEPTO · DÚO", en: "CONCEPT · DUO" },
      title: { es: "Caballeros Fantasma Carmesí", en: "Crimson Ghost Knights" },
      blurb: {
        es: "Guerreros esqueleto en acabado carmesí con escudos y hachas.",
        en: "Crimson skeleton warriors equipped with battle shields and axes.",
      },
      image: "/catalog/assets/upcoming/up-688-l11-ghost-red.jpg",
    },
    {
      id: "hex-stand-pro",
      tag: { es: "CONCEPTO · STOP-MOTION", en: "CONCEPT · STOP-MOTION" },
      title: { es: "Base Hexagonal Pro", en: "Pro Hex Action Stand" },
      blurb: {
        es: "Plataforma hexagonal de 15.5 cm con varios anclajes aéreos.",
        en: "Oversized 15.5 cm modular hex stage for multi-figure aerial action.",
      },
      image: "/catalog/assets/upcoming/up-688-26-hexstand.jpg",
    },
  ],
};

function clientApp() {
  const DATA = JSON.parse(document.getElementById("demo-data").textContent);
  const LAUNCH_MS = Date.parse(DATA.launchTargetUtc);
  const STORAGE_KEY = "m13_sandbox_identity_v1";
  const SYNTHETIC_RE = /^[a-z0-9._+-]{1,24}@mision13\.com$/i;
  const qs = new URLSearchParams(location.search);
  const startLive = qs.get("clock") === "live";
  const initialPreset = startLive
    ? DATA.presets.find(p => p.id === "live")
    : (DATA.presets.find(p => p.id === DATA.defaultPresetId) || DATA.presets[0]);

  function loadAuth() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return { email: null, verified: false, redeemed: ["used@mision13.com"] };
      const p = JSON.parse(raw);
      const email = typeof p.email === "string" && SYNTHETIC_RE.test(p.email) ? p.email.toLowerCase() : null;
      const redeemed = Array.isArray(p.redeemed) ? p.redeemed.filter(x => typeof x === "string" && SYNTHETIC_RE.test(x)) : ["used@mision13.com"];
      if (!redeemed.includes("used@mision13.com")) redeemed.push("used@mision13.com");
      return { email, verified: Boolean(p.verified && email), redeemed };
    } catch {
      return { email: null, verified: false, redeemed: ["used@mision13.com"] };
    }
  }

  function saveAuth(auth) {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
        email: auth.email && SYNTHETIC_RE.test(auth.email) ? auth.email : null,
        verified: Boolean(auth.verified && auth.email),
        redeemed: auth.redeemed.filter(x => SYNTHETIC_RE.test(x)),
      }));
    } catch {}
  }

  const state = {
    lang: qs.get("lang") === "en" ? "en" : "es",
    currency: DATA.markets[qs.get("currency")] ? qs.get("currency") : "USD",
    theme: "dark",
    category: "all",
    presetId: initialPreset.id,
    simAnchorUtc: initialPreset.utc ? Date.parse(initialPreset.utc) : null,
    simStartReal: Date.now(),
    auth: loadAuth(),
    authFeedback: null,
    selectedVariant: new Map(),
    cart: new Map(),
    wishlist: new Set(),
    drawerOpen: false,
    checkoutStep: "cart",
    payLabel: "card",
    lastOrder: null,
  };
  for (const p of DATA.products) state.selectedVariant.set(p.id, p.variants[0].id);

  function authStatus() {
    const a = state.auth;
    if (!a.email) return "signed_out";
    if (!a.verified) return "pending";
    if (a.redeemed.includes(a.email)) return "redeemed";
    return "qualifying";
  }

  const COPY = {
    es: {
      bannerSim: "VISTA PREVIA SIMULADA (27 DIC → 3 ENE · 7 DÍAS) · NO ES OFERTA VIGENTE · SIN PEDIDOS REALES",
      bannerLive: "VISTA PREVIA NO LISTADA · RELOJ REAL · SIN PEDIDOS REALES",
      heroTitle: "Figuras originales MISIÓN13",
      launchIn: "Lanzamiento en",
      simStatus: "Simulación 7 días (no vigente hoy)",
      liveStatus: "Reloj real (hoy)",
      toggleToLive: "Reloj real",
      toggleToSim: "Simular 7d",
      jumpNew: "↓ Ver 12 Nuevos",
      authTitle: "Cuenta de prueba para −5% de 1.ª compra (Sandbox)",
      authSub: "Ingresa solo un correo sintético @mision13.com (sin envío ni guardado de correos reales). El −5% se activa solo al verificar y se aplica una vez por cuenta.",
      authPlaceholder: "new@mision13.com (solo pruebas)",
      authSubmit: "Continuar",
      authSignOut: "Cerrar sesión",
      authVerifyBtn: "Simular verificación",
      authResetTab: "Reiniciar demo",
      authErrNonTest: "Solo se aceptan correos sintéticos @mision13.com en esta demo (ej. new@mision13.com). No ingreses tu correo real.",
      authPendingBadge: "Pendiente de verificación · confirma tu correo para activar −5%",
      authQualBadge: "Cuenta verificada · 1.ª compra activa (−5% automático, sin desactivar)",
      authUsedBadge: "Cupón de 1.ª compra ya canjeado en esta cuenta (sin descuento extra)",
      tabs: { all: "Todo", newArrivals: "Nuevos (12)", bundles: "Packs", core: "Base 13", bosses: "Jefes", accessories: "Soporte", concepts: "Conceptos" },
      regularPrice: "Precio regular",
      emailRow: "Registro por email",
      signUpBtn: "Suscribirme",
      activeBadge: "Activado ✓",
      pendingBadge: "Pendiente",
      usedBadge: "Canjeado",
      totalDiscount: "Descuento total",
      discountedPrice: "Precio con descuentos",
      regularOnlyPrice: "Precio regular",
      excludedBadge: "Excluido de esta oferta",
      shippingLbl: "Envío",
      taxesLbl: "Impuestos",
      taxesVal: "Se calculan al pagar",
      freeShip: "Gratis",
      addToCart: "Agregar al carrito",
      addedInCart: "En carrito",
      newSecTitle: "Nuevos · Candidatos en evaluación (12)",
      newSecLead: "Nuevas figuras, llavero, kit y packs de catálogo integrados en vista previa provisional. No disponibles para compra todavía.",
      newRefPill: "Imagen de referencia · muestra pendiente",
      newBtnLocked: "Solo vista previa · no disponible aún",
      rightsPendingBanner: "Revisión interna de derechos: {n} muestras personales adicionales permanecen fuera de esta vista previa hasta verificación legal (no publicadas ni a la venta).",
      conceptsTitle: "Próximos conceptos (En desarrollo)",
      conceptsLead: "Diseños conceptuales en evaluación. Tu interés se guarda solo en esta pestaña.",
      conceptBadge: "EN DESARROLLO · NO DISPONIBLE",
      saveInterest: "Me interesa",
      savedInterest: "Guardado en esta pestaña",
      cartTitle: "Carrito simulado",
      cartEmpty: "Tu carrito de demostración está vacío. Agrega cualquier figura o pack del catálogo principal para probar descuentos y envío.",
      cartSub: "Subtotal regular",
      cartEmailRow: "Registro por email (−5%)",
      cartAuthSignedOut: "Inicia con un correo sintético @mision13.com para probar el −5% de 1.ª compra.",
      cartAuthOpenBtn: "Suscribirme",
      cartAuthQual: "−5% automático activo para {email} (1 uso por cuenta).",
      cartAuthPending: "{email} pendiente de verificación (−5% aún no activo).",
      cartAuthUsed: "{email} ya usó el beneficio de 1.ª compra (no se vuelve a otorgar).",
      cartShip: "Envío",
      cartTaxes: "Impuestos",
      cartFree: "Gratis",
      cartTotal: "Total simulado",
      cartShipUnlocked: "Envío estándar gratis desbloqueado",
      cartShipMore: "Te faltan {amt} después de descuentos para envío gratis",
      cartCta: "Continuar al checkout sandbox →",
      cartClear: "Vaciar carrito demo",
      sbTitle: "Checkout sandbox (Sin cobro)",
      sbBack: "← Volver al carrito",
      sbBanner: "MODO SANDBOX · SIN COBRO REAL · NO INGRESES TARJETAS NI DATOS PERSONALES",
      sbDestLbl: "Mercado y dirección de prueba",
      sbShipLbl: "Método de envío",
      sbShipName: "Envío estándar internacional rastreado",
      sbPayLbl: "Método de pago simulado (solo vista previa)",
      sbPayOpts: { card: "Tarjeta de prueba ·••• 0000", express: "Pago rápido simulado", wallet: "Billetera digital simulada" },
      sbDigesa: "Aviso Perú: envíos personales con 4 o más unidades idénticas pueden requerir trámite adicional en aduana.",
      sbPlaceBtn: "Simular pedido sandbox (Sin cobro)",
      sbReceiptTitle: "Pedido sandbox simulado",
      sbReceiptBadge: "DEMO SIN COBRO · PEDIDO REAL CERRADO",
      sbReceiptMsg: "Flujo sandbox completado sin enviar datos ni cobrar ningún pago. Si usaste una cuenta sintética elegible, su beneficio único de −5% quedó marcado como canjeado en esta pestaña.",
      sbOrderRef: "Referencia sandbox",
      sbAccountLbl: "Cuenta de prueba",
      sbGuest: "Invitado (sin cuenta)",
      sbCharged: "Cargo real efectuado",
      sbDoneBtn: "Volver al catálogo demo",
      barEmpty: "Carrito demo vacío",
      barItems: "{n} en carrito",
      viewCart: "Ver carrito",
      footerNote: "MISIÓN13 · Vista previa privada no indexada (noindex). Descuentos simulados y cuentas sintéticas @mision13.com únicamente; sin recolección de datos reales, pagos ni pedidos.",
      ageNote: "Coleccionables articulados · recomendados para mayores de 14 años.",
    },
    en: {
      bannerSim: "SIMULATED PREVIEW (DEC 27 → JAN 3 · 7 DAYS) · NOT A LIVE SALE · NO REAL ORDERS",
      bannerLive: "UNLISTED PREVIEW · LIVE CLOCK · NO REAL ORDERS",
      heroTitle: "Original MISIÓN13 figures",
      launchIn: "Launch in",
      simStatus: "Simulated 7-day window (not live today)",
      liveStatus: "Live clock (today)",
      toggleToLive: "Live Clock",
      toggleToSim: "Simulate 7d",
      jumpNew: "↓ View 12 New arrivals",
      authTitle: "Test account for first-time −5% (Sandbox)",
      authSub: "Enter a synthetic @mision13.com test email only (no real emails collected or sent). The −5% activates automatically once verified and redeems once per account.",
      authPlaceholder: "new@mision13.com (test only)",
      authSubmit: "Continue",
      authSignOut: "Sign out",
      authVerifyBtn: "Simulate verification",
      authResetTab: "Reset demo",
      authErrNonTest: "Sandbox accepts synthetic @mision13.com test addresses only (e.g. new@mision13.com). Do not enter a real email.",
      authPendingBadge: "Verification pending · confirm email to unlock −5%",
      authQualBadge: "Verified account · first-time −5% auto-active (cannot toggle off)",
      authUsedBadge: "First-time −5% already redeemed on this account (not re-awarded)",
      tabs: { all: "All", newArrivals: "New arrivals (12)", bundles: "Packs", core: "Base 13", bosses: "Bosses", accessories: "Stand", concepts: "Concepts" },
      regularPrice: "Regular price",
      emailRow: "Email sign-up",
      signUpBtn: "Sign up",
      activeBadge: "Active ✓",
      pendingBadge: "Pending",
      usedBadge: "Used",
      totalDiscount: "Total discount",
      discountedPrice: "Discounted price",
      regularOnlyPrice: "Regular price",
      excludedBadge: "Excluded from promo",
      shippingLbl: "Shipping",
      taxesLbl: "Taxes",
      taxesVal: "Calculated at checkout",
      freeShip: "Free",
      addToCart: "Add to cart",
      addedInCart: "In cart",
      newSecTitle: "New arrivals · Preview candidates (12)",
      newSecLead: "Newly researched figures, keychain add-on, transformation kit, and bundles shown directly in preview. Provisional pricing — not yet available for sale.",
      newRefPill: "Reference photo · sample pending",
      newBtnLocked: "Preview only · not yet available",
      rightsPendingBanner: "Internal rights review: {n} additional personal review samples remain excluded from this preview pending legal verification (not published or for sale).",
      conceptsTitle: "Upcoming concepts (In development)",
      conceptsLead: "Concept previews in development. Tapping interest stays only in this tab.",
      conceptBadge: "IN DEVELOPMENT · NOT FOR SALE",
      saveInterest: "Save interest",
      savedInterest: "Saved in this tab",
      cartTitle: "Simulated cart",
      cartEmpty: "Your demo cart is empty. Add any main-lineup figure or pack to test the coupon table and shipping.",
      cartSub: "Regular subtotal",
      cartEmailRow: "Email sign-up (−5%)",
      cartAuthSignedOut: "Sign in with a synthetic @mision13.com test email to unlock first-time −5%.",
      cartAuthOpenBtn: "Sign up",
      cartAuthQual: "Auto −5% active for {email} (single use per account).",
      cartAuthPending: "{email} pending verification (−5% not yet active).",
      cartAuthUsed: "{email} already redeemed the first-time bonus (not re-awarded).",
      cartShip: "Shipping",
      cartTaxes: "Taxes",
      cartFree: "Free",
      cartTotal: "Simulated total",
      cartShipUnlocked: "Free standard shipping unlocked",
      cartShipMore: "Add {amt} after discounts for free shipping",
      cartCta: "Continue to sandbox checkout →",
      cartClear: "Clear demo cart",
      sbTitle: "Sandbox checkout (No charge)",
      sbBack: "← Back to cart",
      sbBanner: "SANDBOX MODE · NO REAL CHARGE · DO NOT ENTER REAL CARD OR PERSONAL DATA",
      sbDestLbl: "Destination market & sample address",
      sbShipLbl: "Delivery method",
      sbShipName: "Tracked standard international shipping",
      sbPayLbl: "Simulated payment label (preview only)",
      sbPayOpts: { card: "Test card label ·••• 0000", express: "Simulated express checkout", wallet: "Simulated digital wallet" },
      sbDigesa: "Peru notice: personal shipments containing 4 or more identical toy units may require additional import clearance.",
      sbPlaceBtn: "Place sandbox test order (No charge)",
      sbReceiptTitle: "Sandbox order simulated",
      sbReceiptBadge: "NO-PAYMENT DEMO · LIVE CHECKOUT LOCKED",
      sbReceiptMsg: "End-to-end sandbox flow verified with zero data transmitted and zero payment charged. If a qualifying test account was signed in, its one-time −5% reward is now marked redeemed in this tab.",
      sbOrderRef: "Sandbox reference",
      sbAccountLbl: "Test account",
      sbGuest: "Guest (signed out)",
      sbCharged: "Actual amount charged",
      sbDoneBtn: "Return to demo catalog",
      barEmpty: "Demo cart empty",
      barItems: "{n} in cart",
      viewCart: "Open cart",
      footerNote: "MISIÓN13 · Unlisted noindex preview. Simulated discounts and synthetic @mision13.com test accounts only; zero real emails collected, zero real orders or payments.",
      ageNote: "Articulated collectibles · recommended for ages 14+.",
    },
  };

  const t = () => COPY[state.lang];
  const mkt = () => DATA.markets[state.currency];

  function nowMs() {
    if (state.simAnchorUtc === null) return Date.now();
    return state.simAnchorUtc + (Date.now() - state.simStartReal);
  }

  function roundMarket(val, dec) {
    const f = Math.pow(10, dec);
    return Math.round((val + Number.EPSILON) * f) / f;
  }

  function fmtMoney(val, cur = state.currency) {
    const m = DATA.markets[cur];
    const neg = val < 0;
    const abs = Math.abs(roundMarket(val, m.dec));
    const fixed = abs.toFixed(m.dec);
    const parts = fixed.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "−" : "") + m.symbol + parts.join(".");
  }

  function fmtTableTimer(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const pad = n => String(n).padStart(2, "0");
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return d + "d " + pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function fmtLaunchClock(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const pad = n => String(n).padStart(2, "0");
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function activeEvents(ms) {
    return DATA.events.filter(ev => ms >= Date.parse(ev.startUtc) && ms < Date.parse(ev.endUtc));
  }

  function isEligible(prod, cur) {
    return Array.isArray(prod.promoMarkets) && prod.promoMarkets.includes(cur);
  }

  function signInSynthetic(rawInput) {
    const cleaned = String(rawInput || "").trim().toLowerCase();
    if (!SYNTHETIC_RE.test(cleaned)) {
      state.authFeedback = { kind: "err", msg: t().authErrNonTest };
      return false;
    }
    state.authFeedback = null;
    if (state.auth.redeemed.includes(cleaned) || cleaned === "used@mision13.com") {
      state.auth.email = cleaned;
      state.auth.verified = true;
      if (!state.auth.redeemed.includes(cleaned)) state.auth.redeemed.push(cleaned);
    } else if (cleaned === "pending@mision13.com") {
      state.auth.email = cleaned;
      state.auth.verified = false;
    } else {
      state.auth.email = cleaned;
      state.auth.verified = true;
    }
    saveAuth(state.auth);
    return true;
  }

  // Additive order discounts on the SAME original merchandise subtotal (Shopify non-Plus Order + Order rule)
  function priceProduct(prod, cur, ms) {
    const m = DATA.markets[cur];
    const regular = prod.regular[cur];
    const eligible = isEligible(prod, cur);
    const live = eligible ? activeEvents(ms) : [];
    const promoActive = live.length > 0;
    const status = authStatus();
    const emailApplied = eligible && promoActive && status === "qualifying";
    const rows = [];
    let totalOff = 0;
    let totalPct = 0;
    for (const ev of live) {
      const off = roundMarket(regular * (ev.pct / 100), m.dec);
      totalOff = roundMarket(totalOff + off, m.dec);
      totalPct += ev.pct;
      rows.push({ ev, pct: ev.pct, off, remainingMs: Math.max(0, Date.parse(ev.endUtc) - ms) });
    }
    if (emailApplied) {
      const off = roundMarket(regular * (DATA.emailSignupPct / 100), m.dec);
      totalOff = roundMarket(totalOff + off, m.dec);
      totalPct += DATA.emailSignupPct;
    }
    const finalPrice = roundMarket(Math.max(0, regular - totalOff), m.dec);
    const shipsFree = prod.isPack || finalPrice >= m.threshold;
    return { regular, finalPrice, eligible, promoActive, emailApplied, authState: status, rows, totalOff, totalPct, shipsFree };
  }

  function computeCart(ms) {
    const m = mkt();
    const lines = [];
    let regularSub = 0;
    let eligibleSub = 0;
    let qtyTotal = 0;
    let hasPack = false;
    const live = activeEvents(ms);
    const anyCampaign = live.length > 0;
    const status = authStatus();
    const emailQualifies = anyCampaign && status === "qualifying";

    for (const [key, qty] of state.cart) {
      if (qty <= 0) continue;
      const [prodId, varId] = key.split("::");
      const prod = DATA.products.find(p => p.id === prodId);
      if (!prod) continue;
      const variant = prod.variants.find(v => v.id === varId) || prod.variants[0];
      const eligible = isEligible(prod, state.currency);
      const unitReg = prod.regular[state.currency];
      const lineReg = roundMarket(unitReg * qty, m.dec);
      if (prod.isPack) hasPack = true;
      regularSub = roundMarket(regularSub + lineReg, m.dec);
      if (eligible && anyCampaign) eligibleSub = roundMarket(eligibleSub + lineReg, m.dec);

      let unitOff = 0;
      if (eligible && anyCampaign) {
        for (const ev of live) unitOff = roundMarket(unitOff + roundMarket(unitReg * (ev.pct / 100), m.dec), m.dec);
        if (emailQualifies) unitOff = roundMarket(unitOff + roundMarket(unitReg * (DATA.emailSignupPct / 100), m.dec), m.dec);
      }
      const unitNet = roundMarket(Math.max(0, unitReg - unitOff), m.dec);
      const lineNet = roundMarket(unitNet * qty, m.dec);
      qtyTotal += qty;
      lines.push({ key, prod, variant, qty, eligible, unitReg, unitNet, lineReg, lineNet });
    }

    const discLines = [];
    let totalSaved = 0;
    let totalPct = 0;
    let emailRewardUsed = false;
    if (eligibleSub > 0 && anyCampaign) {
      for (const ev of live) {
        const amt = roundMarket(eligibleSub * (ev.pct / 100), m.dec);
        if (amt > 0) {
          discLines.push({ id: ev.id, label: ev.name[state.lang] + " (−" + ev.pct + "%)", amt });
          totalSaved = roundMarket(totalSaved + amt, m.dec);
          totalPct += ev.pct;
        }
      }
      if (emailQualifies) {
        const amt = roundMarket(eligibleSub * (DATA.emailSignupPct / 100), m.dec);
        if (amt > 0) {
          discLines.push({ id: "email_signup", label: t().cartEmailRow, amt });
          totalSaved = roundMarket(totalSaved + amt, m.dec);
          totalPct += DATA.emailSignupPct;
          emailRewardUsed = true;
        }
      }
    }

    const netSub = roundMarket(Math.max(0, regularSub - totalSaved), m.dec);
    const allEligible = eligibleSub > 0 && eligibleSub === regularSub;
    const effPct = regularSub > 0 ? Math.round((totalSaved / regularSub) * 1000) / 10 : 0;
    const freeShip = qtyTotal === 0 || hasPack || netSub >= m.threshold;
    const shipping = qtyTotal === 0 || freeShip ? 0 : m.fee;
    const toFree = freeShip ? 0 : roundMarket(Math.max(0, m.threshold - netSub), m.dec);
    const grandTotal = roundMarket(netSub + shipping, m.dec);
    return {
      lines, qtyTotal, regularSub, eligibleSub, allEligible, anyCampaign, authState: status, emailRewardUsed,
      discLines, totalSaved, totalPct, effPct, netSub, freeShip, shipping, toFree, grandTotal,
    };
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function renderMedia(images, alt) {
    if (images.length === 1) {
      return '<div class="media-single"><img src="' + esc(images[0]) + '" alt="' + esc(alt) + '" loading="lazy"></div>';
    }
    const cls = images.length === 3 ? "media-mosaic mosaic-3" : "media-mosaic mosaic-6";
    return '<div class="' + cls + '">' + images.map(src => '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">').join("") + "</div>";
  }

  function renderTopStrip(ms) {
    const copy = t();
    const isSim = state.simAnchorUtc !== null;
    const statusPill = document.getElementById("clock-pill");
    const toggleBtn = document.getElementById("cal-reset");
    const jumpNewBtn = document.getElementById("jump-new-btn");
    const liveClockRow = document.getElementById("live-clock-row");
    const liveDigits = document.getElementById("live-clock-digits");
    const liveLbl = document.getElementById("live-clock-lbl");

    jumpNewBtn.textContent = copy.jumpNew;
    if (isSim) {
      statusPill.textContent = copy.simStatus;
      statusPill.className = "cal-pill is-sim";
      toggleBtn.textContent = copy.toggleToLive;
      liveClockRow.hidden = true;
    } else {
      statusPill.textContent = copy.liveStatus;
      statusPill.className = "cal-pill is-live";
      toggleBtn.textContent = copy.toggleToSim;
      if (ms < LAUNCH_MS) {
        liveClockRow.hidden = false;
        liveLbl.textContent = copy.launchIn;
        liveDigits.textContent = fmtLaunchClock(LAUNCH_MS - ms);
      } else {
        liveClockRow.hidden = true;
      }
    }

    document.getElementById("cal-presets").innerHTML = DATA.presets.map(p =>
      '<button type="button" class="preset-btn' + (state.presetId === p.id ? " is-active" : "") + '" data-preset="' + esc(p.id) + '" aria-label="preset ' + esc(p.id) + '">' + esc(p.label[state.lang]) + "</button>"
    ).join("");
  }

  function renderAuthBox() {
    const copy = t();
    const box = document.getElementById("auth-box");
    const status = authStatus();

    if (status === "signed_out") {
      const quickBtns = DATA.testIdentities.map(ti =>
        '<button type="button" class="id-chip" data-quick-id="' + esc(ti.addr) + '" aria-label="login ' + esc(ti.key) + '">' +
          '<strong>' + esc(ti.addr) + "</strong><span>" + esc(ti.label[state.lang]) + "</span>" +
        "</button>"
      ).join("");
      const errHtml = state.authFeedback ? '<div class="auth-err">' + esc(state.authFeedback.msg) + "</div>" : "";
      box.innerHTML =
        '<div class="auth-head"><strong>' + esc(copy.authTitle) + "</strong><p>" + esc(copy.authSub) + "</p></div>" +
        '<div class="auth-input-row">' +
          '<input type="text" inputmode="email" autocomplete="off" spellcheck="false" id="demo-email-input" class="auth-input" placeholder="' + esc(copy.authPlaceholder) + '" aria-label="Test email">' +
          '<button type="button" id="auth-submit-btn" class="signup-cta-btn">' + esc(copy.authSubmit) + "</button>" +
        "</div>" +
        errHtml +
        '<div class="id-chips">' + quickBtns + "</div>";
      return;
    }

    let badgeCls = "auth-state is-qual";
    let badgeMsg = copy.authQualBadge;
    let actionHtml = '<button type="button" id="auth-signout-btn" class="cal-reset">' + esc(copy.authSignOut) + "</button>";
    if (status === "pending") {
      badgeCls = "auth-state is-pend";
      badgeMsg = copy.authPendingBadge;
      actionHtml =
        '<button type="button" id="auth-verify-btn" class="verify-btn">' + esc(copy.authVerifyBtn) + "</button>" +
        '<button type="button" id="auth-signout-btn" class="cal-reset">' + esc(copy.authSignOut) + "</button>";
    } else if (status === "redeemed") {
      badgeCls = "auth-state is-used";
      badgeMsg = copy.authUsedBadge;
      actionHtml =
        '<button type="button" id="auth-signout-btn" class="cal-reset">' + esc(copy.authSignOut) + "</button>" +
        '<button type="button" id="auth-reset-btn" class="cal-reset">' + esc(copy.authResetTab) + "</button>";
    }

    box.innerHTML =
      '<div class="auth-signed">' +
        '<div class="auth-who"><strong>' + esc(state.auth.email) + '</strong><span class="' + badgeCls + '">' + esc(badgeMsg) + "</span></div>" +
        '<div class="auth-actions">' + actionHtml + "</div>" +
      "</div>";
  }

  function renderTabs() {
    const tabs = t().tabs;
    const keys = ["all", "newArrivals", "bundles", "core", "bosses", "accessories", "concepts"];
    document.getElementById("cat-tabs").innerHTML = keys.map(k =>
      '<button type="button" class="tab-btn' + (state.category === k ? " is-active" : "") + '" data-cat="' + k + '" aria-label="tab ' + k + '">' + esc(tabs[k]) + "</button>"
    ).join("");
  }

  function renderProducts(ms) {
    const copy = t();
    const m = mkt();
    const grid = document.getElementById("product-grid");
    const newSec = document.getElementById("new-arrivals-section");
    const conceptsSec = document.getElementById("concepts-section");

    const showMain = state.category !== "concepts" && state.category !== "newArrivals";
    const showNew = state.category === "all" || state.category === "newArrivals";
    const showConcepts = state.category === "all" || state.category === "concepts";

    grid.hidden = !showMain;
    newSec.hidden = !showNew;
    conceptsSec.hidden = !showConcepts;

    if (showMain) {
      const anyActive = activeEvents(ms).length > 0;
      const list = DATA.products.filter(p => state.category === "all" || p.category === state.category);
      grid.innerHTML = list.map(prod => {
        const varId = state.selectedVariant.get(prod.id) || prod.variants[0].id;
        const variant = prod.variants.find(v => v.id === varId) || prod.variants[0];
        const priced = priceProduct(prod, state.currency, ms);
        const key = prod.id + "::" + variant.id;
        const inCart = state.cart.get(key) || 0;

        const variantsHtml = prod.variants.length > 1
          ? '<div class="variant-row">' + prod.variants.map(v => {
              const sw = v.swatch ? '<span class="swatch" style="background:' + esc(v.swatch) + '"></span>' : "";
              return '<button type="button" class="var-chip' + (v.id === variant.id ? " is-active" : "") + '" data-prod="' + esc(prod.id) + '" data-var="' + esc(v.id) + '">' + sw + esc(v.label[state.lang]) + "</button>";
            }).join("") + "</div>"
          : "";

        let priceBlockHtml = "";
        if (priced.promoActive) {
          const eventRowsHtml = priced.rows.map(r =>
            '<div class="ct-row">' +
              '<span class="ct-name">' + esc(r.ev.name[state.lang]) + "</span>" +
              '<span class="ct-timer" data-timer-end="' + esc(r.ev.endUtc) + '">' + esc(fmtTableTimer(r.remainingMs)) + "</span>" +
              '<span class="ct-pct">−' + r.pct + "%</span>" +
            "</div>"
          ).join("");

          let emailCtrlHtml = "";
          if (priced.authState === "signed_out") {
            emailCtrlHtml = '<button type="button" class="signup-cta-btn" data-open-auth="1" aria-label="' + esc(prod.id + " " + copy.signUpBtn) + '">' + esc(copy.signUpBtn) + "</button>";
          } else if (priced.authState === "qualifying") {
            // Static non-clickable confirmation badge — cannot be toggled off manually!
            emailCtrlHtml = '<span class="signup-confirmed-pill">' + esc(copy.activeBadge) + "</span>";
          } else if (priced.authState === "pending") {
            emailCtrlHtml = '<span class="signup-muted-pill is-pend">' + esc(copy.pendingBadge) + "</span>";
          } else {
            emailCtrlHtml = '<span class="signup-muted-pill">' + esc(copy.usedBadge) + "</span>";
          }

          const emailRowHtml =
            '<div class="ct-row ct-email' + (priced.emailApplied ? " is-active" : "") + '">' +
              '<span class="ct-name">' + esc(copy.emailRow) + "</span>" +
              '<span class="ct-act">' + emailCtrlHtml + "</span>" +
              '<span class="ct-pct' + (priced.emailApplied ? "" : " is-muted") + '">−' + DATA.emailSignupPct + "%</span>" +
            "</div>";

          priceBlockHtml =
            '<div class="ct-table">' +
              '<div class="ct-row ct-reg">' +
                '<span class="ct-name">' + esc(copy.regularPrice) + "</span>" +
                '<span class="ct-reg-val">' + esc(fmtMoney(priced.regular)) + "</span>" +
              "</div>" +
              eventRowsHtml +
              emailRowHtml +
              '<div class="ct-row ct-total">' +
                '<span class="ct-name">' + esc(copy.totalDiscount) + "</span>" +
                '<span class="ct-pct is-total">−' + priced.totalPct + "%</span>" +
              "</div>" +
            "</div>" +
            '<div class="final-frame">' +
              '<strong class="final-num">' + esc(fmtMoney(priced.finalPrice)) + "</strong>" +
              '<span class="final-lbl">' + esc(copy.discountedPrice) + "</span>" +
            "</div>";
        } else {
          const statusLbl = anyActive && !priced.eligible ? copy.excludedBadge : copy.regularOnlyPrice;
          priceBlockHtml =
            '<div class="final-frame is-regular">' +
              '<strong class="final-num">' + esc(fmtMoney(priced.regular)) + "</strong>" +
              '<span class="final-lbl">' + esc(statusLbl) + "</span>" +
            "</div>";
        }

        const basisHtml = prod.basis
          ? '<div class="meta-row"><span>' + esc(prod.basisLabel[state.lang]) + '</span><strong>' + esc(fmtMoney(prod.basis[state.currency])) + "</strong></div>"
          : "";

        const shipVal = priced.shipsFree
          ? '<strong class="is-free">' + esc(copy.freeShip) + "</strong>"
          : '<strong>+' + esc(fmtMoney(m.fee)) + "</strong>";

        const metaRowsHtml =
          '<div class="meta-rows">' +
            basisHtml +
            '<div class="meta-row"><span>' + esc(copy.shippingLbl) + "</span>" + shipVal + "</div>" +
            '<div class="meta-row"><span>' + esc(copy.taxesLbl) + '</span><strong>' + esc(copy.taxesVal) + "</strong></div>" +
          "</div>";

        const btnLabel = inCart > 0 ? copy.addedInCart + " (" + inCart + ") · +1" : copy.addToCart;

        return (
          '<article class="card" data-prod-id="' + esc(prod.id) + '">' +
            '<div class="card-media">' +
              renderMedia(variant.images, prod.title[state.lang]) +
              '<span class="card-badge">' + esc(prod.badge[state.lang]) + "</span>" +
            "</div>" +
            '<div class="card-body">' +
              '<h3>' + esc(prod.title[state.lang]) + "</h3>" +
              '<p class="card-sub">' + esc(prod.subtitle[state.lang]) + "</p>" +
              variantsHtml +
              '<div class="price-wrap">' + priceBlockHtml + metaRowsHtml + "</div>" +
              '<button type="button" class="add-btn' + (inCart > 0 ? " is-added" : "") + '" data-add="' + esc(key) + '" aria-label="add ' + esc(prod.id) + '">' + esc(btnLabel) + "</button>" +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    if (showNew) {
      document.getElementById("new-sec-title").textContent = copy.newSecTitle;
      document.getElementById("new-sec-lead").textContent = copy.newSecLead;
      document.getElementById("rights-pending-banner").textContent =
        copy.rightsPendingBanner.replace("{n}", String(DATA.rightsPendingCount));
      document.getElementById("new-arrivals-grid").innerHTML = DATA.newArrivals.map(item => {
        const saved = state.wishlist.has(item.id);
        return (
          '<article class="card new-card" data-new-id="' + esc(item.id) + '">' +
            '<div class="card-media">' +
              renderMedia(item.images, item.title[state.lang]) +
              '<span class="card-badge is-new">' + esc(item.badge[state.lang]) + "</span>" +
              '<span class="ref-photo-pill">' + esc(copy.newRefPill) + "</span>" +
            "</div>" +
            '<div class="card-body">' +
              '<h3>' + esc(item.title[state.lang]) + "</h3>" +
              '<p class="card-sub">' + esc(item.subtitle[state.lang]) + "</p>" +
              '<div class="new-price-box">' +
                '<strong>' + esc(item.priceLabel[state.lang]) + "</strong>" +
                '<span>' + esc(item.statusNote[state.lang]) + "</span>" +
              "</div>" +
              '<div class="new-actions">' +
                '<span class="locked-pill">' + esc(copy.newBtnLocked) + "</span>" +
                '<button type="button" class="wish-btn' + (saved ? " is-saved" : "") + '" data-wish="' + esc(item.id) + '">' + (saved ? "♥" : "♡") + "</button>" +
              "</div>" +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    if (showConcepts) {
      document.getElementById("concepts-title").textContent = copy.conceptsTitle;
      document.getElementById("concepts-lead").textContent = copy.conceptsLead;
      document.getElementById("concepts-grid").innerHTML = DATA.concepts.map(c => {
        const saved = state.wishlist.has(c.id);
        return (
          '<article class="concept-card">' +
            '<div class="concept-media"><img src="' + esc(c.image) + '" alt="' + esc(c.title[state.lang]) + '" loading="lazy"><span class="concept-tag">' + esc(c.tag[state.lang]) + "</span></div>" +
            '<div class="concept-body">' +
              '<span class="concept-status">' + esc(copy.conceptBadge) + "</span>" +
              '<h4>' + esc(c.title[state.lang]) + "</h4>" +
              '<p>' + esc(c.blurb[state.lang]) + "</p>" +
              '<button type="button" class="wish-btn' + (saved ? " is-saved" : "") + '" data-wish="' + esc(c.id) + '">' + (saved ? "♥ " + esc(copy.savedInterest) : "♡ " + esc(copy.saveInterest)) + "</button>" +
            "</div>" +
          "</article>"
        );
      }).join("");
    }
  }

  function renderCart(ms) {
    const copy = t();
    const cart = computeCart(ms);
    document.getElementById("hdr-cart-count").textContent = String(cart.qtyTotal);
    const barLabel = cart.qtyTotal > 0
      ? copy.barItems.replace("{n}", String(cart.qtyTotal)) + " · " + fmtMoney(cart.grandTotal)
      : copy.barEmpty;
    document.getElementById("bar-summary").textContent = barLabel;
    document.getElementById("bar-open-btn").textContent = copy.viewCart;
    const titleEl = document.getElementById("drawer-title");
    const body = document.getElementById("drawer-body");

    if (state.checkoutStep === "receipt" && state.lastOrder) {
      const ord = state.lastOrder;
      titleEl.textContent = copy.sbReceiptTitle;
      body.innerHTML =
        '<div class="sb-banner is-ok">' + esc(copy.sbReceiptBadge) + "</div>" +
        '<p class="sb-msg">' + esc(copy.sbReceiptMsg) + "</p>" +
        '<div class="cart-summary">' +
          '<div class="sum-row"><span>' + esc(copy.sbOrderRef) + '</span><strong>' + esc(ord.ref) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.sbAccountLbl) + '</span><strong>' + esc(ord.account) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.sbDestLbl) + '</span><strong>' + esc(ord.country) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.sbShipLbl) + '</span><strong>' + esc(ord.eta) + "</strong></div>" +
          (ord.discSummary ? '<div class="sum-row is-total-disc"><span>' + esc(copy.totalDiscount) + '</span><strong>' + esc(ord.discSummary) + "</strong></div>" : "") +
          '<div class="sum-row"><span>' + esc(copy.cartShip) + '</span><strong>' + esc(ord.shipFmt) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.cartTaxes) + '</span><strong>' + esc(copy.taxesVal) + "</strong></div>" +
          '<div class="sum-row is-grand"><span>' + esc(copy.cartTotal) + '</span><strong>' + esc(ord.totalFmt) + "</strong></div>" +
          '<div class="sum-row is-disc"><span>' + esc(copy.sbCharged) + '</span><strong>' + esc(fmtMoney(0, ord.currency)) + "</strong></div>" +
        "</div>" +
        '<div class="cart-lines">' + ord.items.map(it =>
          '<div class="cart-line"><img src="' + esc(it.img) + '" alt="' + esc(it.title) + '"><div class="cart-line-info"><strong>' + esc(it.title) + " × " + it.qty + '</strong><span>' + esc(it.variant + " · " + it.lineFmt) + "</span></div></div>"
        ).join("") + "</div>" +
        '<button type="button" class="add-btn" id="sb-done-btn">' + esc(copy.sbDoneBtn) + "</button>";
      return;
    }

    if (!cart.lines.length) {
      state.checkoutStep = "cart";
      titleEl.textContent = copy.cartTitle;
      body.innerHTML = '<p class="cart-empty">' + esc(copy.cartEmpty) + "</p>";
      return;
    }

    const summaryRows = [
      '<div class="sum-row"><span>' + esc(copy.cartSub) + '</span><strong>' + esc(fmtMoney(cart.regularSub)) + "</strong></div>",
    ];
    for (const d of cart.discLines) {
      summaryRows.push('<div class="sum-row is-disc"><span>' + esc(d.label) + '</span><strong>' + esc(fmtMoney(-d.amt)) + "</strong></div>");
    }
    if (cart.totalSaved > 0) {
      const pctLabel = cart.allEligible ? "−" + cart.totalPct + "%" : "−" + cart.effPct + "%";
      summaryRows.push('<div class="sum-row is-total-disc"><span>' + esc(copy.totalDiscount) + '</span><strong>' + esc(pctLabel + " (" + fmtMoney(-cart.totalSaved) + ")") + "</strong></div>");
    }
    summaryRows.push('<div class="sum-row"><span>' + esc(copy.cartShip) + '</span><strong>' + esc(cart.shipping === 0 ? copy.cartFree : "+" + fmtMoney(cart.shipping)) + "</strong></div>");
    summaryRows.push('<div class="sum-row"><span>' + esc(copy.cartTaxes) + '</span><strong>' + esc(copy.taxesVal) + "</strong></div>");
    summaryRows.push('<div class="sum-row is-grand"><span>' + esc(copy.cartTotal) + '</span><strong>' + esc(fmtMoney(cart.grandTotal)) + "</strong></div>");

    let authCartHtml = "";
    if (cart.anyCampaign && cart.eligibleSub > 0) {
      if (cart.authState === "signed_out") {
        authCartHtml =
          '<div class="email-box"><div><strong>' + esc(copy.emailRow + " (−5%)") + '</strong><span>' + esc(copy.cartAuthSignedOut) + "</span></div>" +
          '<button type="button" id="cart-open-auth" class="signup-cta-btn" data-open-auth="1">' + esc(copy.cartAuthOpenBtn) + "</button></div>";
      } else if (cart.authState === "qualifying") {
        authCartHtml =
          '<div class="email-box is-ok"><div><strong>' + esc(copy.emailRow + " (−5%)") + '</strong><span>' + esc(copy.cartAuthQual.replace("{email}", state.auth.email)) + "</span></div>" +
          '<span class="signup-confirmed-pill">' + esc(copy.activeBadge) + "</span></div>";
      } else if (cart.authState === "pending") {
        authCartHtml =
          '<div class="email-box"><div><strong>' + esc(copy.emailRow + " (−5%)") + '</strong><span>' + esc(copy.cartAuthPending.replace("{email}", state.auth.email)) + "</span></div>" +
          '<button type="button" id="cart-verify-btn" class="verify-btn">' + esc(copy.authVerifyBtn) + "</button></div>";
      } else {
        authCartHtml =
          '<div class="email-box"><div><strong>' + esc(copy.emailRow + " (−5%)") + '</strong><span>' + esc(copy.cartAuthUsed.replace("{email}", state.auth.email)) + "</span></div>" +
          '<span class="signup-muted-pill">' + esc(copy.usedBadge) + "</span></div>";
      }
    }

    if (state.checkoutStep === "review") {
      const m = mkt();
      titleEl.textContent = copy.sbTitle;
      const digesaWarn = state.currency === "PEN" && (cart.qtyTotal >= 4 || cart.lines.some(l => l.prod.id === "pack-squad-6" || l.prod.id === "pack-boss-vault"))
        ? '<div class="sb-warn">' + esc(copy.sbDigesa) + "</div>"
        : "";
      const payHtml = ["card", "express", "wallet"].map(k =>
        '<button type="button" class="pay-chip' + (state.payLabel === k ? " is-active" : "") + '" data-pay="' + k + '">' + esc(copy.sbPayOpts[k]) + "</button>"
      ).join("");
      const mktChips = Object.keys(DATA.markets).map(c =>
        '<button type="button" class="var-chip' + (state.currency === c ? " is-active" : "") + '" data-sb-cur="' + c + '">' + esc(DATA.markets[c].label) + "</button>"
      ).join("");
      body.innerHTML =
        '<button type="button" class="sb-back" id="sb-back-btn">' + esc(copy.sbBack) + "</button>" +
        '<div class="sb-banner">' + esc(copy.sbBanner) + "</div>" +
        '<div class="sb-card">' +
          '<span class="sb-k">' + esc(copy.sbDestLbl) + "</span>" +
          '<div class="variant-row">' + mktChips + "</div>" +
          '<p class="sb-v">' + esc(m.sampleAddr[state.lang]) + "</p>" +
          '<p class="sb-sub">' + esc(m.taxNote[state.lang]) + "</p>" +
        "</div>" +
        '<div class="sb-card">' +
          '<span class="sb-k">' + esc(copy.sbShipLbl) + "</span>" +
          '<div class="sum-row"><span>' + esc(copy.sbShipName + " · " + m.eta[state.lang]) + '</span><strong>' + esc(cart.shipping === 0 ? copy.cartFree : "+" + fmtMoney(cart.shipping)) + "</strong></div>" +
        "</div>" +
        digesaWarn +
        '<div class="sb-card">' +
          '<span class="sb-k">' + esc(copy.sbPayLbl) + "</span>" +
          '<div class="pay-row">' + payHtml + "</div>" +
        "</div>" +
        authCartHtml +
        '<div class="cart-summary">' + summaryRows.join("") + "</div>" +
        '<button type="button" class="add-btn" id="sb-place-btn">' + esc(copy.sbPlaceBtn) + "</button>";
      return;
    }

    titleEl.textContent = copy.cartTitle;
    const shipMsg = cart.freeShip
      ? '<div class="ship-bar is-free">✓ ' + esc(copy.cartShipUnlocked) + "</div>"
      : '<div class="ship-bar">' + esc(copy.cartShipMore.replace("{amt}", fmtMoney(cart.toFree))) + "</div>";

    const linesHtml = cart.lines.map(l =>
      '<div class="cart-line">' +
        '<img src="' + esc(l.variant.images[0]) + '" alt="' + esc(l.prod.title[state.lang]) + '">' +
        '<div class="cart-line-info">' +
          '<strong>' + esc(l.prod.title[state.lang]) + "</strong>" +
          '<span>' + esc(l.variant.label[state.lang]) + " · " + esc(fmtMoney(l.unitNet)) + (l.unitNet < l.unitReg ? " (" + esc(fmtMoney(l.unitReg)) + ")" : "") + "</span>" +
        "</div>" +
        '<div class="qty-ctl">' +
          '<button type="button" data-qty-delta="-1" data-key="' + esc(l.key) + '" aria-label="-">−</button>' +
          '<span>' + l.qty + "</span>" +
          '<button type="button" data-qty-delta="1" data-key="' + esc(l.key) + '" aria-label="+">+</button>' +
        "</div>" +
      "</div>"
    ).join("");

    body.innerHTML =
      shipMsg +
      '<div class="cart-lines">' + linesHtml + "</div>" +
      authCartHtml +
      '<div class="cart-summary">' + summaryRows.join("") + "</div>" +
      '<button type="button" class="add-btn" id="sb-start-btn">' + esc(copy.cartCta) + "</button>" +
      '<button type="button" class="clear-btn" id="clear-cart-btn">' + esc(copy.cartClear) + "</button>";
  }

  let lastWindowSig = "";
  function renderAll() {
    const ms = nowMs();
    const copy = t();
    const isSim = state.simAnchorUtc !== null;
    document.documentElement.lang = state.lang;
    document.documentElement.dataset.theme = state.theme;
    document.getElementById("top-banner").textContent = isSim ? copy.bannerSim : copy.bannerLive;
    document.getElementById("hero-title").textContent = copy.heroTitle;
    document.getElementById("footer-note").textContent = copy.footerNote;
    document.getElementById("age-note").textContent = copy.ageNote;
    document.getElementById("lang-btn").textContent = state.lang === "es" ? "EN" : "ES";
    document.getElementById("theme-btn").textContent = state.theme === "dark" ? "☀" : "☾";
    document.getElementById("cur-select").value = state.currency;
    lastWindowSig = (ms < LAUNCH_MS ? "pre:" : "post:") + activeEvents(ms).map(e => e.id).join(",");
    renderTopStrip(ms);
    renderAuthBox();
    renderTabs();
    renderProducts(ms);
    renderCart(ms);
    const sheet = document.getElementById("cart-sheet");
    sheet.hidden = !state.drawerOpen;
    document.body.classList.toggle("sheet-open", state.drawerOpen);
  }

  function tick() {
    const ms = nowMs();
    const sig = (ms < LAUNCH_MS ? "pre:" : "post:") + activeEvents(ms).map(e => e.id).join(",");
    if (sig !== lastWindowSig) {
      renderAll();
      return;
    }
    if (state.simAnchorUtc === null && ms < LAUNCH_MS) {
      document.getElementById("live-clock-digits").textContent = fmtLaunchClock(LAUNCH_MS - ms);
    }
    document.querySelectorAll("[data-timer-end]").forEach(el => {
      const endMs = Date.parse(el.dataset.timerEnd);
      el.textContent = fmtTableTimer(Math.max(0, endMs - ms));
    });
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.id === "lang-btn") { state.lang = state.lang === "es" ? "en" : "es"; renderAll(); return; }
    if (btn.id === "theme-btn") { state.theme = state.theme === "dark" ? "light" : "dark"; renderAll(); return; }
    if (btn.id === "jump-new-btn") {
      state.category = "newArrivals";
      renderAll();
      document.getElementById("new-arrivals-section").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (btn.dataset.openAuth) {
      state.drawerOpen = false;
      renderAll();
      const box = document.getElementById("auth-box");
      box.scrollIntoView({ behavior: "smooth", block: "center" });
      const inp = document.getElementById("demo-email-input");
      if (inp) inp.focus();
      return;
    }
    if (btn.id === "auth-submit-btn") {
      const inp = document.getElementById("demo-email-input");
      signInSynthetic(inp ? inp.value : "");
      renderAll();
      return;
    }
    if (btn.dataset.quickId) {
      signInSynthetic(btn.dataset.quickId);
      renderAll();
      return;
    }
    if (btn.id === "auth-verify-btn" || btn.id === "cart-verify-btn") {
      if (state.auth.email) {
        state.auth.verified = true;
        saveAuth(state.auth);
        renderAll();
      }
      return;
    }
    if (btn.id === "auth-signout-btn") {
      state.auth.email = null;
      state.auth.verified = false;
      state.authFeedback = null;
      saveAuth(state.auth);
      renderAll();
      return;
    }
    if (btn.id === "auth-reset-btn") {
      state.auth = { email: null, verified: false, redeemed: ["used@mision13.com"] };
      state.authFeedback = null;
      saveAuth(state.auth);
      renderAll();
      return;
    }
    if (btn.id === "cal-reset") {
      if (state.simAnchorUtc === null) {
        const def = DATA.presets.find(x => x.id === DATA.defaultPresetId);
        state.presetId = def.id;
        state.simAnchorUtc = Date.parse(def.utc);
        state.simStartReal = Date.now();
      } else {
        state.presetId = "live";
        state.simAnchorUtc = null;
      }
      renderAll();
      return;
    }
    if (btn.id === "hdr-cart-btn" || btn.id === "bar-open-btn") { state.drawerOpen = true; state.checkoutStep = "cart"; renderAll(); return; }
    if (btn.id === "drawer-close") { state.drawerOpen = false; state.checkoutStep = "cart"; renderAll(); return; }
    if (btn.id === "sb-start-btn") { state.checkoutStep = "review"; renderCart(nowMs()); return; }
    if (btn.id === "sb-back-btn") { state.checkoutStep = "cart"; renderCart(nowMs()); return; }
    if (btn.id === "sb-place-btn") {
      const ms = nowMs();
      const snap = computeCart(ms);
      const m = mkt();
      if (!snap.lines.length) return;
      const code = "SANDBOX-DEMO-" + String(Math.floor(1000 + (ms % 9000)));
      const pctLabel = snap.allEligible ? "−" + snap.totalPct + "%" : "−" + snap.effPct + "%";
      const usedEmail = state.auth.email || t().sbGuest;
      // Enforce once-per-account redemption when first-time bonus was actually awarded!
      if (snap.emailRewardUsed && state.auth.email && !state.auth.redeemed.includes(state.auth.email)) {
        state.auth.redeemed.push(state.auth.email);
        saveAuth(state.auth);
      }
      state.lastOrder = {
        ref: code,
        account: usedEmail,
        currency: state.currency,
        country: m.country[state.lang],
        eta: m.eta[state.lang],
        discSummary: snap.totalSaved > 0 ? pctLabel + " (" + fmtMoney(-snap.totalSaved) + ")" : "",
        shipFmt: snap.shipping === 0 ? t().cartFree : "+" + fmtMoney(snap.shipping),
        totalFmt: fmtMoney(snap.grandTotal),
        items: snap.lines.map(l => ({
          img: l.variant.images[0],
          title: l.prod.title[state.lang],
          variant: l.variant.label[state.lang],
          qty: l.qty,
          lineFmt: fmtMoney(l.lineNet),
        })),
      };
      state.cart.clear();
      state.checkoutStep = "receipt";
      renderAuthBox();
      renderProducts(ms);
      renderCart(ms);
      return;
    }
    if (btn.id === "sb-done-btn") { state.drawerOpen = false; state.checkoutStep = "cart"; state.lastOrder = null; renderAll(); return; }
    if (btn.dataset.pay) { state.payLabel = btn.dataset.pay; renderCart(nowMs()); return; }
    if (btn.dataset.sbCur && DATA.markets[btn.dataset.sbCur]) { state.currency = btn.dataset.sbCur; renderAll(); return; }
    if (btn.id === "clear-cart-btn") { state.cart.clear(); state.checkoutStep = "cart"; renderAll(); return; }
    if (btn.dataset.preset) {
      const p = DATA.presets.find(x => x.id === btn.dataset.preset);
      if (p) {
        state.presetId = p.id;
        state.simAnchorUtc = p.utc ? Date.parse(p.utc) : null;
        state.simStartReal = Date.now();
        renderAll();
      }
      return;
    }
    if (btn.dataset.cat) { state.category = btn.dataset.cat; renderAll(); return; }
    if (btn.dataset.prod && btn.dataset.var) { state.selectedVariant.set(btn.dataset.prod, btn.dataset.var); renderProducts(nowMs()); return; }
    if (btn.dataset.add) {
      const curQty = state.cart.get(btn.dataset.add) || 0;
      state.cart.set(btn.dataset.add, Math.min(10, curQty + 1));
      renderProducts(nowMs());
      renderCart(nowMs());
      return;
    }
    if (btn.dataset.qtyDelta && btn.dataset.key) {
      const next = (state.cart.get(btn.dataset.key) || 0) + Number(btn.dataset.qtyDelta);
      if (next <= 0) state.cart.delete(btn.dataset.key);
      else state.cart.set(btn.dataset.key, Math.min(10, next));
      renderProducts(nowMs());
      renderCart(nowMs());
      return;
    }
    if (btn.dataset.wish) {
      if (state.wishlist.has(btn.dataset.wish)) state.wishlist.delete(btn.dataset.wish);
      else state.wishlist.add(btn.dataset.wish);
      renderProducts(nowMs());
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target && e.target.id === "demo-email-input") {
      e.preventDefault();
      signInSynthetic(e.target.value);
      renderAll();
    }
  });

  document.getElementById("cart-backdrop").addEventListener("click", () => {
    state.drawerOpen = false;
    state.checkoutStep = "cart";
    renderAll();
  });

  document.getElementById("cur-select").addEventListener("change", e => {
    if (DATA.markets[e.target.value]) {
      state.currency = e.target.value;
      renderAll();
    }
  });

  renderAll();
  setInterval(tick, 1000);
}

const STYLES = `
@font-face{font-family:'Inter';src:url('/catalog/assets/inter-latin-wght-normal.woff2') format('woff2');font-weight:100 900;font-display:swap}
@font-face{font-family:'Chakra Petch';src:url('/catalog/assets/chakra-petch-latin-700-normal.woff2') format('woff2');font-weight:700;font-display:swap}
:root{
  --bg:#0b0d12;--surface:#13161f;--surface-2:#1a1e2a;--border:rgba(255,255,255,.10);--border-hi:rgba(255,255,255,.18);
  --text:#f5f6fa;--muted:#9aa3b5;--dim:#768096;--red:#dc1f2c;--red-hi:#ff5a65;--red-bg:rgba(220,31,44,.14);--red-bd:rgba(220,31,44,.46);
  --col-red:#451720;--col-total:#c91d2b;--col-muted:#1e2330;--frame-bg:#241319;
  --amber:#fbbf24;--amber-bg:rgba(245,158,11,.14);--amber-bd:rgba(245,158,11,.42);
  --green:#4ade80;--green-bg:rgba(34,197,94,.16);--green-bd:rgba(34,197,94,.42);--shadow:0 10px 28px rgba(0,0,0,.42);
}
[data-theme="light"]{
  --bg:#f6f7f9;--surface:#ffffff;--surface-2:#f1f3f7;--border:rgba(15,23,42,.12);--border-hi:rgba(15,23,42,.20);
  --text:#111318;--muted:#556070;--dim:#6b7688;--red:#c81420;--red-hi:#b91c1c;--red-bg:rgba(200,20,32,.08);--red-bd:rgba(200,20,32,.36);
  --col-red:#fde8ea;--col-total:#c81420;--col-muted:#eef2f7;--frame-bg:#fff3f4;
  --amber:#92400e;--amber-bg:#fef3c7;--amber-bd:rgba(180,83,9,.32);
  --green:#15803d;--green-bg:#dcfce7;--green-bd:rgba(21,128,61,.35);--shadow:0 8px 22px rgba(15,23,42,.08);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font-family:'Inter',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
body{padding-bottom:80px}
body.sheet-open{overflow:hidden}
.top-banner{background:var(--red);color:#fff;font-size:10px;font-weight:700;letter-spacing:.05em;text-align:center;padding:6px 10px;line-height:1.3}
.hdr{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}
.hdr-in{max-width:1040px;margin:auto;padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:6px}
.brand{display:flex;align-items:center;gap:6px;min-width:0}
.brand img{height:22px;width:auto;display:block;background:#0b0d12;padding:3px 5px;border-radius:6px;flex-shrink:0}
.brand span{font-family:'Chakra Petch',sans-serif;font-weight:700;font-size:14px;letter-spacing:.03em;white-space:nowrap}
.hdr-ctl{display:flex;align-items:center;gap:5px;flex-shrink:0}
.ctl-btn,.cur-sel{min-height:34px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font:600 11.5px 'Inter',sans-serif;padding:0 8px;cursor:pointer}
.cur-sel{padding-right:4px}
.cart-pill{display:inline-flex;align-items:center;gap:4px;background:var(--red);border-color:var(--red);color:#fff;font-weight:700}
.cart-pill strong{background:rgba(0,0,0,.28);padding:1px 6px;border-radius:999px;font-size:11px}
.wrap{max-width:1040px;margin:auto;padding:10px 12px 24px}
.top-bar-box{background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:var(--shadow)}
.top-bar-head{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
.top-bar-head h1{margin:0;font-family:'Chakra Petch',sans-serif;font-size:clamp(17px,4.8vw,24px);line-height:1.1}
.clock-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cal-pill{font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;border:1px solid var(--border)}
.cal-pill.is-live{color:var(--green);background:var(--green-bg);border-color:var(--green-bd)}
.cal-pill.is-sim{color:var(--red-hi);background:var(--red-bg);border-color:var(--red-bd)}
.cal-reset{border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:700 11px 'Inter',sans-serif;padding:4px 9px;border-radius:999px;cursor:pointer}
.jump-new-btn{border:1px solid var(--red-bd);background:var(--red-bg);color:var(--red-hi);font:700 11px 'Inter',sans-serif;padding:4px 9px;border-radius:999px;cursor:pointer}
.live-clock-row{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;border-radius:10px;background:var(--red-bg);border:1px solid var(--red-bd);font-size:12px}
.live-clock-row[hidden]{display:none}
.live-clock-row span{font-weight:700;color:var(--red-hi);text-transform:uppercase;letter-spacing:.06em;font-size:10.5px}
.live-clock-row strong{font-family:'Chakra Petch',monospace;font-size:18px;font-variant-numeric:tabular-nums}
.presets{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.presets::-webkit-scrollbar{display:none}
.preset-btn,.tab-btn{flex:0 0 auto;min-height:32px;padding:0 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--muted);font:600 11px 'Inter',sans-serif;cursor:pointer;white-space:nowrap}
.preset-btn.is-active,.tab-btn.is-active{background:var(--red);border-color:var(--red);color:#fff}
/* Sandbox synthetic email identity bar */
.auth-box{margin-top:8px;padding:10px 12px;border-radius:14px;background:var(--surface);border:1px solid var(--border-hi);display:flex;flex-direction:column;gap:8px;scroll-margin-top:66px}
.auth-head strong{display:block;font-size:12.5px;color:var(--text)}
.auth-head p{margin:3px 0 0;font-size:11px;color:var(--muted);line-height:1.38}
.auth-input-row{display:flex;gap:6px;align-items:stretch}
.auth-input{flex:1;min-width:0;min-height:34px;padding:0 10px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:500 12.5px 'Inter',sans-serif}
.auth-err{padding:6px 9px;border-radius:8px;background:var(--red-bg);border:1px solid var(--red-bd);color:var(--red-hi);font-size:11px;font-weight:600}
.id-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.id-chips::-webkit-scrollbar{display:none}
.id-chip{flex:0 0 auto;text-align:left;padding:5px 9px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);cursor:pointer;display:flex;flex-direction:column;gap:1px}
.id-chip strong{font-size:11px;font-weight:700}
.id-chip span{font-size:10px;color:var(--muted)}
.auth-signed{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.auth-who{display:flex;flex-direction:column;gap:3px;min-width:0}
.auth-who strong{font-size:12.5px;word-break:break-all}
.auth-state{font-size:11px;font-weight:600}
.auth-state.is-qual{color:var(--green)}
.auth-state.is-pend{color:var(--amber)}
.auth-state.is-used{color:var(--muted)}
.auth-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.verify-btn{min-height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--amber-bd);background:var(--amber-bg);color:var(--amber);font:700 11px 'Inter',sans-serif;cursor:pointer;white-space:nowrap}
.tabs{display:flex;gap:6px;overflow-x:auto;margin:10px 0;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:12px}
.grid[hidden],.new-sec[hidden],.concepts[hidden]{display:none}
.card{background:var(--surface);border:1px solid var(--border);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow)}
.card-media{position:relative;aspect-ratio:4/3;background:#0f1219;overflow:hidden}
.media-single,.media-single img{width:100%;height:100%;object-fit:cover;display:block}
.media-mosaic{width:100%;height:100%;display:grid;gap:2px;background:#0b0d12}
.mosaic-3{grid-template-columns:repeat(3,1fr)}
.mosaic-6{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr)}
.media-mosaic img{width:100%;height:100%;object-fit:cover;display:block}
.card-badge{position:absolute;top:9px;left:9px;background:rgba(11,13,18,.86);color:#fff;border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(6px);font-size:9.5px;font-weight:700;letter-spacing:.06em;padding:3px 8px;border-radius:999px}
.card-badge.is-new{background:rgba(220,31,44,.92);border-color:rgba(255,255,255,.25)}
.ref-photo-pill{position:absolute;right:8px;bottom:8px;background:rgba(11,13,18,.86);color:#fcd34d;border:1px solid rgba(251,191,36,.38);backdrop-filter:blur(6px);font-size:9.5px;font-weight:700;padding:3px 7px;border-radius:999px}
.card-body{padding:12px;display:flex;flex-direction:column;gap:8px;flex:1}
.card-body h3{margin:0;font-family:'Chakra Petch',sans-serif;font-size:17px;line-height:1.18}
.card-sub{margin:0;font-size:12px;color:var(--muted);line-height:1.35}
.variant-row{display:flex;flex-wrap:wrap;gap:5px}
.var-chip{display:inline-flex;align-items:center;gap:5px;min-height:30px;padding:3px 9px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:600 11.5px 'Inter',sans-serif;cursor:pointer}
.var-chip.is-active{border-color:var(--red);background:var(--red-bg)}
.swatch{width:10px;height:10px;border-radius:50%;border:1px solid rgba(255,255,255,.35);display:inline-block}
.price-wrap{margin-top:auto;display:flex;flex-direction:column;gap:8px}
/* Combined #3 Integrated Coupon Table + #5 Red Signup Button & Highlighted Final Frame */
.ct-table{border:1px solid var(--border-hi);border-radius:12px;overflow:hidden;background:var(--surface-2)}
.ct-row{display:grid;grid-template-columns:minmax(0,1fr) auto 70px;align-items:stretch;border-top:1px solid var(--border);min-height:36px}
.ct-row:first-child{border-top:none}
.ct-row.ct-reg{grid-template-columns:minmax(0,1fr) auto}
.ct-row.ct-total{grid-template-columns:minmax(0,1fr) 70px;border-top:1px solid var(--border-hi)}
.ct-name{padding:8px 8px 8px 11px;font-size:12.5px;font-weight:500;color:var(--text);display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ct-reg .ct-name{color:var(--muted);font-size:12px}
.ct-reg-val{padding:8px 11px;font-size:13px;font-weight:600;color:var(--muted);text-decoration:line-through;text-decoration-thickness:1.6px;display:flex;align-items:center;justify-content:flex-end;font-variant-numeric:tabular-nums}
.ct-timer{padding:8px 9px 8px 4px;font-family:'Inter',ui-monospace,SFMono-Regular,monospace;font-size:11.5px;color:var(--muted);display:flex;align-items:center;justify-content:flex-end;white-space:nowrap;font-variant-numeric:tabular-nums}
.ct-act{padding:5px 8px 5px 4px;display:flex;align-items:center;justify-content:flex-end}
.ct-pct{background:var(--col-red);color:var(--red-hi);font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;font-variant-numeric:tabular-nums;border-left:1px solid var(--border)}
.ct-pct.is-muted{background:var(--col-muted);color:var(--dim);text-decoration:line-through;text-decoration-thickness:1.6px;font-weight:700}
.ct-pct.is-total{background:var(--col-total);color:#fff;font-size:13.5px;font-weight:800;border-left-color:transparent}
.ct-email .ct-name{color:var(--dim)}
.ct-email.is-active .ct-name{color:var(--text)}
.ct-total .ct-name{font-weight:700;color:var(--text)}
.signup-cta-btn{min-height:28px;padding:0 10px;border-radius:7px;border:none;background:var(--red);color:#fff;font:700 11.5px 'Inter',sans-serif;cursor:pointer;white-space:nowrap}
.signup-confirmed-pill{display:inline-flex;align-items:center;min-height:26px;padding:0 9px;border-radius:7px;border:1px solid var(--green-bd);background:var(--green-bg);color:var(--green);font:700 11px 'Inter',sans-serif;white-space:nowrap;user-select:none}
.signup-muted-pill{display:inline-flex;align-items:center;min-height:26px;padding:0 8px;border-radius:7px;border:1px solid var(--border-hi);background:var(--surface);color:var(--muted);font:700 10.5px 'Inter',sans-serif;white-space:nowrap;user-select:none}
.signup-muted-pill.is-pend{border-color:var(--amber-bd);background:var(--amber-bg);color:var(--amber)}
.final-frame{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:11px 13px;border-radius:12px;background:var(--frame-bg);border:1px solid var(--red-bd)}
.final-frame.is-regular{background:var(--surface-2);border-color:var(--border-hi)}
.final-num{font-family:'Chakra Petch',sans-serif;font-size:31px;font-weight:700;line-height:1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--text)}
.final-lbl{font-size:11.5px;color:var(--muted);text-align:right;line-height:1.25}
.meta-rows{display:flex;flex-direction:column;gap:4px;padding:2px 2px 0}
.meta-row{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12px;color:var(--muted);line-height:1.35}
.meta-row strong{color:var(--text);font-weight:600;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.meta-row strong.is-free{color:var(--green)}
.add-btn{width:100%;min-height:43px;border-radius:11px;border:none;background:var(--red);color:#fff;font:700 14px 'Inter',sans-serif;cursor:pointer}
.add-btn.is-added{background:var(--surface-2);color:var(--text);border:1px solid var(--red-bd)}
/* New Arrivals Section (Directly Visible in Default Collection!) */
.new-sec{margin-top:24px;padding-top:18px;border-top:2px solid var(--red-bd);scroll-margin-top:66px}
.new-sec h2{margin:0 0 5px;font-family:'Chakra Petch',sans-serif;font-size:20px}
.new-sec > p{margin:0 0 12px;color:var(--muted);font-size:12.5px;line-height:1.4}
.new-price-box{margin-top:auto;padding:9px 11px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border-hi);display:flex;flex-direction:column;gap:3px}
.new-price-box strong{font-family:'Chakra Petch',sans-serif;font-size:16px;color:var(--text)}
.new-price-box span{font-size:11px;color:var(--amber);line-height:1.35}
.new-actions{display:flex;align-items:center;gap:6px}
.locked-pill{flex:1;min-height:38px;padding:0 10px;border-radius:10px;border:1px dashed var(--border-hi);background:var(--surface-2);color:var(--muted);font:600 11.5px 'Inter',sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
.rights-banner{margin-top:12px;padding:9px 12px;border-radius:11px;background:var(--surface);border:1px dashed var(--border-hi);font-size:11.5px;color:var(--muted);line-height:1.42}
.concepts{margin-top:24px;padding-top:16px;border-top:1px solid var(--border)}
.concepts h2{margin:0 0 5px;font-family:'Chakra Petch',sans-serif;font-size:19px}
.concepts > p{margin:0 0 12px;color:var(--muted);font-size:12.5px}
.concept-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:10px}
.concept-card{background:var(--surface);border:1px solid var(--border);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.concept-media{position:relative;aspect-ratio:4/3;background:#0f1219}
.concept-media img{width:100%;height:100%;object-fit:cover;display:block}
.concept-tag{position:absolute;top:8px;left:8px;background:rgba(11,13,18,.84);color:#fff;font-size:9px;font-weight:700;letter-spacing:.08em;padding:3px 7px;border-radius:999px}
.concept-body{padding:11px;display:flex;flex-direction:column;gap:5px;flex:1}
.concept-status{font-size:9.5px;font-weight:700;letter-spacing:.07em;color:var(--red-hi)}
.concept-body h4{margin:0;font-size:14.5px;font-family:'Chakra Petch',sans-serif}
.concept-body p{margin:0;font-size:11.5px;color:var(--muted);line-height:1.38;flex:1}
.wish-btn{min-height:38px;min-width:40px;padding:0 10px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:600 12px 'Inter',sans-serif;cursor:pointer}
.wish-btn.is-saved{border-color:var(--red-bd);background:var(--red-bg);color:var(--red-hi)}
.foot{margin-top:22px;padding-top:14px;border-top:1px solid var(--border);color:var(--muted);font-size:11.5px;line-height:1.45;display:flex;flex-direction:column;gap:4px}
.bottom-bar{position:fixed;left:0;right:0;bottom:0;z-index:35;background:color-mix(in srgb,var(--surface) 95%,transparent);backdrop-filter:blur(12px);border-top:1px solid var(--border-hi);padding:9px 12px}
.bottom-bar-in{max-width:1040px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:10px}
.bottom-bar strong{font-size:13.5px;font-variant-numeric:tabular-nums}
.bottom-open{min-height:40px;padding:0 15px;border-radius:10px;border:none;background:var(--red);color:#fff;font:700 13px 'Inter',sans-serif;cursor:pointer}
.sheet{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-end;justify-content:center}
.sheet[hidden]{display:none}
.sheet-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.64)}
.sheet-panel{position:relative;z-index:2;width:min(100%,520px);max-height:86vh;background:var(--surface);border-top-left-radius:20px;border-top-right-radius:20px;border:1px solid var(--border-hi);display:flex;flex-direction:column;overflow:hidden;box-shadow:var(--shadow)}
.sheet-head{display:flex;align-items:center;justify-content:space-between;padding:13px 16px;border-bottom:1px solid var(--border)}
.sheet-head h2{margin:0;font-family:'Chakra Petch',sans-serif;font-size:17px}
.sheet-close{width:38px;height:38px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font-size:18px;cursor:pointer}
.sheet-body{padding:13px 15px 20px;overflow-y:auto;display:flex;flex-direction:column;gap:11px}
.cart-empty{color:var(--muted);font-size:13.5px;line-height:1.5;margin:8px 0}
.ship-bar{padding:8px 11px;border-radius:10px;font-size:12px;font-weight:600;background:var(--surface-2);border:1px solid var(--border);color:var(--muted)}
.ship-bar.is-free{color:var(--green);background:var(--green-bg);border-color:var(--green-bd)}
.cart-lines{display:flex;flex-direction:column;gap:8px}
.cart-line{display:flex;align-items:center;gap:9px;padding:8px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)}
.cart-line img{width:50px;height:50px;border-radius:8px;object-fit:cover;flex-shrink:0}
.cart-line-info{flex:1;min-width:0}
.cart-line-info strong{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cart-line-info span{display:block;font-size:11.5px;color:var(--muted);margin-top:2px}
.qty-ctl{display:flex;align-items:center;gap:5px}
.qty-ctl button{width:34px;height:34px;border-radius:8px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font-size:17px;cursor:pointer}
.qty-ctl span{min-width:16px;text-align:center;font-weight:700;font-size:13px}
.email-box{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:11px;background:var(--surface-2);border:1px dashed var(--border-hi)}
.email-box.is-ok{border-style:solid;border-color:var(--green-bd);background:var(--green-bg)}
.email-box strong{display:block;font-size:12px;color:var(--text)}
.email-box span{display:block;font-size:10.5px;color:var(--muted);margin-top:2px;line-height:1.35}
.cart-summary{display:flex;flex-direction:column;gap:6px;padding:11px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)}
.sum-row{display:flex;justify-content:space-between;font-size:12.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.sum-row strong{color:var(--text)}
.sum-row.is-disc strong{color:var(--green)}
.sum-row.is-total-disc{padding-top:5px;border-top:1px dashed var(--border);color:var(--red-hi)}
.sum-row.is-total-disc strong{color:var(--red-hi)}
.sum-row.is-grand{padding-top:7px;border-top:1px solid var(--border-hi);font-size:15.5px;color:var(--text)}
.sb-back{align-self:flex-start;border:none;background:transparent;color:var(--muted);font:600 12px 'Inter',sans-serif;padding:2px 0;cursor:pointer}
.sb-banner{padding:8px 10px;border-radius:10px;background:var(--red-bg);border:1px solid var(--red-bd);color:var(--red-hi);font-size:10.5px;font-weight:700;letter-spacing:.05em;line-height:1.38}
.sb-banner.is-ok{background:var(--green-bg);border-color:var(--green-bd);color:var(--green)}
.sb-msg{margin:0;font-size:12.5px;color:var(--muted);line-height:1.45}
.sb-card{padding:10px 11px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border);display:flex;flex-direction:column;gap:6px}
.sb-k{font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.sb-v{margin:0;font-size:12.5px;font-weight:600;color:var(--text)}
.sb-sub{margin:0;font-size:11px;color:var(--muted);line-height:1.38}
.sb-warn{padding:8px 10px;border-radius:10px;background:var(--amber-bg);border:1px solid var(--amber-bd);color:var(--amber);font-size:11.5px;line-height:1.38}
.pay-row{display:flex;flex-direction:column;gap:5px}
.pay-chip{min-height:36px;padding:6px 10px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font:600 12px 'Inter',sans-serif;text-align:left;cursor:pointer}
.pay-chip.is-active{border-color:var(--red);background:var(--red-bg)}
.clear-btn{width:100%;min-height:36px;border-radius:9px;border:1px solid var(--border);background:transparent;color:var(--muted);font:600 12px 'Inter',sans-serif;cursor:pointer}
@media(max-width:360px){
  .hdr-in{padding:7px 8px;gap:4px}
  .brand span{font-size:12.5px}
  .ctl-btn,.cur-sel{padding:0 6px;font-size:11px;min-height:32px}
  .wrap{padding:8px 8px 24px}
  .card-body{padding:10px}
  .ct-row{grid-template-columns:minmax(0,1fr) auto 58px;min-height:34px}
  .ct-row.ct-total{grid-template-columns:minmax(0,1fr) 58px}
  .ct-name{padding:7px 4px 7px 8px;font-size:11.5px}
  .ct-timer{padding:7px 6px 7px 3px;font-size:10.5px}
  .ct-act{padding:4px 6px 4px 3px}
  .signup-cta-btn,.signup-confirmed-pill,.signup-muted-pill{padding:0 7px;font-size:10.5px;min-height:25px}
  .ct-pct{font-size:12px}
  .ct-pct.is-total{font-size:12.5px}
  .final-num{font-size:27px}
  .final-lbl{font-size:10.5px}
}
@media(min-width:760px){.sheet{align-items:center}.sheet-panel{border-radius:20px}}
`;

export function renderDemoHtml(nonce) {
  const payload = JSON.stringify(DEMO_DATA).replace(/</g, "\\u003c");
  return (
    '<!doctype html><html lang="es" data-theme="dark"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="' + ROBOTS + '">' +
    '<title>MISIÓN13 · Vista previa móvil</title>' +
    '<link rel="icon" type="image/png" href="/catalog/assets/favicon.png">' +
    '<link rel="apple-touch-icon" href="/catalog/assets/apple-touch-icon.png">' +
    '<style>' + STYLES + "</style></head><body>" +
    '<div class="top-banner" id="top-banner"></div>' +
    '<header class="hdr"><div class="hdr-in">' +
      '<div class="brand"><img src="/catalog/assets/logo-13-white.png" alt="MISIÓN13"><span>MISIÓN13</span></div>' +
      '<div class="hdr-ctl">' +
        '<select id="cur-select" class="cur-sel" aria-label="Currency">' +
          '<option value="USD">USD</option><option value="MXN">MXN</option><option value="EUR">EUR</option><option value="CLP">CLP</option><option value="PEN">PEN</option>' +
        "</select>" +
        '<button type="button" id="lang-btn" class="ctl-btn" aria-label="Language">EN</button>' +
        '<button type="button" id="theme-btn" class="ctl-btn" aria-label="Theme">☀</button>' +
        '<button type="button" id="hdr-cart-btn" class="ctl-btn cart-pill" aria-label="Demo cart">🛒 <strong id="hdr-cart-count">0</strong></button>' +
      "</div>" +
    "</div></header>" +
    '<main class="wrap">' +
      '<section class="top-bar-box" aria-label="Preview schedule">' +
        '<div class="top-bar-head">' +
          '<h1 id="hero-title"></h1>' +
          '<div class="clock-controls">' +
            '<span class="cal-pill is-sim" id="clock-pill"></span>' +
            '<button type="button" class="cal-reset" id="cal-reset"></button>' +
            '<button type="button" class="jump-new-btn" id="jump-new-btn"></button>' +
          "</div>" +
        "</div>" +
        '<div class="live-clock-row" id="live-clock-row" hidden><span id="live-clock-lbl"></span><strong id="live-clock-digits">--:--:--</strong></div>' +
        '<div class="presets" id="cal-presets"></div>' +
      "</section>" +
      '<section class="auth-box" id="auth-box" aria-label="Sandbox test email identity"></section>' +
      '<nav class="tabs" id="cat-tabs" aria-label="Categories"></nav>' +
      '<section class="grid" id="product-grid" aria-label="Catalog"></section>' +
      '<section class="new-sec" id="new-arrivals-section" aria-label="New arrivals">' +
        '<h2 id="new-sec-title"></h2><p id="new-sec-lead"></p>' +
        '<div class="grid" id="new-arrivals-grid"></div>' +
        '<div class="rights-banner" id="rights-pending-banner"></div>' +
      "</section>" +
      '<section class="concepts" id="concepts-section" aria-label="Concepts">' +
        '<h2 id="concepts-title"></h2><p id="concepts-lead"></p>' +
        '<div class="concept-grid" id="concepts-grid"></div>' +
      "</section>" +
      '<footer class="foot"><span id="footer-note"></span><span id="age-note"></span></footer>' +
    "</main>" +
    '<div class="bottom-bar"><div class="bottom-bar-in"><strong id="bar-summary"></strong><button type="button" class="bottom-open" id="bar-open-btn"></button></div></div>' +
    '<div class="sheet" id="cart-sheet" hidden>' +
      '<div class="sheet-backdrop" id="cart-backdrop"></div>' +
      '<section class="sheet-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">' +
        '<div class="sheet-head"><h2 id="drawer-title"></h2><button type="button" class="sheet-close" id="drawer-close" aria-label="Close">×</button></div>' +
        '<div class="sheet-body" id="drawer-body"></div>' +
      "</section>" +
    "</div>" +
    '<script type="application/json" nonce="' + nonce + '" id="demo-data">' + payload + "</script>" +
    '<script nonce="' + nonce + '">(' + clientApp.toString() + ")();</script>" +
    "</body></html>"
  );
}

export async function privateDemo(req, url) {
  if (!HOSTS.has(url.host) || url.protocol !== "https:" || !["GET", "HEAD"].includes(req.method)) {
    return new Response(null, { status: 404, headers: NOT_FOUND_HEADERS });
  }
  const token = /^\/private-testing\/([A-Za-z0-9_-]{32})\/?$/.exec(url.pathname)?.[1];
  if (!token) {
    return new Response(null, { status: 404, headers: NOT_FOUND_HEADERS });
  }
  const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)))]
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
  if (digest !== DEMO_DIGEST) {
    return new Response(null, { status: 404, headers: NOT_FOUND_HEADERS });
  }
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  const headers = {
    "Cache-Control": "no-store, no-transform",
    "Content-Type": "text/html; charset=utf-8",
    "X-Robots-Tag": ROBOTS,
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Permissions-Policy": "geolocation=(), camera=(), microphone=()",
    "Content-Security-Policy":
      "default-src 'none'; script-src 'nonce-" + nonce + "'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-ancestors 'none'; object-src 'none'; form-action 'none'; base-uri 'none'",
  };
  return new Response(req.method === "HEAD" ? null : renderDemoHtml(nonce), { status: 200, headers });
}
