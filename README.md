# Inkly website

A static one-page site (HTML + CSS + JS, no build step) with dark/light themes and an English/Arabic switch (Arabic sets `dir="rtl"`).

```
website/
  index.html    page content (English text lives here)
  style.css     styles
  script.js     language (Arabic text lives here), theme, links, screenshots, the network cable
  ink.js        the moving ink on the first screen and in the footer (WebGL2, no libraries)
  papers.js     draws the documents on the pages (report, invoice, the 12 formats)
  studio.js     the 3D paper: bending sheets, light and soft shadows (WebGL2, no libraries)
  scenes.js     what the paper does: floating beside the features, landing in the editor, turning over into the invoice, scroll story
  demo.js       the live editor
  config.js     ← the ONLY file you edit for links
  favicon.ico
  404.html      "page not found" page (Netlify and GitHub Pages use it automatically)
  robots.txt, site.webmanifest, .nojekyll   small files hosts and browsers look for
  assets/       app/ screenshots in light and dark (WebP), fonts/, paper.webp and paper-ar.webp (still pictures for browsers without 3D), og-image.jpg (link preview), logo.svg, favicon.png
```

## Live site

- Site: https://killbyt3.github.io/inkly/ (GitHub Pages, updates automatically about a minute after each push to `main`)
- Repository: https://github.com/KillByt3/inkly
- Download: https://github.com/KillByt3/inkly/releases/latest/download/Inkly.exe

**New app version:** create a new release (e.g. `v1.1`) and attach the new EXE with the same file name, `Inkly.exe`. The Download button always points at the latest release, so the site needs no change. Update `VERSION` and `FILE_SIZE_MB` in `config.js` if they changed.

## 1. Set the links

Open `config.js` and edit the block at the top:

| Setting | What to put there |
|---|---|
| `DOWNLOAD_URL` | Direct link to the EXE. Until it starts with `https://`, Download buttons show a small "Soon" badge and point to the install steps. |
| `STRIPE_DONATE_URL` | Your Stripe **Payment Link** (`https://buy.stripe.com/...`). Until it is set, Donate buttons show a "Soon" badge. |
| `CONTACT_EMAIL` | Optional. A "Contact" link appears in the footer once this is a real address. |
| `VERSION`, `FILE_SIZE_MB` | Shown under the Download button. |

**Getting a Stripe Payment Link:** Stripe Dashboard → Payment Links → New → add a product such as "Support Inkly" → under pricing choose **Customers choose what to pay** → Create link → copy the URL. Only the link goes in `config.js`. Never put Stripe API keys (secret or publishable) in this site.

## 2. Host the EXE (about 167 MB) for free

**Recommended: GitHub Releases.** Free, fast, allows files up to 2 GB, and gives you a stable link.

1. Create a public GitHub repository, e.g. `inkly`.
2. Releases → *Draft a new release* → tag `v1.0` → drag in the EXE (the file is `Inkly.exe`, no spaces, so the link stays simple) → Publish.
3. Set `DOWNLOAD_URL` to
   `https://github.com/<your-username>/inkly/releases/latest/download/Inkly.exe`
   The `latest` link always points at your newest release, so you won't have to change the site for later versions as long as the file name stays the same.

Don't put the EXE inside the website folder: GitHub Pages and Git reject files over 100 MB, and the Netlify/Vercel free plans aren't meant for large downloads.

## 3. Put the site online for free

**Option A: Netlify Drop (easiest, free account)**
1. Go to https://app.netlify.com/drop
2. Drag the whole `website` folder onto the page. You get a URL like `https://something.netlify.app` right away. You can rename it in Site settings.
3. To update later: Deploys tab → drag the folder again.

**Option B: GitHub Pages**
1. Put the contents of `website/` in a repository (it can be the same `inkly` repo, e.g. in a `docs/` folder, or the repo root).
2. Repository → Settings → Pages → *Deploy from a branch* → choose the branch and folder (`/root` or `/docs`) → Save.
3. The site appears at `https://<your-username>.github.io/inkly/` after a minute.

**Option C: Vercel.** Import the repo, set the root directory to `website`, framework preset "Other", no build command.

## 4. After it is online (launch checklist)

- [ ] `DOWNLOAD_URL` set, and clicking **Download** on the live site starts downloading `Inkly.exe`.
- [ ] `STRIPE_DONATE_URL` set, and **Support Inkly** opens your Stripe page. Make one test payment in Stripe test mode first if you like.
- [ ] `VERSION` and `FILE_SIZE_MB` match the EXE you uploaded.
- [ ] Link previews and search use the full site address in `index.html` (canonical, `og:url`, `og:image`), `robots.txt` and `sitemap.xml`. If the address changes (for example to Vercel or your own domain), replace it in those three files.
- [ ] Open the site on a phone, switch to Arabic and to the dark theme once.

## Preview locally

Open `index.html` directly in a browser, or serve the folder:

```
python -m http.server 8000 --directory website
```

then visit http://localhost:8000.

## Editing text

- English: edit the text in `index.html`.
- Arabic: edit the `AR` object at the top of `script.js` (same keys as the `data-i18n` attributes in the HTML).
- Text on the pages themselves: `papers.js`. Which part of a screenshot is shown: `SHOTS` in `script.js`.

## Fonts

Bricolage Grotesque (English) and Alexandria (Arabic) are served from `assets/fonts/`, so the page makes no requests to other sites. Both are free under the SIL Open Font License.

## Design

Ink on paper: a pale wall, near-black text, ink blue (`#2a16d9`) and highlighter yellow (`#d5e926`). Text over ink inverts, so it stays readable. The first screen is only ink. Under it one sheet of paper floats beside the features, lands in the editor, lifts out again and turns over into the scanned invoice. The colours are variables at the top of `style.css`.

- `scenes.js` measures how long the graphics card needs and draws fewer pixels on slow computers.
- Visitors who turned on "reduce motion" see the same pages without movement. Browsers without WebGL2 see a still picture and a plain list.
- To look at one exact moment, scroll there and type `Scenes.at(6)` in the browser console. `Scenes.play()` continues.
