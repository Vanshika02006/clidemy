// CliDemy core: layout, progress store, sound, speech, scroll FX, confetti, quiz.
import { BADGES, WORLDS } from "./data.js";

export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================
   Logo (inline SVG so it can animate)
   ========================================================= */
export const LOGO_MARK = `
<svg class="logo__mark" viewBox="0 0 64 64" aria-hidden="true">
  <defs>
    <radialGradient id="lg-sea" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#8EDBFF"/><stop offset="1" stop-color="#2A8BE0"/></radialGradient>
  </defs>
  <circle cx="30" cy="36" r="24" fill="url(#lg-sea)"/>
  <path d="M12 32c6-8 15-6 17 0s9 8 14 3c3 7-2 17-11 19-10 2-20-4-21-13 0-3 0-6 1-9z" fill="#3DBE6E"/>
  <path d="M40 15c6-1 10-6 11-12-7 0-12 4-12 10" fill="#3DBE6E"/>
  <path d="M37 16c-1-5-5-9-10-9 0 5 4 9 10 9z" fill="#7CDC9B"/>
  <path d="M38 17v-4" stroke="#239B56" stroke-width="2.4" stroke-linecap="round"/>
  <circle cx="23" cy="38" r="2.6" fill="#1F2A44"/><circle cx="35" cy="38" r="2.6" fill="#1F2A44"/>
  <circle cx="24" cy="37" r=".9" fill="#fff"/><circle cx="36" cy="37" r=".9" fill="#fff"/>
  <path d="M24 45q5 4.5 10 0" stroke="#1F2A44" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="18" cy="43" r="2.6" fill="#FF8FA3" opacity=".7"/><circle cx="40" cy="43" r="2.6" fill="#FF8FA3" opacity=".7"/>
</svg>`;

export const LOGO = `
<a href="index.html" class="logo" aria-label="CliDemy home">
  ${LOGO_MARK}
  <span class="logo__words">
    <span class="logo__text"><i>C</i><i>l</i><i>i</i><b>D</b><b>e</b><b>m</b><b>y</b></span>
    <span class="logo__sub">The Climate Academy</span>
  </span>
</a>`;

/* =========================================================
   Progress store (saved only in this browser)
   ========================================================= */
const KEY = "clidemy-progress-v1";
const blank = () => ({ stars: 0, watched: {}, badges: [], missions: {}, name: "", timerEnd: 0 });
export const store = {
  get() {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
    catch { return blank(); }
  },
  set(patch) {
    const next = { ...this.get(), ...patch };
    localStorage.setItem(KEY, JSON.stringify(next));
    document.dispatchEvent(new CustomEvent("progress", { detail: next }));
    return next;
  },
  reset() { localStorage.removeItem(KEY); document.dispatchEvent(new CustomEvent("progress", { detail: blank() })); },
};

export function addStars(n = 1) {
  const s = store.set({ stars: store.get().stars + n });
  bumpStarChip();
  if (s.stars >= 1) awardBadge("first-star");
  if (s.stars >= 10) awardBadge("ten-stars");
  return s.stars;
}

export function awardBadge(id) {
  const s = store.get();
  if (s.badges.includes(id)) return false;
  store.set({ badges: [...s.badges, id] });
  const b = BADGES.find((x) => x.id === id);
  if (b) {
    toast(`${b.emoji} New badge: <b>${b.name}</b>!`, "badge");
    cheer(); confetti();
  }
  return true;
}

export function toggleWatched(id, worldId) {
  const s = store.get();
  const watched = { ...s.watched, [id]: !s.watched[id] };
  store.set({ watched });
  if (watched[id]) addStars(1);
  if (worldId) {
    const eps = WORLDS[worldId].episodes;
    if (eps.every((e) => watched[e.id])) awardBadge(worldId);
  }
  return watched[id];
}

export function toggleMission(id) {
  const s = store.get();
  const missions = { ...s.missions, [id]: !s.missions[id] };
  store.set({ missions });
  if (missions[id]) addStars(1);
  if (Object.values(missions).filter(Boolean).length >= 3) awardBadge("mission");
  return missions[id];
}

