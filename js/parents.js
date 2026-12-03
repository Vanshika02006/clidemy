import { $, $$, store, startScreenTimer, toast, reveal } from "./app.js";
import { WORLD_LIST } from "./data.js";
import { worldProgress } from "./components.js";

/* ---------- dashboard ---------- */
function paint() {
  const s = store.get();
  $("#dName").textContent = s.name || "Your explorer";
  $("#dEps").textContent = Object.values(s.watched).filter(Boolean).length;
  $("#dBadges").textContent = s.badges.length;
  $("#dMissions").textContent = Object.values(s.missions).filter(Boolean).length;
  $("#dWorlds").innerHTML = WORLD_LIST.map((w) => {
    const p = worldProgress(w.id);
    return `<div class="dash__world w-${w.id}"><span>${w.emoji} ${w.name}</span>
      <div class="progress"><span style="--p:${p.pct}%"></span></div><span>${p.done}/${p.total}</span></div>`;
  }).join("");
  $("#kidName").placeholder = s.name || "e.g. Aarav";
  const end = s.timerEnd;
  $("#timerState").textContent = end ? `⏳ Timer running: ends at ${new Date(end).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "Timer is off.";
}
paint();
document.addEventListener("progress", paint);

$("#resetBtn").addEventListener("click", () => {
  if (confirm("Reset all stars, badges and progress on this device?")) { store.reset(); paint(); toast("Progress reset. Fresh start! 🌱"); }
});

/* ---------- name ---------- */
$("#nameForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#kidName").value.trim().replace(/[<>]/g, "").slice(0, 20);
  store.set({ name });
  $("#kidName").value = "";
  toast(name ? `👋 Hi ${name}! Riya can't wait to explore with you.` : "Name cleared.");
});

/* ---------- screen-time buddy ---------- */
$$("[data-min]").forEach((b) => b.addEventListener("click", () => {
  const m = +b.dataset.min;
  startScreenTimer(m);
  $$("[data-min]").forEach((x) => x.classList.toggle("is-active", x === b && m > 0));
  toast(m ? `⏳ Screen-time buddy set for ${m} minutes` : "Timer off");
  paint();
}));

/* ---------- printable missions ---------- */
$("#printables-grid").innerHTML = WORLD_LIST.map((w) => `
  <div class="print-card w-${w.id}"><h4>${w.emoji} ${w.name} missions</h4>
  <ol>${w.missions.map((m) => `<li>☐ ${m}</li>`).join("")}</ol></div>`).join("");
reveal($("#printables-grid"));
$("#printBtn").addEventListener("click", () => {
  document.body.classList.add("printing-missions");
  print();
  document.body.classList.remove("printing-missions");
});
