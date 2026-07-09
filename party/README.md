# 🍻 Blyp Party — Drinking Games App

A free, installable, offline-capable web app (PWA) with **11 drinking games** in one place.
Live at `/party/` on the site — no install, no account, no paywall.

## Games

| Game | Style |
|---|---|
| 🎉 Party Mode | Picolo-style prompts personalized with your friends' names, 3 intensity levels (Chill / Spicy / Chaos) + surprise rule cards |
| 👑 King's Cup | Full 52-card virtual deck with the classic rules, King tracking, and the dreaded 4th King |
| 🙊 Never Have I Ever | 3 intensity levels, 75 prompts |
| 👉 Most Likely To | Point-on-3 voting |
| 🎭 Truth or Dare | Chill & Spicy decks, chicken-out penalty |
| 🤫 Paranoia | Whisper questions, drink to hear them |
| ⚖️ Would You Rather | Minority drinks |
| 🎡 Wheel of Fate | Animated fortune wheel with 12 fates |
| 🍾 Spin the Bottle | Your actual players around the bottle |
| 💣 Word Bomb | Category + hidden fuse timer with real ticking (WebAudio) — pass the phone! |
| 🃏 Higher or Lower | Guess wrong = drink, 3 right = give out |
| 📖 Classics Rulebook | Beer Pong, Flip Cup, Rage Cage, Ride the Bus, Quarters, Power Hour, Buffalo, Cheers to the Governor, Medusa, Thumper |

### 🌶️ Spice Zone (grown-ups only)

| Game | Style |
|---|---|
| 🔞 After Dark | Flirty dares & bold questions with your friends' names — consent-first, every card swappable for sips |
| 🔥 Hot Seat | Each player takes 5 rapid-fire spicy questions, then the seat rotates |
| 💋 Kiss, Marry, Ghost | Celebrity trios — and with 4+ players, sometimes your friends |
| ❤️‍🔥 Date Night | Couples & duos quiz: answer together, mismatch = drink |

## Features

- **Add friends locally** — players live on the phone, get emoji avatars, and are remembered
  for quick re-add at the next party. Prompts use their real names.
- **Invite friends** — share an invite link (native share sheet / WhatsApp / copy). Opening
  the link loads the whole party onto the friend's phone, ready to play.
- **Sip tracker** — a light per-player tally with automatic "drink water" nudges.
- **PWA** — installable to the home screen, fully playable offline (service worker cache).
- **Safety first** — age gate, skip-any-card house rule, hydration tips, no dark patterns.

## Stack

Zero dependencies. Plain HTML/CSS/JS, ~500 hand-written prompts in `data.js`.
Everything is static — host it anywhere (GitHub Pages works out of the box).

🍺 Please drink responsibly. The game is the fun part — it works just as well with water.
