const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* Trips: 90 days in any rolling 180, entry and exit days both counted. */
const YEAR = 365, LIMIT = 90, SPAN = 180;
const START = [
  { city: "Lisbon", from: 40, days: 38 },
  { city: "Athens", from: 124, days: 30 },
  { city: "Berlin", from: 181, days: 45 },
];
let stays = START.map(s => ({ ...s }));
const pct = d => `${(d / YEAR) * 100}%`;
const date = d => new Date(Date.UTC(2027, 0, 1 + d)).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
const plural = n => `${n} day${n === 1 ? "" : "s"}`;

function usedOn(day) {
  const first = day - SPAN + 1;
  return stays.reduce((n, s) => n + Math.max(0, Math.min(day, s.from + s.days - 1) - Math.max(first, s.from) + 1), 0);
}

const handles = stays.map((s, i) => {
  const el = document.createElement("button");
  el.type = "button";
  el.className = "stay";
  el.setAttribute("role", "slider");
  el.innerHTML = `<i></i><b>${s.city}</b>`;
  el.style.width = pct(s.days);
  el.setAttribute("aria-label", `${s.city}, ${s.days} day stay. Start date`);

  let grab = null;
  el.addEventListener("pointerdown", e => { grab = { x: e.clientX, from: stays[i].from }; el.setPointerCapture(e.pointerId); });
  el.addEventListener("pointermove", e => {
    if (grab) move(i, grab.from + Math.round((e.clientX - grab.x) / $("strip").clientWidth * YEAR));
  });
  for (const end of ["pointerup", "pointercancel"]) el.addEventListener(end, () => { grab = null; });
  el.addEventListener("keydown", e => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -7, PageUp: 7, Home: -YEAR, End: YEAR }[e.key];
    if (step) { e.preventDefault(); move(i, stays[i].from + step); }
  });
  $("strip").append(el);
  return el;
});

const bounds = i => [
  i ? stays[i - 1].from + stays[i - 1].days : 0,
  (stays[i + 1]?.from ?? YEAR) - stays[i].days,
];

function move(i, from) {
  const [min, max] = bounds(i);
  stays[i].from = Math.max(min, Math.min(max, from));
  drawTrips();
}

function drawTrips() {
  let worst = { day: 0, used: 0 }, breach = null;
  stays.forEach((s, i) => {
    let over = 0;
    for (let d = s.from; d < s.from + s.days; d++) {
      const used = usedOn(d);
      if (used > LIMIT) { over++; breach ??= { city: s.city, day: d }; }
      if (used >= worst.used) worst = { day: d, used };
    }
    const el = handles[i], [min, max] = bounds(i);
    el.style.left = pct(s.from);
    el.firstChild.style.width = `${over / s.days * 100}%`;
    el.setAttribute("aria-valuemin", min);
    el.setAttribute("aria-valuemax", max);
    el.setAttribute("aria-valuenow", s.from);
    el.setAttribute("aria-valuetext", `${date(s.from)} to ${date(s.from + s.days - 1)}, ${over ? `${plural(over)} over the limit` : "within the limit"}`);
  });

  const first = Math.max(0, worst.day - SPAN + 1);
  $("window").style.left = pct(first);
  $("window").style.width = pct(worst.day + 1 - first);

  const spare = LIMIT - worst.used;
  document.querySelector(".trip").classList.toggle("is-over", spare < 0);
  $("verdict").textContent = spare < 0 ? `${plural(-spare)} over` : spare ? `${plural(spare)} to spare` : "Exactly 90 days";
  $("detail").textContent = breach ? `${breach.city} passes the limit on ${date(breach.day)}.` : "All three trips fit.";
}
$("reset").addEventListener("click", () => { stays = START.map(s => ({ ...s })); drawTrips(); });
drawTrips();

/* Shop: rank by facts the listing confirms, then by price. */
const WANTS = { waterproof: "waterproof", wide: "wide", rocky: "rocky ground" };
const shoes = [
  { name: "Alder Trail", price: 125, facts: ["waterproof", "wide"] },
  { name: "Fell Pro", price: 120, facts: ["rocky"] },
  { name: "Mesa Low", price: 139, facts: ["waterproof"] },
  { name: "Ridge Runner", price: 129, facts: [], mine: true },
];
for (const shoe of shoes) {
  shoe.el = document.createElement("li");
  if (shoe.mine) shoe.el.className = "mine";
  shoe.el.innerHTML = `<span class="place"></span><span class="name">${shoe.name}<small></small></span><span class="price">$${shoe.price}</span>`;
}

function rank(announce) {
  const mine = shoes.find(s => s.mine);
  mine.facts = [...$("facts").querySelectorAll(":checked")].map(c => c.value);
  const before = new Map(shoes.map(s => [s, s.el.getBoundingClientRect().top]));
  const order = [...shoes].sort((a, b) => b.facts.length - a.facts.length || a.price - b.price);
  order.forEach((s, i) => {
    s.el.querySelector(".place").textContent = i + 1;
    const missing = Object.keys(WANTS).filter(k => !s.facts.includes(k)).map(k => WANTS[k]);
    s.el.querySelector("small").textContent = missing.length ? `Can’t confirm: ${missing.join(", ")}` : "Confirms everything";
    $("ranking").append(s.el);
  });
  if (!announce) return;
  if (!calm.matches) for (const s of shoes) {
    const shift = before.get(s) - s.el.getBoundingClientRect().top;
    if (shift) s.el.animate([{ transform: `translateY(${shift}px)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" });
  }
  const place = order.indexOf(mine) + 1;
  $("status").textContent = place === 1 ? "Ridge Runner is now the agent’s first pick." : `Ridge Runner is number ${place} of 4.`;
}
$("facts").addEventListener("change", () => rank(true));
rank(false);

/* The same page as plain text. Without JavaScript the link opens llms.txt. */
const view = $("view");
view.addEventListener("click", async e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  const pre = $("agent").firstElementChild;
  if (!pre.textContent) {
    try {
      const res = await fetch("llms.txt");
      if (!res.ok) throw new Error(res.status);
      pre.textContent = await res.text();
    } catch { location.href = "llms.txt"; return; }
  }
  const on = document.body.classList.toggle("agent-view");
  $("agent").hidden = !on;
  $("human").hidden = on;
  view.textContent = on ? "Back to the human version" : "See what an agent sees";
});
