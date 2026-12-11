/* Guck mal da! – Prototyp */
(() => {
const D = window.GMD_DATA, C = window.GMD_CONFIG || {};
const $app = document.getElementById("app");
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;" }[c]));
const KEY = "gmd_state_v1";

// ---------- Zustand & Speicher ----------
const fresh = () => ({ storkName: "", feathers: 0, outfit: "keins", ownedOutfits: ["keins"], ownedGames: [], city: "kiel", discoveries: {} });
let S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || "{}"));
let sb = null, uid = null;

async function initCloud() {
  if (!C.supabaseUrl || !C.supabaseAnonKey || !window.supabase) return;
  try {
    sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
    let { data: { session } } = await sb.auth.getSession();
    if (!session) ({ data: { session } } = await sb.auth.signInAnonymously());
    uid = session?.user?.id;
    if (!uid) return;
    const { data: p } = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
    if (p) {
      const { data: ds } = await sb.from("discoveries").select("*").eq("user_id", uid);
      Object.assign(S, { storkName: p.stork_name, feathers: p.feathers, outfit: p.outfit,
        ownedOutfits: p.owned_outfits, ownedGames: p.owned_games, city: p.city });
      (ds || []).forEach(d => S.discoveries[d.sight_id] = { city: d.city_id, correct: d.quiz_correct });
      saveLocal(); render();
    } else if (S.storkName) save();
  } catch (e) { console.warn("Supabase nicht erreichbar, lokal weiter", e); sb = null; }
}
const saveLocal = () => localStorage.setItem(KEY, JSON.stringify(S));
let syncT;
function save(sightId) {
  saveLocal();
  if (!sb || !uid) return;
  clearTimeout(syncT);
  syncT = setTimeout(() => sb.from("profiles").upsert({ id: uid, stork_name: S.storkName, feathers: S.feathers,
    outfit: S.outfit, owned_outfits: S.ownedOutfits, owned_games: S.ownedGames, city: S.city, updated_at: new Date().toISOString() }), 400);
  if (sightId) { const d = S.discoveries[sightId];
    sb.from("discoveries").upsert({ user_id: uid, sight_id: sightId, city_id: d.city, quiz_correct: d.correct }); }
}

// ---------- Helfer ----------
const city = () => D.cities.find(c => c.id === S.city) || D.cities[0];
const allSights = () => D.cities.flatMap(c => c.sights.map(s => ({ ...s, city: c.id })));
const sightById = id => allSights().find(s => s.id === id);
function applyTheme() {
  const t = city().theme, r = document.documentElement.style;
  r.setProperty("--p", t.primary); r.setProperty("--a", t.accent); r.setProperty("--bg", t.bg);
  $('meta[name="theme-color"]').content = t.primary;
}
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }
function addFeathers(n, why) { S.feathers += n; save(); toast(`+${n} 🪶 ${why}`); }
function speak(text) {
  if (!("speechSynthesis" in window)) return toast("Vorlesen geht hier nicht");
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = .95; u.pitch = 1.15;
  const v = speechSynthesis.getVoices().find(v => v.lang.startsWith("de")); if (v) u.voice = v;
  speechSynthesis.speak(u);
}
function dist(a, b) { // Meter
  const R = 6371e3, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon);
  const h = Math.sin(dLa/2)**2 + Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dLo/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
const getPos = () => new Promise(res => {
  if (!navigator.geolocation) return res(null);
  navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lon: p.coords.longitude }), () => res(null), { timeout: 6000, maximumAge: 60000 });
});