/* =========================================================
   Sound (off by default) + speech
   ========================================================= */
let soundOn = localStorage.getItem("clidemy-sound") === "1";
let actx;
export function blip(freq = 660, dur = 0.12, type = "sine") {
  if (!soundOn) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, actx.currentTime);
    o.frequency.exponentialRampToValueAtTime(freq * 1.6, actx.currentTime + dur);
    g.gain.setValueAtTime(0.14, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch {}
}
export const cheer = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.15, "triangle"), i * 90));
export const boop = () => blip(220, 0.18, "square");

export const canSpeak = "speechSynthesis" in window;

// Known female English voices across macOS/iOS, Windows, Chrome and Android, best first.
// Indian-English voices come first so Riya sounds like a kid from Chennai.
const FEMALE = [
  /tara/i, /veena/i, /neerja/i, /heera/i, /isha/i, /lekha/i, /aditi/i, /kajal/i, /swara/i,           // en-IN
  /google uk english female/i, /google us english/i,                                        // Chrome
  /samantha/i, /kathy/i, /karen/i, /tessa/i, /moira/i, /fiona/i, /victoria/i, /serena/i, /kate/i,      // Apple
  /susan/i, /allison/i, /ava/i, /zoe/i, /nicky/i, /flo/i, /shelley/i, /sandy/i,
  /aria/i, /jenny/i, /zira/i, /hazel/i, /libby/i, /sonia/i, /michelle/i, /emma/i, /natasha/i, // Microsoft
  /female/i, /woman/i,
];
const MALE = /\b(aman|rishi|prabhat|ravi|hemant|daniel|alex|fred|tom|aaron|arthur|oliver|gordon|rocko|reed|eddy|ralph|albert|bruce|junior|david|mark|george|guy|ryan|thomas|james|male)\b/i;

let voices = [];
const loadVoices = () => (voices = canSpeak ? speechSynthesis.getVoices() : []);
if (canSpeak) { loadVoices(); speechSynthesis.addEventListener?.("voiceschanged", loadVoices); }

function pickVoice(who) {
  if (!voices.length) loadVoices();
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang));
  if (who === "root") {
    // Dr. Root: a friendly, deeper voice so the two characters sound different
    return en.find((v) => /en[-_]IN/i.test(v.lang) && MALE.test(v.name)) || en.find((v) => MALE.test(v.name)) || en[0];
  }
  for (const re of FEMALE) {
    const v = en.find((x) => re.test(x.name) && !MALE.test(x.name.replace(re, "")));
    if (v) return v;
  }
  // unknown voice list: avoid anything that looks male
  return en.find((v) => /en[-_]IN/i.test(v.lang) && !MALE.test(v.name)) || en.find((v) => !MALE.test(v.name)) || en[0];
}

