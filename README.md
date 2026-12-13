# Auction Arena

A real-time, IPL-style cricket player auction. Run it from a laptop or TV, and team owners bid from their phones. It needs no database and no accounts: open a room, share the link and start bidding. Teams nobody owns can be run by the computer, so a few friends can hold a full 10-team auction.

Every new room comes loaded with **all 809 players who have played in the IPL, from the first season in 2008 to IPL 2026**, each with their career stats, recent form, role, nationality, previous team, base price and auction set. One click swaps in a ready-made list such as the current era or the all-time top 250.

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
- **Accelerated round**: each team picks (from a searchable list) which of the players still waiting or unsold are auctioned next, and the rest become unsold. As in the IPL, it opens **automatically after set 26** (about 180 players into the auction); the auctioneer can also open it at any point between players, or turn the automatic round off
- **Fill-up round**: once the main auction ends, teams still below the minimum squad can buy unsold players (prices can be cut)
- Re-auction unsold players at full, 75% or 50% of base

**Computer teams**
- The auctioneer can hand any team without an owner, or all of them, to the computer
- A computer team values each player from their stats, what its squad still needs (roles, overseas slots, minimum squad size) and the money it has left. A little randomness means two computer teams never value a player exactly the same
- It plays every auction type: it raises in English auctions (with the occasional jump bid), buys in Dutch auctions, and places secret bids. It also uses RTM cards and the final raise, nominates in accelerated rounds and answers trade offers
- It waits a second or two like a person, so people in the room can still outbid it. Anyone can take over a computer team by claiming it

**Ratings and stats**
- **Player ratings**: a batting and a bowling score out of 100 from IPL career stats: runs per match adjusted for strike rate, and wickets per match adjusted for economy. Players with only a few matches lean towards the average for their role
- **Squad ratings**: each squad's rating comes from its best XI (at most 4 overseas players, a wicketkeeper and up to 5 bowling options): 46% batting (top 6 batters), 46% bowling (top 5 bowlers) and 8% bench. The Summary tab ranks every team, each team has a **Best XI** view, and the final screen shows a podium
- **Recent form**: figures from IPL 2024–2026 next to the career stats, plus each player's all-time rank and rank over those seasons
- **Similar players still to come**: each player card lists up to three players of the same role and a similar rating who are still in the queue, and **Compare** puts them side by side
- Sort the Players tab by rating, all-time rank or recent form

**For the auctioneer**
- **Ready-made player lists**: Current era, All-time top 250, Retired legends or Everyone, each with an optional minimum number of matches
- **✨ Suggested retentions**: each team's best players from its previous squad, ranked by rating, recent form and stature, with the retention prices worked out live as you tick and untick
- A private auctioneer link, so control works from any device
- Team PINs and co-owners: several people can share one team, and the host can reset a PIN or release a team
- Pause and resume, close now, mark unsold, skip, restart a lot, undo the last bid, undo a sale
- Edit, add or withdraw players mid-auction, choose who comes next, and upload a player's photo from your phone or computer
- Bid on behalf of any team (keys 1–9 and 0)
- Team timeouts (default one 60-second timeout per team)
- A trade window after the auction, with veto
- Keyboard shortcuts (press `?` in the room)
- A private room password for viewers

**For team owners**
- Pick a team at any time, even after the auction has started: claim a free team with a new PIN, or join a taken one (🔒) with its PIN. A late friend, or an owner whose phone has forgotten them, uses **Join a team** on the live screen or the Teams tab
- **Leave team** to give up a team on that device; its PIN still works for co-owners
- One big BID button, plus jump bids and auto-bid
- A wishlist with your own maximum price and an alert when a player comes up
- Full bid history for every player
- A squad check (missing roles, overseas count, squad size) and your squad's rating
- A shareable squad card image

**Screens and effects**
- TV / projector mode (`?tv=1`) with a large timer ring and a purse strip for every team
- A voice announcer that introduces each player with their stats ("Next up: Ravindra Jadeja, All-rounder. 267 matches, 3,526 IPL runs at a strike rate of 130.6, and 180 wickets at an economy of 7.71…") and calls "Going once… going twice… sold!", plus sound effects and phone vibration
- Players without a photo get a silhouette in their last team's colours, and every avatar carries a role badge
- Confetti and a SOLD stamp for each sale
- Light and dark themes, a print view for squads, and install-as-app support