// ---------- Storch (SVG) ----------
function stork(outfit = S.outfit, cls = "stork bob") {
  const hats = {
    kapitaen: `<path d="M118 30h50l6 14h-62z" fill="#fff" stroke="#123" stroke-width="3"/><rect x="108" y="42" width="72" height="9" rx="4" fill="#123"/><circle cx="143" cy="36" r="5" fill="#ffd23f"/>`,
    matrose: `<ellipse cx="142" cy="44" rx="34" ry="8" fill="#fff" stroke="#123" stroke-width="3"/><path d="M116 44q26-30 52 0z" fill="#fff" stroke="#123" stroke-width="3"/><rect x="115" y="38" width="54" height="6" fill="#1f4e9c"/><circle cx="142" cy="16" r="6" fill="#c8102e"/>`,
    baer: `<circle cx="120" cy="38" r="12" fill="#7b4a2a"/><circle cx="166" cy="38" r="12" fill="#7b4a2a"/><circle cx="120" cy="38" r="6" fill="#e8b48a"/><circle cx="166" cy="38" r="6" fill="#e8b48a"/>`,
    baskenmuetze: `<ellipse cx="140" cy="40" rx="32" ry="12" fill="#c8102e"/><rect x="138" y="22" width="4" height="8" fill="#c8102e"/>`,
    krone: `<path d="M114 46l6-26 12 14 10-18 10 18 12-14 6 26z" fill="#ffc531" stroke="#b8860b" stroke-width="3"/><circle cx="142" cy="34" r="4" fill="#d33"/>`
  };
  return `<svg class="${cls}" viewBox="0 0 240 260" aria-label="Storch">
    <line x1="112" y1="190" x2="104" y2="250" stroke="#f08a24" stroke-width="7" stroke-linecap="round"/>
    <line x1="136" y1="190" x2="146" y2="250" stroke="#f08a24" stroke-width="7" stroke-linecap="round"/>
    <path d="M90 250h22M136 250h24" stroke="#f08a24" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="122" cy="160" rx="58" ry="42" fill="#fff" stroke="#1d2a3a" stroke-width="4"/>
    <path d="M90 140q40 10 92 30q-20 26-60 30q-36 0-48-28z" fill="#1d2a3a"/>
    <path d="M150 128q-6-40-6-60" stroke="#1d2a3a" stroke-width="30" stroke-linecap="round" fill="none"/>
    <path d="M150 128q-6-40-6-60" stroke="#fff" stroke-width="22" stroke-linecap="round" fill="none"/>
    <circle cx="142" cy="62" r="30" fill="#fff" stroke="#1d2a3a" stroke-width="4"/>
    <path d="M166 58l58 14l-58 10z" fill="#f08a24" stroke="#c4651a" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="150" cy="56" r="7" fill="#1d2a3a"/><circle cx="152" cy="54" r="2.5" fill="#fff"/>
    <ellipse cx="132" cy="72" rx="7" ry="4" fill="#ffb3b3" opacity=".7"/>
    ${hats[outfit] || ""}
  </svg>`;
}

