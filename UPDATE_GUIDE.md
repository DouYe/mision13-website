# MISIÓN13 Website — Beginner's 60-Second Update Guide

This folder (`D:\AI\Mison13 YouTube\website\`) is a **zero-build static website** stored on GitHub (`DouYe/mision13-website`) and automatically hosted globally on **Cloudflare Workers Static Assets** (`https://mision13.com`, `$0/mo`).

Every time you commit and push changes to `main`, GitHub Actions automatically publishes the live site to Cloudflare in ~10 seconds.

## How to Change Anything on the Website (No Coding Required)

Open **`site-config.js`** — every piece of text, episode, character, FAQ, and link lives in that single file:

1. **Swap Any of the 3 YouTube Episode Cards:**
   - Copy the 11-character video ID from YouTube (e.g., `c5n3gyWrMzQ`).
   - Update `youtubeId`, `url`, `tag`, `title`, and `blurb` inside `episodes` in `site-config.js`.
   - Clicking any card opens the native YouTube app directly so fans can Like, Comment, and Subscribe!
2. **View Live Traffic & Click Behavior (`$0/mo`, Zero Cookies, COPPA-Safe):**
   - **Visitors, Countries, Devices & Speed:** Open [dash.cloudflare.com](https://dash.cloudflare.com) -> **Analytics & Logs -> Web Analytics** -> `mision13.com`.
   - **Exact Button, Episode & Squad Clicks:** Open [dash.cloudflare.com](https://dash.cloudflare.com) -> **Storage & Databases -> D1 SQL Database** -> **`mision13-analytics`** -> `events` table (records anonymous `page_view`, `click_episode`, `click_youtube`, `click_tiktok`, `click_instagram`, `select_squad`, `switch_language`, `open_faq`, `click_email`).
3. **Edit Characters ("Meet the Squad"):**
   - Update names, overall rating, gear, bios, or `power` / `speed` / `control` numbers inside `squad` in `site-config.js`.
4. **Update Follower Numbers or FAQ:**
   - Edit `stats`, `copy.*.giveaway*Count`, and `faq` in `site-config.js`.

## Local Preview (Test Before Publishing)
Run in PowerShell inside `D:\AI\Mison13 YouTube\website`:
```powershell
python -m http.server 8719
```
Then open `http://127.0.0.1:8719/` in any browser.