**Data and safety**
- No database: rooms live in server memory, and each room that changed is saved to `data/rooms/<CODE>.json` every few seconds
- Built for big player lists: the full player list is sent once (and again only if it changes), live updates carry only what changed, and messages are compressed
- **Auto-backup in the host's browser**: if the server restarts, the host opens the room link and restores everything with one click, keeping the same room code and links
- Export results (CSV), the full bid log (CSV) and a JSON backup that can be restored in the lobby
- Uploaded photos are resized in the browser (up to 320 px), kept in the room (up to 80 per room) and included in JSON backups. The automatic browser backup includes them only while they total under 1 MB
- PINs and passwords are stored hashed; actions, chat, room creation and PIN attempts are rate-limited

## Run locally

```bash
npm install
```

```bash
npm start
```

Open http://localhost:3000. To try it alone, open the room link in a second tab. While the auctioneer view is open in another tab of the same browser, a new tab joins as a separate person, so you can claim a team there (a notice at the top lets that tab switch back to the auctioneer view). You can also use your phone (on the same Wi-Fi, at `http://<your-computer-ip>:3000`), and let the computer run the other teams.

Two optional environment variables: `PORT` (default 3000) and `DATA_DIR`, the folder where rooms are saved (default `./data`).

## Tests

```bash
npm test
```

The unit tests cover CSV parsing, the built-in pool and ready-made lists, player and squad ratings, the best XI and the automatic accelerated round. The integration tests start the server on a free port with a temporary data folder and play through it with real Socket.IO clients: loading lists, retentions, computer teams bidding and being taken over, the automatic accelerated round, photo uploads with backup and restore, and auctioneer-only permissions. GitHub Actions runs them on every push and pull request (`.github/workflows/test.yml`).

## Running an auction

1. **Host an auction** creates a room. You become the auctioneer.
2. In the lobby, set the rules and edit the team list. Pick a ready-made player list and press **Load list**, or paste or upload your own player CSV. Then press **Save setup**.
3. Add retentions if you use them: press **✨ Suggest** for each team's likely retentions, or add them one by one.
4. Share the invite link. Each owner picks a team and sets a PIN; co-owners join the same team with that PIN. You can also set PINs yourself and send each owner a private team link (**Private links**). Press **🤖 Computer runs every team without an owner** to fill the rest of the room. People can still join a team after you start. If you play too, open the invite link in a new tab or on your phone and claim your team there.
5. Open the TV screen on a projector if you have one, then press **Start auction**.
6. With hundreds of players the full queue would take hours. After set 26 the accelerated round opens by itself (change this with **Accelerated round after set**, or set it to 0 and press **📝 Accelerated round** in the auctioneer panel whenever you like). Close nominations when every team is ready.
7. When it ends, use the Summary tab for squad ratings, squad checks, the fill-up round, exports and the trade window.

## Player CSV

The first row must be a header. Column names are matched loosely:

```csv
name,role,country,base,set,prevTeam,capped,photo,credit,rank,formRank,form,Span,Matches,Runs,HS,Avg,SR,Wkts,Econ,Best,Bats,Bowls
Virat Kohli,Batter,India,200,Marquee 1,BLR,yes,/players/virat-kohli.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",1,2,"2024–2026: 46 matches · 2,073 runs at SR 154.7",2008–2026,282,9336,113*,40.4,134.8,4,8.80,2/25,RHB,RM
Jasprit Bumrah,Bowler,India,200,Bowlers 1,MUM,yes,/players/jasprit-bumrah.jpg,"Prime Minister's Office, GODL-India, via Wikimedia Commons",18,25,2024–2026: 38 matches · 42 wkts at econ 7.17,2013–2026,158,75,16*,9.4,87.2,187,7.34,5/10,RHB,RF
```

