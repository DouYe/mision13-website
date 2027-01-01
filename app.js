/* MISIÓN13 — Auto-Lang, Link-in-Bio, Click-Out Episodes, 7-Color Squad & Privacy-Safe Event Tracking */
(function () {
  // A failed logo must never force a header action off a narrow screen.
  const flagImage = img => {
    if (img?.tagName === "IMG") img.classList.add("photo-offline");
  };
  document.addEventListener("error", e => flagImage(e.target), true);
  document.addEventListener("load", e => {
    if (e.target?.tagName === "IMG") e.target.classList.remove("photo-offline");
  }, true);
  document.querySelectorAll("img").forEach(img => {
    if (img.complete && !img.naturalWidth) flagImage(img);
  });
  const cfg = window.MISION13_CONFIG;
  if (!cfg) return;
  const qaMode = new URLSearchParams(location.search).has("qa");
  const languageKey = qaMode ? "m13_check_mision13_lang" : "mision13_lang";

  /* ------------------------------------------------------------------------
     1. Privacy-Safe Traffic Counter & Click Event Tracker (Zero Cookies)
     ------------------------------------------------------------------------ */
  function initAnalytics() {
    if (qaMode || document.body.dataset.page === "data-deletion") return;
    const a = cfg.analytics || {};
    // Optional Cloudflare Web Analytics beacon (pageviews, countries, devices)
    if (a.cloudflareToken && a.cloudflareToken.trim() !== "") {
      const s = document.createElement("script");
      s.defer = true;
      s.src = "https://static.cloudflareinsights.com/beacon.min.js";
      s.setAttribute("data-cf-beacon", JSON.stringify({ token: a.cloudflareToken.trim() }));
      document.head.appendChild(s);
    }
    // Optional Umami Cloud script (pageviews + custom click/tap events)
    if (a.umamiWebsiteId && a.umamiWebsiteId.trim() !== "") {
      const u = document.createElement("script");
      u.defer = true;
      u.src = a.umamiScriptUrl || "https://cloud.umami.is/script.js";
      u.setAttribute("data-website-id", a.umamiWebsiteId.trim());
      document.head.appendChild(u);
    }
  }

  function extractTarget(props) {
    if (!props || typeof props !== "object") return "";
    return String(
      props.character ||
      props.video_id ||
      props.placement ||
      props.question ||
      (props.question_index ? "faq_" + props.question_index : "") ||
      props.lang ||
      ""
    ).slice(0, 100);
  }

  function trackEvent(name, props) {
    if (qaMode || document.body.dataset.page === "data-deletion") return;
    try {
      const a = cfg.analytics || {};
      if (a.firstPartyEndpoint && typeof window !== "undefined" && window.location.protocol.startsWith("http")) {
        const payload = JSON.stringify({
          event: String(name || "").slice(0, 64),
          target: extractTarget(props),
          lang: (props && props.lang) || currentLang || "",
          path: (window.location.pathname || "/").slice(0, 120)
        });
        if (navigator.sendBeacon) {
          navigator.sendBeacon(a.firstPartyEndpoint, new Blob([payload], { type: "application/json" }));
        } else if (typeof fetch === "function") {
          fetch(a.firstPartyEndpoint, {
            method: "POST",
            body: payload,
            keepalive: true,
            headers: { "Content-Type": "application/json" }
          }).catch(function () {});
        }
      }
      if (window.umami && typeof window.umami.track === "function") {
        window.umami.track(name, props || {});
      }
      if (typeof window.gtag === "function") {
        window.gtag("event", name, props || {});
      }
    } catch (_) {}
  }

  /* ------------------------------------------------------------------------
     2. Language Detection (URL ?lang= > saved choice > browser language > ES default)
     ------------------------------------------------------------------------ */
  const supportsPt = !!document.querySelector('[data-lang-block="pt"]');
  function detectInitialLang() {
    const params = new URLSearchParams(window.location.search);
    const q = (params.get("lang") || "").toLowerCase();
    if (supportsPt && /^pt(?:[-_]br)?$/.test(q)) return "pt";
    if (q === "en" || q === "es") return q;
    try {
      const saved = localStorage.getItem(languageKey);
      if (supportsPt && saved === "pt") return "pt";
      if (saved === "en" || saved === "es") return saved;
    } catch (_) {}
    if (cfg.autoDetectBrowserLang && typeof navigator !== "undefined") {
      const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || "").toLowerCase();
      if (supportsPt && navLang.startsWith("pt")) return "pt";
      if (navLang.startsWith("en")) return "en";
    }
    return cfg.defaultLang === "en" ? "en" : "es";
  }

  let currentLang = detectInitialLang();
  let activeSquadIndex = 0; // Starts on Dark (#1 Apex Highlight!)

  /* ------------------------------------------------------------------------
     3. Render 3 Click-Out Native YouTube Episode Cards
     ------------------------------------------------------------------------ */
  function renderEpisodes() {
    const grid = document.getElementById("episodes-grid");
    if (!grid || !cfg.episodes || !cfg.episodes.length) return;
    const dict = cfg.copy[currentLang] || cfg.copy.es;

    grid.innerHTML = "";
    cfg.episodes.forEach((ep, idx) => {
      const card = document.createElement("a");
      card.className = "episode-card";
      card.href = ep.url || ("https://www.youtube.com/shorts/" + encodeURIComponent(ep.youtubeId));
      card.target = "_blank";
      card.rel = "noopener noreferrer";
      card.addEventListener("click", function () {
        trackEvent("click_episode", { video_id: ep.youtubeId, position: idx + 1, lang: currentLang });
      });

      const thumbBox = document.createElement("div");
      thumbBox.className = "episode-thumb-box";

      const img = document.createElement("img");
      img.src = ep.thumb || "assets/squad-red.jpg";
      img.alt = ep.title[currentLang] || ep.title.es;
      img.loading = "lazy";
      img.onerror = function () {
        img.onerror = null;
        img.src = "/assets/squad-red.jpg";
      };

      const playPill = document.createElement("span");
      playPill.className = "episode-play-pill";
      playPill.innerHTML =
        '<span class="episode-play-circle" aria-hidden="true">' +
        '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>' +
        "</span>";

      thumbBox.appendChild(img);
      thumbBox.appendChild(playPill);

      const body = document.createElement("div");
      body.className = "episode-body";

      const tag = document.createElement("span");
      tag.className = "episode-tag";
      tag.textContent = ep.tag[currentLang] || ep.tag.es;

      const title = document.createElement("h3");
      title.className = "episode-title";
      title.textContent = ep.title[currentLang] || ep.title.es;

      const blurb = document.createElement("p");
      blurb.className = "episode-blurb";
      blurb.textContent = ep.blurb[currentLang] || ep.blurb.es;

      const cta = document.createElement("span");
      cta.className = "episode-cta";
      cta.textContent = dict.watchOnYoutube || "Watch on YouTube →";

      body.appendChild(tag);
      body.appendChild(title);
      body.appendChild(blurb);
      body.appendChild(cta);

      card.appendChild(thumbBox);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     4. Render 7-Color "Meet the Squad" (Dark Highlighted with Largest Metrics)
     ------------------------------------------------------------------------ */
  function renderSquad() {
    const shell = document.getElementById("squad-shell");
    const tabsHost = document.getElementById("squad-tabs");
    const portraitBox = document.getElementById("squad-portrait-box");
    const portraitImg = document.getElementById("squad-img");
    const badgeEl = document.getElementById("squad-badge");
    const overallEl = document.getElementById("squad-overall-num");
    const nameEl = document.getElementById("squad-name");
    const weaponEl = document.getElementById("squad-weapon");
    const bioEl = document.getElementById("squad-bio");
    const powerBar = document.getElementById("stat-bar-power");
    const speedBar = document.getElementById("stat-bar-speed");
    const controlBar = document.getElementById("stat-bar-control");
    const powerVal = document.getElementById("stat-val-power");
    const speedVal = document.getElementById("stat-val-speed");
    const controlVal = document.getElementById("stat-val-control");

    if (!tabsHost || !cfg.squad || !cfg.squad.length) return;

    tabsHost.innerHTML = "";
    cfg.squad.forEach((char, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "squad-tab" +
        (char.featured ? " squad-tab--featured" : "") +
        (idx === activeSquadIndex ? " is-active" : "");
      btn.style.setProperty("--tab-accent", char.accent);
      btn.setAttribute("aria-pressed", String(idx === activeSquadIndex));

      const apex = char.featured ? '<span class="squad-apex-mini">★ ' + char.overall + "</span>" : "";
      btn.innerHTML =
        '<span class="squad-dot" aria-hidden="true"></span><span>' +
        (char.name[currentLang] || char.name.es) +
        "</span>" +
        apex;

      btn.addEventListener("click", function () {
        activeSquadIndex = idx;
        renderSquad();
        tabsHost.children[idx]?.focus({preventScroll:true});
        trackEvent("select_squad", { character: char.id, lang: currentLang });
      });
      tabsHost.appendChild(btn);
    });

    const active = cfg.squad[activeSquadIndex] || cfg.squad[0];
    const accent = active.accent || "#e11d28";
    const barColor = active.barColor || accent;

    if (shell) {
      shell.classList.toggle("is-featured", Boolean(active.featured));
      shell.style.setProperty("--squad-accent", accent);
      shell.style.setProperty("--squad-bar", barColor);
      shell.style.setProperty("--squad-glow", accent + "36");
    }
    if (portraitBox) {
      portraitBox.style.borderColor = accent + "77";
    }
    if (portraitImg) {
      portraitImg.src = active.image;
      portraitImg.alt = (active.name[currentLang] || active.name.es) + " — MISIÓN13";
    }
    if (badgeEl) badgeEl.textContent = active.badge[currentLang] || active.badge.es;
    if (overallEl) overallEl.textContent = String(active.overall);
    if (nameEl) nameEl.textContent = active.name[currentLang] || active.name.es;
    if (weaponEl) weaponEl.textContent = active.weapon[currentLang] || active.weapon.es;
    if (bioEl) bioEl.textContent = active.bio[currentLang] || active.bio.es;

    if (powerBar && powerVal) {
      powerBar.style.width = active.stats.power + "%";
      powerVal.textContent = String(active.stats.power);
    }
    if (speedBar && speedVal) {
      speedBar.style.width = active.stats.speed + "%";
      speedVal.textContent = String(active.stats.speed);
    }
    if (controlBar && controlVal) {
      controlBar.style.width = active.stats.control + "%";
      controlVal.textContent = String(active.stats.control);
    }
  }

  /* ------------------------------------------------------------------------
     5. Render FAQ Accordion
     ------------------------------------------------------------------------ */
  function renderFaq() {
    const host = document.getElementById("faq-list");
    if (!host || !cfg.faq) return;
    const items = cfg.faq[currentLang] || cfg.faq.es || [];
    host.innerHTML = "";

    items.forEach((item, idx) => {
      const det = document.createElement("details");
      det.className = "faq-item";
      if (idx === 0) det.open = true;

      const sum = document.createElement("summary");
      sum.addEventListener("click", function () {
        if (!det.open) {
          trackEvent("open_faq", { question_index: idx + 1, lang: currentLang });
        }
      });
      const qSpan = document.createElement("span");
      qSpan.textContent = item.q;
      const plus = document.createElement("span");
      plus.className = "faq-plus";
      plus.setAttribute("aria-hidden", "true");
      plus.textContent = "+";
      sum.appendChild(qSpan);
      sum.appendChild(plus);

      const ans = document.createElement("p");
      ans.className = "faq-answer";
      if (item.aHtml) {
        ans.innerHTML = item.aHtml;
        ans.querySelectorAll('a[href^="mailto:"]').forEach((link) => {
          link.addEventListener("click", function () {
            trackEvent("click_email", { placement: "faq", lang: currentLang });
          });
        });
      } else {
        ans.textContent = item.a;
      }

      det.appendChild(sum);
      det.appendChild(ans);
      host.appendChild(det);
    });
  }

  /* ------------------------------------------------------------------------
     6. Apply Language & Bind Links / Click Tracking
     ------------------------------------------------------------------------ */
  function applyLang(lang, isManualSwitch) {
    currentLang = supportsPt && lang === "pt" ? "pt" : lang === "en" ? "en" : "es";
    if (isManualSwitch) {
      try {
        localStorage.setItem(languageKey, currentLang);
      } catch (_) {}
      trackEvent("switch_language", { lang: currentLang });
    }
    document.documentElement.lang = currentLang === "pt" ? "pt-BR" : currentLang;
    // Carry the language across the two sites without passing any other visitor data.
    document.querySelectorAll("a[data-collection], a[href]").forEach(link => {
      const raw = link.getAttribute("href");
      if (!raw || raw.startsWith("#")) return;
      const url = new URL(raw,location.href);
      if (link.hasAttribute("data-collection") ||
          (url.origin === location.origin && ["/", "/privacy/", "/privacy/data-deletion/", "/terms/"].includes(url.pathname))) {
        url.searchParams.set("lang",currentLang);
        const currency = new URLSearchParams(location.search).get("currency");
        if (url.origin === location.origin && ["USD","MXN","CLP","PEN","EUR"].includes(currency)) url.searchParams.set("currency",currency);
        if (qaMode) url.searchParams.set("qa","1");
        if (location.origin==="https://www.mision13.com" && url.origin===location.origin &&
            new URLSearchParams(location.search).get("previous")==="1") url.searchParams.set("previous","1");
        link.href = url.href;
      }
    });
    if (new URLSearchParams(location.search).has("lang")) {
      const url = new URL(location.href);
      url.searchParams.set("lang",currentLang);
      try { history.replaceState(history.state,"",url); } catch {}
    }

    const dict = currentLang === "pt" ? {
      footerCopyright:"© 2026 MISIÓN13 Studio. Todos os direitos reservados.",
      footerPrivacy:"Política de privacidade",footerTerms:"Termos de uso"
    } : cfg.copy[currentLang] || cfg.copy.es;

    // Use the selected language for controls and image descriptions too.
    const ptLabels = {Language:"Idioma","Official and legal links":"Links oficiais e jurídicos"};
    const pair = (es,en) => currentLang === "pt" ? ptLabels[en] || es : currentLang === "en" ? en : es;
    for (const [selector,es,en] of [
      [".lang-toggle","Idioma","Language"],
      ["#links","Enlaces oficiales","Official links"],
      ["#squad-tabs","Seleccionar personaje","Choose a character"],
      [".squad-meters","Estadísticas de combate","Combat stats"],
      [".footer-links","Enlaces oficiales y legales","Official and legal links"]
    ]) document.querySelector(selector)?.setAttribute("aria-label",pair(es,en));
    for (const [selector,es,en] of [
      [".brand-logo","MISIÓN13","MISIÓN13"],
      [".poster-frame img","Figura de Rojo de MISIÓN13","Red figure from MISIÓN13"],
      ['img[src$="/card-series.jpg"]',"Escena de la serie con figuras de MISIÓN13","A scene from the MISIÓN13 figure series"],
      ['img[src$="/card-store.jpg"]',"Figura de MISIÓN13 en un estudio oscuro","MISIÓN13 figure in a dark studio"]
    ]) document.querySelectorAll(selector).forEach(img=>img.alt=pair(es,en));

    if (document.body.dataset.page === "home") {
      document.title = dict.pageTitle;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", dict.pageDesc);
    }

    document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
      btn.lang = btn.dataset.langSwitch === "pt" ? "pt-BR" : btn.dataset.langSwitch;
      btn.setAttribute("aria-label",btn.lang === "pt-BR" ? "Português (Brasil)" : btn.lang === "en" ? "English" : "Español");
      const isActive = btn.dataset.langSwitch === currentLang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (dict[key] !== undefined) el.textContent = dict[key];
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.dataset.i18nHtml;
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });

    document.querySelectorAll("[data-lang-block]").forEach((block) => {
      block.classList.toggle("hidden", block.dataset.langBlock !== currentLang);
      if (block.dataset.langBlock === currentLang && block.querySelector("h1")) document.title = block.querySelector("h1").textContent + " · MISIÓN13";
    });

    renderEpisodes();
    renderSquad();
    renderFaq();
    const duel=document.getElementById('duel-pic');
    if(duel)duel.alt=pair('Rojo cruza espadas con el Coleccionista','Red crossing swords with the Collector');
    window.dispatchEvent(new Event("m13language"));
  }

  function hydrateStaticLinksAndTracking() {
    document.querySelectorAll("[data-link]").forEach((el) => {
      const key = el.dataset.link;
      if (key === "email") {
        el.setAttribute("href", "mailto:" + cfg.contactEmail);
        if (el.dataset.showEmail === "true") {
          el.textContent = cfg.contactEmail;
        }
      } else if (cfg.socials && cfg.socials[key]) {
        el.setAttribute("href", cfg.socials[key]);
      }
    });

    if (cfg.stats) {
      document.querySelectorAll("[data-stat]").forEach((el) => {
        const key = el.dataset.stat;
        if (cfg.stats[key]) el.textContent = cfg.stats[key];
      });
    }

    // Track clicks on any tagged CTA / social / poll button
    document.querySelectorAll("[data-track]").forEach((el) => {
      el.addEventListener("click", function () {
        trackEvent(el.dataset.track, {
          placement: el.dataset.placement || "page",
          lang: currentLang
        });
      });
    });
  }

  document.querySelectorAll("[data-lang-switch]").forEach((btn) => {
    btn.addEventListener("click", function () {
      applyLang(btn.dataset.langSwitch, true);
    });
  });

  hydrateStaticLinksAndTracking();
  applyLang(currentLang, false);
  const recordVisit = () => { initAnalytics(); trackEvent("page_view", { lang: currentLang }); };
  if(location.origin==="https://www.mision13.com" && document.body.dataset.page==="home")
    window.addEventListener("m13previous",recordVisit,{once:true});
  else recordVisit();
})();