// ---------- Navigation ----------
let tab = "home", sub = null, stream = null, mapObj = null, globeStop = null;
document.querySelectorAll("#tabbar button").forEach(b => b.onclick = () => go(b.dataset.tab));
function go(t, s = null) { tab = t; sub = s; render(); }
function cleanup() {
  if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  if (mapObj) { mapObj.remove(); mapObj = null; }
  if (globeStop) { globeStop(); globeStop = null; }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function render() {
  cleanup(); applyTheme();
  const nav = $("#tabbar");
  if (!S.storkName) { nav.hidden = true; return onboarding(); }
  nav.hidden = false;
  nav.querySelectorAll("button").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
  $app.scrollTop = 0;
  ({ home, map, scan, globe, shop, sight: sightView, memory }[tab] || home)();
}
const header = title => `<div class="row"><h1 class="grow">${title}</h1><span class="feathers">🪶 ${S.feathers}</span></div>`;

// ---------- Screens ----------
function onboarding() {
  $app.innerHTML = `
    <h1 style="text-align:center;margin-top:20px">Guck mal da!</h1>
    ${stork("keins")}
    <div class="bubble">Hallo! Ich bin dein Reise-Storch. Ich fliege mit dir durch die Städte. Wie soll ich heißen?</div>
    <input class="name" id="nm" maxlength="16" placeholder="Name für deinen Storch" autocomplete="off">
    <button class="btn" id="ok">Los geht's!</button>
    <button class="btn alt" id="hear">🔊 Vorlesen</button>
    <p class="muted" style="text-align:center;margin-top:16px">Für Eltern: Der Name bleibt auf diesem Gerät bzw. anonym im Spielstand. Kamera und Standort werden nur nach Zustimmung genutzt und nicht gespeichert.</p>`;
  $("#hear").onclick = () => speak("Hallo! Ich bin dein Reise-Storch. Ich fliege mit dir durch die Städte. Wie soll ich heißen?");
  $("#ok").onclick = () => {
    const n = $("#nm").value.trim(); if (!n) return toast("Gib mir einen Namen 🙂");
    S.storkName = n; save(); go("home"); speak(`Juhu! Ich heiße jetzt ${n}!`);
  };
}

function home() {
  const c = city(), found = c.sights.filter(s => S.discoveries[s.id]).length;
  const next = c.sights.find(s => !S.discoveries[s.id]);
  const hello = next ? `Hier in ${c.name} gibt es viel zu entdecken! Wollen wir zu: ${next.name}?`
                     : `Wow, du hast ganz ${c.name} entdeckt! Such dir eine neue Stadt aus.`;
  $app.innerHTML = header(esc(S.storkName)) + `
    ${stork()}
    <div class="bubble">${esc(hello)} <button class="btn small alt" id="hear">🔊</button></div>
    <div class="chips">${D.cities.map(x => `<button class="chip ${x.id === c.id ? "on" : ""}" data-c="${x.id}">${esc(x.name)}${x.premium ? " 🔒" : ""}</button>`).join("")}</div>
    <div class="card" style="margin-top:12px">
      <div class="row"><b class="grow">${esc(c.name)}</b><span class="muted">${found}/${c.sights.length} entdeckt</span></div>
      ${c.sights.map(s => `<div class="sight" data-s="${s.id}"><div class="e">${s.emoji}</div><div class="grow">${esc(s.name)}</div>${S.discoveries[s.id] ? '<span class="done">✓</span>' : '<span class="muted">›</span>'}</div>`).join("")}
    </div>
    ${c.premium ? `<p class="muted">Im echten Produkt kostet ${esc(c.name)} ${c.premium} (Deutschland gratis). Im Prototyp offen.</p>` : ""}
    <button class="btn" id="sc">📷 Guck mal da! – Foto machen</button>
    ${S.ownedGames.includes("memory") ? `<button class="btn alt" id="mem">🃏 Storchen-Memory spielen</button>` : ""}`;
  $("#hear").onclick = () => speak(hello);
  $app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { S.city = b.dataset.c; save(); render(); });
  $app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go("sight", b.dataset.s));
  $("#sc").onclick = () => go("scan");
  const m = $("#mem"); if (m) m.onclick = () => go("memory");
}

async function scan() {
  $app.innerHTML = header("Guck mal da!") + `
    <div class="cam"><video id="v" playsinline autoplay muted></video><div class="frame"></div></div>
    <button class="btn" id="shot">📸 Foto machen</button>
    <label class="btn alt" style="text-align:center">🖼️ Foto aus Galerie<input type="file" accept="image/*" capture="environment" id="file" hidden></label>
    <p class="muted">Prototyp: Das Bild wird nicht hochgeladen. Der Storch erkennt den Ort über deinen Standort, sonst wählst du aus.</p>`;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    $("#v").srcObject = stream;
  } catch { $(".cam").innerHTML = `<div style="color:#fff;padding:40px;text-align:center">Kamera nicht verfügbar.<br>Nutze „Foto aus Galerie“.</div>`; }
  $("#shot").onclick = () => {
    const v = $("#v"); let img = null;
    if (v && v.videoWidth) { const cv = document.createElement("canvas"); cv.width = v.videoWidth; cv.height = v.videoHeight;
      cv.getContext("2d").drawImage(v, 0, 0); img = cv.toDataURL("image/jpeg", .7); }
    recognize(img);
  };
  $("#file").onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => recognize(r.result); r.readAsDataURL(f); };
}

