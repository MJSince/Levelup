import * as S from "./store.js";
import { PATHS } from "./paths/index.js";
import { run } from "./runner.js";

const $ = s => document.querySelector(s), app = $("#app");
const esc = t => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
let user = null, prog = {}, ready = false;

const RANKS = ["Cadet", "Coder", "Hacker", "Engineer", "Architect", "Commander"];
const AV = [["🧑‍🚀", "Cadet", 0], ["🤖", "Robo", 100], ["🦊", "Fox", 250], ["🐉", "Dragon", 500], ["🧙", "Wizard", 800], ["👑", "Crown", 1200]];
PATHS.forEach(p => {
  p.worlds.forEach(w => (w.bonus || []).forEach(b => { b.kind = "bonus"; b.wid = w.id; }));
  (p.surprises || []).forEach(s => (s.kind = "surprise"));
});

// Progress model: prog[pathId][missionId] = {stars, attempts, hints}; prog._profile = avatar, handle, streak, coins.
const allM = p => p.worlds.flatMap(w => w.missions);
const allX = p => [...allM(p), ...p.worlds.flatMap(w => w.bonus || []), ...(p.surprises || [])];
const rec = (p, m) => prog[p.id]?.[m.id];
const doneN = p => allM(p).filter(m => rec(p, m)).length;
const prof = () => (prog._profile ||= {});
const level = x => Math.floor(x / 150) + 1;
const stars = n => "★".repeat(n) + "☆".repeat(3 - n);
const xpOf = () => PATHS.reduce((t, p) => t + allX(p).reduce((s, m) => s + (rec(p, m) ? Math.round(m.xp * rec(p, m).stars / 3) : 0), 0), 0);
const coins = () => xpOf() + (prof().gifts || 0) - (prof().owned || []).reduce((s, a) => s + (AV.find(v => v[0] === a)?.[2] || 0), 0);
const handle = () => prof().handle || (user?.name || "Guest").split("@")[0];
const isOpen = (p, m) => {
  if (m.kind === "bonus") return p.worlds.find(w => w.id === m.wid).missions.every(x => rec(p, x));
  if (m.kind === "surprise") return doneN(p) >= 5;
  const i = allM(p).indexOf(m); return i === 0 || !!rec(p, allM(p)[i - 1]);
};

const ctx = () => {
  const c = { n: 0, s3: 0, boss: 0, bonus: 0, sur: 0, worlds: 0, main: 0, total: 0, lvl: level(xpOf()), streak: prof().streak || 0 };
  PATHS.forEach(p => {
    allX(p).forEach(m => { const r = rec(p, m); if (!r) return; c.n++; if (r.stars === 3) c.s3++; if (m.boss) c.boss++; if (m.kind === "bonus") c.bonus++; if (m.kind === "surprise") c.sur++; });
    c.worlds += p.worlds.filter(w => w.missions.every(m => rec(p, m))).length; c.main += doneN(p); c.total += allM(p).length;
  });
  return c;
};
const ACH = [
  ["🩸", "First blood: finish a mission", c => c.n >= 1], ["🎯", "Flawless: earn 3 stars", c => c.s3 >= 1],
  ["🧠", "No-hint hero: five 3-star missions", c => c.s3 >= 5], ["💎", "Perfectionist: fifteen 3-star missions", c => c.s3 >= 15],
  ["👹", "Boss slayer: beat a boss", c => c.boss >= 1], ["🗺", "World walker: clear 3 worlds", c => c.worlds >= 3],
  ["🎁", "Bonus hunter: clear 2 bonus rounds", c => c.bonus >= 2], ["🎲", "Surprise seeker: clear 2 surprises", c => c.sur >= 2],
  ["🔥", "On fire: 3-day streak", c => c.streak >= 3], ["⚡", "Reach level 5", c => c.lvl >= 5],
  ["🚀", "Reach level 10", c => c.lvl >= 10], ["🐍", "Python complete: clear every main mission", c => c.main >= c.total]
];
const achs = () => { const c = ctx(); return ACH.filter(a => a[2](c)).map(a => a[1]); };