export function say(text, btn, who = btn?.dataset?.voice || "riya") {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text).replace(/[^\p{L}\p{N}\s.,!?'’:-]/gu, " "));
  const voice = pickVoice(who);
  if (voice) { u.voice = voice; u.lang = voice.lang; }
  // Riya: a bright, kid-like pitch. Dr. Root: lower and slower.
  if (who === "root") { u.rate = 0.88; u.pitch = 0.8; } else { u.rate = 0.95; u.pitch = 1.35; }
  if (btn) { btn.classList.add("is-speaking"); u.onend = u.onerror = () => btn.classList.remove("is-speaking"); }
  speechSynthesis.speak(u);
}

/* =========================================================
   Toast + confetti
   ========================================================= */
export function toast(html, kind = "") {
  let wrap = $(".toasts");
  if (!wrap) { wrap = document.createElement("div"); wrap.className = "toasts"; wrap.setAttribute("aria-live", "polite"); document.body.append(wrap); }
  const t = document.createElement("div");
  t.className = `toast ${kind ? "toast--" + kind : ""}`;
  t.innerHTML = html;
  wrap.append(t);
  setTimeout(() => t.classList.add("out"), 3200);
  setTimeout(() => t.remove(), 3700);
}

let cvs, cctx, parts = [], raf;
export function confetti(x = innerWidth / 2, y = innerHeight / 2) {
  if (reduceMotion) return;
  if (!cvs) {
    cvs = document.createElement("canvas"); cvs.id = "confetti"; cvs.setAttribute("aria-hidden", "true");
    document.body.append(cvs); cctx = cvs.getContext("2d");
    const size = () => { cvs.width = innerWidth; cvs.height = innerHeight; };
    addEventListener("resize", size); size();
  }
  const colors = ["#FFC93C", "#3DBE6E", "#FF6B6B", "#8B6CFF", "#4FC3F7", "#FF8FA3"];
  for (let i = 0; i < 130; i++) parts.push({
    x, y, vx: (Math.random() - 0.5) * 18, vy: Math.random() * -16 - 4,
    r: Math.random() * 7 + 4, c: colors[i % colors.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life: 130,
  });
  cancelAnimationFrame(raf);
  (function tick() {
    cctx.clearRect(0, 0, cvs.width, cvs.height);
    for (const p of parts) {
      p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      cctx.save(); cctx.translate(p.x, p.y); cctx.rotate(p.rot);
      cctx.fillStyle = p.c; cctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); cctx.restore();
    }
    parts = parts.filter((p) => p.life > 0 && p.y < innerHeight + 20);
    if (parts.length) raf = requestAnimationFrame(tick); else cctx.clearRect(0, 0, cvs.width, cvs.height);
  })();
}

/* =========================================================
   Header / footer
   ========================================================= */
const NAV = [
  ["index.html", "Home", "🏠"],
  ["worlds.html", "Worlds", "🗺️"],
  ["play.html", "Play", "🎮"],
  ["shorts.html", "Shorts", "⚡"],
  ["parents.html", "Parents", "👪"],
  ["about.html", "About", "💚"],
];

function renderHeader() {
  const page = document.body.dataset.page;
  const here = (href) => href.startsWith(page) || (page === "world" && href === "worlds.html");
  const links = NAV.map(([h, t]) => `<a href="${h}" ${here(h) ? 'aria-current="page"' : ""}>${t}</a>`).join("");
  const mobile = NAV.map(([h, t, e]) => `<a href="${h}" ${here(h) ? 'aria-current="page"' : ""}><span>${e}</span>${t}</a>`).join("");
  const header = document.createElement("header");
  header.className = "nav";
  header.innerHTML = `
    <div class="scrollbar" aria-hidden="true"><span></span><i>🚀</i></div>
    <div class="wrap nav__inner">
      ${LOGO}
      <nav class="nav__links" aria-label="Main">${links}</nav>
      <div class="nav__actions">
        <a href="play.html#passport" class="star-chip" title="Your stars">⭐ <b data-stars>0</b></a>
        <button class="icon-btn" data-sound aria-pressed="false" title="Sounds on/off"><span aria-hidden="true">🔇</span><span class="sr">Sounds</span></button>
        <a href="worlds.html" class="btn btn--sun btn--sm nav__cta">Start Exploring</a>
        <button class="burger" aria-expanded="false" aria-controls="mobileMenu" aria-label="Menu"><span></span><span></span><span></span></button>
      </div>
    </div>
    <nav class="mobile-menu" id="mobileMenu" aria-label="Mobile">${mobile}</nav>`;
  document.body.prepend(header);

  const skip = document.createElement("a");
  skip.className = "skip"; skip.href = "#main"; skip.textContent = "Skip to content";
  document.body.prepend(skip);

  // burger
  const burger = $(".burger", header), menu = $("#mobileMenu");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open); menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  });
  // sound
  const sb = $("[data-sound]", header);
  const paintSound = () => { sb.setAttribute("aria-pressed", soundOn); sb.firstElementChild.textContent = soundOn ? "🔊" : "🔇"; };
  paintSound();
  sb.addEventListener("click", () => { soundOn = !soundOn; localStorage.setItem("clidemy-sound", soundOn ? "1" : "0"); paintSound(); blip(880); });
  // shrink on scroll
  addEventListener("scroll", () => header.classList.toggle("is-scrolled", scrollY > 30), { passive: true });
}

