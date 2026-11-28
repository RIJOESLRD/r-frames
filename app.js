/* ============ CONFIGURACIÓN CENTRAL (cambia aquí precios, número y fotos) ============ */
const CONFIG = {
  brand: "R-Frames",
  whatsapp: "18094616157",              // código de país + número, solo dígitos
  team: { name: "Team Matchday", price: 3000 },
  packages: [
    { id: "starter", name: "Starter", photos: 3, price: 350, items: ["3 fotografías editadas.", "Seguimiento fotográfico personalizado.", "Entrega digital."] },
    { id: "pro", name: "Pro", photos: 6, price: 600, rec: true, items: ["6 fotografías editadas.", "Mayor selección de jugadas y emociones.", "Entrega digital en alta resolución."] },
    { id: "elite", name: "Elite", photos: 10, price: 900, items: ["10 fotografías editadas.", "Selección ampliada de momentos destacados.", "Edición profesional en alta resolución."] }
  ],
  deliveryTime: "[plazo de entrega por definir]",       // PERSONALIZAR
  advance: "[anticipación mínima por definir]",         // PERSONALIZAR
  refundPolicy: "[política de devolución por definir]", // PERSONALIZAR
  // FOTOS DE LA JORNADA: cambia "detalle" cada semana. driveUrl es siempre la misma carpeta.
  jornada: {
    detalle: "Liga del Este · Jornada más reciente.",   // ej.: "Liga del Este · Jornada 9 · 29 de noviembre."
    driveUrl: "https://drive.google.com/drive/folders/1-G-3bAWdInUiamj1v00GcUIC0HhHJvV6?usp=drive_link",   // enlace de la carpeta de Google Drive (compartida: "Cualquier persona con el enlace")
    sheetUrl: "https://script.google.com/macros/s/AKfycby19p2Fne74ARNN4QfCixjnc-dGVungUCNwwt-hWMGERHez1sn2Ov7SV-RStjkQh_mgDA/exec"    // URL de la aplicación web de Apps Script que guarda los contactos (ver FOTOS-JORNADA.md)
  },
  photos: [
    { cat: "Equipos", t: "Equipo antes del encuentro", src: "img/g1.jpg" },
    { cat: "Acción", t: "Disputa del balón", src: "img/g3.jpg" },
    { cat: "Celebraciones", t: "Alegría en la cancha", src: "img/g2.jpg" },
    { cat: "Jugadores", t: "Retrato en pleno golpeo", src: "img/g4.jpg" },
    { cat: "Acción", t: "Remate en acción", src: "img/g6.jpg" },
    { cat: "Jugadores", t: "Intensidad en carrera", src: "img/g5.jpg" },
    { cat: "Acción", t: "El balón, protagonista", src: "img/g7.jpg" },
    { cat: "Celebraciones", t: "Celebración de gol", src: "img/g8.jpg" },
    { cat: "Equipos", t: "Entrenador dando instrucciones", src: "img/g9.jpg" }
  ]
};
/* =================================================================================== */

const RD = n => "RD$" + n.toLocaleString("en-US");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

$("#yr").textContent = new Date().getFullYear();
$("#waLink").href = "https://wa.me/" + CONFIG.whatsapp;
$("#pTeam").textContent = RD(CONFIG.team.price);
$("#lTeam").textContent = RD(CONFIG.team.price);
$("#lPlayer").textContent = RD(Math.min(...CONFIG.packages.map(p => p.price)));

/* Header sólido al hacer scroll */
const hdr = $("#top");
const onScroll = () => hdr.classList.toggle("solid", scrollY > 40);
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* Paquetes */
let selPkg = "pro";
$(".pks").innerHTML = CONFIG.packages.map(p => `
<article class="card pk rv${p.rec ? " rec" : ""}" role="radio" tabindex="0" aria-checked="false" data-id="${p.id}">
  ${p.rec ? '<span class="tag">Más elegido</span>' : ""}
  <p class="eyebrow">${p.name}</p>
  <p class="n">${p.photos}<small>fotos</small></p>
  <p class="price">${RD(p.price)}</p>
  <p class="excl">Precio exclusivo Liga del Este</p>
  <ul class="ck-list">${p.items.map(i => `<li>${i}</li>`).join("")}</ul>
  <button class="btn ${p.rec ? "p" : ""}" data-book="player" data-pkg="${p.id}">Reservar ${p.name}</button>
</article>`).join("");
function markPkg() { $$(".pk").forEach(c => { const s = c.dataset.id === selPkg; c.classList.toggle("sel", s); c.setAttribute("aria-checked", s) }) }
$$(".pk").forEach(c => {
  const pick = () => { selPkg = c.dataset.id; markPkg() };
  c.addEventListener("click", pick);
  c.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && e.target === c) { e.preventDefault(); pick() } });
});
markPkg();