const toast = m => { $(".toast")?.remove(); document.body.insertAdjacentHTML("beforeend", `<div class="toast" role="status">${m}</div>`); setTimeout(() => $(".toast")?.remove(), 2600); };
const pub = () => { if (user) S.publish(user.uid, { name: handle().slice(0, 20), xp: xpOf(), level: level(xpOf()), avatar: prof().avatar || AV[0][0], updated: Date.now() }).catch(() => {}); };
const saveProf = () => S.save(user?.uid, "_profile", prof()).catch(() => toast("Couldn't sync. Check your connection."));
function bumpStreak() {
  const p = prof(), today = Math.floor(Date.now() / 864e5);
  if (p.last === today) return 0;
  p.streak = p.last === today - 1 ? (p.streak || 0) + 1 : 1; p.last = today;
  const g = Math.min(p.streak, 7) * 10; p.gifts = (p.gifts || 0) + g; return g;
}

const hud = () => {
  const x = xpOf(), l = level(x), v = location.hash.split("/")[1] || "";
  const t = (h, label) => `<a href="#/${h}" class="${v === h ? "on" : ""}">${label}</a>`;
  return `<header><b>${prof().avatar || AV[0][0]} PyQuest</b><nav>${t("", "🗺<small>Map</small>")}${t("ranks", "🏅<small>Ranks</small>")}${t("profile", "👤<small>Profile</small>")}</nav>
  <span class="xp">Level ${l} ${RANKS[Math.min(l - 1, 5)]} &nbsp; ✨ ${x} XP &nbsp; 🪙 ${coins()}<i style="width:${(x % 150) / 1.5}%"></i></span>
  ${S.cloud ? `<button class="alt" id="auth">${user ? "Sign out" : "Sign in"}</button>` : ""}</header>`;
};
const show = html => {
  app.innerHTML = hud() + html;
  $("#auth")?.addEventListener("click", () => { if (user) S.signOut(); else { sessionStorage.removeItem("guest"); boot(); } });
};

// One delegated click handler for locked nodes, badges and the avatar shop.
app.addEventListener("click", e => {
  const lock = e.target.closest(".node.lock");
  if (lock) return toast(lock.classList.contains("badge") ? "🏅 " + lock.querySelector("b").textContent : "🔒 Locked: clear the missions before it first.");
  const b = e.target.closest("[data-av]"); if (!b) return;
  const a = AV.find(v => v[0] === b.dataset.av), p = prof(); p.owned ||= [];
  if (a[2] && !p.owned.includes(a[0])) { if (coins() < a[2]) return toast(`Not enough coins yet: ${a[2]} needed.`); p.owned.push(a[0]); }
  p.avatar = a[0]; saveProf(); pub(); profile();
});

function auth(msg = "") {
  app.innerHTML = `<section class="card auth"><h1>🐍 PyQuest</h1><p>Learn Python by playing missions. Sign in to save progress online and join the leaderboard.</p>
  <input id="e" type="email" placeholder="Email" autocomplete="email"><input id="p" type="password" placeholder="Password (6+ characters)" autocomplete="current-password">
  <p class="err">${esc(msg)}</p><div class="bar"><button id="in">Sign in</button><button id="up" class="alt">Create account</button><button id="g" class="alt">Google</button></div>
  <p><a href="#" id="gu">Play as guest (saved on this device only)</a></p></section>`;
  const go = f => async () => { try { await f($("#e").value, $("#p").value); } catch (e) { auth(e.message); } };
  $("#in").onclick = go(S.signIn); $("#up").onclick = go(S.signUp); $("#g").onclick = go(() => S.google());
  $("#gu").onclick = e => { e.preventDefault(); sessionStorage.guest = 1; boot(); };
}

