// Reusable illustrated pieces: world scenes, world cards, tilt, Riya.
import { WORLDS, WORLD_LIST, SHORTS, ytSearch } from "./data.js";
import { store, reduceMotion, $$, reveal } from "./app.js";

export const SCENES = {
  forest: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#C8F3D1"/>
    <circle cx="270" cy="38" r="18" fill="#FFE58A"/>
    <path d="M0 140q80-30 160 0t160 0v40H0z" fill="#3DBE6E"/>
    <path d="M30 140l25-70 25 70z" fill="#239B56"/><path d="M60 140l18-50 18 50z" fill="#2FAE62"/>
    <path d="M230 140l30-85 30 85z" fill="#239B56"/>
    <ellipse cx="200" cy="150" rx="14" ry="5" fill="#FFF8EC"/><path d="M186 150q14-22 28 0z" fill="#FF6B6B"/>
    <g class="bob"><circle cx="140" cy="100" r="22" fill="#8B6CFF"/><circle cx="133" cy="96" r="4.5" fill="#fff"/><circle cx="147" cy="96" r="4.5" fill="#fff"/>
      <circle cx="133" cy="97" r="2.2" fill="#1F2A44"/><circle cx="147" cy="97" r="2.2" fill="#1F2A44"/><path d="M134 108q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
    <g class="bob d2"><circle cx="190" cy="80" r="14" fill="#FF8FA3"/><circle cx="186" cy="78" r="2.5" fill="#1F2A44"/><circle cx="194" cy="78" r="2.5" fill="#1F2A44"/></g>
    <g class="bob d3"><circle cx="100" cy="70" r="11" fill="#FFC93C"/><circle cx="97" cy="69" r="2" fill="#1F2A44"/><circle cx="103" cy="69" r="2" fill="#1F2A44"/></g>
  </svg>`,
  solar: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#FFF1C1"/>
    <g class="spin-slow"><circle cx="255" cy="45" r="24" fill="#FFC93C"/>
      <g stroke="#FFC93C" stroke-width="5" stroke-linecap="round"><path d="M255 8v8M255 74v8M218 45h8M284 45h8M229 19l6 6M275 65l6 6M229 71l6-6M275 25l6-6"/></g></g>
    <circle cx="248" cy="42" r="2.5" fill="#B26B00"/><circle cx="262" cy="42" r="2.5" fill="#B26B00"/><path d="M249 51q6 5 12 0" stroke="#B26B00" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <rect x="30" y="80" width="50" height="80" rx="4" fill="#8B6CFF"/><rect x="90" y="60" width="60" height="100" rx="4" fill="#FF6B6B"/><rect x="160" y="95" width="55" height="65" rx="4" fill="#4FC3F7"/>
    <g fill="#1F4E8C"><path d="M34 74h42l-6-10H40z"/><path d="M94 54h52l-7-12h-38z"/><path d="M164 89h47l-6-10h-35z"/></g>
    <g fill="#fff" opacity=".9"><rect x="40" y="92" width="10" height="10" rx="2"/><rect x="58" y="92" width="10" height="10" rx="2"/><rect x="40" y="112" width="10" height="10" rx="2"/><rect x="58" y="112" width="10" height="10" rx="2"/>
      <rect x="102" y="75" width="12" height="12" rx="2"/><rect x="124" y="75" width="12" height="12" rx="2"/><rect x="102" y="98" width="12" height="12" rx="2"/><rect x="124" y="98" width="12" height="12" rx="2"/>
      <rect x="172" y="108" width="10" height="10" rx="2"/><rect x="192" y="108" width="10" height="10" rx="2"/></g>
    <g fill="#1F4E8C"><path d="M228 150l8-14h22l-8 14z"/><path d="M262 150l8-14h22l-8 14z"/></g>
    <rect y="155" width="320" height="25" fill="#3DBE6E"/>
  </svg>`,
  ev: `<svg viewBox="0 0 320 180" aria-hidden="true">
    <rect width="320" height="180" fill="#D9ECFF"/>
    <circle cx="50" cy="40" r="14" fill="#fff"/><circle cx="68" cy="36" r="18" fill="#fff"/><circle cx="88" cy="42" r="12" fill="#fff"/>
    <path d="M0 120h320v60H0z" fill="#56607A"/>
    <g stroke="#fff" stroke-width="5" stroke-dasharray="22 18"><path d="M0 150h320"/></g>
    <g class="drive">
      <path d="M80 120c0-18 10-30 30-30h50c16 0 26 12 34 22l20 4c8 2 10 8 10 14v8H80z" fill="#FF6B6B"/>
      <path d="M118 96h38c8 0 14 6 20 14h-66c0-8 2-14 8-14z" fill="#CFEFFF"/>
      <circle cx="110" cy="140" r="13" fill="#1F2A44"/><circle cx="110" cy="140" r="5" fill="#ddd"/>
      <circle cx="190" cy="140" r="13" fill="#1F2A44"/><circle cx="190" cy="140" r="5" fill="#ddd"/>
      <path d="M140 112l-6 10h8l-5 10 12-14h-8l5-6z" fill="#FFC93C"/>
    </g>
    <rect x="250" y="70" width="26" height="50" rx="5" fill="#3DBE6E"/><rect x="255" y="78" width="16" height="12" rx="2" fill="#CFFFE0"/>
    <path d="M276 90q14 0 14 14v16" stroke="#1F2A44" stroke-width="3" fill="none"/>
  </svg>`,
};

