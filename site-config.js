/**
 * ============================================================================
 *  MISIÓN13 — EASY WEBSITE CONTROL PANEL (Edit this file to update the site!)
 * ============================================================================
 *  You do NOT need to touch HTML or CSS for everyday updates.
 *  Edit links, stats, featured episodes, characters, analytics, or text below!
 */
window.MISION13_CONFIG = {
  // 1. OFFICIAL LINKS & CONTACT (Spanish primary channel @mision13)
  domain: "mision13.com",
  contactEmail: "mision13store@outlook.com",
  socials: {
    youtube: "https://www.youtube.com/@mision13?sub_confirmation=1",
    youtubeChannel: "https://www.youtube.com/@mision13",
    tiktok: "https://www.tiktok.com/@mision13oficial",
    instagram: "https://www.instagram.com/mision13oficial/"
  },

  // 2. COMMUNITY STATS
  stats: {
    youtube: "5.34M",
    tiktok: "645K",
    instagram: "116K"
  },

  // 3. TRAFFIC COUNTER & CLICK BEHAVIOR ANALYTICS ($0/mo, zero cookies, COPPA-safe)
  analytics: {
    firstPartyEndpoint: "/api/event",
    cloudflareToken: "",
    umamiWebsiteId: "",
    umamiScriptUrl: "https://cloud.umami.is/script.js"
  },

  // 4. DIRECT NATIVE-APP YOUTUBE EPISODE CARDS — 100% REAL PHYSICAL FIGURES (21.4M+ Views!)
  episodes: [
    {
      youtubeId: "mbhdH_FcwjY",
      thumb: "assets/episode-mbhdH_FcwjY.jpg",
      url: "https://www.youtube.com/shorts/mbhdH_FcwjY",
      tag: { es: "FIGURAS REALES · 11.2M+ VISTAS", en: "REAL FIGURES · 11.2M+ VIEWS" },
      title: {
        es: "La Razón por la que Rojo Tiene un Brazo de Negro",
        en: "Why Red Has a Black Arm"
      },
      blurb: {
        es: "Uno de los capítulos más vistos de @mision13 grabado con nuestras figuras físicas reales.",
        en: "One of @mision13's biggest hits—filmed with our real physical action figures."
      }
    },
    {
      youtubeId: "RBx3NTSNVbM",
      thumb: "assets/episode-RBx3NTSNVbM.jpg",
      url: "https://www.youtube.com/shorts/RBx3NTSNVbM",
      tag: { es: "FIGURAS REALES · 6.7M+ VISTAS", en: "REAL FIGURES · 6.7M+ VIEWS" },
      title: {
        es: "Historia de Azul: El Origen de Su Fuerza",
        en: "Blue's Story: The Origin of His Strength"
      },
      blurb: {
        es: "Mira a Azul, Rojo y Amarillo en acción real stop-motion sobre escritorio.",
        en: "Watch Blue, Red & Yellow in real tabletop stop-motion action."
      }
    },
    {
      youtubeId: "w7hNFUkl_4k",
      thumb: "assets/episode-w7hNFUkl_4k.jpg",
      url: "https://www.youtube.com/shorts/w7hNFUkl_4k",
      tag: { es: "FIGURAS REALES · 3.5M+ VISTAS", en: "REAL FIGURES · 3.5M+ VIEWS" },
      title: {
        es: "Verde y Rosa: Una Historia Mal Contada",
        en: "Green & Pink: A Misunderstood Story"
      },
      blurb: {
        es: "Las figuras físicas de Verde y Rosa protagonizan uno de los episodios favoritos de los fans.",
        en: "Real physical Green & Pink figures star in one of fans' all-time favorite stories."
      }
    }
  ],

  // 5. MEET THE SQUAD — 6 Core Real Studio Photos (Dark Removed!)
  squad: [
    {
      id: "red",
      featured: true,
      accent: "#ef4444",
      barColor: "#ef4444",
      image: "assets/squad-red.jpg",
      overall: 88,
      name: { es: "Rojo", en: "Red" },
      badge: { es: "RGB BASE · PROTAGONISTA", en: "BASE RGB · LEAD" },
      weapon: { es: "Espada Rompe-Blindaje", en: "Breaker Greatsword" },
      bio: {
        es: "El favorito de la comunidad. Su determinación lo hace enfrentarse a amenazas mucho más fuertes.",
        en: "The fan favorite. His sheer grit pushes him straight into fights against far stronger threats."
      },
      stats: { power: 84, speed: 82, control: 78 }
    },
    {
      id: "white",
      accent: "#f1f5f9",
      barColor: "#ffffff",
      image: "assets/squad-white.jpg",
      overall: 81,
      name: { es: "Blanco", en: "White" },
      badge: { es: "ÉLITE · ESTRATEGA", en: "ELITE · STRATEGIST" },
      weapon: { es: "Pistola Táctica de Precisión", en: "Precision Sidearm" },
      bio: {
        es: "Frío, calculador y siempre un paso adelante. Supera en control y táctica a los colores básicos.",
        en: "Calm, calculated, and always two steps ahead. Outclasses the base squad in tactics and control."
      },
      stats: { power: 78, speed: 80, control: 85 }
    },
    {
      id: "pink",
      accent: "#ec4899",
      barColor: "#ec4899",
      image: "assets/squad-pink.jpg",
      overall: 75,
      name: { es: "Rosa", en: "Pink" },
      badge: { es: "COMBINADO · ÁGIL", en: "COMBO TIER · AGILE" },
      weapon: { es: "Agilidad Aérea", en: "Aerial Agility" },
      bio: {
        es: "Dramática, confiada y subestimada por sus rivales... hasta que entra en combate y demuestra una fuerza superior a la media.",
        en: "Dramatic, confident, and underestimated by rivals—right up until she enters the arena with combo-tier speed and strike power."
      },
      stats: { power: 75, speed: 79, control: 71 }
    },
    {
      id: "yellow",
      accent: "#eab308",
      barColor: "#eab308",
      image: "assets/squad-yellow.jpg",
      overall: 74,
      name: { es: "Amarillo", en: "Yellow" },
      badge: { es: "COMBINADO · VETERANO", en: "COMBO TIER · VETERAN" },
      weapon: { es: "Espada de Combate", en: "Combat Blade" },
      bio: {
        es: "Un luchador disciplinado de nivel combinado marcado por una de las historias más intensas del escuadrón.",
        en: "A disciplined combo-tier fighter shaped by one of the squad's most intense chapters."
      },
      stats: { power: 77, speed: 72, control: 73 }
    },
    {
      id: "blue",
      accent: "#3b82f6",
      barColor: "#3b82f6",
      image: "assets/squad-blue.jpg",
      overall: 68,
      name: { es: "Azul", en: "Blue" },
      badge: { es: "RGB BASE · VELOCISTA", en: "BASE RGB · SPEEDSTER" },
      weapon: { es: "Doble Pistola Rápida", en: "Dual Rapid Pistols" },
      bio: {
        es: "El velocista del trío RGB base. Nunca se rinde aunque el rival lo supere en nivel: cada derrota lo vuelve más peligroso.",
        en: "The speedster of the base RGB trio. Outgunned on paper, yet every setback pushes Blue to come back faster."
      },
      stats: { power: 66, speed: 75, control: 65 }
    },
    {
      id: "green",
      accent: "#22c55e",
      barColor: "#22c55e",
      image: "assets/squad-green.jpg",
      overall: 66,
      name: { es: "Verde", en: "Green" },
      badge: { es: "RGB BASE · IMPREDECIBLE", en: "BASE RGB · WILDCARD" },
      weapon: { es: "Instinto y Reflejos", en: "Instinct & Reflexes" },
      bio: {
        es: "Leal, nervioso y siempre atrapado en medio del caos. Puede ser el compañero más inocente del trío RGB... o el impostor perfecto.",
        en: "Earnest, jumpy, and always caught in the middle of chaos. Either the most loyal RGB teammate—or the perfect mimic."
      },
      stats: { power: 60, speed: 67, control: 71 }
    }
  ],

  // 6. FAQ ACCORDION (Game FAQ Removed)
  faq: {
    es: [
      {
        q: "¿Qué pasó con la tienda anterior de mision13.com?",
        a: "La tienda anterior cerró. Estamos preparando una nueva colección. Por ahora no aceptamos pedidos, preventas ni pagos."
      },
      {
        q: "¿Para qué sirve el QR de la tarjeta?",
        a: "Muestra el diseño de la tarjeta. Los canjes están inactivos. Guarda tu tarjeta y no compartas fotos ni códigos."
      },
      {
        q: "¿Tuviste un pedido pendiente en la tienda anterior?",
        aHtml:
          'La persona adulta que hizo la compra puede consultar al vendedor y a su proveedor de pago sobre las opciones y los plazos disponibles. Para orientación general, puede escribir a <a href="mailto:mision13store@outlook.com">mision13store@outlook.com</a> sin enviar capturas, códigos, documentos, datos de pago ni direcciones.'
      }
    ],
    en: [
      {
        q: "What happened to the old mision13.com store?",
        a: "The previous shop closed. We are preparing a new collection. Orders, preorders and payments are closed."
      },
      {
        q: "What does the card QR do?",
        a: "It shows the card design. Redemption is closed. Keep your card and do not share photos or codes."
      },
      {
        q: "Had an undelivered order from the previous store?",
        aHtml:
          'The adult who placed the order can ask the seller and payment provider about options and deadlines. For general guidance, an adult can email <a href="mailto:mision13store@outlook.com">mision13store@outlook.com</a> without screenshots, codes, ID documents, payment details or addresses.'
      }
    ]
  },

  // 7. LANGUAGE SETTINGS (Always defaults to Spanish @mision13; users can toggle EN anytime)
  defaultLang: "es",
  autoDetectBrowserLang: false,

  // 8. BILINGUAL TEXT CONTENT (Zero Game Mentions, Real Physical Figures!)
  copy: {
    es: {
      pageTitle: "MISIÓN13 — Nueva Era · Web Oficial en Reconstrucción",
      pageDesc:
        "Sitio oficial de MISIÓN13 (@mision13). Descubre los episodios, conoce al escuadrón y sigue el desarrollo de la colección.",
      navSubscribe: "Suscribirse",
      statusPill: "WEB EN RECONSTRUCCIÓN · 2027",
      heroEyebrow: "SITIO OFICIAL DE MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NUEVA ERA",
      heroLead:
        "Estamos preparando nuevas <strong>series con figuras reales</strong> y una <strong>colección de MISIÓN13</strong>. La tienda sigue cerrada.",
      ctaWatch: "Ver episodios",
      ctaSquad: "Conoce al escuadrón",
      heroCaptionTag: "FIGURA FÍSICA · ESCUADRÓN OFICIAL",
      heroCaptionText: "Rojo — MISIÓN13",

      bioEyebrow: "ENLACES OFICIALES · +6.1M COMUNIDAD",
      bioYtSub: "Suscriptores · @mision13",
      bioTtSub: "Seguidores · @mision13oficial",
      bioIgSub: "Seguidores · @mision13oficial",

      comingEyebrow: "HOJA DE RUTA 2027",
      comingTitle: "Lo que estamos construyendo",
      comingSub:
        "Cerramos la etapa anterior para volver más fuertes: historias originales, calidad real y nuevos proyectos hechos desde cero.",

      card2Badge: "EPISODIOS SEMANALES",
      card2Title: "Nuevas Series",
      card2Subtitle: "Historias con Figuras Reales",
      card2Body:
        "Nuevos episodios cada semana en español e inglés: retos interactivos, misterios y batallas stop-motion en @mision13.",

      card3Badge: "EN DESARROLLO",
      card3Title: "La colección MISIÓN13",
      card3Subtitle: "Tienda cerrada",
      collectionLink: "Comparar figuras y envío →",
      card3Body:
        "Compara una figura Base 13 con el Dúo y el Trío RGB en tu moneda. Prueba el carrito sin hacer un pedido. Por ahora no hay ventas, preventas ni canjes.",

      squadEyebrow: "6 COLORES BASE · FOTOS REALES DE ESTUDIO",
      squadTitle: "Conoce al Escuadrón",
      squadSub: "Toca cada figura física para ver su perfil oficial y nivel de poder.",
      squadOverallLabel: "NIVEL",
      squadWeaponLabel: "EQUIPO PRINCIPAL",
      statPowerLabel: "PODER",
      statSpeedLabel: "VELOCIDAD",
      statControlLabel: "CONTROL",

      videoEyebrow: "FIGURAS REALES EN ACCIÓN · @MISION13",
      videoTitle: "Mira las figuras reales en nuestros episodios",
      videoSub:
        "Capítulos grabados con figuras físicas reales — toca cualquier episodio para abrirlo directo en YouTube.",
      watchOnYoutube: "Ver en YouTube →",

      faqEyebrow: "RESPUESTAS CLARAS",
      faqTitle: "Preguntas Frecuentes",

      giveawayEyebrow: "REDES OFICIALES",
      giveawayTitle: "Sigue las misiones",
      giveawayDesc:
        "Encuentra los nuevos episodios y las noticias del estudio en nuestras tres cuentas oficiales.",
      giveawayYtLabel: "Suscribirme en YouTube",
      giveawayYtCount: "5.34M suscriptores",
      giveawayTtLabel: "Seguir en TikTok",
      giveawayTtCount: "645K seguidores",
      giveawayIgLabel: "Seguir en Instagram",
      giveawayIgCount: "116K seguidores",
      giveawayNote: "Únicas cuentas oficiales: @mision13 en YouTube · @mision13oficial en TikTok e Instagram.",

      footerTagline: "Universo oficial de episodios stop-motion y figuras coleccionables.",
      footerPrivacy: "Política de Privacidad",
      footerTerms: "Términos de Uso",
      footerContact: "Contacto",
      footerCopyright: "© 2026 MISIÓN13 Studio. Todos los derechos reservados."
    },

    en: {
      pageTitle: "MISIÓN13 — New Era · Official Website Under Reconstruction",
      pageDesc:
        "Official home of MISIÓN13 (@mision13). Watch episodes, meet the squad and follow the collection in development.",
      navSubscribe: "Subscribe",
      statusPill: "SITE REBUILD IN PROGRESS · 2027",
      heroEyebrow: "OFFICIAL HOME OF MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NEW ERA",
      heroLead:
        "New <strong>real-figure episodes</strong> and a <strong>MISIÓN13 collection</strong> are in development. The store is closed.",
      ctaWatch: "Watch episodes",
      ctaSquad: "Meet the Squad",
      heroCaptionTag: "PHYSICAL FIGURE · OFFICIAL SQUAD",
      heroCaptionText: "Red — MISIÓN13",

      bioEyebrow: "OFFICIAL LINKS · 6.1M+ COMMUNITY",
      bioYtSub: "Subscribers · @mision13",
      bioTtSub: "Followers · @mision13oficial",
      bioIgSub: "Followers · @mision13oficial",

      comingEyebrow: "2027 ROADMAP",
      comingTitle: "What we are building next",
      comingSub:
        "We closed the old chapter to come back stronger—with original storylines, real craft, and new projects rebuilt from the ground up.",

      card2Badge: "WEEKLY EPISODES",
      card2Title: "New Series",
      card2Subtitle: "Real-Figure Stories",
      card2Body:
        "New bilingual Shorts dropping weekly in Spanish & English—interactive challenges, mysteries, and real stop-motion clashes on @mision13.",

      card3Badge: "IN DEVELOPMENT",
      card3Title: "The MISIÓN13 collection",
      card3Subtitle: "Store closed",
      collectionLink: "Compare figures and shipping →",
      card3Body:
        "Compare one Base 13 figure with the Duo and RGB Trio in your currency. Try the basket without placing an order. Sales, preorders and redemptions are closed.",

      squadEyebrow: "6 CORE COLORS · REAL STUDIO PHOTOS",
      squadTitle: "Meet the Squad",
      squadSub: "Tap each physical figure to inspect their official profile and rating.",
      squadOverallLabel: "RATING",
      squadWeaponLabel: "SIGNATURE GEAR",
      statPowerLabel: "POWER",
      statSpeedLabel: "SPEED",
      statControlLabel: "CONTROL",

      videoEyebrow: "REAL FIGURES IN ACTION · @MISION13",
      videoTitle: "See the real figures in our episodes",
      videoSub:
        "Episodes filmed with real physical figures—tap any episode to watch directly on YouTube.",
      watchOnYoutube: "Watch on YouTube →",

      faqEyebrow: "STRAIGHT ANSWERS",
      faqTitle: "Frequently Asked Questions",

      giveawayEyebrow: "OFFICIAL CHANNELS",
      giveawayTitle: "Follow the missions",
      giveawayDesc:
        "Find new episodes and studio updates on our three official accounts.",
      giveawayYtLabel: "Subscribe on YouTube",
      giveawayYtCount: "5.34M subscribers",
      giveawayTtLabel: "Follow on TikTok",
      giveawayTtCount: "645K followers",
      giveawayIgLabel: "Follow on Instagram",
      giveawayIgCount: "116K followers",
      giveawayNote: "Only official accounts: @mision13 on YouTube · @mision13oficial on TikTok & Instagram.",

      footerTagline: "Official stop-motion stories and collectible action figure universe.",
      footerPrivacy: "Privacy Policy",
      footerTerms: "Terms of Use",
      footerContact: "Contact",
      footerCopyright: "© 2026 MISIÓN13 Studio. All rights reserved."
    }
  }
};