- `base` is in lakhs (100 L = ₹1 Cr)
- `role` is Batter, Wicketkeeper, All-rounder or Bowler (short forms like WK and AR work too)
- `prevTeam` is the team's short code and is used for RTM, retention suggestions and avatar colours
- `photo` is optional: an image web address (`https://…`), or an image you put in `public/players/`, written as `/players/name.jpg`. The auctioneer can also upload one in the player editor
- `credit` is optional text shown under the photo, such as the photographer and licence
- `rank`, `formRank` and `form` are optional: the player's all-time rank, their rank in recent seasons, and one line of recent form for the player card
- Any other columns (up to 12) appear as stats on the player card. Matches, Runs, Avg, SR, Wkts and Econ also feed the player ratings, which the computer teams use
- Players are auctioned in the order of the rows (the **Shuffle** setting mixes players inside each set)

Team lines use the form `Name, CODE, #colour`.

## The built-in player pool

Every new room starts with **every player who has played in the IPL from 2008 to 2026: 809 players** (IPL began in 2008). Load a ready-made list or edit the list in the lobby before the auction starts.

- **Stats**: Span (first and last IPL season), Matches, Runs, HS, Avg, SR, Wkts, Econ and Best are IPL career figures up to the end of IPL 2026. They were calculated from [Cricsheet](https://cricsheet.org) ball-by-ball data (ODC-By licence); super overs are not counted. Bats and Bowls give the batting hand and bowling style (RHB/LHB, RF = right-arm fast, RFM, RMF, RM, OB = off-break, LB = leg-break, SLA = slow left-arm, LWS = left-arm wrist spin, LF, LFM, LMF, LM).
- **Recent form**: 312 players played in IPL 2024–2026. Their figures for those seasons appear as recent form, and they are ranked by the same impact score over those seasons (`formRank`).
- **Country and capped status** are as they were during the player's IPL career: their international team (from Cricsheet's international matches), otherwise their nationality on Wikidata. 497 players are capped and 357 are overseas.
- **Roles** come from each player's Wikipedia infobox, with a few checked by hand, and from the ball-by-ball data where there is no infobox.
- **Previous team** is the franchise they last played for (used for RTM). Players whose last team no longer exists (such as Deccan Chargers or Pune Warriors) have none.
- **Base price and sets**: players are ranked by an all-time IPL impact score (runs weighted by strike rate, wickets weighted by economy, stumpings and matches); this is their `rank`. The top 80 start at ₹2 Cr, then ₹1.5 Cr, ₹1.25 Cr, ₹1 Cr, ₹75 L, ₹50 L, ₹40 L and ₹30 L. They are auctioned like an IPL mega auction: two marquee sets of 6, then rounds of capped batters, all-rounders, wicketkeepers and bowlers, each followed by the uncapped sets.
- **Photos**: 343 players have one. 42 are stored in `public/players/`, and the other 301 load from Wikimedia Commons. Each player card credits the photographer and licence, and [PHOTO-CREDITS.md](PHOTO-CREDITS.md) lists every source.

**Ready-made lists** (in the lobby, above the player CSV):

| List | Players |
| --- | --- |
| Everyone, 2008–2026 | all 809 |
| Current era | the 312 who played in IPL 2024–2026, best recent form first |
| All-time top 250 | the 250 highest all-time ranks |
| Retired legends | the best 200 who have not played since 2023 |

Each list can be limited to players with at least 5, 10, 25, 50 or 100 matches, and the lobby shows how many players each choice gives. A loaded list is priced with your room's base price slabs and grouped into sets the same way as the full pool. The lobby warns you if a list has fewer players than your teams need.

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
server.js                 Express + Socket.IO server, rooms, persistence, rate limits, photo serving
lib/util.js               defaults, settings validation, CSV parsing, hashing
lib/engine.js             auction rules and the lot state machine (all auction types, RTM, timers, accelerated round)
lib/actions.js            team owner and public actions
lib/host.js               auctioneer actions, photo uploads, backups and restore
lib/bots.js               computer teams
lib/pool.js               the built-in pool and the ready-made lists
lib/view.js               what each connected person is allowed to see
sample.js                 sample teams and the built-in player pool (every IPL player, 2008–2026)
public/                   the web app (index.html, css/, js/, icons, service worker)
public/js/rating.js       player and squad ratings, shared by the browser and the server
public/players/           sample player photos (credits in PHOTO-CREDITS.md)
test/                     unit and integration tests (npm test)
.github/workflows/        GitHub Actions: runs the tests on every push
```
