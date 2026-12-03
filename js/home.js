import { $, $$, store, say, cheer, confetti, mountQuiz, reduceMotion, toast } from "./app.js";
import { MIXED_QUIZ, RIYA_FACTS } from "./data.js";
import { renderWorldCards, allShortCards, moreShortsCard, RIYA_PORTRAIT } from "./components.js";

/* ---------- 3D Earth (falls back to the SVG if WebGL is unavailable) ---------- */
const earthEl = $("#earth3d");
const hasWebGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
if (hasWebGL) {
  import("./three-earth.js")
    .then(({ mountEarth }) => mountEarth(earthEl, {
      reduceMotion,
      onPoke: (e) => {
        cheer(); confetti(e.clientX, e.clientY);
        const lines = ["Hee hee, that tickles! 😆", "Wheee! 🌍", "Look, a wind turbine! 💨", "Can you spot the car? 🚗"];
        $("#heroBubble").textContent = lines[Math.floor(Math.random() * lines.length)];
      },
    }))
    .catch((err) => console.warn("3D Earth unavailable, using illustration.", err));
}

/* ---------- Personal greeting ---------- */
const { name } = store.get();
if (name) $("[data-name-greet]").textContent = ` ${name}`;
const greetings = [$("#heroBubble").textContent, "Let's explore! 🔍", "Spin the Earth! 🌍", "Tiny worlds await! 🦠"];
let gi = 0;
if (!reduceMotion) setInterval(() => { $("#heroBubble").textContent = greetings[++gi % greetings.length]; }, 3200);

/* ---------- Age picker ---------- */
const agePlans = {
  sprouts: {
    emoji: "🌱", title: "Little Sprouts (3–5): start with Shorts!",
    points: ["60-second Shorts with big pictures and few words", "Tap 🔊 so Riya can read every question out loud", "Play the easy Memory Match with 4 pairs", "Easy missions: water a plant, spot the sun, save a banana peel"],
    cta: ["shorts.html", "Watch Shorts ⚡"],
  },
  explorers: {
    emoji: "🔭", title: "Young Explorers (6–8): dive into the Worlds!",
    points: ["Full episodes in Microbes Forest, Solar City and EV Street", "Tick off episodes and earn a badge for every world", "Quizzes and the Sort It! game to win stars ⭐", "Bigger missions: sort waste, spot a solar roof, count EVs"],
    cta: ["worlds.html", "Open the Map 🗺️"],
  },
};
const agePanel = $("#agePanel");
function renderAge(key) {
  const p = agePlans[key];
  agePanel.innerHTML = `<div class="big" aria-hidden="true">${p.emoji}</div>
    <div><h3>${p.title}</h3><ul>${p.points.map((x) => `<li>${x}</li>`).join("")}</ul>
    <a class="btn btn--sun btn--sm" style="margin-top:14px" href="${p.cta[0]}">${p.cta[1]}</a></div>`;
  agePanel.style.animation = "none"; void agePanel.offsetHeight; agePanel.style.animation = "";
  localStorage.setItem("clidemy-age", key);
}
$$(".age-card").forEach((card) => card.addEventListener("click", () => {
  $$(".age-card").forEach((c) => { c.classList.toggle("is-active", c === card); c.setAttribute("aria-selected", c === card); });
  renderAge(card.dataset.age);
  say(card.dataset.age === "sprouts" ? "Little Sprouts! Let's start with short videos." : "Young Explorers! Let's dive into the worlds.");
}));
const savedAge = agePlans[localStorage.getItem("clidemy-age")] ? localStorage.getItem("clidemy-age") : "sprouts";
$$(".age-card").forEach((c) => { const on = c.dataset.age === savedAge; c.classList.toggle("is-active", on); c.setAttribute("aria-selected", on); });
renderAge(savedAge);

/* ---------- Worlds ---------- */
renderWorldCards($("#worldGrid"));
document.addEventListener("progress", () => renderWorldCards($("#worldGrid"), { instant: true }));

/* ---------- Riya facts ---------- */
$("#riyaPortrait").innerHTML = RIYA_PORTRAIT;
let fi = -1;
const factEl = $("#riyaFact");
$("#factBtn").addEventListener("click", () => {
  fi = (fi + 1) % RIYA_FACTS.length;
  factEl.textContent = RIYA_FACTS[fi];
  factEl.animate?.([{ transform: "scale(.9) rotate(-2deg)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.3,1.6,.5,1)" });
});
$("#factSay").addEventListener("click", (e) => say(factEl.textContent, e.currentTarget));

/* ---------- Quiz ---------- */
mountQuiz($("#homeQuiz"), MIXED_QUIZ.slice(0, 5));

/* ---------- Shorts ---------- */
const track = $("#shortsTrack");
track.innerHTML = allShortCards() + moreShortsCard;
$$("[data-track]").forEach((b) => b.addEventListener("click", () => track.scrollBy({ left: +b.dataset.track * 240, behavior: "smooth" })));

/* ---------- Join form ---------- */
$("#joinForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#email"), msg = $("#joinMsg");
  if (!input.value || !input.checkValidity()) { msg.textContent = "Please enter a grown-up's email address."; input.focus(); return; }
  // Front-end only: connect to CliDemy's mailing-list provider here.
  msg.textContent = "🎉 Welcome to the Climate Heroes Club! Check your inbox soon.";
  input.value = "";
  cheer(); confetti();
  toast("💌 You're in the Climate Heroes Club!");
});
