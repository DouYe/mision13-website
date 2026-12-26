/* MISIÓN13 · Sanitized, unlisted mobile storefront & campaign preview demo.
 * Unlisted capability route only (SHA-256 digest checked); no login required.
 * Customer-facing demonstration only:
 *   - Combined #3 + #5 integrated coupon table with fixed 7-day UTC timers
 *   - Uniform additive order discounts (-15% + -10% = -25%, optional verified first-time -5% = -30%)
 *   - Editable color mixes, itemized stand choices and regional price proposals
 *   - Synthetic @mision13.com test email identity verification (pending / qualifying / redeemed; no manual opt-out toggle)
 *   - Shared New arrivals collection with no cart capability
 *   - Zero-payment in-memory sandbox checkout (zero real PII, zero forms, connect-src 'none')
 */

import { newCollection, collectionArt, mountCollection } from "./_preview_src/discover.js";
import { combinedPreview, renderFirstDrop } from "./_preview_src/first-drop.mjs";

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
      regular: { USD: 26.49, MXN: 369, EUR: 23.99, CLP: 22990, PEN: 84.9 },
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
      badge: { es: "TRÍO RGB · PERSONALIZABLE", en: "RGB TRIO · CUSTOM COLORS" },
      title: { es: "Trío Base 13", en: "Base 13 Trio" },
      subtitle: {
        es: "Elige tus 3 figuras. Puedes repetir colores.",
        en: "Pick any 3 figures. Repeats welcome.",
      },
      pack: {
        colors: ["red", "blue", "green"], stands: 1,
        bare: { USD: 52.99, MXN: 729, EUR: 39.99, CLP: 38990, PEN: 149.9 },
      },
      regular: { USD: 65.99, MXN: 899, EUR: 49.99, CLP: 47990, PEN: 189.9 },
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
      badge: { es: "ESCUADRÓN · 6 A TU GUSTO", en: "SQUAD · PICK ANY SIX" },
      title: { es: "Escuadrón de seis", en: "Six-Figure Squad" },
      subtitle: {
        es: "Uno de cada color o tu propia mezcla. Tú eliges los 6.",
        en: "One of each or your own mix. All 6 are your choice.",
      },
      pack: {
        colors: ["red", "blue", "green", "white", "black", "yellow"], stands: 2,
        bare: { USD: 104.99, MXN: 1449, EUR: 69.99, CLP: 66990, PEN: 259.9 },
      },
      regular: { USD: 129.99, MXN: 1789, EUR: 79.99, CLP: 76990, PEN: 299.9 },
      promoMarkets: ["USD", "EUR", "PEN", "CLP"],
      variants: [
        {
          id: "squad-6",
          label: { es: "Seis a tu gusto", en: "Pick six" },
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
        es: "Elige tus 2 figuras. Puedes repetir color.",
        en: "Choose both colors. Matching pairs welcome.",
      },
      pack: {
        colors: ["red", "blue"], stands: 1,
        bare: { USD: 39.99, MXN: 529, EUR: 31.99, CLP: 30990, PEN: 119.9 },
      },
      regular: { USD: 52.99, MXN: 699, EUR: 39.99, CLP: 37990, PEN: 149.9 },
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
      regular: { USD: 40.99, MXN: 569, EUR: 35.99, CLP: 36490, PEN: 142.9 },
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
      regular: { USD: 41.49, MXN: 579, EUR: 37.99, CLP: 37490, PEN: 146.9 },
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
      regular: { USD: 40.99, MXN: 569, EUR: 35.99, CLP: 36490, PEN: 142.9 },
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
      regular: { USD: 40.99, MXN: 569, EUR: 35.99, CLP: 36490, PEN: 142.9 },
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
        es: "Elige un color y un jefe. Incluye 1 soporte.",
        en: "Pick a color and a boss. Includes 1 stand.",
      },
      pack: { colors: ["red"], stands: 1, bosses: [["filo", "aracno", "purple", "clear"]] },
      regular: { USD: 74.99, MXN: 939, EUR: 54.99, CLP: 52990, PEN: 209.9 },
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
        es: "Elige 3 colores y el acabado de Unidad 9. Incluye 2 soportes.",
        en: "Pick 3 colors and the Unidad 9 finish. Includes 2 stands.",
      },
      pack: {
        colors: ["red", "blue", "green"], stands: 2,
        bosses: [["filo"], ["aracno"], ["purple", "clear"]],
      },
      regular: { USD: 159.99, MXN: 2199, EUR: 129.99, CLP: 124990, PEN: 486.9 },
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
      regular: { USD: 13.29, MXN: 179, EUR: 12.99, CLP: 12990, PEN: 47.9 },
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
  newArrivals: newCollection(),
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