async function recognize(img) {
  cleanup();
  $app.innerHTML = header("Moment…") + (img ? `<div class="cam"><img src="${img}"></div>` : "") + `<div class="bubble">Hmm, lass mich mal gucken… 🧐</div>`;
  const pos = await getPos(); const c = city();
  let cand = c.sights, best = null;
  if (pos) {
    const near = allSights().map(s => ({ s, d: dist(pos, s) })).sort((a, b) => a.d - b.d);
    if (near[0].d < 400) best = near[0].s;
  }
  if (best) return discover(best.id);
  $app.innerHTML = header("Was ist das?") + (img ? `<div class="cam" style="aspect-ratio:4/3"><img src="${img}"></div>` : "") + `
    <div class="bubble">Ich bin mir nicht ganz sicher. Ist es eins davon?</div>
    <div class="card">${cand.map(s => `<div class="sight" data-s="${s.id}"><div class="e">${s.emoji}</div><div class="grow">${esc(s.name)}</div>›</div>`).join("")}</div>`;
  $app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => discover(b.dataset.s));
}

function discover(id) {
  const s = sightById(id);
  if (!S.discoveries[id]) { S.discoveries[id] = { city: s.city, correct: 0 }; save(id); addFeathers(D.rewards.scan, "Neu entdeckt!"); }
  S.city = s.city; save();
  go("sight", id);
}

function sightView() {
  const s = sightById(sub); if (!s) return go("home");
  const known = !!S.discoveries[s.id];
  $app.innerHTML = header(`${s.emoji} ${esc(s.name)}`) + `
    ${stork(S.outfit, "stork")}
    <div class="bubble">${known ? esc(s.story) : "Mach erst ein Foto davon, dann erzähle ich dir alles!"}</div>
    ${known ? `<button class="btn alt" id="hear">🔊 Vorlesen</button><button class="btn" id="qz">❓ Quiz starten</button>`
            : `<button class="btn" id="sc">📷 Foto machen</button>`}
    <button class="btn alt" id="rt">🗺️ Route von hier</button>
    <button class="btn alt" id="bk">‹ Zurück</button>`;
  const h = $("#hear"); if (h) h.onclick = () => speak(s.story);
  const q = $("#qz"); if (q) q.onclick = () => quiz(s, 0, 0);
  const sc = $("#sc"); if (sc) sc.onclick = () => go("scan");
  $("#rt").onclick = () => { routeFrom = s.id; go("map"); };
  $("#bk").onclick = () => go("home");
}

function quiz(s, i, right) {
  if (i >= s.quiz.length) {
    const d = S.discoveries[s.id]; if (right > d.correct) { d.correct = right; save(s.id); }
    $app.innerHTML = header("Geschafft!") + stork() + `<div class="bubble">${right} von ${s.quiz.length} richtig! ${right === s.quiz.length ? "Du bist ein echter Entdecker! 🎉" : "Super gemacht!"}</div>
      <button class="btn" id="rt">🗺️ Wohin als Nächstes?</button><button class="btn alt" id="hm">🏠 Start</button>`;
    speak(`${right} von ${s.quiz.length} richtig!`);
    $("#rt").onclick = () => { routeFrom = s.id; go("map"); }; $("#hm").onclick = () => go("home");
    return;
  }
  const q = s.quiz[i];
  $app.innerHTML = header(`Frage ${i + 1}/${s.quiz.length}`) + `
    <div class="bubble">${esc(q.q)} <button class="btn small alt" id="hear">🔊</button></div>
    ${q.a.map((a, k) => `<button class="answer" data-k="${k}">${esc(a)}</button>`).join("")}`;
  $("#hear").onclick = () => speak(q.q + ". " + q.a.join(", oder "));
  let done = false;
  $app.querySelectorAll(".answer").forEach(b => b.onclick = () => {
    if (done) return; done = true;
    const k = +b.dataset.k, ok = k === q.c;
    b.classList.add(ok ? "right" : "wrong");
    $app.querySelectorAll(".answer")[q.c].classList.add("right");
    if (ok) addFeathers(D.rewards.correct, "Richtig!"); else toast("Fast! 💪");
    setTimeout(() => quiz(s, i + 1, right + (ok ? 1 : 0)), 1300);
  });
}

