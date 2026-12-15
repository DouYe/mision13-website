/**
 * MISIÓN13 — Official Storefront Preview Data (v3 — Locked Red-Teamed Pricing + Full Batch 1 + 16 Upcoming Wishlist Catalog!)
 * Exact Multi-Currency Price Tables | Dedicated Bundle Free-Shipping (Zero 15% OFF Cliff Bug!)
 * 1:1 Synced with NextSmartShip Active 43 English M13- SKUs & Collector VIP Pass #013 (15% OFF x3 + 6 Codes = Free Figure!)
 */
window.MISION13_PREVIEW = {
  defaultLang: "es",
  defaultCurrency: "MXN",

  // Locked Red-Teamed Shipping Policy (2x $19.99 = $39.98 < $40 / 40€ & 2x $399 = $798 < $799 -> zero 2x-single loophole in ALL 3 currencies!)
  freeShipping: { USD: 40, MXN: 799, EUR: 40 },
  flatShipping: { USD: 5.99, MXN: 119, EUR: 4.99 },
  standUpsellPrices: { USD: 3.99, MXN: 79, EUR: 3.99 },
  mysteryBumpPrices: { USD: 11.99, MXN: 239, EUR: 11.49 },

  // Live Wishlist Telemetry Endpoint (same-origin on preview.mision13.com, fallback to mision13.com for local testing)
  wishlistApiPrimary: "/api/wishlist",
  wishlistApiFallback: "https://mision13.com/api/wishlist",

  currencies: {
    MXN: { code: "MXN", symbol: "$", suffix: " MXN", decimals: 0 },
    USD: { code: "USD", symbol: "$", suffix: " USD", decimals: 2 },
    EUR: { code: "EUR", symbol: "", suffix: " €", decimals: 2, commaDecimal: true }
  },

  socials: {
    youtube: "https://www.youtube.com/@mision13?sub_confirmation=1",
    tiktok: "https://www.tiktok.com/@mision13oficial",
    instagram: "https://www.instagram.com/mision13oficial/"
  },

  // 6 Batch 1 Core Squad Colors (1:1 synced with M13-688-51-* English SKUs & Box Stickers!)
  coreColors: [
    { id: "red", sku: "M13-688-51-RED", es: "Rojo", en: "Red", hex: "#e11d28", img: "assets/squad-red.jpg" },
    { id: "blue", sku: "M13-688-51-BLUE", es: "Azul", en: "Blue", hex: "#2563eb", img: "assets/squad-blue.jpg" },
    { id: "green", sku: "M13-688-51-GREEN", es: "Verde", en: "Green", hex: "#16a34a", img: "assets/squad-green.jpg" },
    { id: "white", sku: "M13-688-51-WHITE", es: "Blanco", en: "White", hex: "#f1f5f9", img: "assets/squad-white.jpg" },
    { id: "black", sku: "M13-688-51-BLACK", es: "Negro", en: "Black", hex: "#181a20", img: "assets/real-squad-dark.jpg" },
    { id: "yellow", sku: "M13-688-51-YELLOW", es: "Amarillo", en: "Yellow", hex: "#eab308", img: "assets/squad-yellow.jpg" }
  ],

  // 2 Batch 1 Unidad 9 Translucent Variants (1:1 synced with M13-688-95-PURPLE & M13-688-91-CLEAR!)
  dummy9Variants: [
    { id: "purple", sku: "M13-688-95-PURPLE", es: "Morado Translúcido", en: "Translucent Purple", hex: "#7c3aed", img: "assets/prod-real-dummy9-hero.jpg" },
    { id: "clear", sku: "M13-688-91-CLEAR", es: "Cristal Translúcido", en: "Crystal Clear", hex: "#e2e8f0", img: "assets/prod-real-dummy9-clear-hero.jpg" }
  ],

  // 10 Ship-Ready Batch 1 Products & Hero Bundles (Locked Red-Teamed Pricing!)
  products: [
    {
      id: "pack-trio-rgb",
      sku: "M13-BUNDLE-TRIO-RGB",
      num: "#01",
      featured: true,
      category: "bundles",
      includesStand: true,
      freeShipBundle: true,
      preAssembled: true,
      prices: { USD: 44.99, MXN: 899, EUR: 44.99 },
      compare: { USD: 69.96, MXN: 1396, EUR: 69.96 },
      badge: { es: "MÁS VENDIDO · ENVÍO GRATIS", en: "BEST SELLER · FREE SHIP" },
      badgeShort: { es: "MÁS VENDIDO", en: "BEST SELLER" },
      badgeTone: "emerald",
      image: "assets/prod-real-trio-rgb.jpg",
      gallery: [
        "assets/prod-real-trio-rgb.jpg",
        "assets/prod-real-stand13-hero.jpg",
        "assets/squad-red.jpg",
        "assets/squad-blue.jpg",
        "assets/squad-green.jpg"
      ],
      title: { es: "Pack Trío RGB + Base \"13\" Gratis", en: "RGB Trio Pack + Free \"13\" Stand" },
      subtitle: {
        es: "Rojo, Azul y Verde 100% armados + Base \"13\" + 3 Tarjetas VIP + Envío GRATIS",
        en: "Pre-built Red, Blue & Green + Free \"13\" Stand + 3 VIP Cards + FREE Ship"
      },
      specs: {
        height: "3× 14 cm",
        joints: { es: "30+ Poses c/u", en: "30+ Joints Each" },
        ready: { es: "100% Armadas", en: "Pre-Assembled" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "3× Figuras del Escuadrón Base 13: Rojo, Azul y Verde (100% armadas en caja oficial)",
          "1× Base Stop-Motion oficial \"13\" GRATIS (valor {standFull})",
          "3× Tarjetas Coleccionables VIP #013 (15% OFF ×3 usos + ¡ya llevas 3/6 códigos hacia 1 figura GRATIS!)",
          "Armas clásicas (katana, hacha, pistolas), 3 pares de manos c/u + Envío GRATIS garantizado"
        ],
        en: [
          "3× Core Squad 13 figures: Red, Blue & Green (100% pre-assembled in official custom box)",
          "1× FREE Official \"13\" Action Stand ({standFull} value) for mid-air jumps & stop-motion",
          "3× VIP Collector Cards #013 (15% OFF ×3 uses + halfway to 6 unique codes = 1 FREE figure!)",
          "Classic gear (katana, axe, pistols) + 3 pairs of hands each + Guaranteed FREE shipping"
        ]
      },
      desc: {
        es: "El pack favorito de los fans: más barato que comprar 2 figuras sueltas con envío, incluye la Base \"13\" gratis, 3 Tarjetas VIP y envío gratis incluso si aplicas tu cupón 15% OFF.",
        en: "The #1 fan starter pack: costs less than 2 singles with shipping, includes a free \"13\" stand, 3 VIP Collector Cards, and guaranteed free shipping even with a 15% OFF card code."
      }
    },
    {
      id: "squad-base",
      sku: "M13-688-51-RED",
      num: "#02",
      category: "core",
      hasColorSwatches: true,
      preAssembled: true,
      prices: { USD: 19.99, MXN: 399, EUR: 19.99 },
      compare: { USD: 24.99, MXN: 499, EUR: 24.99 },
      badge: { es: "6 COLORES · 100% ARMADA", en: "6 COLORS · PRE-ASSEMBLED" },
      badgeShort: { es: "100% ARMADA", en: "PRE-BUILT" },
      badgeTone: "gold",
      image: "assets/squad-red.jpg",
      gallery: ["assets/prod-real-trio-rgb.jpg", "assets/prod-real-stand13-hero.jpg"],
      title: { es: "Escuadrón Base 13", en: "Core Squad 13" },
      subtitle: {
        es: "Elige entre 6 colores · Llega armada en caja oficial + Tarjeta VIP #013",
        en: "Pick from 6 colors · Arrives pre-built in custom box + VIP Card #013"
      },
      specs: {
        height: "14 cm",
        joints: { es: "30+ Poses", en: "30+ Joints" },
        ready: { es: "100% Armada", en: "Pre-Assembled" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Escuadrón Base 13 en tu color elegido (molde de inyección ABS/POM, 100% armada)",
          "3× Pares de manos intercambiables + armas clásicas (katana, hacha, pistola)",
          "1× Tarjeta Coleccionable VIP #013 con código único (15% OFF ×3 usos + cuenta 1/6 para figura GRATIS)",
          "Caja oficial de colección MISIÓN13 con etiquetado NOM-015"
        ],
        en: [
          "1× Core Squad 13 figure in your chosen color (injection-molded ABS/POM, 100% pre-assembled)",
          "3× Pairs of swap hands + classic weapon set (katana, axe, pistol)",
          "1× VIP Collector Card #013 with unique 8-char code (15% OFF ×3 uses + counts 1/6 toward FREE figure)",
          "Official MISIÓN13 collector box"
        ]
      },
      desc: {
        es: "Articulaciones firmes de inyección con más de 30 puntos de movimiento para batallas de escritorio y stop-motion sin romperse. Llega armada y lista para sacar de la caja.",
        en: "Tight injection-molded joints with 30+ points of articulation built for desk battles and stop-motion without snapping. Arrives pre-assembled right out of the box."
      }
    },
    {
      id: "filo-oscuro",
      sku: "M13-688-Y1-REDBLK",
      num: "#03",
      category: "bosses",
      preAssembled: false,
      prices: { USD: 28.99, MXN: 579, EUR: 27.99 },
      compare: { USD: 35.99, MXN: 719, EUR: 34.99 },
      badge: { es: "NUEVO BOSS · DOBLE COLOR", en: "NEW BOSS · DUAL-COLOR" },
      badgeShort: { es: "FILO OSCURO", en: "SHADOW BLADE" },
      badgeTone: "crimson",
      image: "assets/prod-real-filo-oscuro-hero.jpg",
      gallery: ["assets/prod-real-filo-oscuro-hero.jpg"],
      title: { es: "Filo Oscuro — Jefe Doble Color", en: "Filo Oscuro — Dual-Color Boss" },
      subtitle: {
        es: "Armadura carmesí, negro y dorado + espada pesada + 4 filos tácticos",
        en: "Crimson, black & gold armor + heavy broadsword + 4 tactical blades"
      },
      specs: {
        height: "15 cm",
        joints: { es: "35+ Poses", en: "35+ Joints" },
        ready: { es: "Kit Armable (10m)", en: "Snap-Build (10m)" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Jefe Filo Oscuro en armadura rojo/negro/oro (kit de encaje rápido sin pegamento)",
          "Arsenal épico: 1× Espada gigante carmesí + 4× espadas lanzables tácticas",
          "1× Tarjeta Coleccionable VIP #013 (15% OFF ×3 usos + cuenta 1/6 para figura GRATIS)"
        ],
        en: [
          "1× Filo Oscuro Boss figure in red/black/gold armor (tool-free snap-build kit)",
          "Epic arsenal: 1× Giant crimson broadsword + 4× tactical blades",
          "1× VIP Collector Card #013 (15% OFF ×3 uses + counts 1/6 toward FREE figure)"
        ]
      },
      desc: {
        es: "Uno de los jefes más agresivos del Lote 1: blindaje bicapa rojo y negro con detalles dorados, casco cornudo y una espada pesada diseñada para duelos contra todo el escuadrón RGB.",
        en: "One of Batch 1's fiercest bosses: layered crimson-and-black armor with gold accents, horned helm, and a heavy broadsword engineered to take on the entire RGB squad."
      }
    },
    {
      id: "clone-8",
      sku: "M13-688-C2-BLACK",
      num: "#04",
      category: "bosses",
      preAssembled: false,
      prices: { USD: 29.99, MXN: 599, EUR: 28.99 },
      compare: { USD: 36.99, MXN: 749, EUR: 35.99 },
      badge: { es: "TOPE DE GAMA · BUFANDA TELA", en: "FLAGSHIP · CLOTH SCARF" },
      badgeShort: { es: "CLONE #8", en: "CLONE #8" },
      badgeTone: "crimson",
      image: "assets/prod-real-clone8-hero.jpg",
      gallery: ["assets/prod-real-clone8-hero.jpg"],
      title: { es: "Clone #8 — Edición Táctica", en: "Clone #8 — Tactical Edition" },
      subtitle: {
        es: "Armadura sigilo con grabados \"08\" + bufanda de tela real + espada",
        en: "Stealth armor with \"08\" decals + real woven cloth scarf + blade"
      },
      specs: {
        height: "15 cm",
        joints: { es: "35+ Poses", en: "35+ Joints" },
        ready: { es: "Kit Armable (10m)", en: "Snap-Build (10m)" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Clone #8 en negro mate con detalles tácticos \"08\" (kit de encaje rápido)",
          "1× Bufanda táctica de tela real desgarrada (removible y posable)",
          "1× Espada larga táctica + manos intercambiables — sin tijeras ni pegamento",
          "1× Tarjeta Coleccionable VIP #013 incluida"
        ],
        en: [
          "1× Matte-black Clone #8 figure with \"08\" tactical armor decals (easy snap-build kit)",
          "1× Real woven tactical tattered cloth scarf (removable & poseable)",
          "1× Tactical greatsword + swap hands — zero glue or tools needed",
          "1× VIP Collector Card #013 included"
        ]
      },
      desc: {
        es: "Nuestra figura de colección tope de gama: armadura aerodinámica con detalles tácticos \"08\", espada larga y bufanda de tela real que da movimiento en cada pose.",
        en: "Our flagship stealth collector figure: sculpted matte armor with \"08\" tactical decals, greatsword, and a real woven cloth scarf built for dramatic poses."
      }
    },
    {
      id: "spider-mech",
      sku: "M13-688-65-BLACK",
      num: "#05",
      category: "bosses",
      preAssembled: false,
      prices: { USD: 28.99, MXN: 579, EUR: 27.99 },
      compare: { USD: 35.99, MXN: 719, EUR: 34.99 },
      badge: { es: "JEFE 2 EN 1 · ARAÑA MECH", en: "2-IN-1 BOSS · SPIDER-MECH" },
      badgeShort: { es: "2 EN 1 BOSS", en: "2-IN-1 BOSS" },
      badgeTone: "crimson",
      image: "assets/prod-real-spidermech-hero.jpg",
      gallery: ["assets/prod-real-spidermech-hero.jpg"],
      title: { es: "Aracno Spider-Mech — Jefe 2 en 1", en: "Aracno Spider-Mech — 2-in-1 Boss" },
      subtitle: {
        es: "Cazador táctico + Araña Mech de 8 patas acoplable + 5 armas",
        en: "Tactical hunter + detachable 8-leg Mech Spider + 5 weapons"
      },
      specs: {
        height: "14 cm + Araña",
        joints: { es: "45+ Poses", en: "45+ Joints" },
        ready: { es: "Kit Armable (10m)", en: "Snap-Build (10m)" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Cazador Táctico negro + 1× Araña Mech articulada de 8 patas",
          "Modo 2 en 1: acopla la araña a su espalda como mochila de combate o sepárala para pelear",
          "Arsenal completo: katana, hacha, sierra, blaster, pistola + 3 pares de manos",
          "1× Tarjeta Coleccionable VIP #013 incluida"
        ],
        en: [
          "1× Matte-black Tactical Hunter figure + 1× 8-legged articulated Mech Spider",
          "2-in-1 play: lock the Mech Spider onto his back as combat legs or detach it as a boss creature",
          "Full arsenal: katana, axe, sawblade, blaster, pistol + 3 pairs of swap hands",
          "1× VIP Collector Card #013 included"
        ]
      },
      desc: {
        es: "Dos juguetes en una sola caja: una araña robótica articulada que se engancha como mochila mecánica en la espalda del cazador o ataca por separado al escuadrón RGB.",
        en: "Two articulated bots in one box: an 8-legged cyber-spider that locks onto the hunter's back as mechanical combat arms—or detaches to battle your RGB squad solo."
      }
    },
    {
      id: "dummy-9",
      sku: "M13-688-95-PURPLE",
      num: "#06",
      category: "bosses",
      hasDummy9Variants: true,
      includesStand: true,
      preAssembled: false,
      prices: { USD: 28.99, MXN: 579, EUR: 27.99 },
      compare: { USD: 35.99, MXN: 719, EUR: 34.99 },
      badge: { es: "2 COLORES · INCLUYE BASE", en: "2 COLORS · STAND INCL." },
      badgeShort: { es: "CON BASE", en: "STAND INCL." },
      badgeTone: "gold",
      image: "assets/prod-real-dummy9-hero.jpg",
      gallery: ["assets/prod-real-dummy9-hero.jpg", "assets/prod-real-dummy9-clear-hero.jpg", "assets/prod-real-stand13-hero.jpg"],
      title: { es: "Unidad 9 — Cyber Mecha Translúcido", en: "Unidad 9 — Translucent Cyber Mecha" },
      subtitle: {
        es: "Armadura translúcida (Morado o Cristal) + alas, guadaña, sombrero ronin y base",
        en: "Translucent armor (Purple or Clear) + wings, scythe, ronin hat & stand"
      },
      specs: {
        height: "14 cm",
        joints: { es: "30+ Poses", en: "30+ Joints" },
        ready: { es: "Armable + Base", en: "Snap-Build + Stand" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Unidad 9 con armadura translúcida (disponible en Morado o Cristal)",
          "Equipamiento completo: alas mecánicas, guadaña, espada, sombrero ronin y 6 pares de manos",
          "1× Base articulada oficial incluida + 1× Tarjeta Coleccionable VIP #013"
        ],
        en: [
          "1× Unidad 9 figure with translucent armor (available in Purple or Crystal Clear)",
          "Loaded gear: detachable mechanical wings, scythe, greatsword, ronin hat & 6 hand pairs",
          "1× Articulated flying stand included + 1× VIP Collector Card #013"
        ]
      },
      desc: {
        es: "Edición Cyber Mecha con blindaje translúcido que deja ver el esqueleto interno articulado. Incluye alas desmontables, guadaña, sombrero ronin y su propia base aérea.",
        en: "Translucent cyber-mecha armor showcasing the articulated inner skeleton. Comes loaded with detachable wings, scythe, ronin hat, 6 pairs of hands, and its own flying stand."
      }
    },
    {
      id: "pack-boss-duel",
      sku: "M13-BUNDLE-BOSS-DUEL",
      num: "#07",
      category: "bundles",
      includesStand: true,
      freeShipBundle: true,
      preAssembled: false,
      prices: { USD: 45.99, MXN: 919, EUR: 44.99 },
      compare: { USD: 58.97, MXN: 1177, EUR: 57.97 },
      badge: { es: "DUELO ÉPICO · ENVÍO GRATIS", en: "BOSS DUEL · FREE SHIP" },
      badgeShort: { es: "DUELO BOSS", en: "BOSS DUEL" },
      badgeTone: "crimson",
      image: "assets/prod-real-boss-duel-hero.jpg",
      gallery: [
        "assets/prod-real-boss-duel-hero.jpg",
        "assets/prod-real-filo-oscuro-hero.jpg",
        "assets/squad-red.jpg",
        "assets/prod-real-spidermech-hero.jpg",
        "assets/prod-real-dummy9-hero.jpg"
      ],
      title: { es: "Pack Duelo Boss (1 Base + 1 Jefe + Base)", en: "Boss Duel Pack (1 Base + 1 Boss + Stand)" },
      subtitle: {
        es: "1 Héroe Base 13 armado + 1 Jefe Boss a elegir + Base \"13\" + Envío GRATIS",
        en: "1 Pre-built Core Hero + 1 Boss Kit of choice + Free Stand + FREE Ship"
      },
      specs: {
        height: "2× 14–15 cm",
        joints: { es: "65+ Poses", en: "65+ Total Joints" },
        ready: { es: "1 Armada + 1 Kit", en: "1 Pre-Built + 1 Kit" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Figura Escuadrón Base 13 (100% armada) + 1× Jefe Boss (Filo Oscuro, Aracno o Unidad 9)",
          "1× Base Stop-Motion oficial \"13\" GRATIS + 2× Tarjetas VIP #013",
          "Envío GRATIS garantizado (incluso aplicando cupón 15% OFF)"
        ],
        en: [
          "1× Pre-assembled Core Squad 13 figure + 1× Boss Kit (Filo Oscuro, Aracno, or Unidad 9)",
          "1× FREE Official \"13\" Action Stand + 2× VIP Collector Cards #013",
          "Guaranteed FREE shipping (even when using a 15% OFF card code)"
        ]
      },
      desc: {
        es: "Listo para armar el duelo definitivo en tu escritorio: ahorra frente a comprar por separado y llévate héroe + jefe + base stop-motion con envío gratis.",
        en: "Everything needed for an instant boss battle right on your desk: saves vs. buying separately and bundles Hero + Boss + free Stand with guaranteed free shipping."
      }
    },
    {
      id: "pack-squad-6",
      sku: "M13-BUNDLE-SQUAD-6",
      num: "#08",
      category: "bundles",
      includesStand: true,
      freeShipBundle: true,
      preAssembled: true,
      prices: { USD: 79.99, MXN: 1599, EUR: 79.99 },
      compare: { USD: 139.92, MXN: 2792, EUR: 139.92 },
      badge: { es: "6 COLORES · AHORRA {save6} VS 2× TRÍO", en: "ALL 6 COLORS · SAVE {save6} VS 2× TRIO" },
      badgeShort: { es: "6× BASE", en: "6-PACK" },
      badgeTone: "emerald",
      image: "assets/prod-real-6pack-hero.jpg",
      gallery: ["assets/prod-real-6pack-hero.jpg", "assets/prod-real-trio-rgb.jpg", "assets/prod-real-stand13-hero.jpg"],
      title: { es: "Pack Escuadrón Completo 6× + 2 Bases", en: "Full 6-Color Base Squad + 2 Free Stands" },
      subtitle: {
        es: "Los 6 colores Base 13 armados + 2 Bases \"13\" + 6 Tarjetas VIP = ¡1 Figura GRATIS!",
        en: "All 6 Base 13 colors pre-built + 2 Stands + 6 VIP Cards = 1 FREE Figure!"
      },
      specs: {
        height: "6× 14 cm",
        joints: { es: "180+ Poses", en: "180+ Total Joints" },
        ready: { es: "100% Armadas", en: "Pre-Assembled" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "6× Figuras Escuadrón Base 13 (Rojo, Azul, Verde, Blanco, Negro y Amarillo — 100% armadas)",
          "2× Bases Stop-Motion oficiales \"13\" GRATIS",
          "6× Tarjetas VIP #013 con 6 códigos únicos (¡canjeables directo por 1 figura extra GRATIS con envío $0!)",
          "Envío GRATIS garantizado — ahorra {save6} frente a comprar 2 Packs de 3"
        ],
        en: [
          "6× Core Squad 13 figures (Red, Blue, Green, White, Black & Yellow — 100% pre-assembled)",
          "2× FREE Official \"13\" Action Stands",
          "6× VIP Cards #013 with 6 unique codes (instantly qualifies for 1 extra FREE figure shipped $0!)",
          "Guaranteed FREE shipping — saves {save6} vs. buying two 3-Packs"
        ]
      },
      desc: {
        es: "La forma más inteligente de conseguir los 6 colores del Escuadrón Base 13 en un solo pedido: más barato que dos Packs de 3, trae 2 bases gratis y 6 códigos únicos.",
        en: "The smartest way to own all 6 Core Squad 13 colors in one shot: saves {save6} vs. two 3-Packs, packed with 2 free stands and 6 unique collector codes."
      }
    },
    {
      id: "pack-boss-vault",
      sku: "M13-BUNDLE-BOSS-VAULT",
      num: "#09",
      featured: true,
      category: "bundles",
      includesStand: true,
      freeShipBundle: true,
      preAssembled: false,
      prices: { USD: 99.99, MXN: 1999, EUR: 99.99 },
      compare: { USD: 166.92, MXN: 3332, EUR: 163.92 },
      badge: { es: "EDICIÓN 3+3 BOSS · ENVÍO GRATIS", en: "3+3 BOSS VAULT · FREE SHIP" },
      badgeShort: { es: "BÓVEDA 3+3", en: "3+3 VAULT" },
      badgeTone: "gold",
      image: "assets/prod-real-boss-vault-hero.jpg",
      gallery: [
        "assets/prod-real-boss-vault-hero.jpg",
        "assets/prod-real-trio-rgb.jpg",
        "assets/prod-real-filo-oscuro-hero.jpg",
        "assets/prod-real-spidermech-hero.jpg",
        "assets/prod-real-dummy9-hero.jpg"
      ],
      title: { es: "Bóveda Boss 3+3 (3 Héroes + 3 Jefes)", en: "3+3 Boss Collector Vault (3 Heroes + 3 Bosses)" },
      subtitle: {
        es: "Trío RGB armado + 3 Jefes Gigantes + 2 Bases \"13\" + 6 Tarjetas VIP #013",
        en: "Pre-built RGB Trio + 3 Giant Bosses + 2 Stands + 6 VIP Cards #013"
      },
      specs: {
        height: "6× 14–15 cm",
        joints: { es: "210+ Poses", en: "210+ Total Joints" },
        ready: { es: "3 Armadas + 3 Kits", en: "3 Pre-Built + 3 Kits" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "3× Escuadrón Base 13 armados (Rojo, Azul y Verde) + 3× Jefes Boss (Filo Oscuro, Aracno y Unidad 9)",
          "2× Bases Stop-Motion oficiales \"13\" GRATIS",
          "6× Tarjetas Coleccionables VIP #013 con 6 códigos únicos (arte surtido al azar; ¡6 códigos = 1 figura extra GRATIS!)",
          "Envío GRATIS garantizado — el regalo definitivo de cumpleaños o colección"
        ],
        en: [
          "3× Pre-built RGB Core Squad + 3× Boss Kits (Filo Oscuro, Aracno Spider & Unidad 9)",
          "2× FREE Official \"13\" Action Stands",
          "6× VIP Collector Cards #013 with 6 unique codes (random assorted artworks; 6 codes = 1 FREE figure!)",
          "Guaranteed FREE shipping — the ultimate gift & collector vault"
        ]
      },
      desc: {
        es: "Todo el universo del Lote 1 en una sola entrega: el trío RGB armado enfrentándose a 3 jefes gigantes con 2 bases y 6 códigos VIP únicos incluidos.",
        en: "The entire Batch 1 universe in one delivery: the pre-assembled RGB trio squaring off against 3 giant bosses with 2 free stands and 6 unique VIP codes."
      }
    },
    {
      id: "action-stand-13",
      sku: "M13-688-25-STAND",
      num: "#10",
      category: "accessories",
      isUpsell: true,
      preAssembled: true,
      prices: { USD: 9.99, MXN: 199, EUR: 9.99 },
      compare: { USD: 12.99, MXN: 259, EUR: 12.99 },
      badge: { es: "ACCESORIO · 60% OFF AL AÑADIR CON FIGURA", en: "ACCESSORY · 60% OFF AS CART ADD-ON" },
      badgeShort: { es: "BASE \"13\"", en: "STAND" },
      badgeTone: "emerald",
      image: "assets/prod-real-stand13-hero.jpg",
      gallery: ["assets/prod-real-stand13-hero.jpg", "assets/prod-real-trio-rgb.jpg"],
      title: { es: "Base Stop-Motion Oficial \"13\"", en: "Official \"13\" Action Stand" },
      subtitle: {
        es: "Base grabada \"13\" + brazo articulado · ¡Solo {standAddon} al añadirla con cualquier figura!",
        en: "Embossed \"13\" base + pose arm · Only {standAddon} as a cart add-on with any figure!"
      },
      specs: {
        height: "Base 9×8 cm",
        joints: { es: "3 Bisagras", en: "3 Hinges" },
        ready: { es: "Pinza incluida", en: "Waist Clamp" },
        ages: { es: "6+ Años", en: "Ages 6+" }
      },
      inBox: {
        es: [
          "1× Base negra mate con relieve oficial \"13\"",
          "1× Brazo articulado de 3 bisagras + pinza de cintura compatible con todas las figuras",
          "Tip pro: viene GRATIS en Packs de 2/3/6 y cuesta solo {standAddon} como extra dentro del carrito"
        ],
        en: [
          "1× Matte-black display base embossed with \"13\"",
          "1× Sturdy 3-hinge pose arm + waist clamp (fits all MISIÓN13 figures & bosses)",
          "Pro tip: included FREE in 2/3/6-Packs and just {standAddon} as an in-cart add-on!"
        ]
      },
      desc: {
        es: "El secreto para lograr saltos en el aire, patadas voladoras y escenas de stop-motion estables con cualquiera de nuestras figuras.",
        en: "The secret behind mid-air jumps, flying kicks, and rock-steady stop-motion shots across every MISIÓN13 figure."
      }
    }
  ],

  // 16 Remaining Catalog Products — "IN DEVELOPMENT / PRÓXIMAMENTE" with Live D1 Wishlist Telemetry!
  upcomingProducts: [
    {
      sku: "688-H1",
      tag: { es: "EN DESARROLLO · LOTE 2", en: "IN DEVELOPMENT · WAVE 2" },
      category: { es: "EXHIBIDOR", en: "DISPLAY" },
      image: "assets/prod-real-pod-hero.jpg",
      title: { es: "Cápsula Vitrina Oficial \"13\"", en: "Official \"13\" Display Pod" },
      blurb: { es: "Vitrina hexagonal con puertas transparentes y soporte integrado para exhibir tu figura favorita.", en: "Hexagonal showcase capsule with clear double doors and built-in action stand." }
    },
    {
      sku: "688-J2",
      tag: { es: "EN DESARROLLO · LOTE 2", en: "IN DEVELOPMENT · WAVE 2" },
      category: { es: "CABALLERO", en: "KNIGHT" },
      image: "assets/upcoming/up-688-j2-knight.jpg",
      title: { es: "Caballero Blindado (Chivalry)", en: "Armored Chivalry Knight" },
      blurb: { es: "Armadura medieval negra metálica con 3 cascos intercambiables, escudo y doble espada.", en: "Metallic dark medieval armor with 3 interchangeable helmets, shield & dual greatswords." }
    },
    {
      sku: "3009-8",
      tag: { es: "EN DESARROLLO · EDICIÓN ÉPICA", en: "IN DEVELOPMENT · EPIC EDITION" },
      category: { es: "CABALLERÍA", en: "CAVALRY" },
      image: "assets/upcoming/up-3009-8-cavalry.jpg",
      title: { es: "Jinete Real & Corcel de Guerra", en: "Royal Knight & Warhorse Set" },
      blurb: { es: "Caballero plateado articulado con capa + corcel de guerra totalmente posable.", en: "Silver armored knight with cloak + fully articulated warhorse mount." }
    },
    {
      sku: "688-AK2",
      tag: { es: "EN DESARROLLO · JEFE", en: "IN DEVELOPMENT · BOSS" },
      category: { es: "NO-MUERTO", en: "UNDEAD" },
      image: "assets/upcoming/up-688-ak2-undead.jpg",
      title: { es: "Caballero No-Muerto (2 en 1)", en: "Undead Knight (2-in-1)" },
      blurb: { es: "Esqueleto articulado con armadura dorada desmontable, capa rasgada, escudo y lanza.", en: "Articulated skeleton with removable weathered gold armor, cape, shield & sword." }
    },
    {
      sku: "688-M1",
      tag: { es: "EN DESARROLLO · MONTURA", en: "IN DEVELOPMENT · MOUNT" },
      category: { es: "MONTURA", en: "MOUNT" },
      image: "assets/upcoming/up-688-m1-warhorse.jpg",
      title: { es: "Corcel de Guerra — Acero Oscuro", en: "Armored Warhorse — Dark Steel" },
      blurb: { es: "Caballo articulado con barda de combate negra y plateada, compatible con el Escuadrón 13.", en: "Fully posable dark-armored warhorse compatible with Squad 13 & Knight figures." }
    },
    {
      sku: "688-M3",
      tag: { es: "EN DESARROLLO · MONTURA", en: "IN DEVELOPMENT · MOUNT" },
      category: { es: "MONTURA", en: "MOUNT" },
      image: "assets/upcoming/up-688-m3-goldhorse.jpg",
      title: { es: "Corcel de Guerra — Oro Real", en: "Armored Warhorse — Royal Gold" },
      blurb: { es: "Edición blanca y dorada con armadura real articulada para escenas épicas.", en: "White-and-gold royal warhorse with articulated legs, neck & combat barding." }
    },
    {
      sku: "688-G1",
      tag: { es: "EN DESARROLLO · CRIATURA", en: "IN DEVELOPMENT · CREATURE" },
      category: { es: "MECHA", en: "MECHA" },
      image: "assets/upcoming/up-688-g1-beetle.jpg",
      title: { es: "Rey Escarabajo Mecha", en: "Insect King Beetle Mecha" },
      blurb: { es: "Escarabajo rinoceronte robótico con alas desplegables, patas articuladas y cañón dorsal.", en: "Articulated mechanical rhinoceros beetle with unfolding wings and dorsal cannon." }
    },
    {
      sku: "688-B1",
      tag: { es: "EN DESARROLLO · CRIATURA", en: "IN DEVELOPMENT · CREATURE" },
      category: { es: "GUERRERO", en: "WARRIOR" },
      image: "assets/upcoming/up-688-b1-orc.jpg",
      title: { es: "Guerrero Orco Articulado", en: "Articulated Orcish Warrior" },
      blurb: { es: "Guerrero orco verde con cabezas intercambiables, armadura tribal y garrote.", en: "Green orc warrior with swappable heads, tribal armor and battle club." }
    },
    {
      sku: "688-L11",
      tag: { es: "EN DESARROLLO · DÚO", en: "IN DEVELOPMENT · DUO" },
      category: { es: "FANTASMA", en: "GHOST" },
      image: "assets/upcoming/up-688-l11-ghost-red.jpg",
      title: { es: "Caballeros Fantasma Carmesí", en: "Crimson Ghost Knights" },
      blurb: { es: "Guerreros esqueleto vikingo y samurái en acabado carmesí con escudos y hachas.", en: "Crimson skeleton Viking & samurai warriors armed with battle shields and axes." }
    },
    {
      sku: "688-L13",
      tag: { es: "EN DESARROLLO · DÚO", en: "IN DEVELOPMENT · DUO" },
      category: { es: "FANTASMA", en: "GHOST" },
      image: "assets/upcoming/up-688-l13-ghost-grn.jpg",
      title: { es: "Caballeros Fantasma Tóxico", en: "Toxic Ghost Knights" },
      blurb: { es: "Edición verde neón con estandarte calavera, casco con cuernos y hacha pesada.", en: "Neon-green ghost skeleton knights with skull banner, horned helm & battle axe." }
    },
    {
      sku: "688-K1",
      tag: { es: "EN DESARROLLO · EJÉRCITO", en: "IN DEVELOPMENT · ARMY" },
      category: { es: "ESQUELETO", en: "SKELETON" },
      image: "assets/upcoming/up-688-k1-skeleton.jpg",
      title: { es: "Legión Esqueleto (6 Colores)", en: "Skeleton Soldier Legion (6 Colors)" },
      blurb: { es: "Esqueletos articulados en blanco, dorado, verde neón, rojo y plata para armar batallas masivas.", en: "Articulated skeleton soldiers in 6 colors for massive tabletop battles." }
    },
    {
      sku: "688-Z101",
      tag: { es: "EN DESARROLLO · ENJAMBRE", en: "IN DEVELOPMENT · SWARM" },
      category: { es: "MECHA", en: "MECHA" },
      image: "assets/upcoming/up-688-z101-spiders.jpg",
      title: { es: "Enjambre Arañas Mech (6 Colores)", en: "Mech Spider Swarm (6 Colors)" },
      blurb: { es: "Arañas robóticas sueltas de 8 patas en azul, rojo, naranja, negro, blanco y plata.", en: "Standalone 8-leg cyber spiders in 6 bold colors—mix or attach to your squad." }
    },
    {
      sku: "688-A101",
      tag: { es: "EN DESARROLLO · MINI SERIE", en: "IN DEVELOPMENT · MINI SERIES" },
      category: { es: "ESCUDRÓN", en: "SQUAD" },
      image: "assets/upcoming/up-688-a101-warriors.jpg",
      title: { es: "Mini Guerreros Blindados", en: "Armored Warriors Mini Series" },
      blurb: { es: "Colección de caballeros blindados en oro, plata, azul y carmesí con capas y escudos.", en: "Armored knight warriors in gold, silver, blue & crimson with shields and capes." }
    },
    {
      sku: "688-96",
      tag: { es: "EN DESARROLLO · MECHA", en: "IN DEVELOPMENT · MECHA" },
      category: { es: "MECHA", en: "MECHA" },
      image: "assets/upcoming/up-688-96-mecha9solid.jpg",
      title: { es: "Unidad 9 — Blindaje Sólido Mate", en: "Unidad 9 — Solid Matte Edition" },
      blurb: { es: "Versión compacta de Unidad 9 en blanco, rojo, azul y gris con base articulada.", en: "Compact solid-armor Unidad 9 edition in matte white, red, blue & gray with stand." }
    },
    {
      sku: "688-26",
      tag: { es: "EN DESARROLLO · STOP-MOTION", en: "IN DEVELOPMENT · STOP-MOTION" },
      category: { es: "ACCESORIO", en: "ACCESSORY" },
      image: "assets/upcoming/up-688-26-hexstand.jpg",
      title: { es: "Base Hexagonal Pro (Multi-Anclaje)", en: "Pro Hex Action Stand (Multi-Peg)" },
      blurb: { es: "Base hexagonal extragrande de 15.5 cm para combates aéreos de 2 o más figuras a la vez.", en: "Oversized 15.5 cm modular hex stage built for multi-figure aerial stop-motion scenes." }
    },
    {
      sku: "3009-2",
      tag: { es: "EN DESARROLLO · CUSTOM LAB", en: "IN DEVELOPMENT · CUSTOM LAB" },
      category: { es: "CUSTOM", en: "CUSTOM" },
      image: "assets/upcoming/up-3009-2-airbrush.jpg",
      gallery: ["assets/upcoming/up-3009-2-airbrush.jpg", "assets/upcoming/up-3009-3-markers.jpg"],
      title: { es: "Kit Aerógrafo Custom + 12 Marcadores", en: "Cordless Airbrush & 12-Marker Custom Kit" },
      blurb: { es: "Aerógrafo inalámbrico sin compresor + set de marcadores metálicos para pintar tus propias figuras.", en: "Cordless marker airbrush + metallic custom paint markers to design your own figures." }
    }
  ],

  // Squad Builder Tiers (Exact Locked Multi-Currency Ladder!)
  bundleTiers: [
    {
      id: "tier1",
      count: 1,
      prices: { USD: 19.99, MXN: 399, EUR: 19.99 },
      compare: { USD: 24.99, MXN: 499, EUR: 24.99 },
      tagEs: "1 FIGURA ARMADA",
      tagEn: "1 PRE-BUILT FIGURE",
      modalTagEs: "INDIVIDUAL",
      modalTagEn: "SINGLE"
    },
    {
      id: "tier2",
      count: 2,
      includesStand: true,
      prices: { USD: 33.99, MXN: 679, EUR: 33.99 },
      compare: { USD: 49.97, MXN: 997, EUR: 49.97 },
      tagEs: "AHORRA 32% · BASE GRATIS",
      tagEn: "SAVE 32% · FREE STAND",
      modalTagEs: "PACK 2 + BASE",
      modalTagEn: "2-PACK + STAND"
    },
    {
      id: "tier3",
      count: 3,
      includesStand: true,
      freeShipBundle: true,
      prices: { USD: 44.99, MXN: 899, EUR: 44.99 },
      compare: { USD: 69.96, MXN: 1396, EUR: 69.96 },
      tagEs: "🔥 ENVÍO + BASE GRATIS",
      tagEn: "🔥 FREE SHIP + STAND",
      modalTagEs: "ENVÍO + BASE GRATIS",
      modalTagEn: "FREE SHIP + STAND"
    },
    {
      id: "tier6",
      count: 6,
      includesStand: true,
      freeShipBundle: true,
      prices: { USD: 79.99, MXN: 1599, EUR: 79.99 },
      compare: { USD: 139.92, MXN: 2792, EUR: 139.92 },
      tagEs: "👑 6× · AHORRA {save6} VS 2× TRÍO",
      tagEn: "👑 6-PACK · SAVE {save6} VS 2× TRIO",
      modalTagEs: "6× · ENVÍO + 2 BASES",
      modalTagEn: "6-PACK · FREE SHIP"
    }
  ],

  // Meet the Squad (6 Batch 1 Core Colors — Synced with Real Studio Photos!)
  squad: [
    {
      id: "red",
      productId: "squad-base",
      colorId: "red",
      featured: true,
      accent: "#e11d28",
      barColor: "#e11d28",
      image: "assets/squad-red.jpg",
      overall: 88,
      name: { es: "Rojo", en: "Red" },
      badge: { es: "TRÍO RGB · LÍDER", en: "RGB TRIO · LEADER" },
      weapon: { es: "Katana + Hacha + Pistola (incluidas)", en: "Katana + Axe + Pistol (included)" },
      bio: {
        es: "El corazón rebelde de MISIÓN13. Nunca retrocede, incluso cuando el escuadrón se enfrenta a jefes mecánicos gigantes.",
        en: "The fearless heart of MISIÓN13. Never backs down—even when the squad faces towering mech bosses."
      },
      stats: { power: 88, speed: 85, control: 82 }
    },
    {
      id: "white",
      productId: "squad-base",
      colorId: "white",
      accent: "#cbd5e1",
      barColor: "#94a3b8",
      image: "assets/squad-white.jpg",
      overall: 83,
      name: { es: "Blanco", en: "White" },
      badge: { es: "ÉLITE · ESTRATEGA", en: "ELITE · STRATEGIST" },
      weapon: { es: "Pistola Táctica + Katana (incluidas)", en: "Tactical Pistol + Katana (included)" },
      bio: {
        es: "Frío, calculador y siempre dos pasos adelante. Supera en táctica al escuadrón básico... aunque nadie sabe de qué lado está.",
        en: "Calm, sharp, and always two steps ahead. Outplays the base squad in strategy—though nobody knows whose side he's on."
      },
      stats: { power: 78, speed: 82, control: 89 }
    },
    {
      id: "black",
      productId: "squad-base",
      colorId: "black",
      accent: "#64748b",
      barColor: "#475569",
      image: "assets/real-squad-dark.jpg",
      overall: 82,
      name: { es: "Negro", en: "Black" },
      badge: { es: "SIGILO · OPERACIONES", en: "STEALTH · SPEC-OPS" },
      weapon: { es: "Katana Nocturna + Set Completo", en: "Shadow Katana + Full Gear" },
      bio: {
        es: "Silencioso e implacable en la oscuridad. Aparece cuando el escuadrón necesita un golpe táctico de precisión.",
        en: "Silent and relentless in the dark. Strikes only when the squad needs a decisive tactical ambush."
      },
      stats: { power: 84, speed: 83, control: 80 }
    },
    {
      id: "yellow",
      productId: "squad-base",
      colorId: "yellow",
      accent: "#eab308",
      barColor: "#eab308",
      image: "assets/squad-yellow.jpg",
      overall: 78,
      name: { es: "Amarillo", en: "Yellow" },
      badge: { es: "GOLPEADOR · EXPLOSIVO", en: "STRIKER · EXPLOSIVE" },
      weapon: { es: "Hacha de Combate + Katana", en: "Battle Axe + Katana" },
      bio: {
        es: "Impulsivo, ruidoso y lleno de fuerza. Cuando entra a una batalla de escritorio, pocos aguantan su ritmo.",
        en: "Unpredictable, loud, and packing serious punch. Once fired up on the desk, almost nobody matches his pace."
      },
      stats: { power: 82, speed: 76, control: 74 }
    },
    {
      id: "blue",
      productId: "squad-base",
      colorId: "blue",
      accent: "#3b82f6",
      barColor: "#3b82f6",
      image: "assets/squad-blue.jpg",
      overall: 76,
      name: { es: "Azul", en: "Blue" },
      badge: { es: "TRÍO RGB · DUELISTA", en: "RGB TRIO · DUELIST" },
      weapon: { es: "Pistola Rápida + Hacha + Katana", en: "Rapid Pistol + Axe + Katana" },
      bio: {
        es: "El gran rival y compañero de Rojo. Equilibrado, veloz y siempre entrenando para superar su propio límite.",
        en: "Red's classic rival and teammate. Balanced, quick on his feet, and always pushing to level up."
      },
      stats: { power: 74, speed: 80, control: 74 }
    },
    {
      id: "green",
      productId: "squad-base",
      colorId: "green",
      accent: "#22c55e",
      barColor: "#22c55e",
      image: "assets/squad-green.jpg",
      overall: 73,
      name: { es: "Verde", en: "Green" },
      badge: { es: "TRÍO RGB · IMPREDECIBLE", en: "RGB TRIO · WILDCARD" },
      weapon: { es: "Set Clásico Completo + 3 Pares de Manos", en: "Full Classic Weapon Set + 3 Hand Pairs" },
      bio: {
        es: "Leal, divertido y siempre atrapado en medio del caos. Puede ser el mejor amigo del equipo... o el bromista perfecto.",
        en: "Loyal, jumpy, and always stuck in the middle of chaos. Either your best teammate—or the sneakiest wildcard."
      },
      stats: { power: 69, speed: 75, control: 75 }
    }
  ],

  episodes: [
    {
      youtubeId: "M3WtgOHxDiY",
      url: "https://www.youtube.com/shorts/M3WtgOHxDiY",
      tag: { es: "FIGURAS REALES · 7.6M+ VISTAS", en: "REAL FIGURES · 7.6M+ VIEWS" },
      title: { es: "Siempre Igual: Rojo, Azul y Amarillo", en: "Every Single Time: Red, Blue & Yellow" },
      blurb: {
        es: "Mira al escuadrón físico real en uno de los cortos más virales de @mision13.",
        en: "Watch the real physical squad in one of @mision13's biggest viral shorts."
      }
    },
    {
      youtubeId: "w7hNFUkl_4k",
      url: "https://www.youtube.com/shorts/w7hNFUkl_4k",
      tag: { es: "FIGURAS REALES · 3.5M+ VISTAS", en: "REAL FIGURES · 3.5M+ VIEWS" },
      title: { es: "Verde y Rosa: Una Historia Mal Contada", en: "Green & Pink: A Misunderstood Story" },
      blurb: {
        es: "Las figuras físicas protagonizan uno de los episodios favoritos de los fans.",
        en: "Real physical figures star in one of fans' all-time favorite stories."
      }
    },
    {
      youtubeId: "kc8sCvB4Z_8",
      url: "https://www.youtube.com/shorts/kc8sCvB4Z_8",
      tag: { es: "FIGURAS REALES · 3.1M+ VISTAS", en: "REAL FIGURES · 3.1M+ VIEWS" },
      title: { es: "Historia de Azul: ¿Cuál Es Su Secreto?", en: "Blue's Story: What Is His Secret?" },
      blurb: {
        es: "Azul y Amarillo en stop-motion real sobre escritorio — exactamente como puedes grabarlo en casa.",
        en: "Blue & Yellow in real tabletop stop-motion—just like you can film at home."
      }
    }
  ],

  faq: {
    es: [
      {
        q: "¿Cuánto tarda el envío, cuesta aduanas y cómo consigo envío gratis?",
        a: "México: 2–5 días hábiles desde centro de envío local (cero cobros sorpresa de aduana). EE. UU. y España: 5–12 días hábiles con impuestos incluidos y código de rastreo. El envío estándar cuesta {flatShip}, y todos nuestros Packs (Trío RGB, Duelo Boss, 6× Base y Bóveda 3+3) o pedidos desde {freeShip} tienen ENVÍO GRATIS garantizado — incluso usando tu cupón 15% OFF."
      },
      {
        q: "¿Cómo funciona la Tarjeta Coleccionable VIP #013 (15% OFF y figura GRATIS)?",
        a: "Cada caja incluye 1 Tarjeta VIP #013 con un código raspable único de 8 caracteres. Ese código te da 15% OFF hasta 3 veces (puedes usarlo tú y compartirlo con 2 amigos por WhatsApp). Además, al juntar cualquier combinación de 6 códigos únicos en mision13.com/qr, te enviamos 1 figura Base 13 100% GRATIS con envío pagado ($0)."
      },
      {
        q: "¿Cuáles figuras llegan ya armadas y cuáles son kit armable?",
        a: "Total transparencia: toda la línea Escuadrón Base 13 (individuales, Trío RGB y Pack 6×) llega 100% armada, lista para jugar. Las ediciones Jefes & Mechas (Filo Oscuro, Clone #8, Aracno Spider-Mech y Unidad 9) llegan como kit de encaje rápido (~10 min, cero tijeras ni pegamento)."
      },
      {
        q: "¿Para qué sirve el botón 'Add to Wishlist' en los productos En Desarrollo?",
        a: "¡Tú decides qué producimos en el Lote 2! Cada clic en 'Añadir a Wishlist' suma un voto real a nuestra lista de fabricación: los modelos más votados por la comunidad serán los primeros en entrar a producción."
      }
    ],
    en: [
      {
        q: "How fast is shipping, are there customs fees, and how do I get free shipping?",
        a: "Mexico: 2–5 business days from local fulfillment (zero surprise customs fees). US & Spain: 5–12 business days with tracked DDP delivery. Standard shipping is {flatShip}, and all Hero Bundles (RGB Trio, Boss Duel, 6-Pack Base, 3+3 Boss Vault) or orders over {freeShip} unlock guaranteed FREE shipping—even after applying a 15% OFF card code."
      },
      {
        q: "How does the VIP Collector Card #013 (15% OFF + FREE figure) work?",
        a: "Every figure box includes 1 VIP Collector Card #013 with a unique 8-character scratch code. Your code gives 15% OFF up to 3 times (use it yourself & share with 2 friends!). Plus, collecting any 6 unique codes at mision13.com/qr unlocks 1 Base 13 figure 100% FREE with $0 shipping."
      },
      {
        q: "Which figures arrive pre-assembled vs. snap-build kits?",
        a: "Full transparency: the entire Core Squad 13 line (singles, RGB Trio & 6-Pack) arrives 100% pre-assembled and ready to play. Boss & Mecha editions (Filo Oscuro, Clone #8, Aracno Spider-Mech & Unidad 9) arrive as tool-free snap-build kits (~10 min build, zero scissors or glue)."
      },
      {
        q: "What does 'Add to Wishlist' do on In-Development items?",
        a: "You decide what we manufacture in Batch 2! Every click on 'Add to Wishlist' records a real community vote—the most-wanted upcoming figures move straight to the top of our next factory run."
      }
    ]
  }
};
