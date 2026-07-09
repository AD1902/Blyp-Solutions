/* ============================================================
   Blyp Party — app logic
   ============================================================ */
"use strict";

/* ---------------- helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rand = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rand(arr.length)];
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const vibrate = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}

/* ---------------- state ---------------- */
const AVATARS = ["🦊", "🐸", "🐼", "🦁", "🐙", "🦄", "🐯", "🐨", "🦖", "🐳", "🦉", "🐺", "🦋", "🐢", "🦩", "🐬"];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("blypparty:" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("blypparty:" + k, JSON.stringify(v)); } catch (e) {} }
};

let players = store.get("players", []);          // [{name, emoji, sips}]
let friends = store.get("friends", []);          // saved names for quick-add

function savePlayers() { store.set("players", players); renderPlayers(); renderPartyPill(); }
function saveFriends() { store.set("friends", friends); }

/* ---------------- navigation ---------------- */
function show(id) {
  $$(".screen").forEach((s) => s.classList.remove("active"));
  $("#" + id).classList.add("active");
  window.scrollTo(0, 0);
  stopBomb(); // never leave a timer running
}
$$("[data-nav]").forEach((b) => b.addEventListener("click", () => show(b.dataset.nav)));
$$(".modal [data-close]").forEach((b) => b.addEventListener("click", () => b.closest(".modal").classList.remove("open")));
$$(".modal").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); }));

/* ---------------- age gate ---------------- */
if (!store.get("ageOk", false)) $("#ageGate").classList.add("open");
$("#ageYes").addEventListener("click", () => {
  store.set("ageOk", true);
  $("#ageGate").classList.remove("open");
  toast("Welcome to the party 🎉");
});
$("#safetyLink").addEventListener("click", (e) => { e.preventDefault(); $("#safetyModal").classList.add("open"); });

/* ---------------- players ---------------- */
function renderPartyPill() {
  const faces = players.map((p) => p.emoji).slice(0, 6).join("") || "👥";
  $("#partyFaces").textContent = faces;
  if (players.length === 0) {
    $("#partyTitle").textContent = "Set up your party";
    $("#partySub").textContent = "Add friends & invite the crew";
  } else {
    $("#partyTitle").textContent = players.map((p) => p.name).slice(0, 4).join(", ") + (players.length > 4 ? ` +${players.length - 4}` : "");
    $("#partySub").textContent = `${players.length} player${players.length > 1 ? "s" : ""} ready — tap to manage or invite`;
  }
}

function renderPlayers() {
  const list = $("#playerList");
  list.innerHTML = "";
  players.forEach((p, i) => {
    const row = document.createElement("div");
    row.className = "player-row";
    row.innerHTML = `
      <span class="avatar">${p.emoji}</span>
      <span class="name">${esc(p.name)}</span>
      <span class="sips">
        <button data-act="minus" aria-label="one sip less">−</button>
        <span title="sips tonight">🍺 ${p.sips || 0}</span>
        <button data-act="plus" aria-label="one sip more">＋</button>
      </span>
      <button class="del" aria-label="remove player">✕</button>`;
    row.querySelector('[data-act="plus"]').addEventListener("click", () => {
      p.sips = (p.sips || 0) + 1;
      if (p.sips % 10 === 0) toast(`💧 ${p.name} — time for some water!`);
      savePlayers();
    });
    row.querySelector('[data-act="minus"]').addEventListener("click", () => { p.sips = Math.max(0, (p.sips || 0) - 1); savePlayers(); });
    row.querySelector(".del").addEventListener("click", () => { players.splice(i, 1); savePlayers(); });
    list.appendChild(row);
  });
  $("#playerCount").textContent = players.length ? `${players.length} 🎉` : "";
  $("#emptyHint").style.display = players.length >= 2 ? "none" : "block";
  renderChips();
}

