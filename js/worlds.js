import { $, $$, reduceMotion, blip } from "./app.js";
import { renderWorldCards } from "./components.js";

const flight = $("#flight");
const chapters = $$(".chapter");
const dots = $$(".flight__dots button");
const STEPS = chapters.length - 1;

function progress() {
  const max = flight.offsetHeight - innerHeight;
  return Math.max(0, Math.min(1, (scrollY - flight.offsetTop) / max));
}

let current = -1;
function updateChapter() {
  const idx = Math.round(progress() * STEPS);
  if (idx === current) return;
  current = idx;
  chapters.forEach((c, i) => c.classList.toggle("is-active", i === idx));
  dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
  if (idx > 0) blip(500 + idx * 120, 0.1);
}
addEventListener("scroll", updateChapter, { passive: true });
updateChapter();

dots.forEach((d) => d.addEventListener("click", () => {
  const max = flight.offsetHeight - innerHeight;
  scrollTo({ top: flight.offsetTop + (d.dataset.go / STEPS) * max, behavior: reduceMotion ? "auto" : "smooth" });
}));

const hasWebGL = (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })();
if (hasWebGL) {
  import("./three-islands.js")
    .then(({ mountIslands }) => mountIslands($("#islands3d"), {
      reduceMotion,
      getProgress: progress,
      onSelect: (id) => { location.href = `world.html?w=${id}`; },
    }))
    .catch((err) => console.warn("3D map unavailable.", err));
}

renderWorldCards($("#worldGrid"));