/* Galería */
const cats = ["Todos", ...new Set(CONFIG.photos.map(p => p.cat))];
let cf = "Todos", li = 0, list = [];
$(".filters").innerHTML = cats.map(c => `<button class="chip" aria-pressed="${c === cf}">${c}</button>`).join("");
$$(".chip").forEach(b => b.addEventListener("click", () => { cf = b.textContent; $$(".chip").forEach(x => x.setAttribute("aria-pressed", x === b)); renderG() }));
function renderG() {
  list = CONFIG.photos.filter(p => cf === "Todos" || p.cat === cf);
  $(".gal").innerHTML = list.map((p, k) => `<button data-k="${k}" data-t="${esc(p.t)}" aria-label="Ampliar: ${esc(p.t)}"><img loading="lazy" decoding="async" src="${p.src}" alt="${esc(p.t)}"></button>`).join("");
  $$(".gal button").forEach(b => b.addEventListener("click", () => openLb(+b.dataset.k)));
}
renderG();

const lb = $(".lb");
function showLb() { const p = list[li]; $("img", lb).src = p.src; $("img", lb).alt = p.t; $("figcaption", lb).textContent = p.t + " · " + (li + 1) + "/" + list.length }
function openLb(k) { li = k; showLb(); lb.showModal() }
const mv = d => { li = (li + d + list.length) % list.length; showLb() };
$(".pv", lb).onclick = () => mv(-1); $(".nx", lb).onclick = () => mv(1); $(".x", lb).onclick = () => lb.close();
lb.addEventListener("keydown", e => { if (e.key === "ArrowLeft") mv(-1); if (e.key === "ArrowRight") mv(1) });
lb.addEventListener("click", e => { if (e.target === lb || e.target.tagName === "FIGURE") lb.close() });

/* FAQ */
const faq = [
  ["¿Cómo reservo una cobertura?", "Pulsa “Reservar”, elige equipo o jugador, completa los datos del partido y envía la solicitud por WhatsApp. La reserva queda pendiente hasta que la confirmemos contigo."],
  ["¿Quién toma las fotos?", "R-Frames es un equipo de fotógrafos deportivos. Al confirmar tu reserva asignamos a uno de nuestros fotógrafos a tu partido, y todos trabajan con el mismo estándar de calidad y edición."],
  ["¿Trabajan solo con la Liga del Este?", "Nuestro enfoque es la Liga del Este y sus tarifas especiales aplican a academias participantes. Para otros torneos o eventos, solicita una propuesta."],
  ["¿Con cuánto tiempo de anticipación debo reservar?", CONFIG.advance + ". Mientras antes reserves, más fácil es asignar fotógrafo para tu partido."],
  ["¿Cuándo recibo las fotografías?", "Entrega digital en " + CONFIG.deliveryTime + "."],
  ["¿Puedo contratar fotos solo para mi hijo o hija?", "Sí. My Player Experience es una cobertura personalizada para un jugador, en paquetes Starter, Pro y Elite."],
  ["¿Y si el jugador no tiene suficientes fotos aprovechables?", "La cantidad depende de la participación del jugador y de las condiciones del partido. El alcance se confirma antes del encuentro. Política aplicable: " + CONFIG.refundPolicy + "."],
  ["¿Cómo se autoriza la fotografía de menores?", "En la reserva, el padre, madre o representante autoriza expresamente la fotografía y elige si autoriza o no la publicación. Contratar el servicio no implica autorizar su publicación."]
];
$(".faq").innerHTML = faq.map(([q, a]) => `<details><summary>${q}</summary><p>${esc(a)}</p></details>`).join("");