let routeFrom = null;
async function map() {
  const c = city();
  $app.innerHTML = header(`Karte ${esc(c.name)}`) + `<div id="map"></div>
    <div class="card" style="margin-top:12px" id="rl"><span class="muted">Route wird berechnet…</span></div>`;
  if (!window.L) { $("#map").innerHTML = "<p style='padding:20px'>Karte braucht Internet.</p>"; return; }
  mapObj = L.map("map", { zoomControl: false }).setView([c.lat, c.lon], 14);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(mapObj);
  const icon = e => L.divIcon({ html: `<div style="font-size:30px">${e}</div>`, className: "", iconSize: [34, 34], iconAnchor: [17, 17] });
  c.sights.forEach(s => L.marker([s.lat, s.lon], { icon: icon(S.discoveries[s.id] ? "✅" : s.emoji) })
    .addTo(mapObj).bindPopup(`<b>${esc(s.name)}</b>`).on("click", () => {}));
  // Startpunkt: letzte fotografierte Sehenswürdigkeit, sonst eigener Standort, sonst Stadtmitte
  let start = routeFrom && sightById(routeFrom)?.city === c.id ? sightById(routeFrom) : null;
  if (!start) { const p = await getPos(); if (p && dist(p, c) < 20000) { start = { ...p, name: "Du bist hier" }; } }
  if (!mapObj) return;
  if (!start) start = { lat: c.lat, lon: c.lon, name: "Stadtmitte" };
  L.marker([start.lat, start.lon], { icon: icon("🐦") }).addTo(mapObj);
  // Route: immer zur nächsten noch nicht entdeckten Sehenswürdigkeit
  let left = c.sights.filter(s => !S.discoveries[s.id] && s.id !== start.id), cur = start, route = [];
  while (left.length) { left.sort((a, b) => dist(cur, a) - dist(cur, b)); cur = left.shift(); route.push(cur); }
  const pts = [start, ...route].map(p => [p.lat, p.lon]);
  if (route.length) {
    L.polyline(pts, { color: getComputedStyle(document.documentElement).getPropertyValue("--p"), weight: 6, dashArray: "10 10" }).addTo(mapObj);
    mapObj.fitBounds(pts, { padding: [40, 40] });
  }
  const walk = m => `${Math.max(1, Math.round(m / 70))} Min.`;
  let prev = start;
  $("#rl").innerHTML = route.length
    ? `<b>Deine Route ab ${esc(start.name)}</b>` + route.map((s, i) => { const d = dist(prev, s); prev = s;
        return `<div class="sight" data-s="${s.id}"><div class="e">${i + 1}</div><div class="grow">${s.emoji} ${esc(s.name)}</div><span class="muted">🚶 ${walk(d)}</span></div>`; }).join("")
    : `<b>Alles entdeckt in ${esc(c.name)}! 🎉</b>`;
  $app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => go("sight", b.dataset.s));
}

