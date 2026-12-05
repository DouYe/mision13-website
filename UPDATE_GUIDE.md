# MISIÓN13 Website — Beginner's 60-Second Update Guide

This folder (`D:\AI\Mison13 YouTube\website\`) is a **100% static website** (zero build tools, zero databases, `$0/mo` hosting).

## How to Change Anything on the Website (No Coding Required)

Open **`site-config.js`** — every piece of text, episode, character, FAQ, analytics ID, and link lives in that single file:

1. **Swap Any of the 3 YouTube Episode Cards:**
   - Copy the 11-character video ID from YouTube (e.g., `c5n3gyWrMzQ`).
   - Update `youtubeId`, `url`, `tag`, `title`, and `blurb` inside `episodes` in `site-config.js`.
   - Clicking any card opens the native YouTube app directly so fans can Like, Comment, and Subscribe!
2. **Turn On Live Traffic & Click Recording (`$0/mo`, Zero Cookies):**
   - **Recommended (records BOTH visitors AND every button/Squad/episode click):** Create a free account at [cloud.umami.is](https://cloud.umami.is), add `mision13.com`, copy the **Website ID**, and paste it into `analytics.umamiWebsiteId` in `site-config.js`.
   - **Optional Pageview Counter:** Paste a free **Cloudflare Web Analytics** token into `analytics.cloudflareToken` in `site-config.js`.
   - Events tracked automatically: `click_episode`, `click_youtube`, `click_tiktok`, `click_instagram`, `select_squad`, `switch_language`, and `open_faq`.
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
