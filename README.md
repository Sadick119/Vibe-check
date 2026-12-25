# Vibe Check

A warm, indie, real-time two-player social question game for mobile web (iOS & Android friendly) — **zero sign-up required**.

## Features
- **Two Play Modes**
  - **Multiplayer** (across devices): Shareable invite link (`/?room=ABCD`), copy/share buttons, 4-character fallback code, live SSE sync, secret answers until both lock in, host-gated `Next Question`, and **live in-game Chat** with quick emojis & swipe-right to reply.
  - **Offline** (same room, one phone): Side-by-side player names, private **Pass to Player 2** handoff screen between turns, and a speaker toggle for Notes & Chat.
- **Four Dynamic Moods** (202 unique curated questions total)
  - **Chill** (Soft sky blue) — 52 calm & friendly prompts
  - **Party** (Butter yellow) — 50 fun & chaotic prompts
  - **Spicy** (Coral orange) — 50 bold & flirty prompts
  - **Extreme 18+** (Deep burgundy) — 50 unfiltered mature prompts with an explicit 18+ confirmation gate for both players
- **Round Controls**
  - Choose **10**, **30**, **60**, or **No Limit** questions (with **End & See Results** anytime during No Limit)
  - **Secret Host Questions** (up to 7 custom prompts blended secretly into **Spicy** & **Extreme** rounds)
  - **Immunity Button** (2 passes per player per game)

## Host & Share a Live Link (Recommended: Free Render.com)
> **Note:** GitHub Pages only hosts static files (so **Offline** mode works there, not **Multiplayer**). For **both Multiplayer + Offline** with live invite links, deploy this repo directly from GitHub to a free Node.js host like **Render**:

1. Push this `vibe-check` folder to a new GitHub repo (e.g., `https://github.com/<you>/vibe-check`).
2. Go to [render.com](https://render.com) → **New** → **Web Service** (or **Blueprint**) → connect your `vibe-check` GitHub repo.
3. Render automatically picks up `render.yaml` (`node server.js`, free tier, Node 20).
4. Click **Deploy** — you'll get a public shareable link like `https://vibe-check-xxxx.onrender.com` that works on any phone for both **Multiplayer** and **Offline**!

*(Alternatives that also work zero-config: [Railway](https://railway.app), [Fly.io](https://fly.io), or [Glitch](https://glitch.com).)*

## Run Locally
Requires Node.js 18+ (zero external npm dependencies):

```bash
node server.js
```

Open `http://localhost:3000`.