/* Reserva (3 pasos → WhatsApp) */
const dlg = $("#bk"), body = $("#bkB");
const T = (id, l, x = {}) => ({ id, l, type: "text", req: true, ...x });
const WA = T("wa", "WhatsApp", { type: "tel", ph: "809 000 0000", tel: 1 });
const F = {
  team: [T("academia", "Academia"), T("categoria", "Categoría"), T("resp", "Nombre del responsable"), WA, T("fecha", "Fecha del partido", { type: "date" }), T("hora", "Hora", { type: "time", req: false }), T("lugar", "Cancha / lugar"), T("rival", "Rival (si aplica)", { req: false }), T("obs", "Observaciones", { req: false, type: "textarea" })],
  player: [T("rep", "Nombre del padre, madre o representante"), T("jug", "Nombre del jugador"), T("academia", "Academia"), T("categoria", "Categoría"), T("num", "Número de camiseta", { type: "number" }), T("fecha", "Fecha del partido", { type: "date" }), T("hora", "Hora", { type: "time", req: false }), T("lugar", "Cancha / lugar"), WA],
  proposal: [T("org", "Academia, club u organizador"), T("resp", "Nombre del contacto"), WA, T("alcance", "Alcance", { type: "select", opts: ["Jornada completa", "Varias categorías", "Torneo", "Temporada", "Otro"] }), T("obs", "Detalles (fechas, sede, categorías)", { type: "textarea" })]
};
let S = {};
const dots = n => `<div class="dots" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</div>`;
const pkgObj = () => CONFIG.packages.find(p => p.id === S.pkg);

function openBook(kind, pkg) { S = { kind: kind || null, pkg: pkg || selPkg, d: {} }; if (!dlg.open) dlg.showModal(); kind ? step2() : step1() }
$$("[data-book]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openBook(b.dataset.book, b.dataset.pkg) }));
$("#bkX").onclick = () => dlg.close();
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close() });

function step1() {
  $("#bkT").textContent = "¿Qué necesitas?";
  body.innerHTML = dots(1) +
    `<button class="opt" data-k="team">Cobertura para mi equipo<small>Team Matchday · desde ${RD(CONFIG.team.price)}</small></button>` +
    `<button class="opt" data-k="player">Fotos de un jugador<small>My Player Experience · desde ${RD(CONFIG.packages[0].price)}</small></button>` +
    `<button class="opt" data-k="proposal">Propuesta para academia u organizador<small>Jornadas, torneos o temporada</small></button>`;
  $$(".opt", body).forEach(b => b.onclick = () => { S.kind = b.dataset.k; step2() });
}

function field(f) {
  const v = esc(S.d[f.id] || "");
  const inp = f.type === "textarea" ? `<textarea id="f_${f.id}">${v}</textarea>`
    : f.type === "select" ? `<select id="f_${f.id}">${f.opts.map(o => `<option ${S.d[f.id] === o ? "selected" : ""}>${o}</option>`).join("")}</select>`
    : `<input id="f_${f.id}" type="${f.type}" value="${v}" ${f.ph ? `placeholder="${f.ph}"` : ""} ${f.type === "tel" ? 'inputmode="tel" autocomplete="tel"' : ""} ${f.type === "date" ? `min="${new Date().toISOString().slice(0, 10)}"` : ""}>`;
  return `<div class="f"><label for="f_${f.id}">${f.l}${f.req ? " *" : ""}</label>${inp}<p class="er">${f.tel ? "Ingresa un número válido (8 a 15 dígitos)." : "Este campo es obligatorio."}</p></div>`;
}

