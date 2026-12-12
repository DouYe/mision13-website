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
  // - Cloudflare Web Analytics is auto-injected at the edge on mision13.com (visitors, countries, devices).
  // - firstPartyEndpoint sends anonymous button clicks & pageviews to our Cloudflare D1 database
  //   (click_youtube, click_tiktok, click_instagram, click_episode, select_squad, switch_language, open_faq).
  // - Leave cloudflareToken empty when Cloudflare auto-install is enabled so pageviews are never double-counted.
  analytics: {
    firstPartyEndpoint: "/api/event",
    cloudflareToken: "",
    umamiWebsiteId: "",
    umamiScriptUrl: "https://cloud.umami.is/script.js"
  },

  // 4. DIRECT NATIVE-APP YOUTUBE EPISODE CARDS (Opens YouTube app directly for real Likes & Subs!)
  // Swap any 11-char YouTube ID whenever a new Short drops.
  episodes: [
    {
      youtubeId: "c5n3gyWrMzQ",
      url: "https://www.youtube.com/shorts/c5n3gyWrMzQ",
      tag: { es: "NUEVO · DESKROOMS EP. 1", en: "NEW · DESKROOMS EP. 1" },
      title: {
        es: "3 AM en los Deskrooms: ¿Blanco o Rojo?",
        en: "3 AM in the Deskrooms: White or Red?"
      },
      blurb: {
        es: "Algo caza en el pasillo y solo puedes elegir a UN protector.",
        en: "Something hunts in the hall and you can only pick ONE protector."
      }
    },
    {
      youtubeId: "LrVuNChPrlM",
      url: "https://www.youtube.com/shorts/LrVuNChPrlM",
      tag: { es: "MISTERIO · NUEVA ERA", en: "MYSTERY · NEW ERA" },
      title: {
        es: "Uno de Nosotros Es Falso... ¿Lo Viste Antes del Apagón?",
        en: "One of Us Is Fake... Did You Spot It Before the Blackout?"
      },
      blurb: {
        es: "Mira bien las sombras antes de que se apague la luz.",
        en: "Watch the shadows closely before the lights cut out."
      }
    },
    {
      youtubeId: "hy7s_77X90k",
      url: "https://www.youtube.com/shorts/hy7s_77X90k",
      tag: { es: "CLÁSICO · 930K+ VISTAS", en: "CLASSIC · 930K+ VIEWS" },
      title: {
        es: "El Brazo Negro de Rojo...",
        en: "Red's Black Arm..."
      },
      blurb: {
        es: "Uno de los capítulos más vistos sobre el lore de MISIÓN13.",
        en: "One of the most-watched lore chapters in MISIÓN13 history."
      }
    }
  ],

  // 5. MEET THE SQUAD — Core Colors (Dark #1 Apex 99 > White 81 > Combo Colors 74–75 > Base RGB 66–68)
  squad: [
    {
      id: "dark",
      featured: true,
      accent: "#e11d28",
      barColor: "#f22632",
      image: "assets/squad-collector.jpg",
      overall: 99,
      name: { es: "Negro (Oscuro)", en: "Dark" },
      badge: { es: "APEX #1 · AMENAZA SUPREMA", en: "APEX #1 · TOP THREAT" },
      weapon: { es: "Capa Sombría y Trampas de Bóveda", en: "Shadow Cloak & Vault Traps" },
      bio: {
        es: "La figura más temida y poderosa del universo MISIÓN13. Silencioso, imparable y con ojos carmesí que dominan cualquier habitación oscura.",
        en: "The most feared and powerful figure in the MISIÓN13 universe. Cold, unstoppable, and commanding every darkroom clash."
      },
      stats: { power: 100, speed: 96, control: 100 }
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
        es: "Frío, calculador y siempre un paso adelante. Supera en control y táctica a los colores básicos... pero en los Deskrooms nadie es quien parece.",
        en: "Calm, calculated, and always two steps ahead. Outclasses the base squad in tactics and control—but trust is dangerous."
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
      weapon: { es: "Bastón de Combate", en: "Combat Staff" },
      bio: {
        es: "Un luchador disciplinado de nivel combinado marcado por una de las historias más intensas del escuadrón.",
        en: "A disciplined combo-tier fighter shaped by one of the squad's darkest chapters."
      },
      stats: { power: 77, speed: 72, control: 73 }
    },
    {
      id: "red",
      accent: "#ef4444",
      barColor: "#ef4444",
      image: "assets/squad-red.jpg",
      overall: 68,
      name: { es: "Rojo", en: "Red" },
      badge: { es: "RGB BASE · PROTAGONISTA", en: "BASE RGB · LEAD" },
      weapon: { es: "Espada Rompe-Blindaje", en: "Breaker Greatsword" },
      bio: {
        es: "El favorito de la comunidad. Aunque empieza en el nivel RGB base, su determinación lo hace enfrentarse a amenazas mucho más fuertes.",
        en: "The fan favorite. Even starting at base RGB tier, his sheer grit pushes him straight into fights against far stronger threats."
      },
      stats: { power: 74, speed: 66, control: 64 }
    },
    {
      id: "blue",
      accent: "#3b82f6",
      barColor: "#3b82f6",
      image: "assets/squad-blue.jpg",
      overall: 67,
      name: { es: "Azul", en: "Blue" },
      badge: { es: "RGB BASE · VELOCISTA", en: "BASE RGB · SPEEDSTER" },
      weapon: { es: "Doble Pistola Rápida", en: "Dual Rapid Pistols" },
      bio: {
        es: "El velocista del trío RGB base. Nunca se rinde aunque el rival lo supere en nivel: cada derrota lo vuelve más peligroso.",
        en: "The speedster of the base RGB trio. Outgunned on paper, yet every setback pushes Blue to come back faster."
      },
      stats: { power: 62, speed: 75, control: 64 }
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

  // 6. FAQ ACCORDION
  faq: {
    es: [
      {
        q: "¿Qué pasó con la tienda anterior de mision13.com?",
        a: "Cerramos la etapa anterior para reconstruir la tienda oficial desde cero: estamos pasando a figuras nuevas de molde de inyección (más resistentes y ya armadas) y envíos más rápidos desde bodegas locales. Por ahora no aceptamos pedidos en la web hasta el relanzamiento."
      },
      {
        q: "¿Cómo funcionarán los sorteos para suscriptores en el relanzamiento?",
        a: "Cuando relancemos la nueva tienda y revelemos el juego oficial, anunciaremos sorteos especiales directamente en nuestro canal de YouTube @mision13, TikTok e Instagram @mision13oficial. ¡Asegúrate de estar suscrito con la campanita activa!"
      },
      {
        q: "¿Cuándo revelarán el juego oficial de MISIÓN13?",
        a: "El juego móvil está en desarrollo secreto para 2027. Mantenemos todo bajo llave por ahora — compartiremos el primer vistazo y el acceso anticipado primero para los suscriptores de @mision13."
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
        a: "When the revamped store and official game reveal launch, we'll announce special subscriber giveaways directly on YouTube (@mision13), TikTok, and Instagram (@mision13oficial). Subscribe and turn on notifications so you don't miss it."
      },
      {
        q: "When will you reveal the official MISIÓN13 game?",
        a: "Our mobile game is secretly in development for 2027. We're keeping everything under wraps for now — we'll share the first reveal and early access exclusively on @mision13 first."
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

  // 8. BILINGUAL TEXT CONTENT
  copy: {
    es: {
      pageTitle: "MISIÓN13 — Nueva Era · Web Oficial en Reconstrucción",
      pageDesc:
        "Sitio oficial de MISIÓN13 (@mision13). Estamos reconstruyendo mision13.com desde cero para 2027: nuevas series animadas, un juego oficial secreto, nueva tienda y sorteos para suscriptores.",
      navSubscribe: "Suscribirse",
      statusPill: "WEB EN RECONSTRUCCIÓN · 2027",
      heroEyebrow: "SITIO OFICIAL DE MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NUEVA ERA",
      heroLead:
        "Estamos reconstruyendo <strong>mision13.com</strong> desde cero para todo lo que llega en <strong>2027</strong>: nuevas <strong>series animadas</strong>, un <strong>juego oficial secreto</strong>, una <strong>tienda renovada</strong> y <strong>sorteos especiales para suscriptores</strong> en el relanzamiento.",
      ctaWatch: "Ver episodios",
      ctaSquad: "Conoce al escuadrón",
      heroCaptionTag: "STOP-MOTION · NUEVA ERA",
      heroCaptionText: "Rojo vs. El Coleccionista",

      bioEyebrow: "ENLACES OFICIALES · +6.1M COMUNIDAD",
      bioYtSub: "Suscriptores · @mision13",
      bioTtSub: "Seguidores · @mision13oficial",
      bioIgSub: "Seguidores · @mision13oficial",

      comingEyebrow: "HOJA DE RUTA 2027",
      comingTitle: "Lo que estamos construyendo",
      comingSub:
        "Cerramos la etapa anterior para volver más fuertes: historias originales, calidad real y nuevos proyectos hechos desde cero.",

      card1Badge: "🔒 PROYECTO SECRETO",
      card1Title: "Juego Oficial",
      card1Subtitle: "??? · Caja Sellada",
      card1Body:
        "Estamos construyendo algo completamente nuevo para móvil. Cero spoilers por ahora — el primer anuncio oficial saldrá solo en @mision13.",

      card2Badge: "EPISODIOS SEMANALES",
      card2Title: "Nuevas Series Animadas",
      card2Subtitle: "The Deskrooms & Misterios",
      card2Body:
        "Nuevos episodios cada semana en español e inglés: retos interactivos, impostores ocultos y batallas stop-motion en @mision13.",

      card3Badge: "EN RECONSTRUCCIÓN",
      card3Title: "Nueva Tienda y Sorteos",
      card3Subtitle: "Rediseñada desde cero",
      card3Body:
        "Estamos reconstruyendo nuestra tienda oficial y envíos desde cero para ofrecer la mejor calidad — y celebraremos el relanzamiento con sorteos para suscriptores.",

      squadEyebrow: "COLORES BÁSICOS · ARCHIVO OFICIAL",
      squadTitle: "Conoce al Escuadrón",
      squadSub: "Toca cada figura para ver su perfil oficial y nivel de poder.",
      squadOverallLabel: "NIVEL",
      squadWeaponLabel: "EQUIPO PRINCIPAL",
      statPowerLabel: "PODER",
      statSpeedLabel: "VELOCIDAD",
      statControlLabel: "CONTROL",

      videoEyebrow: "MÍRALOS EN LA APP DE YOUTUBE · @MISION13",
      videoTitle: "Mientras reconstruimos la web, la historia continúa",
      videoSub:
        "Toca cualquier episodio para abrirlo directo en YouTube, dejar tu like, comentar tu teoría y suscribirte.",
      watchOnYoutube: "Ver en YouTube →",

      faqEyebrow: "RESPUESTAS CLARAS",
      faqTitle: "Preguntas Frecuentes",

      giveawayEyebrow: "RELANZAMIENTO 2027",
      giveawayTitle: "Sorteos especiales para suscriptores",
      giveawayDesc:
        "Todos los avisos del juego secreto, la nueva tienda oficial y los sorteos de relanzamiento saldrán primero en nuestras 3 redes oficiales. ¡Únete ahora!",
      giveawayYtLabel: "Suscribirme en YouTube",
      giveawayYtCount: "5.34M suscriptores",
      giveawayTtLabel: "Seguir en TikTok",
      giveawayTtCount: "645K seguidores",
      giveawayIgLabel: "Seguir en Instagram",
      giveawayIgCount: "116K seguidores",
      giveawayNote: "Únicas cuentas oficiales: @mision13 en YouTube · @mision13oficial en TikTok e Instagram.",

      footerTagline: "Universo oficial de animación, videojuegos y figuras coleccionables.",
      footerPrivacy: "Política de Privacidad",
      footerTerms: "Términos de Uso",
      footerContact: "Contacto",
      footerCopyright: "© 2026 MISIÓN13 Studio. Todos los derechos reservados."
    },

    en: {
      pageTitle: "MISIÓN13 — New Era · Official Website Under Reconstruction",
      pageDesc:
        "Official home of MISIÓN13 (@mision13). We are rebuilding mision13.com from scratch for 2027: new animated series, a top-secret official game, a revamped store, and subscriber giveaways.",
      navSubscribe: "Subscribe",
      statusPill: "SITE REBUILD IN PROGRESS · 2027",
      heroEyebrow: "OFFICIAL HOME OF MISIÓN13",
      heroTitleLine1: "MISIÓN13:",
      heroTitleLine2: "NEW ERA",
      heroLead:
        "We are rebuilding <strong>mision13.com</strong> from scratch for everything coming in <strong>2027</strong>: brand-new <strong>animated series</strong>, a <strong>top-secret official game</strong>, a <strong>revamped store</strong>, and <strong>subscriber giveaways</strong> when we relaunch.",
      ctaWatch: "Watch episodes",
      ctaSquad: "Meet the Squad",
      heroCaptionTag: "STOP-MOTION · NEW ERA",
      heroCaptionText: "Red vs. The Collector",

      bioEyebrow: "OFFICIAL LINKS · 6.1M+ COMMUNITY",
      bioYtSub: "Subscribers · @mision13",
      bioTtSub: "Followers · @mision13oficial",
      bioIgSub: "Followers · @mision13oficial",

      comingEyebrow: "2027 ROADMAP",
      comingTitle: "What we are building next",
      comingSub:
        "We closed the old chapter to come back stronger—with original storylines, real craft, and new projects rebuilt from the ground up.",

      card1Badge: "🔒 TOP SECRET",
      card1Title: "Official Game",
      card1Subtitle: "??? · Sealed Mystery",
      card1Body:
        "We're secretly building something brand new for mobile. Zero spoilers for now — the first official reveal drops exclusively on @mision13.",

      card2Badge: "WEEKLY EPISODES",
      card2Title: "New Animated Series",
      card2Subtitle: "The Deskrooms & Mysteries",
      card2Body:
        "New bilingual Shorts dropping weekly in Spanish & English—interactive survival gauntlets, hidden mimics, and darkroom stop-motion clashes.",

      card3Badge: "REBUILDING",
      card3Title: "New Store & Giveaways",
      card3Subtitle: "Redesigned from scratch",
      card3Body:
        "We are rebuilding our official store, quality control, and fulfillment from the ground up — and we'll celebrate the relaunch with subscriber giveaways.",

      squadEyebrow: "CORE COLORS · OFFICIAL ARCHIVE",
      squadTitle: "Meet the Squad",
      squadSub: "Tap each core figure to inspect their official profile and rating.",
      squadOverallLabel: "RATING",
      squadWeaponLabel: "SIGNATURE GEAR",
      statPowerLabel: "POWER",
      statSpeedLabel: "SPEED",
      statControlLabel: "CONTROL",

      videoEyebrow: "WATCH DIRECTLY ON YOUTUBE · @MISION13",
      videoTitle: "While we rebuild the site, the story continues",
      videoSub:
        "Tap any episode to open it straight in the YouTube app—drop a like, post your theory, and subscribe.",
      watchOnYoutube: "Watch on YouTube →",

      faqEyebrow: "STRAIGHT ANSWERS",
      faqTitle: "Frequently Asked Questions",

      giveawayEyebrow: "2027 RELAUNCH",
      giveawayTitle: "Subscriber giveaways when we relaunch",
      giveawayDesc:
        "Every secret game reveal, revamped store launch, and subscriber giveaway announcement will drop first on our 3 official channels. Follow along so you don't miss out!",
      giveawayYtLabel: "Subscribe on YouTube",
      giveawayYtCount: "5.34M subscribers",
      giveawayTtLabel: "Follow on TikTok",
      giveawayTtCount: "645K followers",
      giveawayIgLabel: "Follow on Instagram",
      giveawayIgCount: "116K followers",
      giveawayNote: "Only official accounts: @mision13 on YouTube · @mision13oficial on TikTok & Instagram.",

      footerTagline: "Official animation, gaming, and collectible universe.",
      footerPrivacy: "Privacy Policy",
      footerTerms: "Terms of Use",
      footerContact: "Contact",
      footerCopyright: "© 2026 MISIÓN13 Studio. All rights reserved."
    }
  }
};