function renderFooter() {
  const f = document.createElement("footer");
  f.className = "footer";
  f.innerHTML = `
    <svg class="footer__hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 70c160-50 320-50 480 0s320 50 480 0 320-50 480 0v50H0z" fill="#2FAE62"/>
      <path d="M0 90c200-40 400-40 600 0s400 40 600 0 240-20 240-20v50H0z" fill="#239B56"/>
    </svg>
    <div class="footer__body">
      <div class="wrap footer__grid">
        <div class="footer__brand">
          ${LOGO}
          <p>Fun, visual climate science for curious kids, made in Chennai, India.</p>
          <div class="socials">
            <a href="https://www.youtube.com/@CliDemy" target="_blank" rel="noopener" aria-label="YouTube">
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1-5.8 3.1z"/></svg></a>
            <a href="https://www.linkedin.com/company/clidemy/" target="_blank" rel="noopener" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4v11H3v-11zm6.5 0h3.8v1.5h.1c.5-1 1.8-1.9 3.7-1.9 4 0 4.7 2.6 4.7 6v5.4h-4v-4.8c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5v4.9h-4v-11z"/></svg></a>
            <a href="https://twitter.com/clidemy" target="_blank" rel="noopener" aria-label="X (Twitter)">
              <svg viewBox="0 0 24 24"><path fill="currentColor" d="M17.8 3h3.3l-7.2 8.2L22.4 21h-6.6l-5.2-6.8L4.6 21H1.3l7.7-8.8L.9 3h6.8l4.7 6.2L17.8 3zm-1.2 16.1h1.8L7.1 4.8H5.1l11.5 14.3z"/></svg></a>
          </div>
        </div>
        <div><h4>Explore</h4>
          <a href="world.html?w=forest">🦠 Microbes Forest</a>
          <a href="world.html?w=solar">☀️ Solar City</a>
          <a href="world.html?w=ev">⚡ EV Street</a>
          <a href="shorts.html">🎬 Shorts Universe</a></div>
        <div><h4>Play &amp; Learn</h4>
          <a href="play.html#quiz">🧩 Quizzes</a>
          <a href="play.html#memory">🧠 Memory Match</a>
          <a href="play.html#sort">♻️ Sort It!</a>
          <a href="play.html#passport">🏅 My Passport</a></div>
        <div><h4>Grown-ups</h4>
          <a href="parents.html">For Parents</a>
          <a href="parents.html#teachers">For Teachers</a>
          <a href="about.html">Our Story</a>
          <a href="about.html#contact">Contact us</a>
          <a href="mailto:hello@clidemy.com">hello@clidemy.com</a></div>
      </div>
      <div class="wrap footer__bottom">
        <p>© ${new Date().getFullYear()} CliDemy, The Climate Academy. All rights reserved.</p>
        <p>Progress is saved only on this device. 💚 Made for little climate heroes.</p>
        <p class="footer__credit">Designed &amp; developed by <b>Vanshika Munjal</b> 👩‍💻</p>
      </div>
    </div>`;
  document.body.append(f);
}

/* =========================================================
   Star chip
   ========================================================= */
function paintStars() { $$("[data-stars]").forEach((el) => (el.textContent = store.get().stars)); }
function bumpStarChip() {
  paintStars();
  const chip = $(".star-chip");
  if (chip) { chip.classList.remove("bump"); void chip.offsetWidth; chip.classList.add("bump"); }
}

/* =========================================================
   Scroll FX: progress bar, reveal, parallax, count-up
   ========================================================= */
