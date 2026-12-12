# Auction Arena

A real-time, IPL-style cricket player auction. Run it from a laptop or TV, and team owners bid from their phones. It needs no database and no accounts: open a room, share the link and start bidding.

Every new room comes loaded with **all 809 players who have played in the IPL, from the first season in 2008 to IPL 2026**, each with their career stats, role, nationality, previous team, base price and auction set.

Built with Node.js, Express and Socket.IO. The front end is plain HTML, CSS and JavaScript with a neon, glass-panel design, and it can be installed as an app (PWA).

## Auction types

| Type | How it works |
| --- | --- |
| **English** | The IPL classic. Bids rise in steps and the timer resets after each bid. Owners can jump-bid or set an auto-bid limit. |
| **Dutch** | The price starts high (base × multiplier) and drops every few seconds. The first team to press BUY gets the player at that price. |
| **Sealed bid** | Every team submits one secret bid. The highest bid wins and pays what it bid. |
| **Vickrey** | Secret bids again, but the winner pays the second-highest bid (or the base price if only one team bid). |

You can set a default type and change it for any player during the auction.

## Features

**IPL rules**
- Purse, minimum and maximum squad size, overseas limit and minimum/maximum per role
- A bid-step table (for example +5 L up to 1 Cr, then +10 L, +20 L, +25 L) and a list of base price slabs
- **Max you can bid**: each team keeps enough money to fill its minimum squad and role needs, and the app enforces it
- **Right to Match (RTM)** with the IPL 2025 final raise: the winner gets one last raise before the old team decides to match
- **Retentions** with per-team limits (total, capped and uncapped), fixed price slabs, and an option to make each retention use up an RTM card
- **Accelerated round**: at any point between players, the auctioneer opens nominations; each team picks (from a searchable list) which of the players still waiting or unsold are auctioned next, and the rest become unsold
- **Fill-up round**: once the main auction ends, teams still below the minimum squad can buy unsold players (prices can be cut)
- Re-auction unsold players at full, 75% or 50% of base

**For the auctioneer**
- A private auctioneer link, so control works from any device
- Team PINs and co-owners: several people can share one team, and the host can reset a PIN or release a team
- Pause and resume, close now, mark unsold, skip, restart a lot, undo the last bid, undo a sale
- Edit, add or withdraw players mid-auction, and choose who comes next
- Bid on behalf of any team (keys 1–9 and 0)
- Team timeouts (default one 60-second timeout per team)
- A trade window after the auction, with veto
- Keyboard shortcuts (press `?` in the room)
- A private room password for viewers

**For team owners**
- One big BID button, plus jump bids and auto-bid
- A wishlist with your own maximum price and an alert when a player comes up
- Full bid history for every player
- A squad check (missing roles, overseas count, squad size)
- A shareable squad card image

**Screens and effects**
- TV / projector mode (`?tv=1`) with a large timer ring and a purse strip for every team
- A voice announcer ("Going once… going twice… sold!"), sound effects and phone vibration
- Confetti and a SOLD stamp for each sale
- Light and dark themes, a print view for squads, and install-as-app support

**Data and safety**
- No database: rooms live in server memory, and each room that changed is saved to `data/rooms/<CODE>.json` every few seconds
- Built for big player lists: the full player list is sent once (and again only if it changes), live updates carry only what changed, and messages are compressed
- **Auto-backup in the host's browser**: if the server restarts, the host opens the room link and restores everything with one click, keeping the same room code and links
- Export results (CSV), the full bid log (CSV) and a JSON backup that can be restored in the lobby
- PINs and passwords are stored hashed; actions, chat, room creation and PIN attempts are rate-limited

## Run locally

```bash
npm install
```

```bash
npm start
```

Open http://localhost:3000. To try it alone, use one normal window as the auctioneer and a private window or your phone (on the same Wi-Fi, at `http://<your-computer-ip>:3000`) as a team owner.

## Running an auction

1. **Host an auction** creates a room. You become the auctioneer.
2. In the lobby, set the rules, edit the team list and paste or upload your player CSV. Then press **Save setup**.
3. Add retentions if you use them.
4. Share the invite link. Each owner picks a team and sets a PIN; co-owners join the same team with that PIN. You can also set PINs yourself and send each owner a private team link (**Private links**).
5. Open the TV screen on a projector if you have one, then press **Start auction**.
6. With 800 players the full queue would take hours. After the marquee and early sets, press **📝 Accelerated round** in the auctioneer panel so teams choose who comes up next.
7. When it ends, use the Summary tab for squad checks, the fill-up round, exports and the trade window.

## Player CSV

The first row must be a header. Column names are matched loosely:

```csv
name,role,country,base,set,prevTeam,capped,photo,credit,Span,Matches,Runs,HS,Avg,SR,Wkts,Econ,Best,Bats,Bowls
Virat Kohli,Batter,India,200,Marquee 1,BLR,yes,/players/virat-kohli.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",2008–2026,282,9336,113*,40.4,134.8,4,8.80,2/25,RHB,RM
Jasprit Bumrah,Bowler,India,200,Bowlers 1,MUM,yes,/players/jasprit-bumrah.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",2013–2026,158,75,16*,9.4,87.2,187,7.34,5/10,RHB,RF
```

- `base` is in lakhs (100 L = ₹1 Cr)
- `role` is Batter, Wicketkeeper, All-rounder or Bowler (short forms like WK and AR work too)
- `prevTeam` is the team's short code and is used for RTM
- `photo` is optional: an image web address (`https://…`), or an image you put in `public/players/`, written as `/players/name.jpg`
- `credit` is optional text shown under the photo, such as the photographer and licence
- Any other columns (up to 12) appear as stats on the player card
- Players are auctioned in the order of the rows (the **Shuffle** setting mixes players inside each set)

Team lines use the form `Name, CODE, #colour`.

## The built-in player pool

Every new room starts with **every player who has played in the IPL from 2008 to 2026: 809 players** (IPL began in 2008). Edit or replace the list in the lobby before the auction starts.

- **Stats**: Span (first and last IPL season), Matches, Runs, HS, Avg, SR, Wkts, Econ and Best are IPL career figures up to the end of IPL 2026. They were calculated from [Cricsheet](https://cricsheet.org) ball-by-ball data (ODC-By licence); super overs are not counted. Bats and Bowls give the batting hand and bowling style (RHB/LHB, RF = right-arm fast, RFM, RMF, RM, OB = off-break, LB = leg-break, SLA = slow left-arm, LWS = left-arm wrist spin, LF, LFM, LMF, LM).
- **Country and capped status** are as they were during the player's IPL career: their international team (from Cricsheet's international matches), otherwise their nationality on Wikidata. 497 players are capped and 357 are overseas.
- **Roles** come from each player's Wikipedia infobox, with a few checked by hand, and from the ball-by-ball data where there is no infobox.
- **Previous team** is the franchise they last played for (used for RTM). Players whose last team no longer exists (such as Deccan Chargers or Pune Warriors) have none.
- **Base price and sets**: players are ranked by an all-time IPL impact score (runs weighted by strike rate, wickets weighted by economy, stumpings and matches). The top 80 start at ₹2 Cr, then ₹1.5 Cr, ₹1.25 Cr, ₹1 Cr, ₹75 L, ₹50 L, ₹40 L and ₹30 L. They are auctioned like an IPL mega auction: two marquee sets of 6, then rounds of capped batters, all-rounders, wicketkeepers and bowlers, each followed by the uncapped sets.
- **Photos**: 343 players have one. 42 are stored in `public/players/`, and the other 301 load from Wikimedia Commons. Each player card credits the photographer and licence, and [PHOTO-CREDITS.md](PHOTO-CREDITS.md) lists every source. Players with no suitable free photo show their initials.

## Keyboard shortcuts (auctioneer)

| Key | Action |
| --- | --- |
| Space | Pause / resume |
| S | Close now (sell to the highest bid) |
| U | Mark unsold |
| Z | Undo last bid |
| K | Skip player |
| R | Restart lot |
| B | Undo result |
| N | Next player |
| 1–9, 0 | Bid for team 1–10 |
| T | Open TV screen |
| ? | Show shortcuts |

## Deploy on Render

This app must run as a **Web Service**, not a Static Site, because it uses a live server (Socket.IO).

1. In the Render dashboard choose **New → Web Service** and connect this repository. You can also choose **New → Blueprint**, which reads `render.yaml`.
2. Use these settings: runtime **Node**, build command `npm install`, start command `npm start`, instance type **Free**.
3. If an older **Static Site** for this repository exists, delete it.

On the free plan:
- The service sleeps after about 15 minutes without visitors, so the first visit afterwards takes 30–60 seconds. Open the site a minute before the auction starts.
- Memory and the `data/` folder are wiped on every restart or redeploy. The host's browser keeps an automatic backup, so open the room link from the host's device and choose **Restore**. You can also download a JSON backup from the Summary tab.

## Project structure

```
server.js          Express + Socket.IO server, rooms, persistence, rate limits
lib/util.js        defaults, settings validation, CSV parsing, hashing
lib/engine.js      auction rules and the lot state machine (all auction types, RTM, timers)
lib/actions.js     team owner and public actions
lib/host.js        auctioneer actions, backups and restore
lib/view.js        what each connected person is allowed to see
sample.js          sample teams and the built-in player pool (every IPL player, 2008–2026)
public/            the web app (index.html, css/, js/, icons, service worker)
public/players/    sample player photos (credits in PHOTO-CREDITS.md)
```