function step2() {
  const k = S.kind;
  $("#bkT").textContent = k === "team" ? "Cobertura de equipo" : k === "player" ? "Reserva de jugador" : "Solicitar propuesta";
  let h = dots(2);
  if (k === "player") h += `<div class="f"><label for="f_pkg">Paquete</label><select id="f_pkg">${CONFIG.packages.map(p => `<option value="${p.id}" ${p.id === S.pkg ? "selected" : ""}>${p.name} — ${p.photos} fotos — ${RD(p.price)}</option>`).join("")}</select></div>`;
  h += F[k].map(field).join("");
  if (k === "player") h += `<div class="f"><label for="f_pub">Publicación de imágenes</label><select id="f_pub"><option value="no">NO autorizo publicación (solo entrega privada)</option><option value="si">SÍ autorizo publicar en redes y portafolio</option></select></div><label class="ck"><input type="checkbox" id="c_guard"><span>Soy el padre, madre o representante legal del menor y autorizo que sea fotografiado durante el partido. *</span></label>`;
  if (k === "team") h += `<div class="f"><label for="f_pub">Publicación de imágenes</label><select id="f_pub"><option value="no">NO se autoriza publicación</option><option value="si">Autorizo publicación (cuento con el consentimiento de los representantes)</option></select></div><label class="ck"><input type="checkbox" id="c_guard"><span>Declaro contar con la autorización de los representantes para fotografiar a los menores del equipo. *</span></label>`;
  h += `<label class="ck"><input type="checkbox" id="c_terms"><span>Acepto las condiciones de reserva y el uso de estos datos para gestionar la solicitud. *</span></label><p id="e_chk">Debes marcar las casillas obligatorias.</p><div class="row"><button class="btn" id="bk1">Atrás</button><button class="btn p" id="bk2">Continuar</button></div>`;
  body.innerHTML = h;
  $("#bk1").onclick = step1;
  $("#bk2").onclick = () => {
    let ok = true; const d = {};
    F[k].forEach(f => {
      const el = $("#f_" + f.id), v = el.value.trim(); d[f.id] = v;
      let bad = f.req && !v;
      if (f.tel && v) { const n = v.replace(/\D/g, ""); bad = n.length < 8 || n.length > 15 }
      el.closest(".f").classList.toggle("bad", bad); if (bad) ok = false;
    });
    const cg = $("#c_guard"), chkOk = $("#c_terms").checked && (!cg || cg.checked);
    $("#e_chk").style.display = chkOk ? "none" : "block";
    if (!ok || !chkOk) { ($(".f.bad input,.f.bad select,.f.bad textarea", body) || $("#c_terms")).focus(); return }
    if (k === "player") S.pkg = $("#f_pkg").value;
    if ($("#f_pub")) d.pub = $("#f_pub").value;
    S.d = d; step3();
  };
}

function lines() {
  const d = S.d, k = S.kind, L = [];
  const when = d.fecha + (d.hora ? " · " + d.hora : "");
  if (k === "team") {
    L.push(["Servicio", CONFIG.team.name], ["Academia", d.academia], ["Categoría", d.categoria], ["Responsable", d.resp], ["WhatsApp", d.wa], ["Fecha", when], ["Lugar", d.lugar]);
    if (d.rival) L.push(["Rival", d.rival]); if (d.obs) L.push(["Observaciones", d.obs]);
    L.push(["Publicación", d.pub === "si" ? "Autorizada" : "No autorizada"], ["Precio", "Desde " + RD(CONFIG.team.price) + " (tarifa Liga del Este)"]);
  } else if (k === "player") {
    const p = pkgObj();
    L.push(["Servicio", "My Player Experience"], ["Paquete", `${p.name} (${p.photos} fotos)`], ["Jugador", `${d.jug} (#${d.num})`], ["Representante", d.rep], ["WhatsApp", d.wa], ["Academia", d.academia], ["Categoría", d.categoria], ["Fecha", when], ["Lugar", d.lugar], ["Publicación", d.pub === "si" ? "Autorizada" : "No autorizada"], ["Precio", RD(p.price) + " (tarifa Liga del Este)"]);
  } else {
    L.push(["Servicio", "Propuesta personalizada"], ["Organización", d.org], ["Contacto", d.resp], ["WhatsApp", d.wa], ["Alcance", d.alcance], ["Detalles", d.obs], ["Precio", "A cotizar"]);
  }
  return L;
}

function step3() {
  $("#bkT").textContent = S.kind === "proposal" ? "Resumen de solicitud" : "Resumen de reserva";
  const L = lines();
  const title = S.kind === "proposal" ? "Solicitud de propuesta" : "Nueva reserva";
  const msg = `*${CONFIG.brand} — ${title}*\n\n` + L.map(([a, b]) => `*${a}:* ${b}`).join("\n") + "\n\nEstado: pendiente de confirmación.";
  const href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(msg);
  body.innerHTML = dots(3) + `<div class="sum">${L.map(([a, b]) => `<div><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}<div><span>Estado</span><b class="st">Pendiente de confirmación</b></div></div>