function scrollFX() {
  const bar = $(".scrollbar span"), rocket = $(".scrollbar i");
  const parallax = $$("[data-parallax]");
  let ticking = false;
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    if (bar) bar.style.transform = `scaleX(${p})`;
    if (rocket) rocket.style.left = `calc(${p * 100}% - 12px)`;
    if (!reduceMotion) for (const el of parallax) {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax);
      el.style.transform = `translate3d(0, ${off}px, 0)`;
    }
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener("resize", update);
  update();

  reveal(document);

  // count-up
  const counters = $$("[data-count]");
  const ioC = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    ioC.unobserve(en.target);
    const el = en.target, end = parseFloat(el.dataset.count), dur = 1600, t0 = performance.now();
    const fmt = el.dataset.format || "";
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), v = end * (1 - Math.pow(1 - k, 3));
      el.textContent = fmt === "int" ? Math.round(v).toLocaleString("en-IN") : (Math.round(v * 10) / 10).toString();
      if (k < 1) requestAnimationFrame(step);
    };
    reduceMotion ? (el.textContent = end) : requestAnimationFrame(step);
  }), { threshold: 0.6 });
  counters.forEach((c) => ioC.observe(c));
}

/* Reveal-on-scroll. Call again after injecting new content.
   instant: show immediately (used when re-rendering content already on screen). */
let revealIO;
export function reveal(scope = document, { instant = false } = {}) {
  $$("[data-stagger]", scope).concat(scope.matches?.("[data-stagger]") ? [scope] : []).forEach((p) =>
    [...p.children].forEach((c, i) => {
      if (!c.dataset.reveal) c.setAttribute("data-reveal", p.dataset.stagger || "up");
      c.style.setProperty("--d", `${(i % 6) * 90}ms`);
    }));
  const els = $$("[data-reveal]:not(.is-in)", scope);
  if (instant || reduceMotion || !("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
  revealIO ||= new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target;
    el.classList.add("is-in");
    revealIO.unobserve(el);
    // once revealed, hand transitions back to the component's own CSS (hover effects etc.)
    setTimeout(() => { el.removeAttribute("data-reveal"); el.classList.remove("is-in"); }, 900 + (parseFloat(el.style.getPropertyValue("--d")) || 0));
  }), { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
  els.forEach((el) => revealIO.observe(el));
}

/* =========================================================
   Page transitions
   ========================================================= */
function transitions() {
  const veil = document.createElement("div");
  veil.className = "veil"; veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = `<div class="veil__earth">${LOGO_MARK}</div>`;
  document.body.append(veil);
  requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !url.pathname.endsWith(".html") && url.pathname !== "/" ) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash
    if (reduceMotion) return;
    e.preventDefault();
    document.body.classList.add("is-leaving");
    setTimeout(() => (location.href = url.href), 380);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("is-leaving"); });
}

/* =========================================================
   Screen-time buddy (set on parents page, works everywhere)
   ========================================================= */
let timerInt;
export function startScreenTimer(minutes) {
  store.set({ timerEnd: minutes ? Date.now() + minutes * 60000 : 0 });
  runScreenTimer();
}
function runScreenTimer() {
  clearInterval(timerInt);
  let pill = $(".timer-pill");
  const { timerEnd } = store.get();
  if (!timerEnd) { pill?.remove(); return; }
  if (!pill) {
    pill = document.createElement("div"); pill.className = "timer-pill";
    pill.innerHTML = `⏳ <span></span><button aria-label="Stop timer">✕</button>`;
    document.body.append(pill);
    $("button", pill).addEventListener("click", () => startScreenTimer(0));
  }
  const tick = () => {
    const left = store.get().timerEnd - Date.now();
    if (left <= 0) { clearInterval(timerInt); pill.remove(); store.set({ timerEnd: 0 }); breakTime(); return; }
    const m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
    $("span", pill).textContent = `${m}:${String(s).padStart(2, "0")} left`;
  };
  tick(); timerInt = setInterval(tick, 1000);
}
function breakTime() {
  const d = document.createElement("div");
  d.className = "break"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
  d.innerHTML = `<div class="break__card">
      <div class="break__emoji">🌳</div>
      <h2>Time for a planet break!</h2>
      <p>Great exploring today! Now go outside, stretch like a tree, or try a planet mission.</p>
      <button class="btn btn--sun">Okay, Riya! 👋</button></div>`;
  document.body.append(d);
  say("Great exploring today! Time for a planet break. Go outside and stretch like a tree!");
  $("button", d).addEventListener("click", () => d.remove());
}