function globe() {
  const visited = D.cities.filter(c => c.sights.some(s => S.discoveries[s.id]));
  const total = Object.keys(S.discoveries).length;
  $app.innerHTML = header("Mein Globus") + `<canvas id="globe" width="680" height="680"></canvas>
    <div class="bubble">Du hast schon ${total} Orte in ${visited.length} ${visited.length === 1 ? "Stadt" : "Städten"} entdeckt! Dreh den Globus mit dem Finger.</div>
    <div class="card">${D.cities.map(c => { const n = c.sights.filter(s => S.discoveries[s.id]).length;
      return `<div class="sight"><div class="e">${n ? "📍" : "⚪"}</div><div class="grow">${esc(c.name)}, ${esc(c.country)}</div><span class="muted">${n}/${c.sights.length}</span></div>`; }).join("")}</div>`;
  const cv = $("#globe"), g = cv.getContext("2d"), R = 300, cx = 340, cy = 340, r = x => x * Math.PI / 180;
  let lon0 = -10, lat0 = 30, drag = null, run = true;
  const proj = (lat, lon) => { const la = r(lat), lo = r(lon - lon0), p0 = r(lat0);
    const cosc = Math.sin(p0)*Math.sin(la) + Math.cos(p0)*Math.cos(la)*Math.cos(lo);
    return { x: cx + R*Math.cos(la)*Math.sin(lo), y: cy - R*(Math.cos(p0)*Math.sin(la) - Math.sin(p0)*Math.cos(la)*Math.cos(lo)), v: cosc > 0 }; };
  // grobe Kontinent-Umrisse (Lat/Lon), stilisiert
  const land = [
    [[71,-10],[60,-10],[50,-5],[43,-9],[36,-6],[37,10],[45,13],[40,18],[37,24],[41,29],[45,40],[60,40],[70,30],[71,20]],
    [[37,-17],[30,-10],[32,10],[31,32],[12,44],[11,51],[-15,40],[-34,26],[-34,18],[-17,12],[5,9],[5,-8],[15,-17]],
    [[70,40],[45,40],[30,48],[25,57],[22,70],[8,77],[22,88],[10,98],[1,104],[20,110],[40,122],[53,141],[66,180],[75,110]],
    [[70,-160],[60,-165],[55,-130],[48,-124],[33,-118],[23,-106],[15,-92],[9,-79],[25,-80],[31,-81],[44,-66],[50,-56],[60,-64],[70,-80],[75,-100]],
    [[12,-72],[5,-52],[-7,-35],[-23,-42],[-35,-57],[-54,-68],[-45,-75],[-18,-71],[-5,-81],[8,-78]],
    [[-11,132],[-12,142],[-25,153],[-38,147],[-35,117],[-22,114]]
  ];
  function draw() {
    g.clearRect(0, 0, 680, 680);
    const grd = g.createRadialGradient(cx - 90, cy - 90, 40, cx, cy, R);
    grd.addColorStop(0, "#7fc8ff"); grd.addColorStop(1, "#1f5fa8");
    g.fillStyle = grd; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 1.5;
    for (let la = -60; la <= 60; la += 30) { g.beginPath(); let m = false; for (let lo = -180; lo <= 180; lo += 4) { const p = proj(la, lo); if (p.v) { m ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); m = true; } else m = false; } g.stroke(); }
    for (let lo = -180; lo < 180; lo += 30) { g.beginPath(); let m = false; for (let la = -90; la <= 90; la += 4) { const p = proj(la, lo); if (p.v) { m ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); m = true; } else m = false; } g.stroke(); }
    g.fillStyle = "#6cc46c"; g.strokeStyle = "#3f8f3f"; g.lineWidth = 3;
    land.forEach(poly => { const ps = poly.map(([a, b]) => proj(a, b)); if (!ps.some(p => p.v)) return;
      g.beginPath(); ps.forEach((p, i) => { const q = p.v ? p : { x: cx + (p.x - cx) * 0.98, y: cy + (p.y - cy) * 0.98 }; i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y); }); g.closePath(); g.fill(); g.stroke(); });
    D.cities.forEach(c => { const p = proj(c.lat, c.lon); if (!p.v) return; const on = visited.includes(c);
      g.fillStyle = on ? "#ffd23f" : "rgba(255,255,255,.6)"; g.strokeStyle = "#1d2a3a"; g.lineWidth = 3;
      g.beginPath(); g.arc(p.x, p.y, on ? 12 : 7, 0, 7); g.fill(); g.stroke();
      if (on) { g.fillStyle = "#fff"; g.font = "bold 26px system-ui"; g.fillText(c.name, p.x + 14, p.y - 10); } });
    if (!drag) lon0 += 0.15;
    if (run) requestAnimationFrame(draw);
  }
  cv.onpointerdown = e => { drag = { x: e.clientX, y: e.clientY, lon0, lat0 }; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drag) return; lon0 = drag.lon0 - (e.clientX - drag.x) * .5; lat0 = Math.max(-70, Math.min(70, drag.lat0 + (e.clientY - drag.y) * .5)); };
  cv.onpointerup = () => drag = null;
  draw(); globeStop = () => run = false;
}