<p class="note" style="margin:0 0 6px">Aún no es una reserva confirmada: te confirmamos fecha y fotógrafo asignado por WhatsApp. No se realiza ningún pago en línea.</p>
<p class="note" style="margin:0 0 6px">Si WhatsApp no se abre, escríbenos al <b style="user-select:all">${fmtWa()}</b>.</p>
<div class="row"><button class="btn" id="b1">Editar</button><a class="btn p" id="b2" href="${esc(href)}" target="_blank" rel="noopener">Enviar por WhatsApp</a></div>`;
  $("#b1").onclick = step2;
}
function fmtWa() { const n = CONFIG.whatsapp.replace(/\D/g, "").slice(-10); return `${n.slice(0, 3)}-${n.slice(3, 6)}-${n.slice(6)}` }

/* Fotos de la jornada: pide datos y luego muestra el enlace a Drive */
const ph = $("#ph"), phB = $("#phB");
$("#jorDet").textContent = CONFIG.jornada.detalle;
const LEAD_KEY = "rf_lead";
const getLead = () => { try { return JSON.parse(localStorage.getItem(LEAD_KEY)) } catch (e) { return null } };
function phUnlocked(nombre) {
  const url = CONFIG.jornada.driveUrl;
  phB.innerHTML = `<p class="sub" style="margin:0 0 18px">${nombre ? "¡Gracias, " + esc(nombre.split(" ")[0]) + "! " : ""}${url ? "Ya puedes ver todas las fotos de la jornada." : "Las fotos de esta jornada se publican muy pronto. Vuelve en unas horas."}</p>
${url ? `<a class="btn p" style="width:100%" href="${esc(url)}" target="_blank" rel="noopener">Abrir fotos en Google Drive</a>` : ""}
<p class="note">¿Quieres fotos personalizadas de tu jugador? <a href="#paquetes" id="phPk">Mira los paquetes My Player</a>.</p>`;
  const pk = $("#phPk", phB); if (pk) pk.onclick = () => ph.close();
}
function phForm() {
  const fs = [T("nombre", "Nombre completo"), T("correo", "Correo electrónico", { type: "email", ph: "nombre@correo.com" }), T("wa", "WhatsApp", { type: "tel", ph: "809 000 0000", tel: 1 }), T("equipo", "Equipo o academia")];
  S = { d: {} };
  phB.innerHTML = `<p class="sub" style="margin:0 0 18px">${esc(CONFIG.jornada.detalle)} Completa tus datos para ver la galería.</p>` + fs.map(field).join("") +
    `<label class="ck"><input type="checkbox" id="c_ph"><span>Acepto que R-Frames guarde estos datos y me contacte sobre fotos y servicios. *</span></label><p id="e_ph" class="er-g">Debes marcar la casilla.</p>
<div class="row"><button class="btn p" id="phGo">Ver fotos</button></div>`;
  $("#phGo").onclick = async e => {
    let ok = true; const d = {};
    fs.forEach(f => {
      const el = $("#f_" + f.id, phB), v = el.value.trim(); d[f.id] = v;
      let bad = !v;
      if (f.tel && v) { const n = v.replace(/\D/g, ""); bad = n.length < 8 || n.length > 15 }
      if (f.type === "email" && v) bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      el.closest(".f").classList.toggle("bad", bad); if (bad) ok = false;
    });
    const ck = $("#c_ph").checked; $("#e_ph").style.display = ck ? "none" : "block";
    if (!ok || !ck) { ($(".f.bad input", phB) || $("#c_ph")).focus(); return }
    const btn = e.currentTarget; btn.disabled = true; btn.textContent = "Enviando…";
    if (CONFIG.jornada.sheetUrl) {
      try {
        await fetch(CONFIG.jornada.sheetUrl, { method: "POST", mode: "no-cors", body: new URLSearchParams({ ...d, jornada: CONFIG.jornada.detalle, pagina: location.href }) });
      } catch (err) { /* si falla el registro, igual mostramos las fotos */ }
    }
    try { localStorage.setItem(LEAD_KEY, JSON.stringify({ nombre: d.nombre, t: Date.now() })) } catch (err) { }
    phUnlocked(d.nombre);
  };
}
function openPhotos() { const l = getLead(); l ? phUnlocked(l.nombre) : phForm(); if (!ph.open) ph.showModal() }
$$("[data-photos]").forEach(b => b.addEventListener("click", e => { e.preventDefault(); openPhotos() }));
$("#phX").onclick = () => ph.close();
ph.addEventListener("click", e => { if (e.target === ph) ph.close() });

/* Animación de aparición */
document.documentElement.classList.add("js");
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target) } }), { threshold: .12 });
$$(".rv").forEach(el => io.observe(el));