/* =========================================================
   Reusable quiz widget
   ========================================================= */
export function mountQuiz(root, questions, { timed = true, onRight } = {}) {
  let qi = 0, timer;
  root.classList.add("quiz");
  root.innerHTML = `
    <span class="quiz__timer" aria-hidden="true"><span></span></span>
    <p class="quiz__count"></p>
    <h3 class="quiz__q"></h3>
    <button class="read-aloud read-aloud--light" type="button">🔊 Read the question</button>
    <div class="quiz__answers"></div>
    <p class="quiz__feedback" aria-live="polite"></p>
    <div class="quiz__foot">
      <span class="stars-pill">⭐ <b data-stars>${store.get().stars}</b></span>
      <button class="btn btn--ghost btn--sm quiz__next" type="button">Next question ➜</button>
    </div>`;
  const bar = $(".quiz__timer span", root), ans = $(".quiz__answers", root), fb = $(".quiz__feedback", root);
  const render = () => {
    const { q, a } = questions[qi];
    $(".quiz__count", root).textContent = `Question ${qi + 1} of ${questions.length}`;
    $(".quiz__q", root).textContent = q;
    fb.textContent = ""; ans.innerHTML = "";
    // shuffle answer order each time
    [...a].sort(() => Math.random() - 0.5).forEach(([emoji, label, right]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "answer";
      b.innerHTML = `<span aria-hidden="true">${emoji}</span>${label}`;
      b.addEventListener("click", (e) => choose(b, !!right, e));
      ans.append(b);
    });
    if (timed) {
      bar.classList.remove("run"); void bar.offsetWidth; bar.classList.add("run");
      clearTimeout(timer);
      timer = setTimeout(() => { if (!ans.querySelector(".is-right")) fb.textContent = "⏰ Time's up! Have another go."; }, 30000);
    }
  };
  const choose = (btn, right, e) => {
    if (right) {
      clearTimeout(timer); bar.classList.remove("run");
      btn.classList.add("is-right");
      $$(".answer", ans).forEach((b) => (b.disabled = true));
      const yay = ["Yay! You got it! 🎉", "Super star! ⭐", "Amazing, climate hero! 🦸", "Brilliant! 🌈"];
      fb.textContent = yay[Math.floor(Math.random() * yay.length)];
      addStars(1); cheer(); confetti(e.clientX, e.clientY);
      onRight?.(qi);
    } else {
      btn.classList.add("is-wrong"); btn.disabled = true;
      fb.textContent = "Oops! Try again 💪"; boop();
    }
  };
  $(".quiz__next", root).addEventListener("click", () => { qi = (qi + 1) % questions.length; render(); });
  $(".read-aloud", root).addEventListener("click", (e) => {
    const { q, a } = questions[qi];
    say(`${q} Is it: ${a.map((x) => x[1]).join(", or ")}?`, e.currentTarget);
  });
  render();
  return { set(qs) { questions = qs; qi = 0; render(); } };
}

/* =========================================================
   Boot
   ========================================================= */
function boot() {
  renderHeader();
  renderFooter();
  paintStars();
  document.addEventListener("progress", paintStars);
  addEventListener("storage", paintStars);
  scrollFX();
  transitions();
  runScreenTimer();
  if (!canSpeak) $$(".read-aloud").forEach((b) => (b.hidden = true));
  document.addEventListener("click", (e) => {
    const sayBtn = e.target.closest("[data-say]");
    if (sayBtn) say(sayBtn.dataset.say, sayBtn);
    if (e.target.closest(".btn, .card-link, .chip")) blip(700, 0.08);
  });
  // personalised greeting
  const { name } = store.get();
  if (name) $$("[data-name]").forEach((el) => (el.textContent = name));
}
boot();