function renderChips() {
  const current = new Set(players.map((p) => p.name.toLowerCase()));
  const avail = friends.filter((f) => !current.has(f.toLowerCase()));
  $("#savedHint").style.display = avail.length ? "block" : "none";
  const box = $("#savedChips");
  box.innerHTML = "";
  avail.forEach((name) => {
    const c = document.createElement("button");
    c.className = "chip";
    c.textContent = "＋ " + name;
    c.addEventListener("click", () => addPlayer(name));
    box.appendChild(c);
  });
}

function addPlayer(name) {
  name = (name || "").trim().slice(0, 18);
  if (!name) return;
  if (players.some((p) => p.name.toLowerCase() === name.toLowerCase())) { toast(`${name} is already in! 🍻`); return; }
  if (players.length >= 16) { toast("16 players max — that's already a festival 🎪"); return; }
  const used = new Set(players.map((p) => p.emoji));
  const emoji = AVATARS.find((a) => !used.has(a)) || pick(AVATARS);
  players.push({ name, emoji, sips: 0 });
  if (!friends.some((f) => f.toLowerCase() === name.toLowerCase())) { friends.push(name); saveFriends(); }
  savePlayers();
  vibrate(15);
}

$("#addPlayerBtn").addEventListener("click", () => { addPlayer($("#playerInput").value); $("#playerInput").value = ""; $("#playerInput").focus(); });
$("#playerInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { addPlayer(e.target.value); e.target.value = ""; } });
$("#partyPill").addEventListener("click", () => show("screen-players"));

/* ---------------- invites ---------------- */
function inviteURL() {
  const payload = { v: 1, players: players.map((p) => p.name) };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  return location.origin + location.pathname + "#join=" + b64;
}
function inviteText() {
  return `🍻 You're invited to game night on Blyp Party! Tap to join the crew: ${inviteURL()}`;
}
$("#shareBtn").addEventListener("click", async () => {
  if (navigator.share) {
    try { await navigator.share({ title: "Blyp Party 🍻", text: inviteText() }); } catch (e) {}
  } else {
    copyInvite();
  }
});
$("#whatsBtn").addEventListener("click", () => {
  window.open("https://wa.me/?text=" + encodeURIComponent(inviteText()), "_blank");
});
$("#copyBtn").addEventListener("click", copyInvite);
async function copyInvite() {
  try {
    await navigator.clipboard.writeText(inviteText());
    toast("Invite copied — send it to the crew! 🔗");
  } catch (e) {
    prompt("Copy your invite link:", inviteURL());
  }
}
// Joining via invite link
(function checkInvite() {
  const m = location.hash.match(/#join=([A-Za-z0-9+/=]+)/);
  if (!m) return;
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    (data.players || []).slice(0, 16).forEach((n) => addPlayer(n));
    history.replaceState(null, "", location.pathname);
    toast("🎉 You joined the party! Players loaded.");
    show("screen-players");
  } catch (e) {}
})();

/* ============================================================
   GENERIC CARD GAMES ENGINE
   ============================================================ */
const LEVELS = {
  chill: { icon: "😎", name: "Chill", desc: "Warm-up vibes. Safe for mixed company." },
  spicy: { icon: "🌶️", name: "Spicy", desc: "Flirty, embarrassing, revealing. Choose wisely." },
  chaos: { icon: "🔥", name: "Chaos", desc: "Full send. May your dignity rest in peace." }
};

const GAMES = {
  party: {
    title: "🎉 Party Mode",
    needsPlayers: 2,
    levels: ["chill", "spicy", "chaos"],
    build(level) {
      const deck = shuffle(DECKS.party[level]).map((t) => ({ t }));
      // sprinkle rule cards in every ~6 cards (never first)
      const rules = shuffle(DECKS.party.rules);
      let out = [], r = 0;
      deck.forEach((c, i) => {
        out.push(c);
        if (i > 0 && i % 6 === 0 && r < rules.length) out.push({ t: rules[r++], rule: true });
      });
      return out;
    },
    render(card) { return { kicker: card.rule ? "⚡ New rule" : "Party Mode", text: fillNames(card.t), rule: card.rule }; }
  },
  nhie: {
    title: "🙊 Never Have I Ever",
    levels: ["chill", "spicy", "chaos"],
    build(level) { return shuffle(DECKS.nhie[level]).map((t) => ({ t })); },
    render(card) { return { kicker: "Never Have I Ever", text: card.t, sub: "Done it? Drink 2. 🍺" }; }
  },
  mlt: {
    title: "👉 Most Likely To",
    build() { return shuffle(DECKS.mlt).map((t) => ({ t })); },
    render(card) { return { kicker: "Most Likely To", text: card.t, sub: "Count to 3, everyone points. Most votes drinks 3." }; }
  },
  paranoia: {
    title: "🤫 Paranoia",
    needsPlayers: 3,
    build() { return shuffle(DECKS.paranoia).map((t) => ({ t })); },
    render(card, i) {
      const asker = players.length ? players[i % players.length].name : "Current player";
      return {
        kicker: "Paranoia — " + asker + " asks",
        text: card.t,
        sub: `${asker}: whisper this question to the player on your left. They answer OUT LOUD with a name. The named person may drink 3 to hear the question. Then pass the phone left. 🤫`
      };
    }
  },
  wyr: {
    title: "⚖️ Would You Rather",
    build() { return shuffle(DECKS.wyr).map((o) => ({ o })); },
    render(card) {
      return {
        kicker: "Would You Rather",
        html: `<div class="wyr-opts">
                 <div class="wyr-opt a">🅰️ ${esc(card.o[0])}</div>
                 <div class="wyr-vs">— OR —</div>
                 <div class="wyr-opt b">🅱️ ${esc(card.o[1])}</div>
               </div>`,
        sub: "Everyone votes at once: hand up = A, hand down = B. Minority drinks 2."
      };
    }
  },
  afterdark: {
    title: "🔞 After Dark",
    needsPlayers: 2,
    build() { return shuffle(DECKS.afterdark).map((t) => ({ t })); },
    render(card) {
      return {
        kicker: "After Dark 🔞",
        text: fillNames(card.t),
        sub: "Consent first — anyone can swap any card for 3 sips, no questions asked. 😏"
      };
    }
  },
  hotseat: {
    title: "🔥 Hot Seat",
    needsPlayers: 2,
    build() { return shuffle(DECKS.hotseat).map((t) => ({ t })); },
    render(card, i) {
      const seat = players[Math.floor(i / 5) % players.length].name;
      const q = (i % 5) + 1;
      return {
        kicker: `🔥 ${seat} is in the Hot Seat — question ${q}/5`,
        text: card.t,
        sub: "Answer honestly or drink 2. After 5 questions, the seat moves to the next player."
      };
    }
  },
  kmg: {
    title: "💋 Kiss, Marry, Ghost",
    build() {
      const cards = [];
      for (let k = 0; k < 30; k++) {
        const chooser = players.length ? players[k % players.length].name : null;
        let pool;
        if (players.length >= 4 && Math.random() < 0.35) {
          pool = shuffle(players.map((p) => p.name).filter((n) => n !== chooser));
        } else {
          pool = shuffle(DECKS.celebs);
        }
        cards.push({ names: pool.slice(0, 3) });
      }
      return cards;
    },
    render(card, i) {
      const chooser = players.length ? players[i % players.length].name : "Current player";
      return {
        kicker: `💋 ${chooser} — kiss, marry, ghost:`,
        html: `<div class="wyr-opts">
                 <div class="wyr-opt a">${esc(card.names[0])}</div>
                 <div class="wyr-opt b">${esc(card.names[1])}</div>
                 <div class="wyr-opt a">${esc(card.names[2])}</div>
               </div>`,
        sub: "Assign one each: kiss 💋, marry 💍, ghost 👻 — and defend your choices. Refuse = 3 sips."
      };
    }
  },
  datenight: {
    title: "❤️‍🔥 Date Night",
    build() { return shuffle(DECKS.datenight).map((t) => ({ t })); },
    render(card) {
      return {
        kicker: "❤️‍🔥 Date Night — couples & duos",
        text: card.t,
        sub: "Play in pairs: partners, best friends, or two players who think they know each other."
      };
    }
  },
  tod: {
    title: "🎭 Truth or Dare",
    levels: ["chill", "spicy"],
    build(level) {
      // interleave a chooser card per turn; deck holds level only
      return { level, i: 0 };
    },
    custom: true
  }
};

let G = null; // current generic game state {key, deck, idx, level}

function fillNames(t) {
  let p1 = "Someone", p2 = "someone else";
  if (players.length >= 2) {
    const [a, b] = shuffle(players).slice(0, 2);
    p1 = a.name; p2 = b.name;
  } else if (players.length === 1) {
    p1 = players[0].name;
  }
  return t.replaceAll("{p}", `⟨${p1}⟩`).replaceAll("{p2}", `⟨${p2}⟩`);
}
function promptHTML(text) {
  // ⟨name⟩ markers -> highlighted spans (escape everything else)
  return esc(text).replace(/⟨(.+?)⟩/g, '<span class="pname">$1</span>');
}

function openGame(key) {
  const g = GAMES[key];
  if (g.needsPlayers && players.length < g.needsPlayers) {
    toast(`Add at least ${g.needsPlayers} players first 👥`);
    show("screen-players");
    return;
  }
  $("#gameTitle").textContent = g.title;
  $("#gameMeta").textContent = "";
  show("screen-game");
  if (g.levels) renderLevelPicker(key);
  else startDeck(key, null);
}

function renderLevelPicker(key) {
  const g = GAMES[key];
  const stage = $("#gameStage");
  stage.innerHTML = `<div class="level-picker">
    <p class="hint" style="text-align:center">How brave is the table tonight?</p>
    ${g.levels.map((lv) => `
      <button class="level-btn" data-lv="${lv}">
        <span class="lv-icon">${LEVELS[lv].icon}</span>
        <b>${LEVELS[lv].name}</b>
        <span>${LEVELS[lv].desc}</span>
      </button>`).join("")}
  </div>`;
  $$(".level-btn", stage).forEach((b) => b.addEventListener("click", () => startDeck(key, b.dataset.lv)));
}

function startDeck(key, level) {
  const g = GAMES[key];
  if (key === "tod") return startTod(level);
  G = { key, level, idx: 0, deck: g.build(level) };
  renderCard();
}

function renderCard() {
  const g = GAMES[G.key];
  const stage = $("#gameStage");
  if (G.idx >= G.deck.length) {
    stage.innerHTML = `<div class="play-card">
        <div class="kicker">Deck finished</div>
        <div class="prompt">That's the whole deck! 🏁</div>
        <div class="sub">Legends say the party continues anyway…</div>
      </div>
      <div class="btn-row">
        <button class="btn btn-ghost" data-nav="screen-home">Home</button>
        <button class="btn btn-primary" id="againBtn">Shuffle & go again</button>
      </div>`;
    $("[data-nav]", stage).addEventListener("click", () => show("screen-home"));
    $("#againBtn").addEventListener("click", () => startDeck(G.key, G.level));
    return;
  }
  const card = G.deck[G.idx];
  const v = g.render(card, G.idx);
  $("#gameMeta").textContent = `${G.idx + 1}/${G.deck.length}`;
  stage.innerHTML = `
    <div class="play-card ${v.rule ? "rule-card" : ""}" id="playCard">
      <div class="kicker">${esc(v.kicker)}</div>
      ${v.html ? v.html : `<div class="prompt">${promptHTML(v.text)}</div>`}
      ${v.sub ? `<div class="sub">${esc(v.sub)}</div>` : ""}
    </div>
    <div class="tap-hint">Tap the card for the next one →</div>
    <div class="progress"><i style="width:${((G.idx + 1) / G.deck.length) * 100}%"></i></div>`;
  $("#playCard").addEventListener("click", () => { G.idx++; vibrate(10); renderCard(); });
}

/* ---------- Truth or Dare (custom flow) ---------- */
let TOD = null;
function startTod(level) {
  TOD = {
    level,
    turn: 0,
    truth: shuffle(DECKS.truth[level]),
    dare: shuffle(DECKS.dare[level]),
    ti: 0, di: 0
  };
  renderTodChoice();
}
function todPlayer() {
  return players.length ? players[TOD.turn % players.length].name : "Player " + ((TOD.turn % 4) + 1);
}
function renderTodChoice() {
  const stage = $("#gameStage");
  $("#gameMeta").textContent = LEVELS[TOD.level].icon;
  stage.innerHTML = `
    <div class="play-card">
      <div class="kicker">Round ${TOD.turn + 1}</div>
      <div class="prompt"><span class="pname">${esc(todPlayer())}</span>, your turn.\nTruth or dare?</div>
      <div class="sub">Chicken out after choosing = 4 sips 🐔</div>
    </div>
    <div class="btn-row">
      <button class="btn btn-ghost" id="todTruth">🗣️ Truth</button>
      <button class="btn btn-primary" id="todDare">😈 Dare</button>
    </div>`;
  $("#todTruth").addEventListener("click", () => renderTodCard("truth"));
  $("#todDare").addEventListener("click", () => renderTodCard("dare"));
}
function renderTodCard(kind) {
  const stage = $("#gameStage");
  const deck = TOD[kind];
  const i = kind === "truth" ? TOD.ti++ : TOD.di++;
  const text = deck[i % deck.length];
  stage.innerHTML = `
    <div class="play-card">
      <div class="kicker">${kind === "truth" ? "🗣️ Truth" : "😈 Dare"} — ${esc(todPlayer())}</div>
      <div class="prompt">${esc(text)}</div>
      <div class="sub">Refuse? That'll be 4 sips. The group is your judge.</div>
    </div>
    <div class="btn-row">
      <button class="btn btn-primary btn-block" id="todNext">Done — next player →</button>
    </div>`;
  $("#todNext").addEventListener("click", () => { TOD.turn++; vibrate(10); renderTodChoice(); });
}

/* ============================================================
   KING'S CUP
   ============================================================ */
let KC = null;
function startKings() {
  const suits = [["♠", 0], ["♥", 1], ["♦", 1], ["♣", 0]]; // 1 = red
  const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const deck = [];
  suits.forEach(([s, red]) => ranks.forEach((r) => deck.push({ r, s, red })));
  KC = { deck: shuffle(deck), kings: 0 };
  $("#kingsCount").textContent = "0";
  $("#cardsLeft").textContent = "52";
  $("#kingsCardArea").innerHTML = `<div class="playing-card back">🍺</div>`;
  $("#kingsRule").innerHTML = `<p>Put a big cup in the middle of the table — that's the King's Cup. Tap the deck to draw. Whoever draws does what the card says. The 4th King drinks the cup. 💀</p>`;
  $("#drawBtn").textContent = "Draw a card";
  show("screen-kings");
}
$("#drawBtn").addEventListener("click", () => {
  if (!KC || !KC.deck.length) { startKings(); return; }
  const c = KC.deck.pop();
  vibrate(20);
  $("#cardsLeft").textContent = KC.deck.length;
  $("#kingsCardArea").innerHTML = `
    <div class="playing-card ${c.red ? "red" : ""}">
      <div class="corner tl">${c.r}<br>${c.s}</div>
      <div class="big">${c.s}</div>
      <div class="corner br">${c.r}<br>${c.s}</div>
    </div>`;
  const rule = KINGS_RULES[c.r];
  let extra = "";
  if (c.r === "K") {
    KC.kings++;
    $("#kingsCount").textContent = KC.kings;
    extra = KC.kings === 4
      ? `<div class="kings-alert">☠️ FOURTH KING — DRINK THE KING'S CUP! ☠️</div>`
      : `<div class="kings-alert" style="animation:none">👑 King ${KC.kings} of 4 — pour into the cup!</div>`;
  }
  $("#kingsRule").innerHTML = `<h3>${c.r}${c.s} — ${rule.name}</h3><p>${rule.rule}</p>${extra}`;
  if (!KC.deck.length) {
    $("#drawBtn").textContent = "Deck done — play again 🔄";
    KC = null;
  }
});

/* ============================================================
   WHEEL OF FATE
   ============================================================ */
const WHEEL_COLORS = { bad: "#ff4d8d", good: "#34d399", safe: "#6ee7ff", chaos: "#a78bfa" };
let wheelAngle = 0, wheelSpinning = false, wheelTurnIdx = 0;

function drawWheel() {
  const cv = $("#wheelCanvas"), ctx = cv.getContext("2d");
  const n = DECKS.wheel.length, cx = 300, cy = 300, R = 296;
  ctx.clearRect(0, 0, 600, 600);
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, a0, a1);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[DECKS.wheel[i].type] || "#888";
    ctx.globalAlpha = i % 2 ? 0.92 : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(10,7,20,.7)";
    ctx.lineWidth = 3;
    ctx.stroke();
    // label
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((a0 + a1) / 2);
    ctx.textAlign = "right";
    ctx.fillStyle = "#14061f";
    ctx.font = "800 21px system-ui,sans-serif";
    const words = DECKS.wheel[i].label.split(" ");
    const mid = Math.ceil(words.length / 2);
    if (words.length > 2) {
      ctx.fillText(words.slice(0, mid).join(" "), R - 16, -4);
      ctx.fillText(words.slice(mid).join(" "), R - 16, 20);
    } else {
      ctx.fillText(DECKS.wheel[i].label, R - 16, 8);
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fillStyle = "#14061f";
  ctx.fill();
  ctx.font = "34px system-ui";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🍻", cx, cy + 2);
}

function wheelTurnLabel() {
  if (!players.length) { $("#wheelTurn").textContent = ""; return; }
  $("#wheelTurn").textContent = "🎯 " + players[wheelTurnIdx % players.length].name;
}

$("#spinBtn").addEventListener("click", () => {
  if (wheelSpinning) return;
  wheelSpinning = true;
  const n = DECKS.wheel.length;
  const target = rand(n);
  // pointer is at top; segment i center angle from top = (i+0.5)/n*360
  const segCenter = ((target + 0.5) / n) * 360;
  const spins = 5 + rand(3);
  wheelAngle = wheelAngle - (wheelAngle % 360) + spins * 360 + (360 - segCenter);
  $("#wheelCanvas").style.transform = `rotate(${wheelAngle}deg)`;
  $("#wheelResult").textContent = "Spinning… 🥁";
  vibrate([20, 60, 20]);
  setTimeout(() => {
    const seg = DECKS.wheel[target];
    const who = players.length ? players[wheelTurnIdx % players.length].name + ": " : "";
    $("#wheelResult").textContent = `${who}${seg.label}`;
    wheelSpinning = false;
    wheelTurnIdx++;
    wheelTurnLabel();
    vibrate(80);
  }, 4300);
});

/* ============================================================
   SPIN THE BOTTLE
   ============================================================ */
let bottleAngle = 0, bottleSpinning = false;
function layoutBottle() {
  const circle = $("#bottleCircle");
  $$(".b-player", circle).forEach((e) => e.remove());
  const n = players.length;
  players.forEach((p, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const el = document.createElement("div");
    el.className = "b-player";
    el.dataset.i = i;
    el.style.left = 50 + 44 * Math.cos(a) + "%";
    el.style.top = 50 + 44 * Math.sin(a) + "%";
    el.innerHTML = `<span class="b-face">${p.emoji}</span>${esc(p.name)}`;
    circle.appendChild(el);
  });
}
$("#bottleBtn").addEventListener("click", () => {
  if (bottleSpinning || players.length < 2) {
    if (players.length < 2) { toast("Add at least 2 players 👥"); show("screen-players"); }
    return;
  }
  bottleSpinning = true;
  $$(".b-player").forEach((e) => e.classList.remove("chosen"));
  const n = players.length;
  const target = rand(n);
  // players placed starting at top (-90°); bottle neck 🍾 points up at 0 rotation
  const targetDeg = (target / n) * 360;
  bottleAngle = bottleAngle - (bottleAngle % 360) + (4 + rand(3)) * 360 + targetDeg;
  $("#bottle").style.transform = `translate(-50%,-50%) rotate(${bottleAngle}deg)`;
  $("#bottleResult").textContent = "Round and round it goes… 🌀";
  setTimeout(() => {
    bottleSpinning = false;
    const chosen = players[target];
    $(`.b-player[data-i="${target}"]`)?.classList.add("chosen");
    $("#bottleResult").textContent = `🎯 ${chosen.name}! Truth, dare or 3 sips?`;
    vibrate(80);
  }, 3900);
});

/* ============================================================
   WORD BOMB
   ============================================================ */
let bombTimer = null, bombTick = null, bombAudio = null;
function beep(freq, dur) {
  try {
    bombAudio = bombAudio || new (window.AudioContext || window.webkitAudioContext)();
    const o = bombAudio.createOscillator(), g = bombAudio.createGain();
    o.frequency.value = freq;
    o.type = "square";
    g.gain.value = 0.06;
    o.connect(g).connect(bombAudio.destination);
    o.start();
    o.stop(bombAudio.currentTime + dur);
  } catch (e) {}
}
function stopBomb() {
  clearTimeout(bombTimer); clearInterval(bombTick);
  bombTimer = bombTick = null;
  const b = $("#bombEmoji");
  if (b) { b.classList.remove("ticking"); }
}
$("#bombBtn").addEventListener("click", () => {
  if (bombTimer) { // defuse / restart
    stopBomb();
    $("#bombBtn").textContent = "START THE BOMB";
    $("#bombCat").textContent = "Ready?";
    $("#bombEmoji").textContent = "💣";
    return;
  }
  const cat = pick(DECKS.categories);
  $("#bombCat").textContent = cat;
  $("#bombEmoji").textContent = "💣";
  $("#bombEmoji").classList.add("ticking");
  $("#bombBtn").textContent = "STOP (coward's exit)";
  const fuse = 20000 + rand(30000); // 20–50 s
  let elapsed = 0;
  bombTick = setInterval(() => {
    elapsed += 500;
    const urgency = elapsed / fuse;
    if (Math.random() < 0.3 + urgency * 0.7) beep(urgency > 0.7 ? 1400 : 900, 0.08);
  }, 500);
  bombTimer = setTimeout(() => {
    stopBomb();
    beep(200, 0.6);
    vibrate([100, 50, 100, 50, 300]);
    $("#bombEmoji").textContent = "💥";
    $("#bombCat").innerHTML = `<span class="bomb-boom">BOOM! Holder drinks 3! 🍺</span>`;
    $("#bombBtn").textContent = "NEW ROUND 💣";
  }, fuse);
});

/* ============================================================
   HIGHER OR LOWER
   ============================================================ */
let HL = null;
function startHL() {
  HL = { deck: [], streak: 0, turn: 0, current: null };
  refillHL();
  HL.current = HL.deck.pop();
  renderHL("");
  show("screen-hl");
}
function refillHL() {
  const suits = [["♠", 0], ["♥", 1], ["♦", 1], ["♣", 0]];
  for (let v = 2; v <= 14; v++) suits.forEach(([s, red]) => HL.deck.push({ v, s, red }));
  HL.deck = shuffle(HL.deck);
}
function hlLabel(v) { return { 11: "J", 12: "Q", 13: "K", 14: "A" }[v] || String(v); }
function renderHL(verdict) {
  const c = HL.current;
  $("#hlCardArea").innerHTML = `
    <div class="playing-card ${c.red ? "red" : ""}">
      <div class="corner tl">${hlLabel(c.v)}<br>${c.s}</div>
      <div class="big">${c.s}</div>
      <div class="corner br">${hlLabel(c.v)}<br>${c.s}</div>
    </div>`;
  $("#hlStreak").textContent = HL.streak;
  $("#hlVerdict").innerHTML = verdict;
  $("#hlTurn").textContent = players.length ? "🎯 " + players[HL.turn % players.length].name : "";
}
function hlGuess(higher) {
  if (!HL) return;
  if (HL.deck.length < 2) refillHL();
  const next = HL.deck.pop();
  const prev = HL.current;
  HL.current = next;
  let verdict;
  if (next.v === prev.v) {
    verdict = `<span style="color:var(--gold)">😲 SAME CARD — everyone drinks 1!</span>`;
  } else if ((next.v > prev.v) === higher) {
    HL.streak++;
    if (HL.streak >= 3) {
      verdict = `<span style="color:var(--green)">🏆 3 in a row! Give out 3 sips & pass the phone →</span>`;
      HL.streak = 0;
      HL.turn++;
    } else {
      verdict = `<span style="color:var(--green)">✅ Correct! Keep going…</span>`;
    }
  } else {
    verdict = `<span style="color:var(--red)">❌ Wrong — drink ${Math.min(3, HL.streak + 1)} & pass the phone →</span>`;
    HL.streak = 0;
    HL.turn++;
  }
  vibrate(15);
  renderHL(verdict);
}
$("#hlHigher").addEventListener("click", () => hlGuess(true));
$("#hlLower").addEventListener("click", () => hlGuess(false));

/* ============================================================
   CLASSICS RULEBOOK
   ============================================================ */
function renderClassics() {
  const list = $("#classicsList");
  list.innerHTML = "";
  CLASSICS.forEach((c) => {
    const el = document.createElement("div");
    el.className = "classic-item";
    el.innerHTML = `<span class="c-icon">${c.icon}</span>
      <div><h3>${esc(c.name)}</h3><p>👥 ${esc(c.players)} · 🛠️ ${esc(c.gear)}</p></div>`;
    el.addEventListener("click", () => {
      $("#classicModalBody").innerHTML = `
        <h2>${c.icon} ${esc(c.name)}</h2>
        <p><b>Players:</b> ${esc(c.players)}<br/><b>You need:</b> ${esc(c.gear)}</p>
        <p>${esc(c.rules)}</p>
        <button class="btn btn-primary btn-block" data-close>Let's play</button>`;
      $("#classicModal [data-close]").addEventListener("click", () => $("#classicModal").classList.remove("open"));
      $("#classicModal").classList.add("open");
    });
    list.appendChild(el);
  });
}

/* ---------------- game tiles routing ---------------- */
$$(".game-tile").forEach((tile) => {
  tile.addEventListener("click", () => {
    const key = tile.dataset.game;
    vibrate(12);
    switch (key) {
      case "kings": startKings(); break;
      case "wheel": drawWheel(); wheelTurnLabel(); show("screen-wheel"); break;
      case "bottle":
        if (players.length < 2) { toast("Add at least 2 players 👥"); show("screen-players"); return; }
        layoutBottle(); $("#bottleResult").textContent = "Who will it be…?"; show("screen-bottle");
        break;
      case "bomb": show("screen-bomb"); break;
      case "hl": startHL(); break;
      case "classics": renderClassics(); show("screen-classics"); break;
      default: openGame(key);
    }
  });
});

/* ---------------- init ---------------- */
renderPlayers();
renderPartyPill();

/* ---------------- PWA ---------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
