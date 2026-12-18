/* MISIÓN13 · Preview only. Fixed market price lists for the five supported regions.
   Components are physical SKU strings. Preview data never allocates inventory. */
window.MISION13_PREVIEW = {
  defaultLang: "es",
  defaultCurrency: "USD",
  // Each market has a single, contiguous pair of standard rates in Shopify.
  // Minimums use the discounted goods total. All seven fixed packs ship free.
  delivery: {
    USD: { fee: 5.99, threshold: 33 },
    MXN: { fee: 119, threshold: 669 },
    EUR: { fee: 4.99, threshold: 33 },
    CLP: { fee: 6000, threshold: 31990 },
    PEN: { fee: 20, threshold: 125 }
  },
  products: [
    {
      id: "pack-trio-rgb", handle: "pack-trio-rgb", category: "bundles",
      title: {"es": "Trío RGB", "en": "RGB Trio"},
      prices: {"USD": 49.99, "MXN": 929, "EUR": 49.99, "PEN": 189.9, "CLP": 47990},
      eventPrices: {"USD": 44.99, "MXN": 899, "EUR": 44.99, "PEN": 169.9, "CLP": 42990},
      variants: [
        {"sku": "M13-BUNDLE-TRIO-RGB", "components": ["M13-688-51-RED", "M13-688-51-BLUE", "M13-688-51-GREEN", "M13-688-25-STAND"]},
      ]
    },
    {
      id: "squad-base", handle: "escuadron-base-13", category: "core",
      title: {"es": "Figura Base 13", "en": "Base 13 Figure"},
      prices: {"USD": 23.99, "MXN": 479, "EUR": 23.99, "PEN": 84.9, "CLP": 22990},
      eventPrices: {"USD": 19.99, "MXN": 399, "EUR": 19.99, "PEN": 74.9, "CLP": 18990},
      variants: [
        {"sku": "M13-688-51-RED", "image": "assets/squad-red.jpg", "label": {"es": "Rojo", "en": "Red"}},
        {"sku": "M13-688-51-BLUE", "image": "assets/squad-blue.jpg", "label": {"es": "Azul", "en": "Blue"}},
        {"sku": "M13-688-51-GREEN", "image": "assets/squad-green.jpg", "label": {"es": "Verde", "en": "Green"}},
        {"sku": "M13-688-51-WHITE", "image": "assets/squad-white.jpg", "label": {"es": "Blanco", "en": "White"}},
        {"sku": "M13-688-51-BLACK", "image": "assets/real-squad-dark.jpg", "label": {"es": "Negro", "en": "Black"}},
        {"sku": "M13-688-51-YELLOW", "image": "assets/squad-yellow.jpg", "label": {"es": "Amarillo", "en": "Yellow"}},
      ]
    },
    {
      id: "filo-oscuro", handle: "filo-oscuro-boss", category: "bosses",
      title: {"es": "Filo Oscuro", "en": "Filo Oscuro"},
      prices: {"USD": 37.99, "MXN": 749, "EUR": 35.99, "PEN": 142.9, "CLP": 36490},
      eventPrices: {"USD": 28.99, "MXN": 579, "EUR": 27.99, "PEN": 109.9, "CLP": 27990},
      variants: [
        {"sku": "M13-688-Y1-REDBLK", "image": "assets/prod-real-filo-oscuro-hero.jpg", "label": {"es": "Negro / Rojo", "en": "Black / Red"}},
        {"sku": "M13-688-Y2-WHTRED", "label": {"es": "Blanco / Rojo", "en": "White / Red"}},
        {"sku": "M13-688-Y3-WHTBLU", "label": {"es": "Blanco / Azul", "en": "White / Blue"}},
      ]
    },
    {
      id: "clone-8", handle: "clone-8-edicion-tactica", category: "bosses",
      title: {"es": "Clone 8", "en": "Clone 8"},
      prices: {"USD": 38.99, "MXN": 779, "EUR": 37.99, "PEN": 146.9, "CLP": 37490},
      eventPrices: {"USD": 29.99, "MXN": 599, "EUR": 28.99, "PEN": 112.9, "CLP": 28990},
      variants: [
        {"sku": "M13-688-C2-BLACK", "image": "assets/prod-real-clone8-hero.jpg", "label": {"es": "Negro Mate", "en": "Matte Black"}},
        {"sku": "M13-688-C1-WHITE", "label": {"es": "Blanco Táctico", "en": "Tactical White"}},
        {"sku": "M13-688-C4-GRAY", "label": {"es": "Gris Titanio", "en": "Titanium Gray"}},
      ]
    },
    {
      id: "spider-mech", handle: "aracno-spider-mech", category: "bosses",
      title: {"es": "Aracno Spider-Mech", "en": "Aracno Spider-Mech"},
      prices: {"USD": 37.99, "MXN": 749, "EUR": 35.99, "PEN": 142.9, "CLP": 36490},
      eventPrices: {"USD": 28.99, "MXN": 579, "EUR": 27.99, "PEN": 109.9, "CLP": 27990},
      variants: [
        {"sku": "M13-688-65-BLACK", "image": "assets/prod-real-spidermech-hero.jpg", "label": {"es": "Negro Mate", "en": "Matte Black"}},
        {"sku": "M13-688-62-RED", "label": {"es": "Rojo Carmesí", "en": "Crimson Red"}},
        {"sku": "M13-688-64-BLUE", "label": {"es": "Azul Cobalto", "en": "Cobalt Blue"}},
      ]
    },
    {
      id: "dummy-9", handle: "unidad-9-cyber-mecha", category: "bosses",
      title: {"es": "Unidad 9", "en": "Unidad 9"},
      prices: {"USD": 37.99, "MXN": 749, "EUR": 35.99, "PEN": 142.9, "CLP": 36490},
      eventPrices: {"USD": 28.99, "MXN": 579, "EUR": 27.99, "PEN": 109.9, "CLP": 27990},
      variants: [
        {"sku": "M13-688-95-PURPLE", "image": "assets/prod-real-dummy9-hero.jpg", "label": {"es": "Morado Translúcido", "en": "Translucent Purple"}},
        {"sku": "M13-688-91-CLEAR", "image": "assets/prod-real-dummy9-clear-hero.jpg", "label": {"es": "Cristal Translúcido", "en": "Translucent Crystal"}},
        {"sku": "M13-688-92-RED", "label": {"es": "Rojo Translúcido", "en": "Translucent Red"}},
      ]
    },
    {
      id: "pack-boss-duel", handle: "pack-duelo-boss", category: "bundles",
      title: {"es": "Duelo Boss", "en": "Boss Duel"},
      prices: {"USD": 54.99, "MXN": 939, "EUR": 54.99, "PEN": 209.9, "CLP": 52990},
      eventPrices: {"USD": 45.99, "MXN": 919, "EUR": 44.99, "PEN": 172.9, "CLP": 43990},
      variants: [
        {"sku": "M13-BUNDLE-DUEL-Y1", "components": ["M13-688-51-RED", "M13-688-Y1-REDBLK", "M13-688-25-STAND"], "label": {"es": "Rojo + Filo Oscuro", "en": "Red + Filo Oscuro"}},
        {"sku": "M13-BUNDLE-DUEL-65", "components": ["M13-688-51-RED", "M13-688-65-BLACK", "M13-688-25-STAND"], "label": {"es": "Rojo + Aracno Spider-Mech", "en": "Red + Aracno Spider-Mech"}},
        {"sku": "M13-BUNDLE-DUEL-95", "components": ["M13-688-51-RED", "M13-688-95-PURPLE", "M13-688-25-STAND"], "label": {"es": "Rojo + Unidad 9 Morado", "en": "Red + Purple Unidad 9"}},
      ]
    },
    {
      id: "pack-squad-6", handle: "pack-escuadron-completo-6", category: "bundles",
      title: {"es": "Escuadrón de seis", "en": "Six-Figure Squad"},
      prices: {"USD": 94.99, "MXN": 1799, "EUR": 94.99, "PEN": 359.9, "CLP": 89990},
      eventPrices: {"USD": 79.99, "MXN": 1599, "EUR": 79.99, "PEN": 299.9, "CLP": 76990},
      variants: [
        {"sku": "M13-BUNDLE-SQUAD-6", "components": ["M13-688-51-RED", "M13-688-51-BLUE", "M13-688-51-GREEN", "M13-688-51-WHITE", "M13-688-51-BLACK", "M13-688-51-YELLOW", "M13-688-25-STAND", "M13-688-25-STAND"]},
      ]
    },
    {
      id: "pack-boss-vault", handle: "boveda-boss-3-mas-3", category: "bundles",
      title: {"es": "Bóveda Boss 3 + 3", "en": "Boss Vault 3 + 3"},
      prices: {"USD": 129.99, "MXN": 2599, "EUR": 129.99, "PEN": 486.9, "CLP": 124990},
      eventPrices: {"USD": 99.99, "MXN": 1999, "EUR": 99.99, "PEN": 374.9, "CLP": 95990},
      variants: [
        {"sku": "M13-BUNDLE-BOSS-VAULT", "components": ["M13-688-51-RED", "M13-688-51-BLUE", "M13-688-51-GREEN", "M13-688-Y1-REDBLK", "M13-688-65-BLACK", "M13-688-95-PURPLE", "M13-688-25-STAND", "M13-688-25-STAND"]},
      ]
    },
    {
      id: "action-stand-13", handle: "base-stop-motion-13", category: "accessories",
      title: {"es": "Soporte para stop motion", "en": "Stop-Motion Stand 13"},
      prices: {"USD": 12.99, "MXN": 259, "EUR": 12.99, "PEN": 47.9, "CLP": 12990},
      eventPrices: {"USD": 9.99, "MXN": 199, "EUR": 9.99, "PEN": 36.9, "CLP": 9990},
      variants: [
        {"sku": "M13-688-25-STAND", "image": "assets/prod-real-stand13-hero.jpg"},
      ]
    },
    {
      id: "pack-duo-base-13", handle: "pack-duo-base-13", category: "bundles",
      title: {"es": "Dúo Base 13", "en": "Base 13 Duo"},
      prices: {"USD": 39.99, "MXN": 799, "EUR": 39.99, "PEN": 149.9, "CLP": 37990},
      eventPrices: {"USD": 33.99, "MXN": 679, "EUR": 33.99, "PEN": 126.9, "CLP": 32490},
      variants: [
        {"sku": "M13-BUNDLE-DUO-RB", "components": ["M13-688-51-RED", "M13-688-51-BLUE", "M13-688-25-STAND"]},
      ]
    },
  ],

  upcomingProducts: [
    {
      sku: "688-H1",
      tag: { es: "EN DESARROLLO · IDEA", en: "IN DEVELOPMENT · CONCEPT" },
      category: { es: "EXHIBIDOR", en: "DISPLAY" },
      image: "assets/prod-real-pod-hero.jpg",
      title: { es: "Cápsula Vitrina \"13\"", en: "\"13\" Display Pod" },
      blurb: { es: "Vitrina hexagonal con puertas transparentes y soporte integrado para exhibir tu figura favorita.", en: "Hexagonal showcase capsule with clear double doors and built-in action stand." }
    },
    {
      sku: "688-J2",
      tag: { es: "EN DESARROLLO · IDEA", en: "IN DEVELOPMENT · CONCEPT" },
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
      blurb: { es: "Esqueleto articulado con armadura dorada desmontable, capa rasgada, escudo y espada.", en: "Articulated skeleton with removable weathered gold armor, cape, shield & sword." }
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
      category: { es: "ESCUADRÓN", en: "SQUAD" },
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
      thumb: "assets/episode-M3WtgOHxDiY.jpg",
      url: "https://www.youtube.com/shorts/M3WtgOHxDiY",
      tag: { es: "FIGURAS REALES", en: "REAL FIGURES" },
      title: { es: "Siempre Igual: Rojo, Azul y Amarillo", en: "Every Single Time: Red, Blue & Yellow" },
      blurb: {
        es: "Rojo, Azul y Amarillo vuelven a compartir escena.",
        en: "Red, Blue and Yellow are back together."
      }
    },
    {
      youtubeId: "w7hNFUkl_4k",
      thumb: "assets/episode-w7hNFUkl_4k.jpg",
      url: "https://www.youtube.com/shorts/w7hNFUkl_4k",
      tag: { es: "FIGURAS REALES", en: "REAL FIGURES" },
      title: { es: "Verde y Rosa: Una Historia Mal Contada", en: "Green & Pink: A Misunderstood Story" },
      blurb: {
        es: "Descubre la historia de Verde y Rosa.",
        en: "Discover Green and Pink's story."
      }
    },
    {
      youtubeId: "kc8sCvB4Z_8",
      thumb: "assets/episode-kc8sCvB4Z_8.jpg",
      url: "https://www.youtube.com/shorts/kc8sCvB4Z_8",
      tag: { es: "FIGURAS REALES", en: "REAL FIGURES" },
      title: { es: "Historia de Azul: ¿Cuál Es Su Secreto?", en: "Blue's Story: What Is His Secret?" },
      blurb: {
        es: "Azul y Amarillo en stop-motion real sobre escritorio — exactamente como puedes grabarlo en casa.",
        en: "Blue & Yellow in real tabletop stop-motion—just like you can film at home."
      }
    }
  ],


  faq: {
    es: [
      { q: "¿Ya puedo comprar?", a: "Este catálogo es una muestra. Puedes comparar modelos y precios orientativos. No se aceptan pedidos ni pagos. Si tu navegador permite guardar datos, tu selección se conserva en esta pestaña al recargar." },
      { q: "¿Puedo cambiar los colores del pack?", a: "Cada pack tiene una combinación fija. En Duelo Boss puedes elegir entre tres jefes. Para cambiar de color en una figura individual, usa el selector del modelo." },
      { q: "¿Cuánto costará el envío?", a: "Elige el país en el menú de moneda. La vista previa calcula el envío estándar con el subtotal después de los descuentos de prueba. Los packs incluyen el envío. Los plazos y los importes finales están por confirmar." },
      { q: "¿Cómo se usa la lista de deseos?", a: "Marca tus ideas favoritas. Puedes quitar una marca con el mismo botón. El navegador guarda tu selección y una referencia aleatoria por voto. El recuento mide interés y no asegura que se fabrique el modelo." }
    ],
    en: [
      { q: "Can I buy anything yet?", a: "This is a preview. Compare models and sample prices here. Orders and payments are closed. Your selection stays in this tab on refresh if browser storage is available." },
      { q: "Can I change a pack's colors?", a: "Each pack has a fixed lineup. Boss Duel offers three Boss choices. To pick a different color for an individual figure, use its model selector." },
      { q: "What will delivery cost?", a: "Choose a country in the currency menu. The preview estimates standard shipping after the sample discounts. All packs include standard shipping. Final charges and delivery dates are still to be confirmed." },
      { q: "How does the wishlist work?", a: "Mark your favorite ideas. Tap again to remove a pick. Your browser saves your selection and a random reference for each vote. Totals show interest and don't guarantee production." }
    ]
  }
};