const node = (p, m) => {
  const r = rec(p, m), ok = isOpen(p, m);
  return `<a class="node ${r ? "done" : ok ? "open" : "lock"} ${m.kind || ""}" ${ok ? `href="#/m/${p.id}/${m.id}"` : ""}><span>${m.kind === "bonus" ? "🎁" : m.kind === "surprise" ? "🎲" : m.boss ? "👹" : ok ? "🎮" : "🔒"}</span><b>${m.name}</b><small>${r ? stars(r.stars) : m.xp + " XP"}</small>${m.kind === "bonus" ? "<small>Bonus round</small>" : ""}</a>`;
};

function home() {
  show(`<main>${S.cloud ? "" : `<p class="hint">Offline mode: Firebase isn't configured, so progress stays in this browser. See DEPLOY.md.</p>`}` + PATHS.map(p => {
    const tot = allM(p).length, d = doneN(p), sx = p.surprises || [], ds = sx[Math.floor(Date.now() / 864e5) % (sx.length || 1)];
    return `<h2>${p.icon} ${p.title}</h2><section class="card hero"><div><b>${d} of ${tot}</b> missions cleared<progress max="${tot}" value="${d}"></progress></div>
      <div>🔥 ${prof().streak || 0}-day streak<br><small>Win a mission every day for bonus coins</small></div>
      <div>${!sx.length ? "" : isOpen(p, ds) ? `<div class="bar"><a class="btn" href="#/m/${p.id}/${ds.id}">🎲 Today's surprise</a><button class="alt rnd" data-p="${p.id}">Random</button></div>` : `<small>🎲 Surprise challenges unlock after 5 missions</small>`}</div></section>` +
      p.worlds.map(w => `<section class="card"><h3>${w.title}</h3><p>${w.story}</p><progress max="${w.missions.length}" value="${w.missions.filter(m => rec(p, m)).length}"></progress><div class="grid">${[...w.missions, ...(w.bonus || [])].map(m => node(p, m)).join("")}</div></section>`).join("");
  }).join("") + `</main>`);
  document.querySelectorAll(".rnd").forEach(b => b.onclick = () => { const sx = PATHS.find(p => p.id === b.dataset.p).surprises; location.hash = `#/m/${b.dataset.p}/${sx[Math.floor(Math.random() * sx.length)].id}`; });
}

