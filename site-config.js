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
  contactEmail: "23dream.studio@gmail.com",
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
        a: "Cerramos la etapa anterior para reconstruir la tienda oficial desde cero: estamos pasando a figuras nuevas de molde de inyección (más resistentes y ya armadas) y envíos más rápidos desde bodegas locales. Por ahora no aceptamos pedidos en la web hasta el relanzamiento."
      },
      {
        q: "¿Cómo funcionarán los sorteos para suscriptores en el relanzamiento?",
        a: "Cuando relancemos la nueva tienda oficial, anunciaremos sorteos especiales directamente en nuestro canal de YouTube @mision13, TikTok e Instagram @mision13oficial. ¡Asegúrate de estar suscrito con la campanita activa!"
      },
      {
        q: "¿Tuviste un pedido pendiente en la tienda anterior?",
        aHtml:
          'La tienda anterior cerró definitivamente y no tenemos acceso a esos pagos ni a sus reembolsos — para recuperar tu dinero te recomendamos abrir cuanto antes una disputa o contracargo con tu banco o PayPal por pedido no recibido. Aun así, si tu pedido nunca se envió, escríbenos a <a href="mailto:23dream.studio@gmail.com?subject=Pedido%20tienda%20anterior%20MISI%C3%93N13">23dream.studio@gmail.com</a> con tu número de pedido y captura de compra para anotarte y poder ayudarte cuando salga nuestro primer lote renovado.'
      }
    ],
    en: [
      {
        q: "What happened to the old mision13.com store?",
        a: "We closed the previous store to rebuild our official shop from the ground up — upgrading to brand-new injection-molded figures (stronger and pre-assembled) and faster local fulfillment. No orders are currently being taken on this site until relaunch."
      },
      {
        q: "How will the relaunch subscriber giveaways work?",
        a: "When the revamped store launches, we'll announce special subscriber giveaways directly on YouTube (@mision13), TikTok, and Instagram (@mision13oficial). Subscribe and turn on notifications so you don't miss it."
      },
      {
        q: "Had an undelivered order from the previous store?",
        aHtml:
          'The previous store permanently closed and we do not have access to those payments or refunds — to recover your money, please open a dispute or chargeback with your bank or PayPal as soon as possible for an undelivered order. Even so, if your order was never shipped, email us at <a href="mailto:23dream.studio@gmail.com?subject=Previous%20Store%20Order%20MISION13">23dream.studio@gmail.com</a> with your order number and purchase screenshot so we can log your case and help out once our new batch launches.'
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
        "Sitio oficial de MISIÓN13 (@mision13). Estamos reconstruyendo mision13.com desde cero para 2027: nuevas series con figuras reales, nueva tienda y sorteos para suscriptores.",
      navSubscribe: "Suscribirse",
      statusPill: "WEB EN RECONSTRUCCIÓN · 2027",
      heroEyebrow: "SITIO OFICIAL DE MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NUEVA ERA",
      heroLead:
        "Estamos reconstruyendo <strong>mision13.com</strong> desde cero para todo lo que llega en <strong>2027</strong>: nuevas <strong>series con figuras reales</strong>, una <strong>tienda renovada</strong> y <strong>sorteos especiales para suscriptores</strong> en el relanzamiento.",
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

      card3Badge: "LANZAMIENTO LOTE 1 · 2027",
      card3Title: "Nueva Tienda + Tarjetas VIP #013",
      card3Subtitle: "Figuras 100% armadas · 6 códigos = 1 GRATIS",
      card3Body:
        "Figuras Base 13 armadas, 4 Jefes Boss (Filo Oscuro, Clone #8, Aracno y Unidad 9) y Tarjeta Coleccionable VIP #013 en cada caja (15% OFF ×3 usos + 6 códigos = 1 figura gratis).",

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

      giveawayEyebrow: "RELANZAMIENTO 2027",
      giveawayTitle: "Sorteos especiales para suscriptores",
      giveawayDesc:
        "Todos los avisos de la nueva tienda oficial, nuevos episodios y sorteos de relanzamiento saldrán primero en nuestras 3 redes oficiales. ¡Únete ahora!",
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
        "Official home of MISIÓN13 (@mision13). We are rebuilding mision13.com from scratch for 2027: new real-figure episodes, a revamped store, and subscriber giveaways.",
      navSubscribe: "Subscribe",
      statusPill: "SITE REBUILD IN PROGRESS · 2027",
      heroEyebrow: "OFFICIAL HOME OF MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NEW ERA",
      heroLead:
        "We are rebuilding <strong>mision13.com</strong> from scratch for everything coming in <strong>2027</strong>: brand-new <strong>real-figure episodes</strong>, a <strong>revamped store</strong>, and <strong>subscriber giveaways</strong> when we relaunch.",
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

      card3Badge: "BATCH 1 LAUNCH · 2027",
      card3Title: "New Store + VIP Cards #013",
      card3Subtitle: "Pre-built figures · 6 codes = 1 FREE",
      card3Body:
        "Pre-assembled Core Squad 13, 4 Boss Kits (Filo Oscuro, Clone #8, Aracno & Unidad 9), plus a VIP Collector Card #013 in every box (15% OFF ×3 uses + 6 codes = 1 FREE figure).",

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

      giveawayEyebrow: "2027 RELAUNCH",
      giveawayTitle: "Subscriber giveaways when we relaunch",
      giveawayDesc:
        "Every revamped store launch, new episode, and subscriber giveaway announcement will drop first on our 3 official channels. Follow along so you don't miss out!",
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
