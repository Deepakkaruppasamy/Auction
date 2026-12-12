# Cricket Auction

A real-time, multiplayer cricket player auction (IPL style). The auctioneer runs the room on a laptop or TV, team owners bid from their phones, and everyone else can watch live. No database: rooms are kept in server memory and saved to `data/rooms.json`, and you can download a full backup at any time.

## Auction types
| Type | How it works |
|---|---|
| **English** | Classic IPL. Bids rise in steps (+5 L under ₹1 Cr, +10 L to ₹2 Cr, +20 L to ₹5 Cr, +25 L above). The timer resets on every bid; when it runs out the highest bidder wins. Jump bids allowed. |
| **Dutch** | Price starts at a multiple of the base and drops every few seconds. First team to press **BUY** wins at that price. Unsold if it reaches the base with no buyer. |
| **Sealed bid (first price)** | Every team secretly submits one bid (changeable until the deadline). Highest bid wins and pays its own bid. Ties go to the earlier bid. |
| **Sealed bid (Vickrey)** | Same secret bidding, but the winner pays the **second-highest** bid (or the base price if only one bid). |

The auctioneer picks a default type and can switch type for any individual player mid-auction.

## Features
- **Rooms & roles**: auctioneer (host key), team owners (claim a team from the invite link), spectators. Logins survive page refreshes.
- **Single-screen mode**: the auctioneer can bid on behalf of any team, so it also works with everyone in one room and one screen.
- **RTM (Right to Match)** cards with every auction type: the player's previous team can match the winning price.
- **Retentions** before the auction starts (deducted from the purse).
- **Rules enforced**: purse, max squad, overseas limit, and money held back to fill the minimum squad.
- **Auctioneer controls**: pause/resume, close & decide now, mark unsold, undo last bid, skip, restart lot, choose who goes next, auto-advance timer, revert a sale (refund), adjust a purse, end auction.
- **Accelerated round**: re-auction all unsold players at 100%, 75% or 50% of their base.
- **Player sets** with optional shuffle inside each set.
- Live chat, sounds, "going once… going twice…" countdown, purse strip.
- **Teams**, **Players** (search/filter) and **Summary** tabs (top buys, spending, top buy per role, results by auction type).
- Export results to **CSV**; download / restore a full **JSON backup**.
- Import players from CSV: `name,role,country,base,set,prevTeam` (base in lakhs; country `India` = Indian, anything else = overseas; prevTeam = team short code, for RTM).

## Run locally
```bash
npm install
npm start
```
Open http://localhost:3000.

## Deploy on Render
1. Render dashboard → **New + → Web Service** → connect this repo (or **New + → Blueprint**, which reads `render.yaml`).
2. Runtime **Node**, Build command `npm install`, Start command `npm start`, instance type **Free**.

Note: on Render's free plan the service sleeps after 15 minutes without visitors (the first visit then takes ~30–60 s) and memory is wiped on restart or redeploy. Download a JSON backup from the Summary tab during long auctions; you can restore it from the lobby.