// The picker, cart editor, checkout and receipt all resolve the same configuration.
// No custom selection may fall back to the old fixed bundle or to the first color.
export function packModel(data) {
  const catalog = new Map(data.products.map(p => [p.id, p]));
  const colors = catalog.get("squad-base").variants;
  const product = id => catalog.get(id);
  const colorSet = new Map(colors.map(c => [c.id, c]));
  function boss(id, parent, variant, es, en, swatch) {
    const item = product(parent).variants.find(v => v.id === variant);
    return { ...item, id, parent, variant, label: { es, en }, swatch };
  }
  const rivals = new Map([
    boss("filo", "filo-oscuro", "redblk", "Filo Oscuro", "Filo Oscuro", "#b82734"),
    boss("aracno", "spider-mech", "spider-black", "Aracno", "Aracno", "#323745"),
    boss("purple", "dummy-9", "purple", "Unidad 9 morada", "Unidad 9 purple", "#8248c9"),
    boss("clear", "dummy-9", "clear", "Unidad 9 cristal", "Unidad 9 crystal", "#dae8ef"),
  ].map(v => [v.id, v]));
  function initial(p) {
    return { colors: [...p.pack.colors], bosses: (p.pack.bosses || []).map(opts => opts[0]), stands: p.pack.stands };
  }
  function valid(p, selection) {
    const spec = p?.pack;
    if (!spec || !selection) return false;
    const { colors: chosen, bosses, stands } = selection;
    const roles = spec.bosses || [];
    return Array.isArray(chosen) && chosen.length === spec.colors.length && Array.from(chosen).every(id => colorSet.has(id))
      && Array.isArray(bosses) && bosses.length === roles.length && Array.from(bosses).every((id,i) => roles[i].includes(id) && rivals.has(id))
      && (stands === spec.stands || (Boolean(spec.bare) && stands === 0));
  }
  function key(p, s) {
    if (!valid(p, s)) throw new RangeError("Incomplete pack");
    return [p.id, s.colors.join("."), s.bosses.join("."), s.stands].join("::");
  }
  function prepare(p, s) {
    const id = key(p, s);
    const figures = s.colors.map(c => colorSet.get(c)).concat(s.bosses.map(b => rivals.get(b)));
    const label = {};
    for (const lang of ["es","en"]) {
      const end = lang === "es" ? ["Sin soporte","1 soporte","2 soportes"] : ["No stand","1 stand","2 stands"];
      label[lang] = figures.map(f => f.label[lang]).concat(end[s.stands]).join(" · ");
    }
    const variant = { id, figures, label, images: figures.map(f => f.images[0]) };
    return { key: id, prod: s.stands ? p : { ...p, regular: p.pack.bare }, selection: s, variant };
  }
  function resolve(lineKey) {
    if (typeof lineKey !== "string" || lineKey.length>180) return null;
    const parts = lineKey.split("::");
    const p = product(parts[0]);
    if (!p) return null;
    if (!p.pack) {
      const variant = p.variants.find(v => v.id === parts[1]);
      return parts.length === 2 && variant ? { key: lineKey, prod: p, variant } : null;
    }
    if (parts.length !== 4 || !/^[012]$/.test(parts[3])) return null;
    const s = { colors: parts[1].split("."), bosses: parts[2] ? parts[2].split(".") : [], stands: Number(parts[3]) };
    return valid(p, s) ? prepare(p,s) : null;
  }
  // Change a whole cart line without modifying other mixes of the same pack.
  function replace(cart, oldKey, newKey) {
    if (!cart.has(oldKey) || !resolve(newKey) || oldKey.split("::")[0] !== newKey.split("::")[0]) return false;
    if (oldKey === newKey) return true;
    const count = cart.get(oldKey) + (cart.get(newKey) || 0);
    if (count > 10) return false;
    cart.delete(oldKey);
    cart.set(newKey,count);
    return true;
  }
  return { product, colors, rivals, initial, valid, key, prepare, resolve, replace };
}

// Each currency rounds each discount once per displayed unit. Extend those amounts
// by quantity so every visible line, discount row and receipt agrees to the minor unit.
export function quoteUnit(prod, currency, live, status, data) {
  const market = data.markets[currency];
  const factor = 10 ** market.dec;
  const regular = prod.regular[currency];
  const units = Math.round(regular * factor);
  const eligible = prod.promoMarkets.includes(currency);
  const promos = eligible ? live : [];
  const emailApplied = promos.length > 0 && status === "qualifying";
  const off = pct => Math.round(units * pct / 100);
  const rows = promos.map(ev => ({ ev, pct: ev.pct, off: off(ev.pct)/factor }));
  const emailUnits = emailApplied ? off(data.emailSignupPct) : 0;
  const saved = promos.reduce((v,ev) => v + off(ev.pct), emailUnits);
  const totalPct = promos.reduce((v,ev) => v + ev.pct, emailApplied ? data.emailSignupPct : 0);
  const finalPrice = (units - saved) / factor;
  return { regular, finalPrice, eligible, promoActive: !!promos.length, emailApplied, emailOff: emailUnits/factor,
    authState: status, rows, totalOff: saved/factor, totalPct, shipsFree: prod.isPack || finalPrice >= market.threshold };
}

export function quoteCart(state, data, model, live, status, emailLabel, quote) {
  const m = data.markets[state.currency];
  const factor = 10 ** m.dec;
  const minor = v => Math.round(v * factor);
  const lines = [];
  const discounts = new Map();
  let gross = 0, net = 0, eligible = 0, qtyTotal = 0, figureCount = 0, hasPack = false;
  const record = (id, label, pct, value) => {
    if (!value) return;
    const before = discounts.get(id)?.value || 0;
    discounts.set(id, { id, label, pct, value: before + value });
  };
  for (const [key,qty] of state.cart) {
    const item = model.resolve(key);
    if (!item || !Number.isInteger(qty) || qty < 1 || qty > 10) throw new RangeError("Invalid preview line");
    const { prod, variant } = item;
    const q = quote(prod,state.currency,live,status,data);
    const listUnits = minor(q.regular) * qty;
    const lineUnits = minor(q.finalPrice) * qty;
    gross += listUnits;
    net += lineUnits;
    if (q.promoActive) eligible += listUnits;
    for (const {ev,pct,off} of q.rows) record(ev.id, ev.name[state.lang]+" (−"+pct+"%)", pct, minor(off)*qty);
    if (q.emailApplied) record("email_signup",emailLabel,data.emailSignupPct,minor(q.emailOff)*qty);
    hasPack ||= prod.isPack;
    qtyTotal += qty;
    figureCount += (variant.figures?.length || (prod.category === "accessories" ? 0 : 1)) * qty;
    lines.push({ ...item, qty, eligible: q.eligible, unitReg: q.regular, unitNet: q.finalPrice,
      lineReg: listUnits/factor, lineNet: lineUnits/factor });
  }
  const discLines = [...discounts.values()].map(d => ({ id:d.id, label:d.label, amt:d.value/factor }));
  const totalPct = [...discounts.values()].reduce((n,d)=>n+d.pct,0);
  const freeShip = !qtyTotal || hasPack || net >= minor(m.threshold);
  const shipping = freeShip ? 0 : m.fee;
  return { lines, qtyTotal, figureCount, regularSub: gross/factor, eligibleSub: eligible/factor, allEligible: eligible>0 && eligible===gross,
    anyCampaign: !!live.length, authState: status, emailRewardUsed: discounts.has("email_signup"),
    discLines, totalSaved: (gross-net)/factor, totalPct, effPct: gross ? Math.round((gross-net)*1000/gross)/10 : 0,
    netSub: net/factor, freeShip, shipping, toFree: freeShip ? 0 : (minor(m.threshold)-net)/factor, grandTotal: (net+minor(shipping))/factor };
}