export function worldProgress(id) {
  const w = WORLDS[id], s = store.get();
  const done = w.episodes.filter((e) => s.watched[e.id]).length;
  return { done, total: w.episodes.length, pct: Math.round((done / w.episodes.length) * 100) };
}

export function worldCard(w) {
  const p = worldProgress(w.id);
  return `
  <a class="wcard w-${w.id}" href="world.html?w=${w.id}" data-tilt>
    <div class="wcard__scene">${SCENES[w.id]}<div class="wcard__badge">${w.emoji}</div></div>
    <div class="wcard__body">
      <span class="tag">${w.emoji} ${w.tag}</span>
      <h3>${w.name}</h3>
      <p>${w.blurb}</p>
      <div class="meta"><span>🎬 ${w.episodes.length} episodes</span><span>${w.biome}</span></div>
      <div><span class="progress-label">${p.done}/${p.total} watched</span>
        <div class="progress"><span style="--p:${p.pct}%"></span></div></div>
      <div class="wcard__go">Enter world <span>➜</span></div>
    </div>
    <div class="wcard__shine"></div>
  </a>`;
}

export function renderWorldCards(el, { instant = false } = {}) {
  el.innerHTML = WORLD_LIST.map(worldCard).join("");
  reveal(el, { instant });
  initTilt(el);
}

export function initTilt(scope = document) {
  if (reduceMotion || matchMedia("(hover: none)").matches) return;
  $$("[data-tilt]", scope).forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 12}deg) translateY(-6px)`;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}

export function shortCard(s) {
  return `<a class="short ${s.dark ? "dark" : ""}" style="--g1:${s.grad[0]};--g2:${s.grad[1]}" href="${ytSearch(s.title)}" target="_blank" rel="noopener">
    <span class="short__len">≤ 60s</span>
    <span class="short__emoji" aria-hidden="true">${s.emoji}</span>
    <span class="short__title">${s.title.replace(/\s*\|.*$/, "")}</span>
    <span class="short__play" aria-hidden="true">▶</span></a>`;
}
export const moreShortsCard = `<a class="short short--more" href="https://www.youtube.com/@CliDemy/shorts" target="_blank" rel="noopener">
  <span class="short__emoji" aria-hidden="true">🎉</span><span class="short__title">See all Shorts on YouTube</span><span class="short__play" aria-hidden="true">➜</span></a>`;
export const allShortCards = () => SHORTS.map(shortCard).join("");

export const RIYA_PORTRAIT = `<svg viewBox="0 0 160 160" aria-hidden="true">
  <circle cx="80" cy="80" r="78" fill="#FFE59E"/>
  <circle cx="80" cy="70" r="44" fill="#2B1B17"/><circle cx="80" cy="26" r="14" fill="#2B1B17"/><circle cx="80" cy="24" r="5" fill="#FF6B9D"/>
  <path d="M40 160c0-35 18-52 40-52s40 17 40 52z" fill="#3DBE6E"/>
  <circle cx="80" cy="78" r="34" fill="#B9774E"/>
  <path d="M46 70c6-26 62-30 68 0-12-10-26-14-34-5-9-9-23-5-34 5z" fill="#2B1B17"/>
  <ellipse cx="68" cy="82" rx="4.5" ry="6" fill="#1F2A44"/><ellipse cx="92" cy="82" rx="4.5" ry="6" fill="#1F2A44"/>
  <circle cx="70" cy="79" r="1.6" fill="#fff"/><circle cx="94" cy="79" r="1.6" fill="#fff"/>
  <path d="M71 96q9 9 18 0" stroke="#1F2A44" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="58" cy="92" r="5" fill="#FF8FA3" opacity=".55"/><circle cx="102" cy="92" r="5" fill="#FF8FA3" opacity=".55"/>
</svg>`;

export const DR_ROOT = `<svg viewBox="0 0 160 160" aria-hidden="true">
  <circle cx="80" cy="80" r="78" fill="#E8FBEF"/>
  <path d="M80 40c-4-14 4-26 18-30-2 14-8 22-18 30z" fill="#3DBE6E"/><path d="M80 40c2-12-6-22-18-24 2 12 8 20 18 24z" fill="#7CDC9B"/>
  <path d="M44 150c0-50 16-100 36-100s36 50 36 100z" fill="#C98B5B"/>
  <path d="M60 150c-6 4-14 6-20 4M100 150c6 4 14 6 20 4" stroke="#A86F47" stroke-width="5" stroke-linecap="round" fill="none"/>
  <circle cx="68" cy="84" r="11" fill="#fff" stroke="#1F2A44" stroke-width="3"/><circle cx="92" cy="84" r="11" fill="#fff" stroke="#1F2A44" stroke-width="3"/>
  <path d="M79 84h2" stroke="#1F2A44" stroke-width="3"/>
  <circle cx="68" cy="85" r="4" fill="#1F2A44"/><circle cx="92" cy="85" r="4" fill="#1F2A44"/>
  <path d="M68 106q12 10 24 0" stroke="#1F2A44" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M60 120h40v28H60z" fill="#fff"/><path d="M80 120v28" stroke="#E6EAF2" stroke-width="2"/>
</svg>`;