function shop() {
  $app.innerHTML = header("Federladen") + `
    <p class="muted">Federn bekommst du fürs Entdecken (+${D.rewards.scan}) und für richtige Antworten (+${D.rewards.correct}).</p>
    <h2>Outfits für ${esc(S.storkName)}</h2>
    <div class="grid">${D.outfits.map(o => { const own = S.ownedOutfits.includes(o.id);
      return `<div class="item ${S.outfit === o.id ? "on" : ""}">${stork(o.id, "")}<b>${esc(o.name)}</b><br>
        <button class="btn small ${own ? "alt" : ""}" data-o="${o.id}" ${!own && S.feathers < o.price ? "disabled" : ""}>${own ? (S.outfit === o.id ? "Trägt er" : "Anziehen") : `🪶 ${o.price}`}</button></div>`; }).join("")}</div>
    <h2>Spiele</h2>
    ${D.games.map(gm => { const own = S.ownedGames.includes(gm.id);
      return `<div class="card row"><div style="font-size:34px">${gm.emoji}</div><b class="grow">${esc(gm.name)}</b>
        <button class="btn small ${own ? "alt" : ""}" data-g="${gm.id}" ${!own && S.feathers < gm.price ? "disabled" : ""}>${own ? "Spielen" : `🪶 ${gm.price}`}</button></div>`; }).join("")}
    <h2>Eltern</h2>
    <div class="card"><p class="muted">Speicher: ${sb ? "Supabase (anonym)" : "nur auf diesem Gerät"}</p>
      <button class="btn small alt" id="reset">Spielstand löschen</button></div>`;
  $app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => {
    const o = D.outfits.find(x => x.id === b.dataset.o);
    if (!S.ownedOutfits.includes(o.id)) { S.feathers -= o.price; S.ownedOutfits.push(o.id); toast(`${o.name} gekauft!`); }
    S.outfit = o.id; save(); render();
  });
  $app.querySelectorAll("[data-g]").forEach(b => b.onclick = () => {
    const gm = D.games.find(x => x.id === b.dataset.g);
    if (!S.ownedGames.includes(gm.id)) { S.feathers -= gm.price; S.ownedGames.push(gm.id); save(); toast(`${gm.name} freigeschaltet!`); }
    go(gm.id);
  });
  $("#reset").onclick = () => { if (confirm("Wirklich alles löschen?")) { S = fresh(); save(); go("home"); } };
}

function memory() {
  const sym = ["🐦", "🗼", "⚓", "🎵", "🦕", "🏛️", "⛵", "🌉"];
  const cards = [...sym, ...sym].sort(() => Math.random() - .5);
  let open = [], found = 0, tries = 0, lock = false;
  $app.innerHTML = header("Storchen-Memory") + `<div class="memory">${cards.map((c, i) => `<button data-i="${i}">${c}</button>`).join("")}</div>
    <p class="muted" id="st">Finde alle Paare!</p><button class="btn alt" id="bk">‹ Zurück</button>`;
  $("#bk").onclick = () => go("shop");
  $app.querySelectorAll(".memory button").forEach(b => b.onclick = () => {
    if (lock || b.classList.contains("open") || b.classList.contains("found")) return;
    b.classList.add("open"); open.push(b);
    if (open.length < 2) return;
    tries++; lock = true;
    const [x, y] = open;
    setTimeout(() => {
      if (x.textContent === y.textContent) { x.classList.add("found"); y.classList.add("found"); found++; }
      x.classList.remove("open"); y.classList.remove("open"); open = []; lock = false;
      $("#st").textContent = `${found}/8 Paare, ${tries} Versuche`;
      if (found === 8) addFeathers(tries <= 14 ? 5 : 2, "Memory geschafft!");
    }, x.textContent === y.textContent ? 300 : 800);
  });
}

// ---------- Start ----------
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
render();
initCloud();
})();