function clientApp(packModel, quoteUnit, quoteCart, collectionArt, mountCollection) {
  const DATA = JSON.parse(document.getElementById("demo-data").textContent);
  const model = packModel(DATA);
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
    currency: Object.hasOwn(DATA.markets, qs.get("currency")) ? qs.get("currency") : DATA.defaultCurrency,
    theme: "dark",
    category: "all",
    presetId: initialPreset.id,
    simAnchorUtc: initialPreset.utc ? Date.parse(initialPreset.utc) : null,
    simStartReal: Date.now(),
    auth: loadAuth(),
    authFeedback: null,
    selectedVariant: new Map(),
    mixes: new Map(),
    editor: null,
    cart: new Map(),
    wishlist: new Set(),
    drawerOpen: false,
    checkoutStep: "cart",
    payLabel: "card",
    lastOrder: null,
  };
  for (const p of DATA.products) {
    if (p.pack) state.mixes.set(p.id, { ...model.initial(p), slot: 0 });
    else state.selectedVariant.set(p.id, p.variants[0].id);
  }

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
      jumpNew: "Novedades ↓",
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
      tabs: { all: "Todo", newArrivals: "Novedades", bundles: "Packs", core: "Base 13", bosses: "Jefes", accessories: "Soporte", concepts: "Conceptos" },
      regularPrice: "Antes de ofertas",
      emailRow: "Registro por email",
      signUpBtn: "Suscribirme",
      activeBadge: "Activado ✓",
      pendingBadge: "Pendiente",
      usedBadge: "Canjeado",
      totalDiscount: "Descuento total",
      discountedPrice: "Precio con descuentos",
      regularOnlyPrice: "Precio regular",
      excludedBadge: "Precio México",
      shippingLbl: "Envío",
      taxesLbl: "Impuestos",
      taxesVal: "Se calculan al pagar",
      freeShip: "Gratis",
      addToCart: "Agregar al carrito",
      addedInCart: "En carrito",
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
      jumpNew: "New arrivals ↓",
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
      tabs: { all: "All", newArrivals: "New arrivals", bundles: "Packs", core: "Base 13", bosses: "Bosses", accessories: "Stand", concepts: "Concepts" },
      regularPrice: "Before offers",
      emailRow: "Email sign-up",
      signUpBtn: "Sign up",
      activeBadge: "Active ✓",
      pendingBadge: "Pending",
      usedBadge: "Used",
      totalDiscount: "Total discount",
      discountedPrice: "Discounted price",
      regularOnlyPrice: "Regular price",
      excludedBadge: "Mexico price",
      shippingLbl: "Shipping",
      taxesLbl: "Taxes",
      taxesVal: "Calculated at checkout",
      freeShip: "Free",
      addToCart: "Add to cart",
      addedInCart: "In cart",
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

  function priceProduct(prod, cur, ms) {
    return quoteUnit(prod,cur,activeEvents(ms),authStatus(),DATA);
  }

  function computeCart(ms) {
    return quoteCart(state,DATA,model,activeEvents(ms),authStatus(),t().cartEmailRow,quoteUnit);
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
    document.getElementById("jump-pack-btn").textContent = state.lang === "es" ? "Arma tu pack ↓" : "Build a pack ↓";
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

    const hasOffers = DATA.products.some(p => p.promoMarkets.includes(state.currency));
    document.getElementById("cal-presets").hidden = !hasOffers;
    toggleBtn.hidden = !hasOffers;
    if (!hasOffers) {
      liveClockRow.hidden = true;
      statusPill.textContent = state.lang==="es" ? "México · Sin descuentos de evento" : "Mexico · No event discounts";
    }
    document.getElementById("cal-presets").innerHTML = DATA.presets.map(p =>
      '<button type="button" class="preset-btn' + (state.presetId === p.id ? " is-active" : "") + '" data-preset="' + esc(p.id) + '" aria-pressed="' + (state.presetId === p.id) + '">' + esc(p.label[state.lang]) + "</button>"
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
      '<button type="button" class="tab-btn' + (state.category === k ? " is-active" : "") + '" data-cat="' + k + '" aria-pressed="' + (state.category === k) + '">' + esc(tabs[k]) + "</button>"
    ).join("");
  }

  const mixCopy = () => state.lang === "es" ? {
    figure:"Figura", pick:"Elige el color", reset:"Restablecer", only:"Solo figuras",
    stand:"Con 1 soporte", stands:"Con 2 soportes", opponent:"Elige un jefe", finish:"Acabado de Unidad 9",
    edit:"Editar pack", save:"Guardar cambios", cancel:"Cancelar", each:"por pack", included:"Incluido",
    limit:"Máximo 10 packs de la misma combinación.", change:"Cambiar", total:"Total", picked:"Elegiste",
    saved:"Pack actualizado", added:"Agregado al carrito", selected:"Seleccionado", open:"Arma tu pack", all:"6 colores",
  } : {
    figure:"Figure", pick:"Choose color", reset:"Reset", only:"Figures only",
    stand:"With 1 stand", stands:"With 2 stands", opponent:"Choose a boss", finish:"Unidad 9 finish",
    edit:"Edit pack", save:"Save changes", cancel:"Cancel", each:"per pack", included:"Included",
    limit:"Maximum 10 of the same mix.", change:"Change", total:"Total", picked:"Selected",
    saved:"Pack updated", added:"Added to cart", selected:"Selected", open:"Build a pack", all:"All 6 colors",
  };
  const dialog = document.getElementById("mix-dialog");
  const tell = message => { document.getElementById("mix-status").textContent = message; };
  const check = '<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 10 4 4 8-9"/></svg>';
  function mixPhotos(prod, mix, variant) {
    const c = mixCopy();
    const count = variant.figures.length;
    return '<div class="lineup lineup-' + count + '" data-pack="' + prod.id + '">' +
      variant.figures.map((v,i) => {
        const isBase = i < mix.colors.length;
        const editable = isBase || prod.pack.bosses[i - mix.colors.length].length > 1;
        const target = isBase ? i : -1;
        const active = editable && target === mix.slot;
        const name = v.label[state.lang];
        const short = isBase ? name : v.id === "purple" || v.id === "clear" ? "Unidad 9" : name;
        const label = c.figure + " " + (i+1) + ", " + name + (editable ? ". " + c.change : "");
        const tag = editable ? "button" : "div";
        return "<" + tag + ' class="figure-cell' + (active ? " chosen-slot" : "") + '"' +
          (editable ? ' type="button" data-mix="slot" data-pick="' + target + '" aria-pressed="' + active + '"' : ' role="img"') +
          ' aria-label="' + esc(label) + '">' +
          '<img src="' + esc(v.images[0]) + '" alt="" loading="lazy">' +
          '<span class="slot-number">' + (i+1) + '</span><span class="slot-name"><i style="background:' + esc(v.swatch) + '"></i>' +
          esc(short) + '</span></' + tag + '>';
      }).join("") + '</div>';
  }

  function mixControls(prod, mix, ms) {
    const lang = state.lang;
    const c = mixCopy();
    const slot = Math.max(mix.slot,0);
    const spec = prod.pack;
    const bossIndex = spec.bosses?.findIndex(opts => opts.length > 1) ?? -1;
    let html = '<div class="mix-controls" data-pack="' + prod.id + '">' +
      '<div class="pick-head"><strong>' + esc(c.pick) + ' <span>· ' + esc(c.figure) + ' ' + (slot+1) + '</span></strong>' +
      '<button type="button" class="mix-reset" data-mix="reset">' + esc(spec.colors.length===6 ? c.all : c.reset) + "</button></div>" +
      '<div class="paint-grid" role="group" aria-label="' + esc(c.figure+" "+(slot+1)) + '">' +
      model.colors.map(v => {
        const active = v.id === mix.colors[slot];
        return '<button type="button" class="paint' + (["white","yellow"].includes(v.id) ? " bright" : "") + '" data-mix="color" data-pick="' + v.id +
          '" aria-pressed="' + active + '" aria-label="' + esc(c.figure+" "+(slot+1)+", "+v.label[lang]) + '">' +
          '<span class="paint-disc" style="background:' + v.swatch + '">' + (active ? check : "") + "</span>" + esc(v.label[lang]) + "</button>";
      }).join("") + "</div>";
    if (bossIndex >= 0) {
      const opts = spec.bosses[bossIndex];
      const heading = opts.length===2 ? c.finish : c.opponent;
      html += '<div class="pick-head boss-head"><strong>' + esc(heading) + '</strong></div>' +
        '<div class="boss-grid" role="group" aria-label="' + esc(heading) + '">' +
        opts.map(id => {
          const b = model.rivals.get(id);
          const chosen = mix.bosses[bossIndex]===id;
          return '<button type="button" data-mix="boss" data-pick="' + id + '" aria-pressed="' + chosen + '">' +
            '<img loading="lazy" src="' + esc(b.images[0]) + '" alt=""><span>' + esc(b.label[lang]) + "</span></button>";
        }).join("") + "</div>";
    }
    if (spec.bare) {
      html += '<div class="stand-grid">' + [0,spec.stands].map(n => {
        const price = priceProduct(n ? prod : { ...prod, regular: spec.bare },state.currency,ms).finalPrice;
        return '<button type="button" data-mix="stands" data-pick="' + n + '" aria-pressed="' + (mix.stands===n) + '">' +
          '<span>' + esc(n ? n===1 ? c.stand : c.stands : c.only) + '</span><b>' + esc(fmtMoney(price)) + "</b></button>";
      }).join("") + "</div>";
    }
    return html + "</div>";
  }

  function mixLabel(variant,language=state.lang) {
    return variant.label[language];
  }
  function miniImages(v) {
    if (!v.figures) return '<img src="' + esc(v.images[0]) + '" alt="">';
    return '<div class="mini-pack mini-' + v.figures.length + '" aria-hidden="true">' +
      v.images.map(src => '<img src="' + esc(src) + '" alt="">').join("") + '</div>';
  }
  function renderEditor(ms) {
    if (!state.editor) return;
    const {oldKey, mix, prod} = state.editor;
    const c = mixCopy();
    const item = model.prepare(prod,mix);
    const price = priceProduct(item.prod,state.currency,ms);
    const count = state.cart.get(oldKey);
    const tooMany = oldKey !== item.key && count + (state.cart.get(item.key)||0) > 10;
    dialog.innerHTML = '<div class="edit-body"><div class="pick-head"><h2 id="mix-heading">' +
      esc(prod.title[state.lang]) + (count>1 ? " × " + count : "") +
      '</h2><button type="button" data-edit-cancel class="mix-reset">' + esc(c.cancel) + '</button></div>' +
      mixPhotos(prod,mix,item.variant) + mixControls(prod,mix,ms) +
      (tooMany ? '<div role="alert">' + esc(c.limit) + '</div>' : "") +
      '<button type="button" class="add-btn" data-edit-save' + (tooMany ? " disabled" : "") + ">" +
      esc(c.save) + " · " + esc(fmtMoney(price.finalPrice*count)) + "</button></div>";
  }
  const focusIn = (root,selector) => root?.querySelector(selector)?.focus({preventScroll:true});
  function startEdit(key) {
    const item = model.resolve(key);
    if (!item?.selection || !state.cart.has(key)) return;
    state.editor = {oldKey:key, prod:model.product(item.prod.id), mix:{...item.selection,slot:0}};
    renderEditor(nowMs());
    dialog.showModal();
  }
  function saveEdit() {
    if (!state.editor) return;
    const {oldKey,prod,mix} = state.editor;
    const nextKey = model.key(prod,mix);
    if (!model.replace(state.cart,oldKey,nextKey)) return;
    state.mixes.set(prod.id,{...mix,slot:0});
    state.editor = null;
    dialog.close();
    renderAll();
    focusIn(document.getElementById("drawer-body"),'[data-edit-mix="'+nextKey+'"]');
    tell(mixCopy().saved);
  }
  dialog.addEventListener("close", () => { state.editor = null; });

  function choosePart(btn) {
    const id = btn.closest("[data-pack]")?.dataset.pack;
    const prod = model.product(id);
    const editing = dialog.contains(btn);
    const mix = editing ? state.editor?.mix : state.mixes.get(id);
    if (!prod?.pack || !mix) return;
    const value = btn.dataset.pick;
    const spec = prod.pack;
    const c = mixCopy();
    const current = Math.max(0,mix.slot);
    const next = { ...mix, colors:[...mix.colors], bosses:[...mix.bosses] };
    let message = "";
    switch (btn.dataset.mix) {
      case "slot":
        if (value === "-1") {
          const selector = '[data-mix="boss"][aria-pressed="true"]';
          const boss = (editing ? dialog : btn.closest(".card")).querySelector(selector);
          boss?.focus({preventScroll:true});
          boss?.scrollIntoView({block:"nearest"});
          return;
        }
        if (!Number.isInteger(+value) || +value < 0 || +value >= spec.colors.length) return;
        next.slot = +value;
        break;
      case "color":
        next.colors[current] = value;
        next.slot = (current + 1) % spec.colors.length;
        message = c.figure + " " + (current+1) + ", " + model.colors.find(v=>v.id===value)?.label[state.lang] + ". ";
        break;
      case "boss": {
        const idx = spec.bosses?.findIndex(opts => opts.includes(value) && opts.length>1) ?? -1;
        if (idx < 0) return;
        next.bosses[idx] = value;
        message = model.rivals.get(value).label[state.lang] + ". ";
        break;
      }
      case "stands": next.stands = +value; break;
      case "reset": Object.assign(next, model.initial(prod), {slot:0}); break;
      default: return;
    }
    if (!model.valid(prod,next)) return;
    const focus = '[data-mix="'+btn.dataset.mix+'"]' + (value===undefined ? "" : '[data-pick="'+value+'"]');
    if (editing) {
      const scroll = dialog.scrollTop;
      state.editor.mix = next;
      renderEditor(nowMs());
      dialog.scrollTop = scroll;
      focusIn(dialog,focus);
    } else {
      state.mixes.set(id,next);
      renderProducts(nowMs(),id);
      focusIn(document.querySelector('[data-prod-id="'+id+'"]'),focus);
    }
    tell(message + c.figure + " " + (next.slot+1) + ", " + model.colors.find(v=>v.id===next.colors[next.slot]).label[state.lang]);
  }

  const discovery = document.getElementById("new-arrivals-section");
  const shelf = mountCollection(discovery,DATA.newArrivals,collectionArt,state.wishlist);
  const currentCategory=()=>shelf.isRoute(location.hash) ? "newArrivals" : location.hash==="#packs" ? "bundles" : "all";
  state.category=currentCategory();
  function chooseView(category,scroll=true,keepLocation=false) {
    state.category = category;
    const anchor=category==="newArrivals" ? "#new" : category==="bundles" ? "#packs" : "";
    if (!keepLocation && location.hash !== anchor) {
      try { history.replaceState(null,"",location.pathname+location.search+anchor); } catch {}
    }
    renderAll();
    if (scroll) document.getElementById(category==="newArrivals" ? "new-arrivals-section" : "cat-tabs")
      .scrollIntoView({block:"start"});
  }
  discovery.onCollectionToggle = full => chooseView(full ? "newArrivals" : "all",false);
  window.addEventListener("hashchange",()=>{
    const category=currentCategory();
    chooseView(category,category!=="newArrivals",true);
    if (category==="newArrivals")requestAnimationFrame(shelf.jump);
  });

  function renderProducts(ms, justId) {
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
      const markup = list.filter(p => !justId || p.id===justId).map(prod => {
        const mix = state.mixes.get(prod.id);
        const pack = mix ? model.prepare(prod,mix) : null;
        const varId = state.selectedVariant.get(prod.id);
        const variant = pack?.variant || prod.variants.find(v => v.id === varId) || prod.variants[0];
        const priced = priceProduct(pack?.prod || prod, state.currency, ms);
        const key = pack?.key || prod.id + "::" + variant.id;
        const inCart = state.cart.get(key) || 0;

        const variantsHtml = mix ? mixControls(prod,mix,ms) : prod.variants.length > 1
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
              '<span class="ct-timer" data-timer-end="' + esc(r.ev.endUtc) + '">' + esc(fmtTableTimer(Date.parse(r.ev.endUtc) - ms)) + "</span>" +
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

        const shipVal = priced.shipsFree
          ? '<strong class="is-free">' + esc(copy.freeShip) + "</strong>"
          : '<strong>+' + esc(fmtMoney(m.fee)) + "</strong>";

        const metaRowsHtml =
          '<div class="meta-rows">' +
            '<div class="meta-row"><span>' + esc(copy.shippingLbl) + "</span>" + shipVal + "</div>" +
            '<div class="meta-row"><span>' + esc(copy.taxesLbl) + '</span><strong>' + esc(copy.taxesVal) + "</strong></div>" +
          "</div>";

        const btnLabel = inCart === 10 ? (state.lang==="es" ? "Máximo 10 en el carrito" : "Limit of 10 in cart") : inCart > 0 ? copy.addedInCart + " (" + inCart + ") · +1" : copy.addToCart;

        return (
          '<article class="card" data-prod-id="' + esc(prod.id) + '">' +
            (mix ? mixPhotos(prod,mix,variant) :
              '<div class="card-media">' +
                renderMedia(variant.images, prod.title[state.lang]) +
                '<span class="card-badge">' + esc(prod.badge[state.lang]) + "</span>" +
              "</div>") +
            '<div class="card-body">' +
              '<h3>' + esc(prod.title[state.lang]) + (prod.id === "pack-trio-rgb" ? ' <small class="rgb-tag">RGB</small>' : "") + "</h3>" +
              '<p class="card-sub">' + esc(prod.subtitle[state.lang]) + "</p>" +
              variantsHtml +
              '<div class="price-wrap">' + priceBlockHtml + metaRowsHtml + "</div>" +
              '<button type="button" class="add-btn' + (inCart > 0 ? " is-added" : "") + '" data-add="' + esc(key) + '" aria-label="' + esc(btnLabel + " · " + prod.title[state.lang]) + '"' + (inCart===10 ? " disabled" : "") + '>' + esc(btnLabel) + "</button>" +
            "</div>" +
          "</article>"
        );
      }).join("");
      if (justId) {
        const old = grid.querySelector('[data-prod-id="'+justId+'"]');
        if (old && markup) old.outerHTML = markup;
        return;
      }
      grid.innerHTML = markup;
    }

    if (showNew) shelf.set(state.lang,state.currency,state.category==="newArrivals");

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
          '<div class="cart-line">' + it.visual + '<div class="cart-line-info"><strong>' + esc(it.title) + " × " + it.qty + '</strong><span>' + esc(it.variant + " · " + it.lineFmt) + "</span></div></div>"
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
      const digesaWarn = state.currency === "PEN" && (cart.figureCount >= 4)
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
        '<div class="cart-lines review-lines">' + cart.lines.map(l =>
          '<div class="cart-line">' + miniImages(l.variant) + '<div class="cart-line-info"><strong>' +
          esc(l.prod.title[state.lang]) + " × " + l.qty + '</strong><span>' + esc(mixLabel(l.variant)) +
          ' · ' + esc(fmtMoney(l.lineNet)) + '</span></div></div>').join("") + '</div>' +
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
        miniImages(l.variant) +
        '<div class="cart-line-info">' +
          '<strong>' + esc(l.prod.title[state.lang]) + "</strong>" +
          '<span>' + esc(mixLabel(l.variant)) + "</span>" +
          '<b class="line-amount">' + (l.qty>1 ? esc(fmtMoney(l.unitNet)) + ' × ' + l.qty + ' = ' : '') + esc(fmtMoney(l.lineNet)) + '</b>' +
          (l.prod.pack ? '<button type="button" class="edit-mix" data-edit-mix="' + esc(l.key) + '">' + esc(mixCopy().edit) + '</button>' : '') +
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
    document.getElementById("top-banner").textContent = state.currency==="MXN" ?
      (state.lang==="es" ? "Vista previa · Precios en MXN · Sin pedidos ni pagos" : "Preview · Prices in MXN · Orders closed") :
      isSim ? copy.bannerSim : copy.bannerLive;
    document.getElementById("hero-title").textContent = copy.heroTitle;
    document.getElementById("footer-note").textContent = copy.footerNote;
    document.getElementById("age-note").textContent = copy.ageNote;
    document.getElementById("lang-btn").textContent = state.lang === "es" ? "EN" : "ES";
    document.getElementById("theme-btn").textContent = state.theme === "dark" ? "☀" : "☾";
    document.getElementById("cur-select").value = state.currency;
    lastWindowSig = (ms < LAUNCH_MS ? "pre:" : "post:") + activeEvents(ms).map(e => e.id).join(",");
    renderTopStrip(ms);
    renderAuthBox();
    document.getElementById("auth-box").hidden = ["newArrivals","concepts"].includes(state.category)
      || !activeEvents(ms).length || !DATA.products.some(p => p.promoMarkets.includes(state.currency));
    renderTabs();
    renderProducts(ms);
    renderCart(ms);
    if (state.editor) renderEditor(ms);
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
    if (btn.dataset.mix) { choosePart(btn); return; }
    if (btn.dataset.editMix) { startEdit(btn.dataset.editMix); return; }
    if (btn.hasAttribute("data-edit-save")) { saveEdit(); return; }
    if (btn.hasAttribute("data-edit-cancel")) { dialog.close(); return; }
    if (btn.id === "lang-btn") { state.lang = state.lang === "es" ? "en" : "es"; renderAll(); return; }
    if (btn.id === "theme-btn") { state.theme = state.theme === "dark" ? "light" : "dark"; renderAll(); return; }
    if (btn.id === "jump-new-btn") { chooseView("newArrivals"); return; }
    if (btn.id === "jump-pack-btn") { chooseView("bundles"); return; }
    if (btn.dataset.openAuth) {
      state.drawerOpen = false;
      if(["newArrivals","concepts"].includes(state.category)) chooseView("all",false);
      else renderAll();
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
          visual: miniImages(l.variant),
          title: l.prod.title[state.lang],
          variant: mixLabel(l.variant),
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
    if (btn.dataset.sbCur && Object.hasOwn(DATA.markets,btn.dataset.sbCur)) { state.currency = btn.dataset.sbCur; renderAll(); return; }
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
    if (btn.dataset.cat) { chooseView(btn.dataset.cat); return; }
    if (btn.dataset.prod && btn.dataset.var) { state.selectedVariant.set(btn.dataset.prod, btn.dataset.var); renderProducts(nowMs()); return; }
    if (btn.dataset.add) {
      const item = model.resolve(btn.dataset.add);
      if (!item) return;
      const curQty = state.cart.get(item.key) || 0;
      state.cart.set(item.key, Math.min(10, curQty + 1));
      renderProducts(nowMs(),item.prod.id);
      renderCart(nowMs());
      focusIn(document.getElementById("product-grid"),'[data-add="' + item.key + '"]');
      tell(mixCopy().added + ". " + mixLabel(item.variant));
      return;
    }
    if (btn.dataset.qtyDelta && btn.dataset.key) {
      if (!state.cart.has(btn.dataset.key)) return;
      const next = state.cart.get(btn.dataset.key) + Number(btn.dataset.qtyDelta);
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
    if (Object.hasOwn(DATA.markets,e.target.value)) {
      state.currency = e.target.value;
      renderAll();
    }
  });

  renderAll();
  if (state.category==="newArrivals")requestAnimationFrame(shelf.jump);
  else if (state.category==="bundles")requestAnimationFrame(()=>chooseView("bundles"));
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
.ct-reg-val{padding:8px 11px;font-size:13px;font-weight:600;color:var(--muted);display:flex;align-items:center;justify-content:flex-end;font-variant-numeric:tabular-nums}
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
#cat-tabs{scroll-margin-top:65px}
#new-arrivals-section{margin-bottom:5px;--new-top:51px}
#new-arrivals-section.nc{scroll-margin-top:53px}
#jump-pack-btn{background:var(--red);color:#fff}
.jump-new-btn{min-height:33px}
#auth-box[hidden],#cal-presets[hidden],#cal-reset[hidden]{display:none}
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
/* Ordered figure tiles double as slot controls. The left-to-right order is the cart order. */
.visually-hidden{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
button:focus-visible,select:focus-visible{outline:3px solid var(--amber);outline-offset:2px}
.lineup{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;background:#10131c;isolation:isolate}
.lineup-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.figure-cell{margin:0;padding:0;border:0;display:grid;place-items:center;background:#10131c;color:white;position:relative;min-width:0;overflow:hidden;aspect-ratio:4/6.65;width:100%;font:700 11px 'Inter',sans-serif;touch-action:manipulation}
.lineup-2 .figure-cell{aspect-ratio:4/4.6}
.lineup-6 .figure-cell{aspect-ratio:4/4.55}
.figure-cell img{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center;pointer-events:none}
button.figure-cell{cursor:pointer}
.figure-cell::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#04051044,transparent 23%,transparent 66%,#05060dd9 100%)}
.figure-cell.chosen-slot::after{box-shadow:inset 0 0 0 3px #fa3545}
.figure-cell:focus-visible{outline-offset:-5px;z-index:2}
.slot-number,.slot-name{position:absolute;z-index:1;display:flex;align-items:center;justify-content:center}
.slot-number{top:8px;left:8px;border-radius:50%;background:#090c15c9;border:1px solid #ffffff70;height:21px;width:21px;font-size:11px}
.chosen-slot .slot-number{background:#cd1024;border-color:#fff}
.slot-name{bottom:8px;left:0;width:100%;gap:5px;font-size:11px;line-height:15px;text-shadow:0 1px 4px #000}
.slot-name i{width:10px;height:10px;border-radius:50%;border:1px solid #ffffffb8;box-shadow:0 0 1px #111}
.rgb-tag{font:700 10px 'Inter',sans-serif;letter-spacing:.08em;margin-left:3px;vertical-align:2px;background:var(--surface-2);color:var(--muted);border:1px solid var(--border-hi);padding:2px 5px;border-radius:5px}
.mix-controls{display:grid;gap:5px;min-width:0}
.pick-head{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px}
.pick-head strong{font-weight:680}
.pick-head strong span{color:var(--red-hi)}
.mix-reset,.edit-mix{background:none;border:0;cursor:pointer;color:var(--red-hi);font:650 12px 'Inter',sans-serif;padding:4px 0;min-height:32px}
.mix-reset{color:var(--muted);font-size:11px;text-decoration:underline;text-underline-offset:3px}
.paint-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1px}
.paint{border:0;background:none;color:var(--muted);font:600 10.5px 'Inter',sans-serif;display:grid;place-items:center;gap:5px;min-height:53px;padding:3px 0 5px;border-radius:8px;cursor:pointer;touch-action:manipulation}
.paint-disc{width:30px;height:30px;display:grid;place-items:center;border:1px solid #7d849373;border-radius:50%;color:white}
.paint.bright .paint-disc,.paint[data-pick="green"] .paint-disc{color:#10151d}
.paint[aria-pressed="true"]{color:var(--text)}
.paint[aria-pressed="true"] .paint-disc{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--text)}
.stand-grid,.boss-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:3px}
.stand-grid button,.boss-grid button{cursor:pointer;min-height:48px;min-width:0;border-radius:10px;border:1px solid var(--border-hi);padding:6px 4px;background:var(--surface-2);color:var(--text);font:600 11px 'Inter',sans-serif;line-height:1.25;touch-action:manipulation}
.stand-grid button{display:grid;place-items:center;gap:2px}
.stand-grid button b{font-size:13px;font-variant-numeric:tabular-nums}
.stand-grid button span::before{content:"";display:inline-block;margin-right:5px;width:9px;height:9px;border:1px solid var(--muted);border-radius:50%;vertical-align:-1px}
.stand-grid button[aria-pressed="true"] span::before{background:var(--red-hi);box-shadow:inset 0 0 0 2px var(--surface);border-color:var(--red-hi)}
.stand-grid button[aria-pressed="true"],.boss-grid button[aria-pressed="true"]{border-color:var(--red-hi);background:var(--red-bg);box-shadow:inset 0 0 0 1px var(--red-hi)}
.boss-grid{margin:0}
.boss-grid button{display:flex;align-items:center;text-align:left;gap:6px;padding:5px}
.boss-grid img{width:36px;height:36px;object-fit:cover;border-radius:6px}
.boss-head{margin-top:4px}
#mix-dialog{border:1px solid var(--border-hi);background:var(--surface);color:var(--text);border-radius:18px;width:min(94vw,415px);max-width:none;padding:0;max-height:92dvh;overscroll-behavior:contain;box-shadow:var(--shadow)}
#mix-dialog::backdrop{background:#02050bcc}
.edit-body{padding:0 13px 12px;display:grid;gap:9px}
.edit-body>.pick-head{background:var(--surface);position:sticky;top:0;z-index:4;padding:7px 0 4px}
.edit-body h2{font:700 17px 'Chakra Petch',sans-serif;margin:0}
.edit-body .lineup{border-radius:10px;overflow:hidden}
.edit-body .figure-cell{max-height:24dvh}
.edit-body .lineup-6 .figure-cell{max-height:16dvh}
.edit-body>.add-btn{position:sticky;bottom:0;box-shadow:0 8px 0 var(--surface);z-index:2}
.add-btn:disabled{opacity:.65;cursor:default}
.cart-line .mini-pack{width:56px;flex:0 0 56px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-radius:7px;gap:1px;overflow:hidden}
.cart-line .mini-pack img{width:100%;height:47px;object-fit:cover;border-radius:0}
.cart-line .mini-6 img{height:27px}
.cart-line .mini-2{grid-template-columns:repeat(2,minmax(0,1fr))}
.cart-line-info .line-amount{display:block;font-size:12px;margin-top:4px}
.cart-line-info span,.cart-line-info strong,.sum-row span{overflow-wrap:anywhere}
.cart-line-info strong{white-space:normal}
.edit-mix{display:block;text-decoration:underline;text-underline-offset:3px;min-height:36px}
@media(hover:hover){.paint:hover,.mix-reset:hover,.edit-mix:hover{color:var(--text);background:var(--surface-2)}button.figure-cell:hover img{filter:brightness(1.12)}}
@media(max-width:380px){.paint{font-size:9.5px}.slot-name{font-size:10px}.pick-head{font-size:11px}.mix-reset{font-size:10px}.cart-line{gap:6px}.cart-line .mini-pack{flex-basis:41px;width:41px}.qty-ctl{gap:2px}.stand-grid button,.boss-grid button{font-size:10px}}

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

export function renderDemoHtml(nonce, country = "") {
  const defaults=new Map([["US","USD"],["MX","MXN"],["ES","EUR"],["PE","PEN"],["CL","CLP"]]);
  const defaultCurrency=defaults.get(country) || "USD";
  const payload = JSON.stringify({ ...DEMO_DATA, defaultCurrency }).replace(/</g, "\\u003c");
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
            '<button type="button" class="jump-new-btn" id="jump-pack-btn"></button>' +
            '<button type="button" class="jump-new-btn" id="jump-new-btn"></button>' +
          "</div>" +
        "</div>" +
        '<div class="live-clock-row" id="live-clock-row" hidden><span id="live-clock-lbl"></span><strong id="live-clock-digits">--:--:--</strong></div>' +
        '<div class="presets" id="cal-presets"></div>' +
      "</section>" +
      '<nav class="tabs" id="cat-tabs" aria-label="Categories"></nav>' +
      '<section id="new-arrivals-section" aria-label="New arrivals"></section>' +
      '<section class="auth-box" id="auth-box" aria-label="Sandbox test email identity"></section>' +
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
    '<dialog id="mix-dialog" aria-labelledby="mix-heading"></dialog>' +
    '<div role="status" class="visually-hidden" id="mix-status" aria-live="polite" aria-atomic="true"></div>' +
    '<script type="application/json" nonce="' + nonce + '" id="demo-data">' + payload + "</script>" +
    '<script nonce="' + nonce + '">(' + clientApp.toString() + ")(" + [packModel,quoteUnit,quoteCart,collectionArt,mountCollection].map(fn=>fn.toString()).join(",") + ");</script>" +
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
  const page = req.method === "HEAD" ? null : combinedPreview(url)
    ? renderDemoHtml(nonce, req.cf?.country)
    : renderFirstDrop(nonce, url, req.cf?.country, req.headers.get("Accept-Language"), true);
  return new Response(page, { status: 200, headers });
}
