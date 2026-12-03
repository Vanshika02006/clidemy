import { $, $$, store, mountQuiz, addStars, awardBadge, cheer, boop, blip, confetti, say } from "./app.js";
import { WORLDS, MIXED_QUIZ, BADGES } from "./data.js";

/* ---------- QUIZ ---------- */
const quiz = mountQuiz($("#playQuiz"), MIXED_QUIZ);
$$("[data-topic]").forEach((chip) => chip.addEventListener("click", () => {
  $$("[data-topic]").forEach((c) => c.classList.toggle("is-active", c === chip));
  quiz.set(chip.dataset.topic === "mixed" ? MIXED_QUIZ : WORLDS[chip.dataset.topic].quiz);
}));

/* ---------- MEMORY MATCH ---------- */
const PAIRS = ["☀️", "🔋", "🦠", "🌱", "🐋", "🪱", "🍌", "🚲"];
let level = 4, first = null, lock = false, moves = 0, pairs = 0;
const board = $("#memoryBoard");

function newMemory() {
  const picks = PAIRS.slice(0, level);
  const deck = [...picks, ...picks].sort(() => Math.random() - 0.5);
  moves = pairs = 0; first = null; lock = false;
  $("#mMoves").textContent = 0; $("#mPairs").textContent = `0/${level}`;
  board.style.setProperty("--cols", level === 4 ? 4 : 4);
  board.innerHTML = deck.map((e, i) => `
    <button class="mcard" data-e="${e}" aria-label="Card ${i + 1}, face down">
      <span class="mcard__face mcard__front"></span>
      <span class="mcard__face mcard__back" aria-hidden="true">${e}</span>
    </button>`).join("");
  $$(".mcard", board).forEach((c) => c.addEventListener("click", () => flip(c)));
}
function flip(card) {
  if (lock || card === first || card.classList.contains("is-matched")) return;
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `Card showing ${card.dataset.e}`);
  blip(600, 0.07);
  if (!first) { first = card; return; }
  moves++; $("#mMoves").textContent = moves;
  if (first.dataset.e === card.dataset.e) {
    [first, card].forEach((c) => { c.classList.add("is-matched"); c.disabled = true; });
    first = null; pairs++;
    $("#mPairs").textContent = `${pairs}/${level}`;
    cheer();
    if (pairs === level) {
      setTimeout(() => {
        confetti(); addStars(level === 4 ? 2 : 4); awardBadge("memory");
        say(`You found all the pairs in ${moves} moves! Super memory!`);
      }, 400);
    }
  } else {
    lock = true;
    const a = first; first = null;
    setTimeout(() => {
      [a, card].forEach((c) => { c.classList.remove("is-flipped"); c.setAttribute("aria-label", "Card, face down"); });
      lock = false;
    }, 850);
  }
}
$$("[data-level]").forEach((chip) => chip.addEventListener("click", () => {
  $$("[data-level]").forEach((c) => c.classList.toggle("is-active", c === chip));
  level = +chip.dataset.level; newMemory();
}));
$("#mReset").addEventListener("click", newMemory);
newMemory();

/* ---------- SORT IT ---------- */
const ITEMS = [
  ["🍌", "Banana peel", "compost"], ["🍂", "Dry leaves", "compost"], ["🥕", "Carrot scraps", "compost"], ["🍎", "Apple core", "compost"],
  ["🥤", "Plastic bottle", "recycle"], ["🥫", "Tin can", "recycle"], ["📰", "Newspaper", "recycle"], ["📦", "Cardboard box", "recycle"],
  ["🔋", "Old battery", "special"], ["📱", "Broken phone", "special"],
];
let selected = null, sorted = 0, mistakes = 0;
const itemsEl = $("#sortItems"), sortMsg = $("#sortMsg");

function newSort() {
  sorted = 0; mistakes = 0; selected = null; sortMsg.textContent = "";
  $$(".bin .count").forEach((c) => { c.hidden = true; c.textContent = 0; });
  itemsEl.innerHTML = [...ITEMS].sort(() => Math.random() - 0.5).map(([e, name, bin]) =>
    `<button class="sort-item" draggable="true" data-bin="${bin}" aria-label="${name}" title="${name}">${e}</button>`).join("");
  $$(".sort-item", itemsEl).forEach((it) => {
    it.addEventListener("click", () => select(it));
    it.addEventListener("dragstart", (ev) => { select(it); ev.dataTransfer.setData("text/plain", "x"); });
  });
}
function select(it) {
  $$(".sort-item").forEach((x) => x.classList.toggle("is-selected", x === it));
  selected = it;
  sortMsg.textContent = `${it.textContent} ${it.getAttribute("aria-label")}: which bin?`;
  blip(640, 0.06);
}
function drop(bin) {
  if (!selected) { sortMsg.textContent = "👆 First tap a thing to sort!"; return; }
  if (selected.dataset.bin === bin.dataset.bin) {
    const count = $(".count", bin); count.hidden = false; count.textContent = +count.textContent + 1;
    bin.animate?.([{ transform: "scale(1.08)" }, { transform: "none" }], { duration: 300 });
    sortMsg.textContent = ["Yes! 🎉", "Great sorting! ♻️", "Perfect! ⭐", "Dr. Root says thank you! 🌱"][sorted % 4];
    selected.remove(); selected = null; sorted++; cheer();
    if (sorted === ITEMS.length) {
      sortMsg.textContent = mistakes === 0 ? "🏆 Perfect sorting! You're a Sorting Star!" : `🏆 All sorted! (${mistakes} oopsies, still brilliant!)`;
      confetti(); addStars(3); awardBadge("sorter");
      say("All sorted! You're a sorting star!");
    }
  } else {
    mistakes++; boop();
    sortMsg.textContent = hint(selected.dataset.bin);
    bin.animate?.([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "none" }], { duration: 300 });
  }
}
const hint = (b) => ({ compost: "Hmm, food and plants can rot. Try Compost! 🌱", recycle: "This can be made into something new. Try Recycle! ♻️", special: "Batteries and gadgets need special care! 🔋" })[b];
$$(".bin").forEach((bin) => {
  bin.addEventListener("click", () => drop(bin));
  bin.addEventListener("dragover", (e) => { e.preventDefault(); bin.classList.add("is-over"); });
  bin.addEventListener("dragleave", () => bin.classList.remove("is-over"));
  bin.addEventListener("drop", (e) => { e.preventDefault(); bin.classList.remove("is-over"); drop(bin); });
});
$("#sReset").addEventListener("click", newSort);
newSort();

/* ---------- PASSPORT ---------- */
function paintPassport() {
  const s = store.get();
  $("#pName").textContent = s.name || "Explorer";
  $("#badges").innerHTML = BADGES.map((b) => {
    const on = s.badges.includes(b.id);
    return `<div class="bdg ${on ? "is-earned" : ""}"><span>${b.emoji}</span><b>${b.name}</b><small>${on ? "Earned! 🎉" : b.how}</small></div>`;
  }).join("");
}
paintPassport();
document.addEventListener("progress", paintPassport);
