# SRSC English Games (KP2027 Year 1)

Three browser games, made by Adrian Poh for SRSC. Plain HTML/CSS/JavaScript: no build step, no server code, no accounts.

| Folder | Game | Covers |
|---|---|---|
| `kampung-river-rescue/` | Kampung River Rescue | Listening and vocabulary (RPT M1, M5–M9; LS 1.2.1–1.2.3) |
| `mamak-mania/` | Mamak Mania | Phonics: first sounds and CVC blending (DKP27 Phonics Table a–d) |
| `feelings-smash/` | Feelings Smash | Feelings check-in, no right or wrong (All About Me, LS 2.1.1, 2.2.2); phones act as badminton rackets |
| `phonics-fun-with-pip/` | Phonics Fun with Pip | Phonics: first sounds and word building |

Each folder has an `index.html` and an `audio/` folder of MP3 voice clips (made with the open-source Kokoro voice model). The top-level `index.html` is a menu linking to all three.

## Important: serve it from a web host

The games load the voice clips with `fetch()`, which browsers block when you double-click `index.html` from a folder (`file://`). Opened that way, the games still work but fall back to the device's built-in robotic voice. Put the whole folder on a web host to get the natural voice.

## Deploy option 1: Netlify Drop (easiest, about 2 minutes)

1. Go to https://app.netlify.com/drop and sign in (free account).
2. Drag the whole `srsc-phonics-games` folder onto the page.
3. Netlify gives you a link like `https://something.netlify.app`. Open it on the smartboard or tablets.

## Deploy option 2: GitHub Pages (free)

1. Create a GitHub account and a new public repository, e.g. `srsc-games`.
2. Click **Add file → Upload files**, drag in everything inside `srsc-phonics-games` (keep the folders), and commit.
3. Go to **Settings → Pages**, set Source to **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute the site is at `https://<username>.github.io/srsc-games/`.

## Test locally (optional)

From inside the folder: `python -m http.server 8000`, then open http://localhost:8000.

## Phone mode (all three games)

Tap **📱 Phone mode** on the big screen. A QR code and a 4-digit room code appear. Players scan it, type a name, pick Team Harimau or Team Gajah, and answer on their phones (picking a picture or sound, or building the word sound by sound); the first right answer wins the point for their team. It needs internet on the big screen and the phones (it uses the free PeerJS service to connect them). If school Wi-Fi blocks it, try mobile data or a phone hotspot.

## Adding new words with the same voice

`tools/make_voice_clips.py` makes new MP3 clips with the same free Kokoro voice. Setup steps are at the top of the script. You don't need it just to deploy.

## Notes

- Progress (coins, stickers, rescued friends) is saved in each browser's localStorage, so it is per device.
- Fonts load from Google Fonts; with no internet the games use a fallback font.
- Pictures are emoji, so they look slightly different on Android, iPad and Windows.
- To change words or sentences, edit the data arrays near the top of each game's `<script>` (`UNITS`, `STAGES` or `LEVELS`). New words need a matching MP3 in `audio/`, or the game uses the device voice for that word.
