# Cricket Auction

A browser-based IPL-style player auction. No database or server: all state is saved in the browser (`localStorage`).

## Features
- Configurable teams, purse, min/max squad size, overseas limit, and bid timer
- Load sample players or import your own CSV (`name,role,country,base,set`, base in lakhs)
- Live bidding with standard increments (+5L under 1 Cr, +10L to 2 Cr, +20L to 5 Cr, +25L above)
- Purse, squad size, and overseas rules enforced automatically
- Countdown timer that auto-sells, plus pause, undo, and skip
- Team dashboards, summary, unsold-player re-auction
- Export results to CSV, back up and restore the full auction as JSON

## Run locally
Open `index.html` in a browser.

## Deploy on Render
New → Static Site → connect this repo → Build command: *(leave empty)* → Publish directory: `.`