function mission(p, id) {
  const m = p && allX(p).find(x => x.id === id);
  if (!m || !isOpen(p, m)) return (location.hash = "#/");
  const ms = allM(p), idx = ms.indexOf(m), dk = "pq:draft:" + m.id;
  let attempts = 0, hints = 0;
  const tag = m.kind === "bonus" ? "🎁 Bonus round: " : m.kind === "surprise" ? "🎲 Surprise: " : m.boss ? "👹 Boss: " : "";
  show(`<main class="mis"><section class="card"><h2>${tag}${m.name}</h2><p><i>${m.story}</i></p><h4>📘 Learn</h4><p>${m.learn}</p><h4>🎯 Your mission</h4><p>${m.goal}</p><div id="hints"></div>
    ${m.boss ? "<p><b>Boss fight: no hints allowed.</b></p>" : `<button id="hint" class="alt">💡 Get a hint (max 1 star)</button>`}</section>
    <section class="card"><div class="bar"><button id="tab" class="alt">⇥ Indent</button><button id="rst" class="alt">↺ Reset code</button></div>
    <textarea id="code" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Python code"></textarea>
    <div class="bar"><button id="run" class="alt">▶ Run</button><button id="sub">🚀 Submit</button></div>
    <pre id="con">Output appears here. The first run loads Python, which can take a few seconds.</pre></section></main>`);
  const ta = $("#code"); ta.value = localStorage.getItem(dk) ?? m.starter;
  const indent = () => { ta.setRangeText("    ", ta.selectionStart, ta.selectionEnd, "end"); ta.focus(); ta.oninput(); };
  ta.onkeydown = e => { if (e.key === "Tab") { e.preventDefault(); indent(); } };
  ta.oninput = () => localStorage.setItem(dk, ta.value);
  $("#tab").onclick = indent;
  $("#rst").onclick = () => { if (confirm("Reset to the starter code?")) { ta.value = m.starter; localStorage.removeItem(dk); } };
  $("#hint")?.addEventListener("click", e => {
    if (hints < m.hints.length) $("#hints").innerHTML += `<p class="hint">💡 ${m.hints[hints++]}</p>`;
    if (hints >= m.hints.length) { e.target.disabled = true; e.target.textContent = "No more hints"; }
  });

  const go = async submit => {
    const con = $("#con"), bs = [$("#run"), $("#sub")];
    bs.forEach(b => (b.disabled = true)); con.className = ""; con.textContent = "⏳ Running…";
    if (submit) attempts++;
    const r = await run(ta.value, submit ? m.test : null);
    bs.forEach(b => (b.disabled = false));
    con.className = r.ok ? "ok" : "bad";
    con.textContent = (r.out || "") + (r.err ? "\n❌ " + r.err : "") + (r.fail ? "\n❌ " + r.fail : "") + (submit && r.ok ? "\n✅ All checks passed!" : "");
    if (submit && r.ok) win();
  };
  $("#run").onclick = () => go(false); $("#sub").onclick = () => go(true);

  function win() {
    const s = hints ? 1 : attempts === 1 ? 3 : 2, old = rec(p, m), before = achs(), x0 = xpOf();
    if (!old || s > old.stars) (prog[p.id] ||= {})[m.id] = { stars: s, attempts, hints };
    const gift = bumpStreak();
    localStorage.removeItem(dk);
    S.save(user?.uid, p.id, prog[p.id]).catch(() => toast("Couldn't sync. Check your connection."));
    saveProf(); pub();
    const x1 = xpOf(), nw = achs().filter(a => !before.includes(a)), nxt = m.kind ? null : ms[idx + 1];
    document.body.insertAdjacentHTML("beforeend", `<div class="modal"><div class="card"><h2>🎉 ${m.kind === "surprise" ? "Surprise cleared!" : m.kind === "bonus" ? "Bonus cleared!" : "Mission complete!"}</h2>
      <p>${stars(s)} &nbsp; +${x1 - x0} XP</p>${level(x1) > level(x0) ? `<p>🆙 Level up! You're now level ${level(x1)}.</p>` : ""}
      ${gift ? `<p>🔥 Day ${prof().streak} streak: +${gift} coins</p>` : ""}${nw.map(a => `<p>🏆 Badge unlocked: ${a}</p>`).join("")}
      <p>${s === 3 ? "Clean solve: this skill is mastered." : "Replay it later and solve it first try with no hints for 3 stars."}</p>
      <div class="bar" style="justify-content:center">${nxt ? `<a class="btn" href="#/m/${p.id}/${nxt.id}">Next mission</a>` : `<a class="btn" href="#/profile">See your profile</a>`}<a class="btn" style="background:var(--line);color:var(--ink)" href="#/">Back to map</a></div></div></div>`);
  }
}

async function ranks() {
  show(`<main><section class="card"><h2>🏅 Leaderboard</h2><p>Your score: <b>${xpOf()} XP</b></p><div id="lb"></div><p><button class="alt" id="rf">Refresh</button></p></section></main>`);
  const load = async () => {
    const el = $("#lb");
    if (!S.cloud || !user) { el.innerHTML = `<p>${S.cloud ? "Sign in to see the leaderboard and appear on it." : "The leaderboard needs Firebase. Connect it using DEPLOY.md, then sign in."}</p>`; return; }
    el.textContent = "Loading…";
    try {
      const rows = await S.top(20);
      el.innerHTML = rows.length ? `<ol class="lb">${rows.map((r, i) => `<li class="${r.id === user.uid ? "me" : ""}"><span>${["🥇", "🥈", "🥉"][i] || i + 1}</span><span>${esc(r.avatar)} ${esc(r.name || "Anonymous")}</span><small>Lv ${Number(r.level) || 1}</small><b>${Number(r.xp) || 0} XP</b></li>`).join("")}</ol>` : "<p>No one is on the board yet. Finish a mission to be first!</p>";
    } catch (e) { el.innerHTML = `<p class="err">Couldn't load the leaderboard: ${esc(e.message)}</p>`; }
  };
  $("#rf").onclick = load; load();
}

function profile() {
  const x = xpOf(), l = level(x), c = ctx(), pr = prof(); let st = 0, mx = 0;
  PATHS.forEach(p => allX(p).forEach(m => { mx += 3; st += rec(p, m)?.stars || 0; }));
  show(`<main><section class="card"><h2>${esc(pr.avatar || AV[0][0])} ${esc(handle())}</h2>
    <p>Level ${l}, ${RANKS[Math.min(l - 1, 5)]}. ${x} XP total, ${150 - (x % 150)} XP to level ${l + 1}.</p>
    <p>⭐ ${st} of ${mx} stars &nbsp; 🪙 ${coins()} coins &nbsp; 🔥 ${pr.streak || 0}-day streak</p>
    <div class="bar"><input id="hn" maxlength="20" value="${esc(handle())}" aria-label="Hero name"><button id="sn">Save name</button></div>
    <small>Your hero name appears on the leaderboard. Your email never does.</small></section>
  <section class="card"><h3>🛍 Reward shop</h3><p>Earn coins from XP and daily streaks, then spend them on avatars.</p><div class="shop">${AV.map(a => {
    const own = !a[2] || (pr.owned || []).includes(a[0]), on = (pr.avatar || AV[0][0]) === a[0];
    return `<div><span>${a[0]}</span>${a[1]}<br><button data-av="${a[0]}" class="${own ? "alt" : ""}">${on ? "Equipped" : own ? "Equip" : "Buy 🪙" + a[2]}</button></div>`; }).join("")}</div></section>
  <section class="card"><h3>🏆 Badges</h3><p><small>Tap a locked badge to see how to earn it.</small></p><div class="grid">${ACH.map(a => `<div class="node badge ${a[2](c) ? "done" : "lock"}"><span>${a[0]}</span><b>${a[1]}</b></div>`).join("")}</div></section>
  <section class="card"><h3>🧠 Skill check</h3><p>Mastered means solved first try with no hints. Learning means you needed retries. Shaky means you used a hint, so replay it.</p>
  ${PATHS.flatMap(p => allX(p).filter(m => rec(p, m)).map(m => { const r = rec(p, m);
    return `<p class="sk s${r.stars}"><b>${m.skill}</b><span>${["", "Shaky", "Learning", "Mastered"][r.stars]}</span>${r.stars < 3 ? `<a href="#/m/${p.id}/${m.id}">Replay</a>` : ""}</p>`; })).join("") || "<p>Finish a mission to see your skills here.</p>"}</section></main>`);
  $("#sn").onclick = () => { pr.handle = $("#hn").value.trim().slice(0, 20); saveProf(); pub(); toast("Name saved"); profile(); };
}

function route() {
  $(".modal")?.remove(); scrollTo(0, 0);
  const [, v, pid, mid] = location.hash.split("/");
  if (v === "m") return mission(PATHS.find(p => p.id === pid), mid);
  ({ profile, ranks }[v] || home)();
}

async function boot() {
  ready = false;
  if (S.cloud && !user && !sessionStorage.guest) return auth();
  for (const id of [...PATHS.map(p => p.id), "_profile"]) prog[id] = await S.load(user?.uid, id);
  ready = true; route(); pub();
}
addEventListener("hashchange", () => ready && route());
S.start(u => { user = u; boot(); });
