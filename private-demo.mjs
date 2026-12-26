/* MISIÓN13 · Sanitized, unlisted mobile storefront & campaign preview demo.
 * Unlisted capability route only (SHA-256 digest checked); no login required.
 * Customer-facing demonstration only: cleared first-party catalog & imagery,
 * fixed UTC preview campaign timers, and in-memory simulated cart.
 * Orders, payments, forms and external checkout links are strictly disabled.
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
  events: [
    {
      id: "launch_drop",
      kind: "product",
      startUtc: "2026-12-27T18:41:00Z",
      endUtc: "2026-12-30T07:59:59Z",
      endLabel: { es: "Termina 30 dic · 07:59 UTC", en: "Ends Dec 30 · 07:59 UTC" },
      name: { es: "Estreno de tienda", en: "New Shop Launch" },
    },
    {
      id: "new_year_eve",
      kind: "order",
      startUtc: "2026-12-29T08:00:00Z",
      endUtc: "2027-01-02T07:59:59Z",
      endLabel: { es: "Termina 2 ene · 07:59 UTC", en: "Ends Jan 2 · 07:59 UTC" },
      name: { es: "Cuenta regresiva Año Nuevo", en: "New Year Countdown" },
    },
    {
      id: "fresh_start_2027",
      kind: "product",
      startUtc: "2027-01-02T08:00:00Z",
      endUtc: "2027-01-06T07:59:59Z",
      endLabel: { es: "Termina 6 ene · 07:59 UTC", en: "Ends Jan 6 · 07:59 UTC" },
      name: { es: "Inicio de Año 2027", en: "Fresh Start 2027" },
    },
  ],
  defaultPresetId: "overlap",
  presets: [
    { id: "overlap", utc: "2026-12-29T18:00:00Z", label: { es: "Simulado · 29 dic (2 Promos)", en: "Simulated · Dec 29 (2 Promos)" } },
    { id: "live", utc: null, label: { es: "Reloj real (hoy)", en: "Live Clock (Today)" } },
    { id: "launch", utc: "2026-12-28T18:00:00Z", label: { es: "Simulado · 28 dic Estreno", en: "Simulated · Dec 28 Launch" } },
    { id: "newyear", utc: "2026-12-31T18:00:00Z", label: { es: "Simulado · 31 dic Año Nuevo", en: "Simulated · Dec 31 New Year" } },
    { id: "fresh", utc: "2027-01-03T18:00:00Z", label: { es: "Simulado · 3 ene Inicio", en: "Simulated · Jan 3 Fresh Start" } },
    { id: "regular", utc: "2027-01-07T18:00:00Z", label: { es: "Simulado · 7 ene Regular", en: "Simulated · Jan 7 Regular" } },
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
      rates: {
        USD: { launch_drop: 15, new_year_eve: 11.77, fresh_start_2027: 6 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 10, new_year_eve: 2, fresh_start_2027: 5 },
      },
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
        es: "Si se compran por separado (3 Base 13 + 1 soporte)",
        en: "If purchased individually (3 Base 13 + 1 stand)",
      },
      basis: { USD: 84.96, MXN: 1696, EUR: 84.96, CLP: 81960, PEN: 302.6 },
      regular: { USD: 49.99, MXN: 929, EUR: 49.99, CLP: 47990, PEN: 189.9 },
      rates: {
        USD: { launch_drop: 12, new_year_eve: 9.1, fresh_start_2027: 6 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 9, new_year_eve: 5.5, fresh_start_2027: 5 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 11, new_year_eve: 5.4, fresh_start_2027: 6 },
      },
      variants: [
        {
          id: "trio-rgb",
          label: { es: "Rojo · Azul · Verde", en: "Red · Blue · Green" },
          images: ["/catalog/assets/prod-real-trio-rgb.jpg"],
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
        es: "Si se compran por separado (2 Base 13 + 1 soporte)",
        en: "If purchased individually (2 Base 13 + 1 stand)",
      },
      basis: { USD: 60.97, MXN: 1217, EUR: 60.97, CLP: 58970, PEN: 217.7 },
      regular: { USD: 39.99, MXN: 799, EUR: 39.99, CLP: 37990, PEN: 149.9 },
      rates: {
        USD: { launch_drop: 11, new_year_eve: 4.5, fresh_start_2027: 6 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 5, new_year_eve: 3.94, fresh_start_2027: 4 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 8, new_year_eve: 5.8, fresh_start_2027: 6 },
      },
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
        es: "Armadura jefe (~14–15 cm) · espadas y manos · envío gratis",
        en: "Boss armor (~14–15 cm) · blades & extra hands · free shipping",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      rates: {
        USD: { launch_drop: 7, new_year_eve: 5.2, fresh_start_2027: 5 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 4, new_year_eve: 3.06, fresh_start_2027: 3 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 7, new_year_eve: 4.5, fresh_start_2027: 5 },
      },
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
        es: "Armadura táctica (~14–15 cm) · bufanda y accesorios · envío gratis",
        en: "Tactical armor (~14–15 cm) · scarf & gear · free shipping",
      },
      regular: { USD: 38.99, MXN: 779, EUR: 37.99, CLP: 37490, PEN: 146.9 },
      rates: {
        USD: { launch_drop: 9, new_year_eve: 4.2, fresh_start_2027: 5 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 5, new_year_eve: 3.06, fresh_start_2027: 3.5 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 7, new_year_eve: 4.9, fresh_start_2027: 5 },
      },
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
        es: "Brazos arácnidos articulados (~14–15 cm) · envío gratis",
        en: "Articulated spider-limb rig (~14–15 cm) · free shipping",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      rates: {
        USD: { launch_drop: 7, new_year_eve: 5.2, fresh_start_2027: 5 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 4, new_year_eve: 3.06, fresh_start_2027: 3 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 7, new_year_eve: 4.5, fresh_start_2027: 5 },
      },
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
        es: "Blindaje translúcido coleccionable · 2 acabados · envío gratis",
        en: "Collectible translucent armor · 2 finishes · free shipping",
      },
      regular: { USD: 37.99, MXN: 749, EUR: 35.99, CLP: 36490, PEN: 142.9 },
      rates: {
        USD: { launch_drop: 7, new_year_eve: 5.2, fresh_start_2027: 5 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 4, new_year_eve: 3.06, fresh_start_2027: 3 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 7, new_year_eve: 4.5, fresh_start_2027: 5 },
      },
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
        es: "Si se compran por separado (1 Base 13 + 1 Jefe + 1 soporte)",
        en: "If purchased individually (1 Base 13 + 1 Boss + 1 stand)",
      },
      basis: { USD: 74.97, MXN: 1487, EUR: 72.97, CLP: 72470, PEN: 275.7 },
      regular: { USD: 54.99, MXN: 939, EUR: 54.99, CLP: 52990, PEN: 209.9 },
      rates: {
        USD: { launch_drop: 9, new_year_eve: 8.1, fresh_start_2027: 6 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 9, new_year_eve: 8.1, fresh_start_2027: 6 },
        CLP: { launch_drop: 4, new_year_eve: 3.5, fresh_start_2027: 3 },
        PEN: { launch_drop: 10, new_year_eve: 7.4, fresh_start_2027: 6 },
      },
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
      id: "pack-squad-6",
      category: "bundles",
      isPack: true,
      badge: { es: "COLECCIÓN COMPLETA · 6 FIGURAS", en: "FULL COLLECTION · 6 FIGURES" },
      title: { es: "Escuadrón de seis", en: "Six-Figure Squad" },
      subtitle: {
        es: "Los 6 colores Base 13 + 2 soportes · envío gratis incluido",
        en: "All 6 Base 13 colors + 2 stands · free shipping included",
      },
      basisLabel: {
        es: "Si se compran por separado (6 Base 13 + 2 soportes)",
        en: "If purchased individually (6 Base 13 + 2 stands)",
      },
      basis: { USD: 169.92, MXN: 3392, EUR: 169.92, CLP: 163920, PEN: 605.2 },
      regular: { USD: 94.99, MXN: 1799, EUR: 94.99, CLP: 89990, PEN: 359.9 },
      rates: {
        USD: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 12, new_year_eve: 7.9, fresh_start_2027: 7 },
        CLP: { launch_drop: 4, new_year_eve: 2.5, fresh_start_2027: 3 },
        PEN: { launch_drop: 10, new_year_eve: 7.4, fresh_start_2027: 6 },
      },
      variants: [
        {
          id: "squad-6",
          label: { es: "6 Colores + 2 Soportes", en: "6 Colors + 2 Stands" },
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
        es: "Si se compran por separado (3 Base 13 + 3 Jefes + 2 soportes)",
        en: "If purchased individually (3 Base 13 + 3 Bosses + 2 stands)",
      },
      basis: { USD: 211.92, MXN: 4202, EUR: 205.92, CLP: 204420, PEN: 779.2 },
      regular: { USD: 129.99, MXN: 2599, EUR: 129.99, CLP: 124990, PEN: 486.9 },
      rates: {
        USD: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
      },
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
      rates: {
        USD: { launch_drop: 9, new_year_eve: 7, fresh_start_2027: 5 },
        MXN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        EUR: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        CLP: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
        PEN: { launch_drop: 0, new_year_eve: 0, fresh_start_2027: 0 },
      },
      variants: [
        {
          id: "stand-13",
          label: { es: "Base articulada", en: "Articulated stand" },
          images: ["/catalog/assets/prod-real-stand13-hero.jpg"],
        },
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
      id: "chivalry-knight",
      tag: { es: "CONCEPTO · CABALLERO", en: "CONCEPT · KNIGHT" },
      title: { es: "Caballero Blindado", en: "Armored Chivalry Knight" },
      blurb: {
        es: "Armadura oscura metálica con 3 cascos, escudo y doble espada.",
        en: "Dark metallic armor with 3 swappable helmets, shield & dual blades.",
      },
      image: "/catalog/assets/upcoming/up-688-j2-knight.jpg",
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
      id: "undead-knight",
      tag: { es: "CONCEPTO · JEFE 2 EN 1", en: "CONCEPT · 2-IN-1 BOSS" },
      title: { es: "Caballero No-Muerto", en: "Undead Knight (2-in-1)" },
      blurb: {
        es: "Esqueleto articulado con armadura dorada desmontable y escudo.",
        en: "Articulated skeleton with removable weathered gold armor and shield.",
      },
      image: "/catalog/assets/upcoming/up-688-ak2-undead.jpg",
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
  const qs = new URLSearchParams(location.search);
  const startLive = qs.get("clock") === "live";
  const initialPreset = startLive
    ? DATA.presets.find(p => p.id === "live")
    : (DATA.presets.find(p => p.id === (DATA.defaultPresetId || "overlap")) || DATA.presets[0]);
  const state = {
    lang: qs.get("lang") === "en" ? "en" : "es",
    currency: DATA.markets[qs.get("currency")] ? qs.get("currency") : "USD",
    theme: "dark",
    category: "all",
    presetId: initialPreset.id,
    simAnchorUtc: initialPreset.utc ? Date.parse(initialPreset.utc) : null,
    simStartReal: Date.now(),
    selectedVariant: new Map(),
    cart: new Map(),
    wishlist: new Set(),
    drawerOpen: false,
    checkoutStep: "cart",
    payLabel: "card",
    lastOrder: null,
  };
  for (const p of DATA.products) state.selectedVariant.set(p.id, p.variants[0].id);

  const COPY = {
    es: {
      bannerSim: "VISTA PREVIA SIMULADA · FECHA FIJA 29 DIC 2026 · NO ES OFERTA VIGENTE · SIN PEDIDOS REALES",
      bannerLive: "VISTA PREVIA NO LISTADA · RELOJ REAL UTC · SIN PEDIDOS REALES",
      eyebrowSim: "DEMO SANDBOX · SIMULACIÓN DE CAMPAÑA (NO VIGENTE HOY)",
      eyebrowLive: "DEMO SANDBOX · RELOJ REAL UTC (SIN OFERTA ACTIVA AÚN)",
      heroTitle: "Figuras originales MISIÓN13",
      heroLeadSim: "Mostrando el cruce simulado de campañas del 29 dic 2026 (fechas fijas UTC). Cambia a Reloj real cuando quieras.",
      heroLeadLive: "Reloj real UTC sin reinicio al recargar. Explora el catálogo original y el checkout sandbox sin cobro.",
      launchIn: "Lanzamiento en",
      launchReached: "Hora de lanzamiento alcanzada · vista previa",
      activeNow: "Campañas simuladas activas",
      activeLiveNow: "Campaña activa",
      calendarTitle: "Reloj y fechas fijas",
      calendarLive: "Reloj real UTC · hoy",
      calendarSim: "Simulación · 29 dic (no es oferta vigente)",
      calendarSimOther: "Fecha simulada en curso (no vigente)",
      toggleToLive: "Cambiar a Reloj real",
      toggleToSim: "Ver 29 dic (2 Promos)",
      tabs: { all: "Todo", bundles: "Packs", core: "Base 13", bosses: "Jefes", accessories: "Soporte", concepts: "Conceptos" },
      freeShip: "Envío gratis",
      stdShip: "+ envío",
      regularNote: "Precio regular · sin campaña activa en esta fecha",
      endsIn: "Termina en",
      totalDiscount: "Descuento total",
      totalCompounded: "Ahorro real compuesto (Producto + Pedido)",
      youSave: "Ahorras",
      kindLabels: { product: "PRODUCTO", order: "PEDIDO" },
      addToCart: "Agregar al carrito demo",
      addedInCart: "En carrito",
      conceptsTitle: "Próximos conceptos originales (En desarrollo)",
      conceptsLead: "Diseños conceptuales en evaluación. Solo se guarda tu interés localmente en esta pestaña.",
      conceptBadge: "EN DESARROLLO · NO DISPONIBLE",
      saveInterest: "Me interesa",
      savedInterest: "Guardado en esta pestaña",
      cartTitle: "Carrito simulado",
      cartEmpty: "Tu carrito de demostración está vacío. Agrega cualquier figura o pack para probar los descuentos y el envío gratis.",
      cartSub: "Subtotal regular",
      cartProdDisc: "Descuento de producto",
      cartOrderDisc: "Descuento de pedido",
      cartShip: "Envío estándar estimado",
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
      sbReceiptMsg: "Se completó el flujo de prueba de extremo a extremo sin enviar datos ni cobrar ningún pago. El lanzamiento público y el checkout real siguen cerrados.",
      sbOrderRef: "Referencia sandbox",
      sbCharged: "Cargo real efectuado",
      sbDoneBtn: "Volver al catálogo demo",
      barEmpty: "Carrito demo vacío",
      barItems: "{n} en carrito demo",
      viewCart: "Ver carrito",
      footerNote: "MISIÓN13 · Vista previa privada no indexada (noindex). Solo demostración visual de figuras originales y calendario de ofertas; sin pagos ni pedidos reales.",
      ageNote: "Coleccionables articulados · recomendados para mayores de 14 años.",
    },
    en: {
      bannerSim: "SIMULATED PREVIEW · FIXED DATE DEC 29, 2026 · NOT A LIVE CURRENT SALE · NO REAL ORDERS",
      bannerLive: "UNLISTED PREVIEW · LIVE UTC CLOCK · NO REAL ORDERS",
      eyebrowSim: "SANDBOX DEMO · SIMULATED CAMPAIGN PREVIEW (NOT LIVE TODAY)",
      eyebrowLive: "SANDBOX DEMO · LIVE UTC CLOCK (NO LIVE PROMO YET)",
      heroTitle: "Original MISIÓN13 figures",
      heroLeadSim: "Previewing the fixed-date Dec 29, 2026 overlapping campaign window. Switch to Live Clock anytime.",
      heroLeadLive: "Actual live UTC clock (never resets on reload). Browse original figures and zero-payment sandbox checkout.",
      launchIn: "Launch in",
      launchReached: "Public launch time reached · preview",
      activeNow: "Simulated campaigns active",
      activeLiveNow: "Active campaign",
      calendarTitle: "Clock & fixed schedule",
      calendarLive: "Live UTC clock · today",
      calendarSim: "Simulated · Dec 29 (not a live sale)",
      calendarSimOther: "Simulated date active (not live)",
      toggleToLive: "Switch to Live Clock",
      toggleToSim: "View Dec 29 (2 Promos)",
      tabs: { all: "All", bundles: "Packs", core: "Base 13", bosses: "Bosses", accessories: "Stand", concepts: "Concepts" },
      freeShip: "Free shipping",
      stdShip: "+ shipping",
      regularNote: "Regular price · no campaign active on this date",
      endsIn: "Ends in",
      totalDiscount: "Total discount",
      totalCompounded: "True compounded savings (Product then Order)",
      youSave: "You save",
      kindLabels: { product: "PRODUCT", order: "ORDER" },
      addToCart: "Add to demo cart",
      addedInCart: "In cart",
      conceptsTitle: "Upcoming original concepts (In development)",
      conceptsLead: "Concept previews in development. Tapping interest stays only in this browser tab.",
      conceptBadge: "IN DEVELOPMENT · NOT FOR SALE",
      saveInterest: "Save interest",
      savedInterest: "Saved in this tab",
      cartTitle: "Simulated cart",
      cartEmpty: "Your demo cart is empty. Add any figure or pack to test stacked campaign timers and free-shipping thresholds.",
      cartSub: "Regular subtotal",
      cartProdDisc: "Product discount",
      cartOrderDisc: "Order discount",
      cartShip: "Estimated standard shipping",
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
      sbReceiptMsg: "End-to-end sandbox checkout flow verified with zero data transmitted and zero payment charged. Public launch and live checkout remain locked.",
      sbOrderRef: "Sandbox reference",
      sbCharged: "Actual amount charged",
      sbDoneBtn: "Return to demo catalog",
      barEmpty: "Demo cart empty",
      barItems: "{n} in demo cart",
      viewCart: "Open cart",
      footerNote: "MISIÓN13 · Unlisted noindex preview. Visual demonstration of original figures and offer calendar only; real checkout and payments are disabled.",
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
    return (neg ? "-" : "") + m.symbol + parts.join(".");
  }

  function fmtPct(val) {
    const r = Math.round(val * 100) / 100;
    return String(r).replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "") + "%";
  }

  function fmtEffPct(val) {
    const r = Math.round(val * 10) / 10;
    return (Number.isInteger(r) ? String(r) : r.toFixed(1)) + "%";
  }

  function fmtCountdown(ms, allowDays) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const pad = n => String(n).padStart(2, "0");
    if (allowDays && sec >= 86400) {
      const d = Math.floor(sec / 86400);
      const h = Math.floor((sec % 86400) / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      return d + "d " + pad(h) + ":" + pad(m) + ":" + pad(s);
    }
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return pad(h) + ":" + pad(m) + ":" + pad(s);
  }

  function activeEvents(ms) {
    return DATA.events.filter(ev => ms >= Date.parse(ev.startUtc) && ms <= Date.parse(ev.endUtc));
  }

  function priceProduct(prod, cur, ms) {
    const m = DATA.markets[cur];
    const regular = prod.regular[cur];
    const rates = prod.rates[cur] || {};
    const live = activeEvents(ms);
    let running = regular;
    const steps = [];
    // Apply product discounts first, then order discounts sequentially (Shopify Product -> Order rule)
    const ordered = [
      ...live.filter(e => e.kind === "product"),
      ...live.filter(e => e.kind === "order"),
    ];
    for (const ev of ordered) {
      const pct = Number(rates[ev.id] || 0);
      if (pct <= 0) continue;
      const next = roundMarket(running * (1 - pct / 100), m.dec);
      const saved = roundMarket(running - next, m.dec);
      if (saved <= 0) continue;
      steps.push({ ev, pct, saved, after: next, remainingMs: Math.max(0, Date.parse(ev.endUtc) - ms) });
      running = next;
    }
    const totalSaved = roundMarket(regular - running, m.dec);
    const effPct = regular > 0 ? (totalSaved / regular) * 100 : 0;
    const shipsFree = prod.isPack || running >= m.threshold;
    return { regular, finalPrice: running, steps, totalSaved, effPct, shipsFree };
  }

  function computeCart(ms) {
    const m = mkt();
    const lines = [];
    let regularSub = 0;
    let prodDisc = 0;
    let orderDisc = 0;
    let netSub = 0;
    let qtyTotal = 0;
    let hasPack = false;

    for (const [key, qty] of state.cart) {
      if (qty <= 0) continue;
      const [prodId, varId] = key.split("::");
      const prod = DATA.products.find(p => p.id === prodId);
      if (!prod) continue;
      const variant = prod.variants.find(v => v.id === varId) || prod.variants[0];
      const p = priceProduct(prod, state.currency, ms);
      if (prod.isPack) hasPack = true;
      const lineReg = roundMarket(p.regular * qty, m.dec);
      let lineRun = lineReg;
      let lineProdOff = 0;
      let lineOrderOff = 0;
      for (const s of p.steps) {
        const next = roundMarket(lineRun * (1 - s.pct / 100), m.dec);
        const off = roundMarket(lineRun - next, m.dec);
        if (s.ev.kind === "product") lineProdOff = roundMarket(lineProdOff + off, m.dec);
        else lineOrderOff = roundMarket(lineOrderOff + off, m.dec);
        lineRun = next;
      }
      regularSub = roundMarket(regularSub + lineReg, m.dec);
      prodDisc = roundMarket(prodDisc + lineProdOff, m.dec);
      orderDisc = roundMarket(orderDisc + lineOrderOff, m.dec);
      netSub = roundMarket(netSub + lineRun, m.dec);
      qtyTotal += qty;
      lines.push({ key, prod, variant, qty, unitFinal: p.finalPrice, unitReg: p.regular, lineFinal: lineRun, lineReg });
    }

    const totalSaved = roundMarket(regularSub - netSub, m.dec);
    const effPct = regularSub > 0 ? (totalSaved / regularSub) * 100 : 0;
    const freeShip = qtyTotal === 0 || hasPack || netSub >= m.threshold;
    const shipping = qtyTotal === 0 || freeShip ? 0 : m.fee;
    const toFree = freeShip ? 0 : roundMarket(Math.max(0, m.threshold - netSub), m.dec);
    const grandTotal = roundMarket(netSub + shipping, m.dec);
    return { lines, qtyTotal, regularSub, prodDisc, orderDisc, totalSaved, effPct, netSub, freeShip, shipping, toFree, grandTotal };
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

  function renderHeroClock(ms) {
    const copy = t();
    const isSim = state.simAnchorUtc !== null;
    const labelEl = document.getElementById("hero-clock-label");
    const digitsEl = document.getElementById("hero-clock-digits");
    const statusEl = document.getElementById("hero-clock-status");
    const active = activeEvents(ms);
    if (ms < LAUNCH_MS) {
      labelEl.textContent = copy.launchIn;
      digitsEl.textContent = fmtCountdown(LAUNCH_MS - ms, false);
      digitsEl.hidden = false;
      statusEl.textContent = state.lang === "es"
        ? "Objetivo fijo: 27 dic 2026 · 10:41 AM PT (18:41 UTC)"
        : "Fixed target: Dec 27, 2026 · 10:41 AM PT (18:41 UTC)";
    } else if (active.length) {
      labelEl.textContent = isSim ? copy.activeNow : copy.activeLiveNow;
      const soonest = Math.min(...active.map(e => Date.parse(e.endUtc) - ms));
      digitsEl.textContent = fmtCountdown(soonest, true);
      digitsEl.hidden = false;
      statusEl.textContent = active.map(e => e.name[state.lang]).join(" + ");
    } else {
      labelEl.textContent = copy.launchReached;
      digitsEl.textContent = "";
      digitsEl.hidden = true;
      statusEl.textContent = state.lang === "es"
        ? "Precios regulares vigentes · sin campañas activas"
        : "Regular pricing active · no active campaign window";
    }
  }

  function renderCalendar() {
    const copy = t();
    document.getElementById("cal-title").textContent = copy.calendarTitle;
    const badge = document.getElementById("cal-status");
    const resetBtn = document.getElementById("cal-reset");
    if (state.simAnchorUtc === null) {
      badge.textContent = copy.calendarLive;
      badge.className = "cal-pill is-live";
      resetBtn.textContent = copy.toggleToSim;
      resetBtn.hidden = false;
    } else {
      badge.textContent = state.presetId === "overlap" ? copy.calendarSim : copy.calendarSimOther;
      badge.className = "cal-pill is-sim";
      resetBtn.textContent = copy.toggleToLive;
      resetBtn.hidden = false;
    }
    const strip = document.getElementById("cal-presets");
    strip.innerHTML = DATA.presets.map(p =>
      '<button type="button" class="preset-btn' + (state.presetId === p.id ? " is-active" : "") + '" data-preset="' + esc(p.id) + '">' + esc(p.label[state.lang]) + "</button>"
    ).join("");
  }

  function renderTabs() {
    const tabs = t().tabs;
    const keys = ["all", "bundles", "core", "bosses", "accessories", "concepts"];
    document.getElementById("cat-tabs").innerHTML = keys.map(k =>
      '<button type="button" class="tab-btn' + (state.category === k ? " is-active" : "") + '" data-cat="' + k + '">' + esc(tabs[k]) + "</button>"
    ).join("");
  }

  function renderProducts(ms) {
    const copy = t();
    const m = mkt();
    const grid = document.getElementById("product-grid");
    const conceptsSec = document.getElementById("concepts-section");
    const showProducts = state.category !== "concepts";
    grid.hidden = !showProducts;
    conceptsSec.hidden = state.category !== "all" && state.category !== "concepts";

    if (showProducts) {
      const list = DATA.products.filter(p => state.category === "all" || p.category === state.category);
      grid.innerHTML = list.map(prod => {
        const varId = state.selectedVariant.get(prod.id) || prod.variants[0].id;
        const variant = prod.variants.find(v => v.id === varId) || prod.variants[0];
        const priced = priceProduct(prod, state.currency, ms);
        const key = prod.id + "::" + variant.id;
        const inCart = state.cart.get(key) || 0;

        const shipChip = priced.shipsFree
          ? '<span class="ship-chip is-free">' + esc(copy.freeShip) + "</span>"
          : '<span class="ship-chip">' + esc(copy.stdShip + " " + fmtMoney(m.fee)) + "</span>";

        const basisHtml = prod.basis
          ? '<div class="basis-row"><span>' + esc(prod.basisLabel[state.lang]) + '</span><strong>' + esc(fmtMoney(prod.basis[state.currency])) + "</strong></div>"
          : "";

        const variantsHtml = prod.variants.length > 1
          ? '<div class="variant-row">' + prod.variants.map(v => {
              const sw = v.swatch ? '<span class="swatch" style="background:' + esc(v.swatch) + '"></span>' : "";
              return '<button type="button" class="var-chip' + (v.id === variant.id ? " is-active" : "") + '" data-prod="' + esc(prod.id) + '" data-var="' + esc(v.id) + '">' + sw + esc(v.label[state.lang]) + "</button>";
            }).join("") + "</div>"
          : "";

        let promosHtml = "";
        if (priced.steps.length > 0) {
          promosHtml = '<div class="promo-stack">' + priced.steps.map(s =>
            '<div class="promo-row" data-end-utc="' + esc(s.ev.endUtc) + '">' +
              '<div class="promo-left">' +
                '<div class="promo-name">' + esc(s.ev.name[state.lang]) +
                  ' <span class="kind-pill">' + esc(copy.kindLabels[s.ev.kind]) + "</span>" +
                  ' <span class="pct-pill">-' + esc(fmtPct(s.pct)) + "</span>" +
                "</div>" +
                '<div class="promo-math">' + esc(fmtMoney(-s.saved) + " → " + fmtMoney(s.after)) + "</div>" +
              "</div>" +
              '<div class="promo-right">' +
                '<span class="ends-lbl">' + esc(s.ev.endLabel ? s.ev.endLabel[state.lang] : copy.endsIn) + "</span>" +
                '<strong class="promo-timer" data-timer-end="' + esc(s.ev.endUtc) + '">' + esc(fmtCountdown(s.remainingMs, true)) + "</strong>" +
              "</div>" +
            "</div>"
          ).join("");
          if (priced.steps.length >= 2) {
            promosHtml +=
              '<div class="total-disc-row">' +
                '<div><strong>' + esc(copy.totalDiscount) + '</strong><span>' + esc(copy.totalCompounded) + "</span></div>" +
                '<div class="total-disc-val"><strong>-' + esc(fmtEffPct(priced.effPct)) + "</strong><span>" + esc(copy.youSave + " " + fmtMoney(priced.totalSaved)) + "</span></div>" +
              "</div>";
          }
          promosHtml += "</div>";
        } else {
          promosHtml = '<div class="reg-only-note">' + esc(copy.regularNote) + "</div>";
        }

        const btnLabel = inCart > 0
          ? copy.addedInCart + " (" + inCart + ") · +1"
          : copy.addToCart;

        const effBadge = priced.totalSaved > 0
          ? '<span class="save-badge">-' + esc(fmtEffPct(priced.effPct)) + "</span>"
          : "";

        return (
          '<article class="card">' +
            '<div class="card-media">' +
              renderMedia(variant.images, prod.title[state.lang]) +
              '<span class="card-badge">' + esc(prod.badge[state.lang]) + "</span>" +
            "</div>" +
            '<div class="card-body">' +
              '<h3>' + esc(prod.title[state.lang]) + "</h3>" +
              '<p class="card-sub">' + esc(prod.subtitle[state.lang]) + "</p>" +
              variantsHtml +
              '<div class="price-box' + (priced.steps.length > 0 ? " has-promo" : "") + '">' +
                '<div class="price-top">' +
                  '<div class="price-nums">' +
                    '<strong class="price-now">' + esc(fmtMoney(priced.finalPrice)) + "</strong>" +
                    (priced.totalSaved > 0 ? '<span class="price-was">' + esc(fmtMoney(priced.regular)) + "</span>" : "") +
                    effBadge +
                  "</div>" +
                  shipChip +
                "</div>" +
                basisHtml +
                promosHtml +
              "</div>" +
              '<button type="button" class="add-btn' + (inCart > 0 ? " is-added" : "") + '" data-add="' + esc(key) + '">' + esc(btnLabel) + "</button>" +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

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
          '<div class="sum-row"><span>' + esc(copy.sbDestLbl) + '</span><strong>' + esc(ord.country) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.sbShipLbl) + '</span><strong>' + esc(ord.eta) + "</strong></div>" +
          '<div class="sum-row"><span>' + esc(copy.cartTotal) + '</span><strong>' + esc(ord.totalFmt) + "</strong></div>" +
          '<div class="sum-row is-disc"><span>' + esc(copy.sbCharged) + '</span><strong>' + esc(fmtMoney(0, ord.currency)) + "</strong></div>" +
        "</div>" +
        '<div class="cart-lines">' + ord.items.map(it =>
          '<div class="cart-line"><img src="' + esc(it.img) + '" alt="' + esc(it.title) + '"><div class="cart-line-info"><strong>' + esc(it.title) + ' × ' + it.qty + '</strong><span>' + esc(it.variant + " · " + it.lineFmt) + "</span></div></div>"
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
    if (cart.prodDisc > 0) {
      summaryRows.push('<div class="sum-row is-disc"><span>' + esc(copy.cartProdDisc) + '</span><strong>' + esc(fmtMoney(-cart.prodDisc)) + "</strong></div>");
    }
    if (cart.orderDisc > 0) {
      summaryRows.push('<div class="sum-row is-disc"><span>' + esc(copy.cartOrderDisc) + '</span><strong>' + esc(fmtMoney(-cart.orderDisc)) + "</strong></div>");
    }
    if (cart.totalSaved > 0 && cart.prodDisc > 0 && cart.orderDisc > 0) {
      summaryRows.push('<div class="sum-row is-total-disc"><span>' + esc(copy.totalDiscount) + '</span><strong>-' + esc(fmtEffPct(cart.effPct)) + " (" + esc(fmtMoney(-cart.totalSaved)) + ")</strong></div>");
    }
    summaryRows.push('<div class="sum-row"><span>' + esc(copy.cartShip) + '</span><strong>' + esc(cart.shipping === 0 ? copy.cartFree : fmtMoney(cart.shipping)) + "</strong></div>");
    summaryRows.push('<div class="sum-row is-grand"><span>' + esc(copy.cartTotal) + '</span><strong>' + esc(fmtMoney(cart.grandTotal)) + "</strong></div>");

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
          '<div class="sum-row"><span>' + esc(copy.sbShipName + " · " + m.eta[state.lang]) + '</span><strong>' + esc(cart.shipping === 0 ? copy.cartFree : fmtMoney(cart.shipping)) + "</strong></div>" +
        "</div>" +
        digesaWarn +
        '<div class="sb-card">' +
          '<span class="sb-k">' + esc(copy.sbPayLbl) + "</span>" +
          '<div class="pay-row">' + payHtml + "</div>" +
        "</div>" +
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
          '<span>' + esc(l.variant.label[state.lang]) + " · " + esc(fmtMoney(l.unitFinal)) + "</span>" +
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
    const bannerEl = document.getElementById("top-banner");
    bannerEl.textContent = isSim ? copy.bannerSim : copy.bannerLive;
    bannerEl.className = "top-banner" + (isSim ? " is-sim" : "");
    document.getElementById("hero-eyebrow").textContent = isSim ? copy.eyebrowSim : copy.eyebrowLive;
    document.getElementById("hero-title").textContent = copy.heroTitle;
    document.getElementById("hero-lead").textContent = isSim ? copy.heroLeadSim : copy.heroLeadLive;
    document.getElementById("footer-note").textContent = copy.footerNote;
    document.getElementById("age-note").textContent = copy.ageNote;
    document.getElementById("lang-btn").textContent = state.lang === "es" ? "EN" : "ES";
    document.getElementById("theme-btn").textContent = state.theme === "dark" ? "☀" : "☾";
    document.getElementById("cur-select").value = state.currency;
    lastWindowSig = (ms < LAUNCH_MS ? "pre:" : "post:") + activeEvents(ms).map(e => e.id).join(",");
    renderHeroClock(ms);
    renderCalendar();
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
    renderHeroClock(ms);
    document.querySelectorAll("[data-timer-end]").forEach(el => {
      const endMs = Date.parse(el.dataset.timerEnd);
      el.textContent = fmtCountdown(Math.max(0, endMs - ms), true);
    });
  }

  document.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    if (btn.id === "lang-btn") { state.lang = state.lang === "es" ? "en" : "es"; renderAll(); return; }
    if (btn.id === "theme-btn") { state.theme = state.theme === "dark" ? "light" : "dark"; renderAll(); return; }
    if (btn.id === "cal-reset") {
      if (state.simAnchorUtc === null) {
        const ov = DATA.presets.find(x => x.id === "overlap");
        state.presetId = "overlap";
        state.simAnchorUtc = Date.parse(ov.utc);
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
      state.lastOrder = {
        ref: code,
        currency: state.currency,
        country: m.country[state.lang],
        eta: m.eta[state.lang],
        totalFmt: fmtMoney(snap.grandTotal),
        items: snap.lines.map(l => ({
          img: l.variant.images[0],
          title: l.prod.title[state.lang],
          variant: l.variant.label[state.lang],
          qty: l.qty,
          lineFmt: fmtMoney(l.lineFinal),
        })),
      };
      state.cart.clear();
      state.checkoutStep = "receipt";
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

  document.getElementById("cart-backdrop").addEventListener("click", () => {
    state.drawerOpen = false;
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
  --bg:#0b0d12;--surface:#13161f;--surface-2:#1a1e2a;--border:rgba(255,255,255,.09);--border-hi:rgba(255,255,255,.18);
  --text:#f5f6fa;--muted:#9aa3b5;--red:#e11d28;--red-hi:#ff3b47;--red-bg:rgba(225,29,40,.14);--red-bd:rgba(225,29,40,.42);
  --green:#22c55e;--green-bg:rgba(34,197,94,.14);--green-bd:rgba(34,197,94,.36);--shadow:0 12px 32px rgba(0,0,0,.45);
}
[data-theme="light"]{
  --bg:#f6f7f9;--surface:#ffffff;--surface-2:#f0f2f6;--border:rgba(15,23,42,.10);--border-hi:rgba(15,23,42,.20);
  --text:#111318;--muted:#556070;--red:#c81420;--red-hi:#d91b27;--red-bg:rgba(200,20,32,.08);--red-bd:rgba(200,20,32,.30);
  --green:#15803d;--green-bg:rgba(21,128,61,.10);--green-bd:rgba(21,128,61,.30);--shadow:0 10px 26px rgba(15,23,42,.10);
}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--bg);color:var(--text);font-family:'Inter',system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
body{padding-bottom:84px}
body.sheet-open{overflow:hidden}
.top-banner{background:var(--red);color:#fff;font-size:11px;font-weight:700;letter-spacing:.08em;text-align:center;padding:7px 12px;line-height:1.35}
.hdr{position:sticky;top:0;z-index:30;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}
.hdr-in{max-width:1040px;margin:auto;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px}
.brand{display:flex;align-items:center;gap:8px;min-width:0}
.brand img{height:24px;width:auto;display:block;background:#0b0d12;padding:3px 6px;border-radius:6px}
.brand span{font-family:'Chakra Petch',sans-serif;font-weight:700;font-size:15px;letter-spacing:.04em;white-space:nowrap}
.hdr-ctl{display:flex;align-items:center;gap:6px}
.ctl-btn,.cur-sel{min-height:38px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font:600 12px 'Inter',sans-serif;padding:0 10px;cursor:pointer}
.cur-sel{padding-right:6px}
.cart-pill{display:inline-flex;align-items:center;gap:6px;background:var(--red);border-color:var(--red);color:#fff;font-weight:700}
.cart-pill strong{background:rgba(0,0,0,.28);padding:2px 7px;border-radius:999px;font-size:12px}
.wrap{max-width:1040px;margin:auto;padding:12px 14px 28px}
.hero{background:linear-gradient(155deg,var(--surface) 0%,var(--surface-2) 100%);border:1px solid var(--border);border-radius:16px;padding:14px;box-shadow:var(--shadow)}
.eyebrow{display:inline-block;font-size:10px;font-weight:700;letter-spacing:.09em;color:var(--red-hi);margin-bottom:4px}
.hero h1{margin:0 0 4px;font-family:'Chakra Petch',sans-serif;font-size:clamp(20px,5.4vw,30px);line-height:1.1}
.hero p{margin:0 0 10px;color:var(--muted);font-size:12.5px;line-height:1.4;max-width:60ch}
.hero-clock{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px;border-radius:12px;background:var(--red-bg);border:1px solid var(--red-bd)}
.hero-clock-lbl{font-size:10px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--red-hi);display:block}
.hero-clock-sub{font-size:11px;color:var(--muted);display:block;margin-top:1px}
.hero-clock-digits{font-family:'Chakra Petch',monospace;font-size:21px;font-weight:700;letter-spacing:.05em;font-variant-numeric:tabular-nums;color:var(--text)}
.cal-box{margin-top:10px;padding:10px 12px;border-radius:14px;background:var(--surface);border:1px solid var(--border)}
.cal-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin-bottom:8px}
.cal-head strong{font-size:12px;letter-spacing:.02em}
.cal-pill{font-size:10.5px;font-weight:700;padding:3px 8px;border-radius:999px;border:1px solid var(--border)}
.cal-pill.is-live{color:var(--green);background:var(--green-bg);border-color:var(--green-bd)}
.cal-pill.is-sim{color:var(--red-hi);background:var(--red-bg);border-color:var(--red-bd)}
.cal-reset{border:1px solid var(--red-bd);background:var(--red-bg);color:var(--text);font:700 11px 'Inter',sans-serif;padding:5px 10px;border-radius:999px;cursor:pointer}
.presets{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none}
.presets::-webkit-scrollbar{display:none}
.preset-btn,.tab-btn{flex:0 0 auto;min-height:34px;padding:0 11px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--muted);font:600 11.5px 'Inter',sans-serif;cursor:pointer;white-space:nowrap}
.preset-btn.is-active,.tab-btn.is-active{background:var(--red);border-color:var(--red);color:#fff}
.tabs{display:flex;gap:6px;overflow-x:auto;margin:12px 0 12px;padding-bottom:2px;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
.card{background:var(--surface);border:1px solid var(--border);border-radius:18px;overflow:hidden;display:flex;flex-direction:column;box-shadow:var(--shadow)}
.card-media{position:relative;aspect-ratio:4/3;background:#0f1219;overflow:hidden}
.media-single,.media-single img{width:100%;height:100%;object-fit:cover;display:block}
.media-mosaic{width:100%;height:100%;display:grid;gap:2px;background:#0b0d12}
.mosaic-3{grid-template-columns:repeat(3,1fr)}
.mosaic-6{grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr)}
.media-mosaic img{width:100%;height:100%;object-fit:cover;display:block}
.card-badge{position:absolute;top:10px;left:10px;background:rgba(11,13,18,.84);color:#fff;border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(6px);font-size:10px;font-weight:700;letter-spacing:.08em;padding:4px 8px;border-radius:999px}
.card-body{padding:14px;display:flex;flex-direction:column;gap:10px;flex:1}
.card-body h3{margin:0;font-family:'Chakra Petch',sans-serif;font-size:18px;line-height:1.2}
.card-sub{margin:0;font-size:13px;color:var(--muted);line-height:1.4}
.variant-row{display:flex;flex-wrap:wrap;gap:6px}
.var-chip{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:4px 10px;border-radius:999px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:600 12px 'Inter',sans-serif;cursor:pointer}
.var-chip.is-active{border-color:var(--red);background:var(--red-bg);color:var(--text)}
.swatch{width:11px;height:11px;border-radius:50%;border:1px solid rgba(255,255,255,.35);display:inline-block}
.price-box{background:var(--surface-2);border:1px solid var(--border);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:8px;margin-top:auto}
.price-box.has-promo{border-color:var(--red-bd);background:linear-gradient(180deg,color-mix(in srgb,var(--red) 7%,var(--surface-2)) 0%,var(--surface-2) 100%)}
.price-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.price-nums{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.price-now{font-family:'Chakra Petch',sans-serif;font-size:29px;font-weight:700;line-height:1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--text)}
.price-was{font-size:15px;font-weight:600;color:var(--muted);text-decoration:line-through;text-decoration-thickness:2px;font-variant-numeric:tabular-nums}
.save-badge{font-size:11px;font-weight:800;padding:3px 7px;border-radius:7px;background:var(--red);color:#fff;letter-spacing:.03em;align-self:center}
.ship-chip{font-size:11px;font-weight:700;padding:4px 8px;border-radius:999px;border:1px solid var(--border-hi);color:var(--muted);white-space:nowrap}
.ship-chip.is-free{color:var(--green);background:var(--green-bg);border-color:var(--green-bd)}
.basis-row{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:var(--muted);border-top:1px dashed var(--border);padding-top:7px}
.basis-row strong{color:var(--text);white-space:nowrap}
.promo-stack{display:flex;flex-direction:column;gap:6px}
.promo-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:10px;background:var(--surface);border:1px solid var(--border)}
.promo-name{font-size:12px;font-weight:700;display:flex;flex-wrap:wrap;align-items:center;gap:5px}
.kind-pill{font-size:9px;letter-spacing:.08em;padding:2px 5px;border-radius:5px;background:var(--surface-2);border:1px solid var(--border-hi);color:var(--muted)}
.pct-pill{font-size:10px;font-weight:700;padding:2px 6px;border-radius:999px;background:var(--red);color:#fff}
.promo-math{font-size:11px;color:var(--muted);margin-top:2px;font-variant-numeric:tabular-nums}
.promo-right{text-align:right;flex-shrink:0}
.ends-lbl{display:block;font-size:9px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
.promo-timer{font-family:'Chakra Petch',monospace;font-size:13px;color:var(--red-hi);font-variant-numeric:tabular-nums}
.total-disc-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border-radius:10px;background:var(--red-bg);border:1px solid var(--red-bd)}
.total-disc-row strong{display:block;font-size:12px}
.total-disc-row span{display:block;font-size:10px;color:var(--muted)}
.total-disc-val{text-align:right;flex-shrink:0}
.total-disc-val strong{color:var(--red-hi);font-size:15px}
.reg-only-note{font-size:11px;color:var(--muted)}
.add-btn{width:100%;min-height:44px;border-radius:12px;border:none;background:var(--red);color:#fff;font:700 14px 'Inter',sans-serif;cursor:pointer}
.add-btn.is-added{background:var(--surface-2);color:var(--text);border:1px solid var(--red-bd)}
.concepts{margin-top:28px;padding-top:20px;border-top:1px solid var(--border)}
.concepts h2{margin:0 0 6px;font-family:'Chakra Petch',sans-serif;font-size:20px}
.concepts > p{margin:0 0 14px;color:var(--muted);font-size:13px}
.concept-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr));gap:12px}
.concept-card{background:var(--surface);border:1px solid var(--border);border-radius:15px;overflow:hidden;display:flex;flex-direction:column}
.concept-media{position:relative;aspect-ratio:4/3;background:#0f1219}
.concept-media img{width:100%;height:100%;object-fit:cover;display:block}
.concept-tag{position:absolute;top:8px;left:8px;background:rgba(11,13,18,.84);color:#fff;font-size:9px;font-weight:700;letter-spacing:.08em;padding:3px 7px;border-radius:999px}
.concept-body{padding:12px;display:flex;flex-direction:column;gap:6px;flex:1}
.concept-status{font-size:10px;font-weight:700;letter-spacing:.07em;color:var(--red-hi)}
.concept-body h4{margin:0;font-size:15px;font-family:'Chakra Petch',sans-serif}
.concept-body p{margin:0;font-size:12px;color:var(--muted);line-height:1.4;flex:1}
.wish-btn{margin-top:6px;min-height:38px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font:600 12px 'Inter',sans-serif;cursor:pointer}
.wish-btn.is-saved{border-color:var(--red-bd);background:var(--red-bg);color:var(--red-hi)}
.foot{margin-top:28px;padding-top:16px;border-top:1px solid var(--border);color:var(--muted);font-size:12px;line-height:1.5;display:flex;flex-direction:column;gap:4px}
.bottom-bar{position:fixed;left:0;right:0;bottom:0;z-index:35;background:color-mix(in srgb,var(--surface) 95%,transparent);backdrop-filter:blur(12px);border-top:1px solid var(--border-hi);padding:10px 14px}
.bottom-bar-in{max-width:1040px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:10px}
.bottom-bar strong{font-size:14px;font-variant-numeric:tabular-nums}
.bottom-open{min-height:42px;padding:0 16px;border-radius:11px;border:none;background:var(--red);color:#fff;font:700 13px 'Inter',sans-serif;cursor:pointer}
.sheet{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-end;justify-content:center}
.sheet[hidden]{display:none}
.sheet-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.64)}
.sheet-panel{position:relative;z-index:2;width:min(100%,520px);max-height:86vh;background:var(--surface);border-top-left-radius:20px;border-top-right-radius:20px;border:1px solid var(--border-hi);display:flex;flex-direction:column;overflow:hidden;box-shadow:var(--shadow)}
.sheet-head{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;border-bottom:1px solid var(--border)}
.sheet-head h2{margin:0;font-family:'Chakra Petch',sans-serif;font-size:18px}
.sheet-close{width:40px;height:40px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface-2);color:var(--text);font-size:18px;cursor:pointer}
.sheet-body{padding:14px 16px 22px;overflow-y:auto;display:flex;flex-direction:column;gap:12px}
.cart-empty{color:var(--muted);font-size:14px;line-height:1.5;margin:10px 0}
.ship-bar{padding:9px 12px;border-radius:10px;font-size:12px;font-weight:600;background:var(--surface-2);border:1px solid var(--border);color:var(--muted)}
.ship-bar.is-free{color:var(--green);background:var(--green-bg);border-color:var(--green-bd)}
.cart-lines{display:flex;flex-direction:column;gap:10px}
.cart-line{display:flex;align-items:center;gap:10px;padding:9px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border)}
.cart-line img{width:54px;height:54px;border-radius:9px;object-fit:cover;flex-shrink:0}
.cart-line-info{flex:1;min-width:0}
.cart-line-info strong{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cart-line-info span{display:block;font-size:12px;color:var(--muted);margin-top:2px}
.qty-ctl{display:flex;align-items:center;gap:6px}
.qty-ctl button{width:36px;height:36px;border-radius:9px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font-size:18px;cursor:pointer}
.qty-ctl span{min-width:18px;text-align:center;font-weight:700;font-size:13px}
.cart-summary{display:flex;flex-direction:column;gap:7px;padding:12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border)}
.sum-row{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.sum-row strong{color:var(--text)}
.sum-row.is-disc strong{color:var(--green)}
.sum-row.is-total-disc{padding-top:6px;border-top:1px dashed var(--border);color:var(--red-hi)}
.sum-row.is-total-disc strong{color:var(--red-hi)}
.sum-row.is-grand{padding-top:8px;border-top:1px solid var(--border-hi);font-size:16px;color:var(--text)}
.locked-cta{width:100%;min-height:46px;border-radius:12px;border:1px solid var(--red-bd);background:var(--red-bg);color:var(--red-hi);font:700 14px 'Inter',sans-serif;cursor:pointer}
.locked-notice{padding:11px 12px;border-radius:10px;background:var(--surface-2);border:1px solid var(--border-hi);font-size:12px;line-height:1.45;color:var(--text)}
.sb-back{align-self:flex-start;border:none;background:transparent;color:var(--muted);font:600 12px 'Inter',sans-serif;padding:2px 0;cursor:pointer}
.sb-banner{padding:9px 11px;border-radius:10px;background:var(--red-bg);border:1px solid var(--red-bd);color:var(--red-hi);font-size:11px;font-weight:700;letter-spacing:.05em;line-height:1.4}
.sb-banner.is-ok{background:var(--green-bg);border-color:var(--green-bd);color:var(--green)}
.sb-msg{margin:0;font-size:13px;color:var(--muted);line-height:1.48}
.sb-card{padding:11px 12px;border-radius:12px;background:var(--surface-2);border:1px solid var(--border);display:flex;flex-direction:column;gap:7px}
.sb-k{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.sb-v{margin:0;font-size:13px;font-weight:600;color:var(--text)}
.sb-sub{margin:0;font-size:11px;color:var(--muted);line-height:1.4}
.sb-warn{padding:9px 11px;border-radius:10px;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.40);color:#fbbf24;font-size:12px;line-height:1.4}
[data-theme="light"] .sb-warn{color:#92400e}
.pay-row{display:flex;flex-direction:column;gap:6px}
.pay-chip{min-height:38px;padding:7px 11px;border-radius:10px;border:1px solid var(--border-hi);background:var(--surface);color:var(--text);font:600 12px 'Inter',sans-serif;text-align:left;cursor:pointer}
.pay-chip.is-active{border-color:var(--red);background:var(--red-bg)}
.clear-btn{width:100%;min-height:38px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--muted);font:600 12px 'Inter',sans-serif;cursor:pointer}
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
      '<section class="hero">' +
        '<span class="eyebrow" id="hero-eyebrow"></span>' +
        '<h1 id="hero-title"></h1>' +
        '<p id="hero-lead"></p>' +
        '<div class="hero-clock">' +
          '<div><span class="hero-clock-lbl" id="hero-clock-label"></span><span class="hero-clock-sub" id="hero-clock-status"></span></div>' +
          '<strong class="hero-clock-digits" id="hero-clock-digits">--:--:--</strong>' +
        "</div>" +
      "</section>" +
      '<section class="cal-box" aria-label="Preview campaign calendar">' +
        '<div class="cal-head">' +
          '<strong id="cal-title"></strong>' +
          '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
            '<span class="cal-pill is-live" id="cal-status"></span>' +
            '<button type="button" class="cal-reset" id="cal-reset" hidden></button>' +
          "</div>" +
        "</div>" +
        '<div class="presets" id="cal-presets"></div>' +
      "</section>" +
      '<nav class="tabs" id="cat-tabs" aria-label="Categories"></nav>' +
      '<section class="grid" id="product-grid" aria-label="Catalog"></section>' +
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
