const WORDS = "the of and to in is you that it he was for on are as with his they at be this have from or one had by word but not what all were we when your can said there use an each which she do how their if will up other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who oil its now find long down day did get come made may part".split(" ");
const $ = id => document.getElementById(id);
const input = $("input"), textEl = $("text");
let duration = 30, target, typed, keys, errors, start, timer, done;

const randomWords = n => Array.from({ length: n }, () => WORDS[Math.floor(Math.random() * WORDS.length)]).join(" ");

function reset() {
  clearInterval(timer);
  target = randomWords(80); typed = ""; keys = errors = 0; start = null; done = false;
  input.value = ""; input.readOnly = false;
  $("time").textContent = duration; $("wpm").textContent = 0; $("acc").textContent = 100;
  $("message").textContent = "Start typing to begin.";
  render(); input.focus();
}

function render() {
  textEl.innerHTML = [...target].map((c, i) => {
    const cls = i < typed.length ? (typed[i] === c ? "ok" : "no") : i === typed.length ? "cur" : "";
    return `<span class="${cls}">${c}</span>`;
  }).join("");
  const cur = textEl.querySelector(".cur");
  if (cur) textEl.scrollTop = cur.offsetTop - textEl.clientHeight / 3;
}

// WPM = (correct characters / 5) / minutes
function score(seconds) {
  const correct = [...typed].filter((c, i) => c === target[i]).length;
  const wpm = Math.round(correct / 5 / (seconds / 60));
  const acc = keys ? Math.round((keys - errors) / keys * 100) : 100;
  $("wpm").textContent = wpm; $("acc").textContent = acc;
  return { wpm, acc };
}

function tick() {
  const elapsed = (Date.now() - start) / 1000;
  if (elapsed >= duration) return finish();
  $("time").textContent = Math.ceil(duration - elapsed);
  if (elapsed >= 1) score(elapsed);
}

function finish() {
  clearInterval(timer); done = true; input.readOnly = true;
  $("time").textContent = 0;
  const r = score(duration);
  $("message").textContent = `Done: ${r.wpm} WPM with ${r.acc}% accuracy. Press Esc to try again.`;
  save([{ ...r, duration }, ...load()].slice(0, 5));
  showHistory();
}

function load() { try { return JSON.parse(localStorage.getItem("wpm-history")) || []; } catch { return []; } }
function save(list) { try { localStorage.setItem("wpm-history", JSON.stringify(list)); } catch {} }
function showHistory() {
  $("history").innerHTML = load().map(r => `<li>${r.wpm} WPM, ${r.acc}% accuracy (${r.duration} s)</li>`).join("") || "<li>No results yet.</li>";
}

input.addEventListener("input", () => {
  if (done) return;
  if (!start) { start = Date.now(); timer = setInterval(tick, 200); $("message").textContent = ""; }
  if (Date.now() - start >= duration * 1000) return finish();
  const value = input.value;
  for (let i = typed.length; i < value.length; i++) { keys++; if (value[i] !== target[i]) errors++; }
  typed = value;
  if (target.length - typed.length < 100) target += " " + randomWords(40);
  render();
});
input.addEventListener("paste", e => e.preventDefault());
document.addEventListener("keydown", e => { if (e.key === "Escape") reset(); });
$("restart").onclick = reset;
$("durations").onclick = e => {
  if (!e.target.dataset.s) return;
  duration = +e.target.dataset.s;
  for (const b of $("durations").children) b.classList.toggle("on", b === e.target);
  reset();
};
showHistory(); reset();
