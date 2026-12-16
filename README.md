# SRSC Games (KP2027 Year 1)

Three browser games, made by Adrian Poh for SRSC. Plain HTML/CSS/JavaScript: no build step, no server code, no accounts.

| Folder | Game | Covers |
|---|---|---|
| `kampung-river-rescue/` | Kampung River Rescue | Listening and vocabulary (RPT M1, M5–M9; LS 1.2.1–1.2.3) |
| `mamak-mania/` | Mamak Mania | Phonics: first sounds and CVC blending (DKP27 Phonics Table a–d) |
| `feelings-smash/` | Feelings Smash | Feelings check-in, no right or wrong (All About Me, LS 2.1.1, 2.2.2); phones act as badminton rackets |
| `phonics-fun-with-pip/` | Phonics Fun with Pip | Phonics: first sounds and word building |

Each folder has an `index.html` and an `audio/` folder of MP3 voice clips (made with the open-source Kokoro voice model). The top-level `index.html` is a menu linking to all three.


## Pendidikan Islam, Bahasa Arab, Alam dan Manusia (9 games)

| Folder | Game | DKP |
|---|---|---|
| `pi-bintang-huruf/` | Bintang Huruf | PI 1.1.1 huruf hijaiyah; 7.1 jawi (padanan rumi–jawi, dua suku kata) |
| `pi-susun-tertib/` | Susun Ikut Tertib | PI 4.1.2 wuduk (rukun/sunat, tertib, jimat air); 3.1.1 rukun iman; 3.1.2 rukun Islam; 4.2.1 solat |
| `pi-adab-harian/` | Pokok Kebaikan | PI 5.1.1–5.1.4 adab, zikir, keluarga; 2.1.1 salam |
| `ba-kotak-ajaib/` | Kotak Ajaib | BA 1.2.1, 3.2.1 kosa kata tema |
| `ba-roket-nombor/` | Roket Nombor | BA 1.4.1, 2.4.1, 3.4.1 nombor 1–10 |
| `ba-jom-bersapa/` | Jom Bersapa | BA 1.3, 2.3 ibarat dan arahan kelas |
| `am-kilang-sortir/` | Kilang Sortir | AM 4.1.1, 4.1.3, 4.1.5, 4.1.7–4.1.8 |
| `am-wira-selamat/` | Adiwira Selamat | AM 3.1.1–3.1.3, 3.1.7, 3.1.10 |
| `am-detektif-sihat/` | Detektif Sihat | AM 1.1.4, 1.1.6, 2.1.2, 2.1.7, 2.1.13–2.1.14 |
| `am-jelajah-mercu/` | Jelajah Mercu Tanda | AM 5.2.1–5.2.3 (Melaka, Malaysia, luar negara) |
| `am-irama-ceria/` | Irama Ceria | AM 1.1.3, 2.1.12, 4.1.10, 4.1.13 (muzik dan bunyi) |
| `am-wayang-cahaya/` | Wayang Cahaya | AM 5.1.1–5.1.4, 5.1.7 (cahaya, wayang kulit) |
| `am-rumah-kasih/` | Rumah Kasih Sayang | AM 1.1.11, 1.1.14, 4.1.15–4.1.16 (keluarga dan emosi) |

They share `shared/core.js` (game engine, class battle, phone mode) and `shared/base.css`. Voices: Malay text read by the free Piper Indonesian voice (id_ID-news_tts), Arabic by the Piper Arabic voice (ar_JO-clartts). Pendidikan Islam games never pronounce huruf hijaiyah or ayat: that stays with the teacher (talaqi dan musyafahah).

## Matematik

`dunia-matematik/` holds four maths games for Tahun 1–3: Pop Belon, Kedai Runcit, Jam Ajaib and Kereta Api Nombor. Tahun 1 follows KP2027; Tahun 2 and 3 follow KSSR (DLP). The voices are recorded human voices embedded in the file. It also has class battle, phone mode (multiple-choice questions only; money and clock questions are answered on the big screen) and no repeated questions.

## Pendidikan Jasmani

`pj-badminton/` is Raket Juara 3D, a badminton rally game built with Three.js (loaded from the jsDelivr CDN); `klasik.html` is the original 2D version for slow computers. The start screen art (`assets/start.jpg`) was designed with Gemini. 2 Pemain and phone mode use a split screen (one camera behind each player); the players are built from rounded shapes with elbows and knees, and the shuttle always flies into the racket head at the moment of contact. You can play against the computer, two players can play on the smartboard or keyboard (A/S and L/K), or pupils can use their phones as rackets (`raket.html`, motion swing, with the same QR phone mode). Phone players on the same team take turns after every point.

## Volume and menu music

`shared/menu-btn.js` adds the 🏠 Menu button and a volume bar to every page. The volume is remembered across all games. The menu plays a small chiptune loop (made in the browser, no audio files), which starts on the first tap and can be turned off with the 🎵 button.

## Add to home screen (phone app)

The three menu pages (Tahun 1, 2 and 3) can be installed like an app. On Android, Chrome shows a big "Letak SRSC Games di skrin telefon!" banner with a **📲 Pasang** button once the pupil has tapped the page and stayed about 30 seconds (the browser decides the timing, not us). On iPhone and iPad the banner shows the two steps instead (Share, then Add to Home Screen). "Nanti" hides it for 7 days on that device, and it never shows inside the installed app.

Files: `manifest.webmanifest` (app name, colours, icons), `shared/img/app/` (icons made from the school crest), `shared/install-banner.js` (the banner) and `sw.js` (a small service worker that always loads pages from the internet first and only keeps a spare copy of the menu pages for when the internet is down).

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
