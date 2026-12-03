import { $, $$, reveal, confetti, blip } from "./app.js";
import { SHORTS } from "./data.js";
import { shortCard, moreShortsCard } from "./components.js";

const grid = $("#shortsGrid");
function paint(cat) {
  const list = cat === "all" ? SHORTS : SHORTS.filter((s) => s.cat === cat);
  grid.innerHTML = list.map(shortCard).join("") + moreShortsCard;
  grid.setAttribute("data-stagger", "pop");
  reveal(grid);
}
$$("[data-cat]").forEach((chip) => chip.addEventListener("click", () => {
  $$("[data-cat]").forEach((c) => c.classList.toggle("is-active", c === chip));
  paint(chip.dataset.cat);
}));
paint("all");

// Short of the day: same pick all day, "surprise me" spins a new one
let idx = new Date().getDate() % SHORTS.length;
function spot() {
  $("#spotCard").innerHTML = shortCard(SHORTS[idx]);
  $("#spotTitle").textContent = SHORTS[idx].title.replace(/\s*\|.*$/, "");
}
spot();
$("#surprise").addEventListener("click", (e) => {
  let spins = 0;
  const t = setInterval(() => {
    idx = (idx + 1 + Math.floor(Math.random() * (SHORTS.length - 1))) % SHORTS.length;
    spot(); blip(400 + spins * 60, 0.05);
    if (++spins > 8) { clearInterval(t); confetti(e.clientX, e.clientY); }
  }, 90);
});
