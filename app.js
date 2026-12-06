(() => {
  "use strict";

  const CONFIG = {
    whatsapp: "18094616157",
    whatsappDisplay: "809-461-6157",
    jornada: {
      detalle: "Jornada más reciente",
      sheetUrl: "https://script.google.com/macros/s/AKfycbxGYJyGw8l7QDbA_hJmnqSIeoh2ufgO6GbldeVrAECSTw0dMsvSJjCt686BVU83lm-v6A/exec",
      driveUrl: "https://drive.google.com/drive/folders/1YBGg7PbnTM2XTMwWw4z9ChZ2kalPg4ES",
    },
    packages: {
      Starter: { name: "Starter", fotos: "3 fotos", price: "RD$600", offer: "RD$350" },
      Pro: { name: "Pro", fotos: "6 fotos", price: "RD$900", offer: "RD$600" },
      Elite: { name: "Elite", fotos: "10 fotos", price: "RD$1,300", offer: "RD$900" },
    },
    // Código de oferta: con él, los paquetes quedan al precio "offer".
    offerCode: "LIGADELESTE",
    photos: [
      { src: "img/g1.jpg", cat: "equipos", label: "Equipos", cap: "Equipo antes del encuentro" },
      { src: "img/g3.jpg", cat: "accion", label: "Acción", cap: "Disputa del balón" },
      { src: "img/g2.jpg", cat: "celebraciones", label: "Celebraciones", cap: "Alegría en la cancha" },
      { src: "img/g4.jpg", cat: "jugadores", label: "Jugadores", cap: "Retrato en pleno golpeo" },
      { src: "img/g6.jpg", cat: "accion", label: "Acción", cap: "Remate en acción" },
      { src: "img/g5.jpg", cat: "accion", label: "Acción", cap: "Intensidad en carrera" },
      { src: "img/g7.jpg", cat: "jugadores", label: "Jugadores", cap: "El balón, protagonista" },
      { src: "img/g8.jpg", cat: "celebraciones", label: "Celebraciones", cap: "Celebración de gol" },
      { src: "img/g9.jpg", cat: "equipos", label: "Equipos", cap: "Entrenador dando instrucciones" },
    ],
  };

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const normCode = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const esc = (str) =>
    String(str ?? "").replace(/[&<>"']/g, (m) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[m]));

  const cleanDigits = (str) => String(str || "").replace(/\D/g, "");

  /* -------------------------------------------------------------
     Header scroll + Scroll reveal + Active section highlight
  ------------------------------------------------------------- */
  const topbar = $("#topbar");
  const onScroll = () => {
    topbar?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    reveals.forEach((el) => revObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  const navLinks = $$(".nav-links a");
  const mobLinks = $$(".mob-nav a[data-sec]");
  const trackedIds = ["inicio", "jornada", "servicios", "paquetes", "oferta", "galeria", "faq"];
  if ("IntersectionObserver" in window) {
    const secObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));
          if (id === "inicio" || id === "servicios") {
            mobLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.sec === id));
          }
        });
      },
      { rootMargin: "-40% 0px -45% 0px" }
    );
    trackedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) secObs.observe(el);
    });
  }

  /* -------------------------------------------------------------
     Player Package Radiogroup
  ------------------------------------------------------------- */
  const pkgCards = $$(".pkg-card");
  let selectedPkg = "Pro";

  const selectPackage = (pkgName) => {
    if (!CONFIG.packages[pkgName]) return;
    selectedPkg = pkgName;
    pkgCards.forEach((card) => {
      const match = card.dataset.pkg === pkgName;
      card.classList.toggle("is-selected", match);
      card.setAttribute("aria-checked", match ? "true" : "false");
    });
  };

  pkgCards.forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      selectPackage(card.dataset.pkg);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectPackage(card.dataset.pkg);
      }
    });
  });

  /* -------------------------------------------------------------
     Gallery Filtering + Lightbox
  ------------------------------------------------------------- */
  const galleryGrid = $("#galleryGrid");
  const filterChips = $$(".filter-chip");
  const lb = $("#lb");
  const lbImg = $("#lbImg");
  const lbCat = $("#lbCat");
  const lbCap = $("#lbCap");
  const lbIdx = $("#lbIdx");

  let activeFilter = "all";
  let visiblePhotos = [...CONFIG.photos];
  let lbCursor = 0;

  const renderGallery = (filter = "all") => {
    activeFilter = filter;
    visiblePhotos = filter === "all"
      ? [...CONFIG.photos]
      : CONFIG.photos.filter((p) => p.cat === filter);

    galleryGrid.innerHTML = visiblePhotos
      .map(
        (photo, idx) => `
      <button class="gal-item" type="button" data-lb-idx="${idx}" aria-label="Ampliar: ${esc(photo.cap)}">
        <img src="${esc(photo.src)}" alt="${esc(photo.cap)}" loading="lazy">
        <div class="gal-overlay">
          <span class="gal-cat">${esc(photo.label)}</span>
          <div class="gal-cap-row">
            <span class="gal-cap">${esc(photo.cap)}</span>
            <span class="gal-zoom" aria-hidden="true">+</span>
          </div>
        </div>
      </button>`
      )
      .join("");
  };

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderGallery(chip.dataset.filter || "all");
    });
  });

  const showLightboxAt = (index) => {
    if (!visiblePhotos.length) return;
    lbCursor = (index + visiblePhotos.length) % visiblePhotos.length;
    const item = visiblePhotos[lbCursor];
    lbImg.src = item.src;
    lbImg.alt = item.cap;
    lbCat.textContent = item.label;
    lbCap.textContent = item.cap;
    lbIdx.textContent = `${lbCursor + 1} / ${visiblePhotos.length}`;
  };

  galleryGrid?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-lb-idx]");
    if (!btn) return;
    showLightboxAt(Number(btn.dataset.lbIdx));
    lb?.showModal();
  });

  $("#lbClose")?.addEventListener("click", () => lb?.close());
  $("#lbPrev")?.addEventListener("click", () => showLightboxAt(lbCursor - 1));
  $("#lbNext")?.addEventListener("click", () => showLightboxAt(lbCursor + 1));

  lb?.addEventListener("click", (e) => {
    if (e.target === lb || e.target.classList.contains("lb-inner")) lb.close();
  });

  document.addEventListener("keydown", (e) => {
    if (!lb?.open) return;
    if (e.key === "ArrowLeft") showLightboxAt(lbCursor - 1);
    if (e.key === "ArrowRight") showLightboxAt(lbCursor + 1);
  });

  // Basic touch swipe for lightbox
  let touchStartX = 0;
  lb?.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0]?.clientX || 0;
  }, { passive: true });
  lb?.addEventListener("touchend", (e) => {
    const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
    if (Math.abs(dx) > 45) showLightboxAt(lbCursor + (dx < 0 ? 1 : -1));
  }, { passive: true });

  renderGallery("all");

  /* -------------------------------------------------------------
     Shared Dialog Helpers
  ------------------------------------------------------------- */
  $$("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close)?.close();
    });
  });

  $$("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  /* -------------------------------------------------------------
     Matchday Photos Modal (#ph)
  ------------------------------------------------------------- */
  const phDlg = $("#ph");
  const phBody = $("#phBody");
  const LEAD_KEY = "rf_lead";

  const renderPhUnlocked = (name) => {
    phBody.innerHTML = `
      <div class="unlocked-card">
        <span class="badge-live" style="justify-self:center">ACCESO HABILITADO</span>
        <p>¡Gracias${name ? `, <strong style="color:#f4f6f3">${esc(name)}</strong>` : ""}! Ya puedes abrir la carpeta de Google Drive con las fotografías de la jornada más reciente.</p>
        <a class="btn btn-primary btn-block" href="${esc(CONFIG.jornada.driveUrl)}" target="_blank" rel="noopener">
          <span>Abrir fotos en Google Drive</span>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/>
          </svg>
        </a>
        <button class="reset-link" type="button" id="phReset">Ingresar con otros datos</button>
      </div>
    `;
    $("#phReset", phBody)?.addEventListener("click", () => {
      try { localStorage.removeItem(LEAD_KEY); } catch {}
      renderPhForm();
    });
  };

  const renderPhForm = () => {
    phBody.innerHTML = `
      <p style="margin:0;font-size:14.5px;color:var(--mut)">
        ${esc(CONFIG.jornada.detalle)}. Déjanos tus datos para desbloquear el enlace directo a Google Drive.
      </p>
      <form id="phForm" class="form-grid" novalidate>
        <div class="field">
          <label for="ph_nombre">Nombre completo *</label>
          <input id="ph_nombre" name="nombre" type="text" autocomplete="name" required placeholder="Ej. Carlos Pérez">
        </div>
        <div class="field">
          <label for="ph_correo">Correo electrónico *</label>
          <input id="ph_correo" name="correo" type="email" autocomplete="email" required placeholder="correo@ejemplo.com">
        </div>
        <div class="field">
          <label for="ph_wa">WhatsApp *</label>
          <input id="ph_wa" name="wa" type="tel" autocomplete="tel" required placeholder="809-000-0000">
        </div>
        <div class="field">
          <label for="ph_equipo">Equipo o academia *</label>
          <input id="ph_equipo" name="equipo" type="text" required placeholder="Ej. Academia del Este">
        </div>
        <label class="ck">
          <input id="c_ph" type="checkbox" required>
          <span>Acepto que IR Frames guarde estos datos y me contacte sobre fotos y servicios conforme a las <a class="text-link" href="politicas.html#privacidad" target="_blank" rel="noopener">políticas de privacidad</a>. *</span>
        </label>
        <p class="form-err" id="phErr" hidden></p>
        <button class="btn btn-primary btn-block" id="phGo" type="submit">Ver fotos</button>
      </form>
    `;

    const form = $("#phForm", phBody);
    const err = $("#phErr", phBody);
    const btn = $("#phGo", phBody);

    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      $$(".field", form).forEach((f) => f.classList.remove("is-invalid"));
      err.hidden = true;

      const d = {
        nombre: $("#ph_nombre").value.trim(),
        correo: $("#ph_correo").value.trim(),
        wa: $("#ph_wa").value.trim(),
        equipo: $("#ph_equipo").value.trim(),
      };
      const consent = $("#c_ph").checked;

      const invalid = [];
      if (!d.nombre) invalid.push("#ph_nombre");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo)) invalid.push("#ph_correo");
      const digits = cleanDigits(d.wa);
      if (digits.length < 8 || digits.length > 15) invalid.push("#ph_wa");
      if (!d.equipo) invalid.push("#ph_equipo");

      if (invalid.length || !consent) {
        invalid.forEach((id) => $(id)?.closest(".field")?.classList.add("is-invalid"));
        err.textContent = "Completa todos los campos obligatorios con un correo y WhatsApp válidos, y acepta la autorización.";
        err.hidden = false;
        return;
      }

      btn.disabled = true;
      btn.textContent = "Enviando…";

      try {
        await fetch(CONFIG.jornada.sheetUrl, {
          method: "POST",
          mode: "no-cors",
          body: new URLSearchParams({
            ...d,
            jornada: CONFIG.jornada.detalle,
            pagina: location.href,
          }),
        });
      } catch {
        /* si falla el registro, igual mostramos las fotos */
      }

      try {
        localStorage.setItem(LEAD_KEY, JSON.stringify({ nombre: d.nombre, t: Date.now() }));
      } catch {}

      renderPhUnlocked(d.nombre);
    });
  };

  const openPhotos = () => {
    let saved = null;
    try {
      const raw = localStorage.getItem(LEAD_KEY);
      if (raw) saved = JSON.parse(raw);
    } catch {}

    if (saved && saved.nombre) {
      renderPhUnlocked(saved.nombre);
    } else {
      renderPhForm();
    }
    phDlg?.showModal();
  };

  $$("[data-open-photos]").forEach((el) => {
    el.addEventListener("click", openPhotos);
  });

  /* -------------------------------------------------------------
     3-Step Booking Modal (#bk)
  ------------------------------------------------------------- */
  const bkDlg = $("#bk");
  const bkTitle = $("#bkTitle");
  const bkStepLabel = $("#bkStepLabel");
  const bkBody = $("#bkBody");
  const progressBars = $$(".progress-bars span", bkDlg);

  const S = {
    kind: "team",
    pkg: "Pro",
    d: {},
  };

  const setProgress = (step, title) => {
    bkStepLabel.textContent = `PASO ${step} DE 3`;
    bkTitle.textContent = title;
    progressBars.forEach((bar, i) => bar.classList.toggle("is-on", i < step));
    if (bkBody) bkBody.scrollTop = 0;
  };

  const renderStep1 = () => {
    setProgress(1, "¿Qué necesitas?");
    bkBody.innerHTML = `
      <p style="margin:0;font-size:14.5px;color:var(--mut)">
        Elige el tipo de cobertura para preparar tu solicitud y enviarla directo por WhatsApp.
      </p>
      <div class="choice-list">
        <button class="choice-card" type="button" data-pick="team">
          <div>
            <strong>Cobertura para mi equipo</strong>
            <span>Team Matchday · 25–40 fotos editadas desde RD$3,000</span>
          </div>
          <span class="choice-arrow" aria-hidden="true">→</span>
        </button>

        <button class="choice-card" type="button" data-pick="player">
          <div>
            <strong>Fotos de un jugador</strong>
            <span>My Player Experience · Starter (3), Pro (6) o Elite (10)</span>
          </div>
          <span class="choice-arrow" aria-hidden="true">→</span>
        </button>

        <button class="choice-card" type="button" data-pick="proposal">
          <div>
            <strong>Propuesta para academia u organizador</strong>
            <span>Jornadas completas, torneos o temporada</span>
          </div>
          <span class="choice-arrow" aria-hidden="true">→</span>
        </button>
      </div>
    `;

    $$("[data-pick]", bkBody).forEach((btn) => {
      btn.addEventListener("click", () => {
        S.kind = btn.dataset.pick;
        S.d = {};
        renderStep2();
      });
    });
  };

  const renderStep2 = () => {
    const titles = {
      team: "Cobertura de equipo",
      player: "Reserva de jugador",
      proposal: "Solicitar propuesta",
    };
    setProgress(2, titles[S.kind]);

    const val = (k) => esc(S.d[k] || "");

    if (S.kind === "team") {
      bkBody.innerHTML = `
        <form id="bkForm" class="form-grid two-col" novalidate>
          <div class="field">
            <label for="f_academia">Academia *</label>
            <input id="f_academia" required value="${val("academia")}" placeholder="Nombre de la academia">
          </div>
          <div class="field">
            <label for="f_cat">Categoría *</label>
            <input id="f_cat" required value="${val("categoria")}" placeholder="Ej. Sub-12">
          </div>
          <div class="field">
            <label for="f_resp">Nombre del responsable *</label>
            <input id="f_resp" required value="${val("responsable")}" placeholder="Entrenador o delegado">
          </div>
          <div class="field">
            <label for="f_wa">WhatsApp *</label>
            <input id="f_wa" type="tel" required value="${val("wa")}" placeholder="809-000-0000">
          </div>
          <div class="field">
            <label for="f_fecha">Fecha del partido *</label>
            <input id="f_fecha" type="date" required value="${val("fecha")}">
          </div>
          <div class="field">
            <label for="f_hora">Hora</label>
            <input id="f_hora" type="time" value="${val("hora")}">
          </div>
          <div class="field full">
            <label for="f_cancha">Cancha / lugar *</label>
            <input id="f_cancha" required value="${val("cancha")}" placeholder="Nombre de la cancha o complejo">
          </div>
          <div class="field full">
            <label for="f_rival">Rival (si aplica)</label>
            <input id="f_rival" value="${val("rival")}" placeholder="Nombre del equipo rival">
          </div>
          <div class="field full">
            <label for="f_pub">Publicación de imágenes</label>
            <select id="f_pub">
              <option value="No autorizada">NO se autoriza publicación</option>
              <option value="Autorizada" ${S.d.pub === "Autorizada" ? "selected" : ""}>Autorizo publicación (cuento con el consentimiento de los representantes)</option>
            </select>
          </div>
          <div class="field full">
            <label for="f_obs">Observaciones</label>
            <textarea id="f_obs" placeholder="Detalles adicionales del uniforme o partido">${val("obs")}</textarea>
          </div>
          <div class="field full">
            <label class="ck">
              <input id="c_guard" type="checkbox" required ${S.d.guard ? "checked" : ""}>
              <span>Declaro contar con la autorización de los representantes para fotografiar a los menores del equipo. *</span>
            </label>
          </div>
          <div class="field full">
            <label class="ck">
              <input id="c_terms" type="checkbox" required ${S.d.terms ? "checked" : ""}>
              <span>Acepto las <a class="text-link" href="politicas.html" target="_blank" rel="noopener">condiciones de reserva</a> y el uso de estos datos para gestionar la solicitud. *</span>
            </label>
          </div>
          <p class="form-err full" id="bkErr" hidden></p>
          <div class="modal-actions full">
            <button class="btn btn-outline btn-sm" type="button" id="bkBack">Atrás</button>
            <button class="btn btn-primary btn-sm" type="submit">Continuar</button>
          </div>
        </form>
      `;
    } else if (S.kind === "player") {
      bkBody.innerHTML = `
        <form id="bkForm" class="form-grid two-col" novalidate>
          <div class="field full">
            <label for="f_pkg">Paquete</label>
            <select id="f_pkg">
              ${Object.values(CONFIG.packages).map((p) => `<option value="${p.name}" ${S.pkg === p.name ? "selected" : ""}>${p.name} — ${p.fotos} — ${p.price} (${p.offer} con código)</option>`).join("")}
            </select>
          </div>
          <div class="field full">
            <label for="f_code">Código de oferta (opcional)</label>
            <input id="f_code" value="${val("codigo")}" placeholder="Ej. LIGADELESTE" autocapitalize="characters" autocomplete="off">
            <small class="field-hint" id="f_code_hint" aria-live="polite"></small>
          </div>
          <div class="field full">
            <label for="f_rep">Nombre del padre, madre o representante *</label>
            <input id="f_rep" required value="${val("rep")}" placeholder="Nombre completo">
          </div>
          <div class="field">
            <label for="f_jug">Nombre del jugador *</label>
            <input id="f_jug" required value="${val("jugador")}" placeholder="Nombre y apellido">
          </div>
          <div class="field">
            <label for="f_num">Número de camiseta *</label>
            <input id="f_num" required value="${val("numero")}" placeholder="Ej. 10">
          </div>
          <div class="field">
            <label for="f_academia">Academia *</label>
            <input id="f_academia" required value="${val("academia")}" placeholder="Nombre de la academia">
          </div>
          <div class="field">
            <label for="f_cat">Categoría *</label>
            <input id="f_cat" required value="${val("categoria")}" placeholder="Ej. Sub-11">
          </div>
          <div class="field">
            <label for="f_fecha">Fecha del partido *</label>
            <input id="f_fecha" type="date" required value="${val("fecha")}">
          </div>
          <div class="field">
            <label for="f_hora">Hora</label>
            <input id="f_hora" type="time" value="${val("hora")}">
          </div>
          <div class="field">
            <label for="f_cancha">Cancha / lugar *</label>
            <input id="f_cancha" required value="${val("cancha")}" placeholder="Cancha o sede">
          </div>
          <div class="field">
            <label for="f_wa">WhatsApp *</label>
            <input id="f_wa" type="tel" required value="${val("wa")}" placeholder="809-000-0000">
          </div>
          <div class="field full">
            <label for="f_pub">Publicación de imágenes</label>
            <select id="f_pub">
              <option value="No autorizada">NO autorizo publicación (solo entrega privada)</option>
              <option value="Autorizada" ${S.d.pub === "Autorizada" ? "selected" : ""}>SÍ autorizo publicar en redes y portafolio</option>
            </select>
          </div>
          <div class="field full">
            <label class="ck">
              <input id="c_guard" type="checkbox" required ${S.d.guard ? "checked" : ""}>
              <span>Soy el padre, madre o representante legal del menor y autorizo que sea fotografiado durante el partido. *</span>
            </label>
          </div>
          <div class="field full">
            <label class="ck">
              <input id="c_terms" type="checkbox" required ${S.d.terms ? "checked" : ""}>
              <span>Acepto las <a class="text-link" href="politicas.html" target="_blank" rel="noopener">condiciones de reserva</a> y el uso de estos datos para gestionar la solicitud. *</span>
            </label>
          </div>
          <p class="form-err full" id="bkErr" hidden></p>
          <div class="modal-actions full">
            <button class="btn btn-outline btn-sm" type="button" id="bkBack">Atrás</button>
            <button class="btn btn-primary btn-sm" type="submit">Continuar</button>
          </div>
        </form>
      `;
    } else {
      bkBody.innerHTML = `
        <form id="bkForm" class="form-grid" novalidate>
          <div class="field">
            <label for="f_org">Academia, club u organizador *</label>
            <input id="f_org" required value="${val("org")}" placeholder="Nombre de la institución o torneo">
          </div>
          <div class="field">
            <label for="f_contacto">Nombre del contacto *</label>
            <input id="f_contacto" required value="${val("contacto")}" placeholder="Nombre completo">
          </div>
          <div class="field">
            <label for="f_wa">WhatsApp *</label>
            <input id="f_wa" type="tel" required value="${val("wa")}" placeholder="809-000-0000">
          </div>
          <div class="field">
            <label for="f_alcance">Alcance *</label>
            <select id="f_alcance" required>
              <option value="Jornada completa" ${S.d.alcance === "Jornada completa" ? "selected" : ""}>Jornada completa</option>
              <option value="Varias categorías" ${S.d.alcance === "Varias categorías" ? "selected" : ""}>Varias categorías</option>
              <option value="Torneo" ${S.d.alcance === "Torneo" ? "selected" : ""}>Torneo</option>
              <option value="Temporada" ${S.d.alcance === "Temporada" ? "selected" : ""}>Temporada</option>
              <option value="Otro" ${S.d.alcance === "Otro" ? "selected" : ""}>Otro</option>
            </select>
          </div>
          <div class="field">
            <label for="f_det">Detalles (fechas, sede, categorías) *</label>
            <textarea id="f_det" required placeholder="Cuéntanos fechas aproximadas, sede y cantidad de partidos">${val("det")}</textarea>
          </div>
          <label class="ck">
            <input id="c_terms" type="checkbox" required ${S.d.terms ? "checked" : ""}>
            <span>Acepto las <a class="text-link" href="politicas.html" target="_blank" rel="noopener">condiciones de reserva</a> y el uso de estos datos para gestionar la solicitud. *</span>
          </label>
          <p class="form-err" id="bkErr" hidden></p>
          <div class="modal-actions">
            <button class="btn btn-outline btn-sm" type="button" id="bkBack">Atrás</button>
            <button class="btn btn-primary btn-sm" type="submit">Continuar</button>
          </div>
        </form>
      `;
    }

    $("#bkBack", bkBody)?.addEventListener("click", renderStep1);

    const form = $("#bkForm", bkBody);
    const err = $("#bkErr", bkBody);

    const codeIn = $("#f_code", bkBody);
    const pkgIn = $("#f_pkg", bkBody);
    const updateCodeHint = () => {
      const hint = $("#f_code_hint", bkBody);
      if (!codeIn || !hint) return;
      const raw = normCode(codeIn.value);
      const p = CONFIG.packages[pkgIn?.value] || CONFIG.packages.Pro;
      codeIn.closest(".field")?.classList.remove("is-invalid");
      if (!raw) {
        hint.textContent = `Precio regular: ${p.price}. ¿Tienes código? Escríbelo aquí.`;
        hint.className = "field-hint";
      } else if (raw === CONFIG.offerCode) {
        hint.textContent = `Código aplicado: ${p.name} a ${p.offer} (antes ${p.price}).`;
        hint.className = "field-hint is-ok";
      } else {
        hint.textContent = "Código no válido. Déjalo vacío para el precio regular.";
        hint.className = "field-hint is-bad";
      }
    };
    codeIn?.addEventListener("input", updateCodeHint);
    pkgIn?.addEventListener("change", updateCodeHint);
    updateCodeHint();

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      $$(".field", form).forEach((f) => f.classList.remove("is-invalid"));
      err.hidden = true;

      let missing = false;
      $$("[required]", form).forEach((el) => {
        if (el.type === "checkbox") {
          if (!el.checked) missing = true;
        } else if (!el.value.trim()) {
          missing = true;
          el.closest(".field")?.classList.add("is-invalid");
        }
      });

      const waDigits = cleanDigits($("#f_wa", form)?.value);
      if (waDigits.length < 8 || waDigits.length > 15) {
        missing = true;
        $("#f_wa", form)?.closest(".field")?.classList.add("is-invalid");
      }

      if (codeIn && normCode(codeIn.value) && normCode(codeIn.value) !== CONFIG.offerCode) {
        codeIn.closest(".field")?.classList.add("is-invalid");
        err.textContent = "El código de oferta no es válido. Revísalo o déjalo vacío para el precio regular.";
        err.hidden = false;
        return;
      }

      if (missing) {
        err.textContent = "Revisa los campos obligatorios (incluyendo un WhatsApp válido) y las autorizaciones requeridas.";
        err.hidden = false;
        return;
      }

      if (S.kind === "team") {
        S.d = {
          academia: $("#f_academia").value.trim(),
          categoria: $("#f_cat").value.trim(),
          responsable: $("#f_resp").value.trim(),
          wa: $("#f_wa").value.trim(),
          fecha: $("#f_fecha").value,
          hora: $("#f_hora").value,
          cancha: $("#f_cancha").value.trim(),
          rival: $("#f_rival").value.trim(),
          pub: $("#f_pub").value,
          obs: $("#f_obs").value.trim(),
          guard: $("#c_guard").checked,
          terms: $("#c_terms").checked,
        };
      } else if (S.kind === "player") {
        S.pkg = $("#f_pkg").value;
        selectPackage(S.pkg);
        S.d = {
          codigo: normCode($("#f_code").value),
          rep: $("#f_rep").value.trim(),
          jugador: $("#f_jug").value.trim(),
          numero: $("#f_num").value.trim(),
          academia: $("#f_academia").value.trim(),
          categoria: $("#f_cat").value.trim(),
          fecha: $("#f_fecha").value,
          hora: $("#f_hora").value,
          cancha: $("#f_cancha").value.trim(),
          wa: $("#f_wa").value.trim(),
          pub: $("#f_pub").value,
          guard: $("#c_guard").checked,
          terms: $("#c_terms").checked,
        };
      } else {
        S.d = {
          org: $("#f_org").value.trim(),
          contacto: $("#f_contacto").value.trim(),
          wa: $("#f_wa").value.trim(),
          alcance: $("#f_alcance").value,
          det: $("#f_det").value.trim(),
          terms: $("#c_terms").checked,
        };
      }

      renderStep3();
    });
  };

  const buildSummaryLines = () => {
    if (S.kind === "team") {
      return [
        ["Servicio", "Team Matchday (Cobertura de equipo)"],
        ["Academia", S.d.academia],
        ["Categoría", S.d.categoria],
        ["Responsable", S.d.responsable],
        ["WhatsApp", S.d.wa],
        ["Fecha", S.d.fecha + (S.d.hora ? ` · ${S.d.hora}` : "")],
        ["Cancha / lugar", S.d.cancha],
        ...(S.d.rival ? [["Rival", S.d.rival]] : []),
        ["Publicación de imágenes", S.d.pub],
        ...(S.d.obs ? [["Observaciones", S.d.obs]] : []),
        ["Tarifa referencia", "Desde RD$3,000"],
      ];
    }

    if (S.kind === "player") {
      const p = CONFIG.packages[S.pkg] || CONFIG.packages.Pro;
      return [
        ["Servicio", `My Player Experience — ${p.name}`],
        ...(S.d.codigo === CONFIG.offerCode
          ? [
              ["Paquete", `${p.name} (${p.fotos}) · ${p.offer} con código (regular ${p.price})`],
              ["Código de oferta", `${CONFIG.offerCode} · participación por verificar al confirmar`],
            ]
          : [["Paquete", `${p.name} (${p.fotos}) · ${p.price}`]]),
        ["Representante", S.d.rep],
        ["Jugador", `${S.d.jugador} (#${S.d.numero})`],
        ["Academia", S.d.academia],
        ["Categoría", S.d.categoria],
        ["Fecha", S.d.fecha + (S.d.hora ? ` · ${S.d.hora}` : "")],
        ["Cancha / lugar", S.d.cancha],
        ["WhatsApp", S.d.wa],
        ["Publicación de imágenes", S.d.pub],
      ];
    }

    return [
      ["Servicio", "Propuesta para academia u organizador"],
      ["Organización", S.d.org],
      ["Contacto", S.d.contacto],
      ["WhatsApp", S.d.wa],
      ["Alcance", S.d.alcance],
      ["Detalles", S.d.det],
    ];
  };

  const renderStep3 = () => {
    setProgress(3, "Confirmar por WhatsApp");
    const lines = buildSummaryLines();
    const header = S.kind === "proposal"
      ? "*IR Frames — Solicitud de propuesta*"
      : "*IR Frames — Nueva reserva*";
    const msg = `${header}\n\n${lines.map(([a, b]) => `*${a}:* ${b}`).join("\n")}\n\nEstado: pendiente de confirmación.`;
    const waUrl = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;

    bkBody.innerHTML = `
      <p style="margin:0;font-size:14.5px;color:var(--mut)">
        Revisa los datos de tu solicitud y envíala por WhatsApp para confirmar disponibilidad y asignar fotógrafo.
      </p>
      <div class="summary-box">
        ${lines.map(([a, b]) => `<div class="summary-row"><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join("")}
      </div>
      <a class="btn btn-primary btn-block" id="b2" href="${esc(waUrl)}" target="_blank" rel="noopener">
        <span>Enviar por WhatsApp</span>
        <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
        </svg>
      </a>
      <div class="modal-actions">
        <button class="btn btn-outline btn-sm" type="button" id="bkEdit">Editar datos</button>
        <button class="btn btn-glass btn-sm" type="button" id="bkCopy">Copiar mensaje</button>
      </div>
      <p class="wa-note">WhatsApp directo: ${esc(CONFIG.whatsappDisplay)} · Estado: pendiente de confirmación</p>
    `;

    $("#bkEdit", bkBody)?.addEventListener("click", renderStep2);
    const copyBtn = $("#bkCopy", bkBody);
    copyBtn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(msg);
        copyBtn.textContent = "¡Mensaje copiado!";
        setTimeout(() => { copyBtn.textContent = "Copiar mensaje"; }, 2200);
      } catch {
        copyBtn.textContent = "Usa Enviar por WhatsApp";
      }
    });
  };

  const openBook = (mode = "choose", pkg = null) => {
    if (pkg && CONFIG.packages[pkg]) {
      S.pkg = pkg;
      selectPackage(pkg);
    } else {
      S.pkg = selectedPkg;
    }

    if (mode === "team" || mode === "player" || mode === "proposal") {
      S.kind = mode;
      S.d = {};
      renderStep2();
    } else {
      renderStep1();
    }
    bkDlg?.showModal();
  };

  $$("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openBook(btn.dataset.book, btn.dataset.pkgVal || null);
    });
  });
})();
