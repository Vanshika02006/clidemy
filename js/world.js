import { $, $$, store, say, mountQuiz, toggleWatched, toggleMission, reveal } from "./app.js";
import { WORLDS, WORLD_LIST, ytSearch, CHANNEL } from "./data.js";
import { SCENES, worldProgress } from "./components.js";

const id = new URLSearchParams(location.search).get("w");
const w = WORLDS[id] || WORLDS.forest;

document.title = `${w.name} – CliDemy`;
const main = $(".world-page");
main.classList.add(`w-${w.id}`);
document.querySelector('meta[name="theme-color"]')?.setAttribute("content", w.soft);

/* ---------- hero ---------- */
$("#wdTag").textContent = `${w.emoji} ${w.tag} · ${w.biome}`;
$("#wdName").textContent = w.name;
$("#wdAbout").textContent = w.about;
$("#wdScene").innerHTML = SCENES[w.id];
$("#wdSay").addEventListener("click", (e) => say(`${w.name}. ${w.about}`, e.currentTarget));

function paintProgress() {
  const p = worldProgress(w.id);
  $("#wdDone").textContent = p.done;
  $("#wdTotal").textContent = p.total;
  $("#wdRing").style.setProperty("--p", p.pct);
  const earned = store.get().badges.includes(w.id);
  $("#medal").classList.toggle("is-earned", earned);
  $("#badgeHow").textContent = earned ? "You earned this badge! Amazing! 🎉" : `Watch all ${p.total} episodes to unlock this badge (${p.done}/${p.total}).`;
}

/* ---------- episodes ---------- */
const s0 = store.get();
$("#epList").innerHTML = w.episodes.map((e) => {
  const href = e.more ? CHANNEL : ytSearch(e.title);
  const done = !!s0.watched[e.id];
  return `<li class="episode ${done ? "is-done" : ""}" data-ep="${e.id}">
    <div class="episode__num">${e.more ? "＋" : `<span><small>EP</small>${e.n}</span>`}</div>
    <div><h3>${e.more ? "More EV Street adventures" : e.title}</h3><p>${e.kid}</p></div>
    <div class="episode__actions">
      <a class="btn btn--world btn--sm" href="${href}" target="_blank" rel="noopener">▶ Watch</a>
      <button class="check" type="button" aria-pressed="${done}">I watched it!</button>
    </div></li>`;
}).join("");
$$("#epList .episode").forEach((li) => {
  $(".check", li).addEventListener("click", (e) => {
    const on = toggleWatched(li.dataset.ep, w.id);
    e.currentTarget.setAttribute("aria-pressed", on);
    li.classList.toggle("is-done", on);
    paintProgress();
  });
});

/* ---------- facts ---------- */
$("#facts").innerHTML = w.facts.map((f) => `<div class="fact"><p>${f}</p><button class="read-aloud" data-say="${f.replace(/"/g, "&quot;")}">🔊 Read it</button></div>`).join("");

/* ---------- quiz ---------- */
mountQuiz($("#worldQuiz"), w.quiz);

/* ---------- missions ---------- */
const missions = store.get().missions;
$("#missions").innerHTML = w.missions.map((m, i) => {
  const mid = `${w.id}-m${i}`;
  return `<li><button class="mission-item" type="button" data-m="${mid}" aria-pressed="${!!missions[mid]}"><span class="box" aria-hidden="true"></span>${m}</button></li>`;
}).join("");
$$(".mission-item").forEach((b) => b.addEventListener("click", () => b.setAttribute("aria-pressed", toggleMission(b.dataset.m))));

/* ---------- badge ---------- */
$("#medal").textContent = w.badge.emoji;
$("#badgeName").textContent = `${w.badge.name} badge`;
paintProgress();
document.addEventListener("progress", paintProgress);

/* ---------- next worlds ---------- */
$("#nextWorlds").innerHTML = WORLD_LIST.filter((x) => x.id !== w.id).map((x) => `
  <a class="pcard w-${x.id}" href="world.html?w=${x.id}" style="--c:${x.color};text-decoration:none;display:flex;gap:16px;align-items:center">
    <span style="font-size:3rem">${x.emoji}</span>
    <div><h3>${x.name}</h3><p>${x.blurb}</p></div></a>`).join("");

reveal(main);
