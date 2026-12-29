# Vaishak Rajeev's Guide to Automotive Electronics

A static, single-page website: no build step, no server code, no database. All diagrams and simulations run in the browser.

## Files

| File | Purpose |
|---|---|
| `index.html` | The main guide (HTML, CSS and JavaScript in one file) |
| `diagnostics.html`, `ethernet.html`, `someip-sd.html`, `j1939.html`, `crypto.html` | Deep-dive pages, each opened only from its "Click here" link in the main guide |
| `favicon.svg` | Browser-tab icon |
| `deep-search.js` | Search for the deep-dive pages |
| `deep-nav.js` | Content sidebar for the deep-dive pages |
| `highlights.js` | Text highlights, notes and the *My highlights* panel, on every page |
| `sidebar.js` | Button that hides the sidebar on tablets and on phones in landscape, on every page (loaded in `<head>`) |
| `app-update.js` | Offers a refresh in the installed web app when a newer version of the guide is online |
| `robots.txt` | Allows search engines to index the site |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |
| `news/news.json` | Data for the Latest News chapter (refreshed daily from Google Alerts) |
| `news/UPDATING.md` | Rules the daily news update follows |

The only external resource is Google Fonts. Without internet access the page falls back to system fonts and still works.

## Preview locally

Double-click `index.html`, or serve the folder:

```
python -m http.server 8000
```

then open http://localhost:8000.

## Deploy (pick one)

**Netlify (drag and drop, fastest)**
1. Go to https://app.netlify.com/drop
2. Drag this folder onto the page. You get a public `*.netlify.app` URL in seconds.
3. Optional: Site settings → Domain management to rename it or add your own domain.

**GitHub Pages (free, versioned)**
1. Create a public repository, e.g. `automotive-electronics-guide`.
2. Upload the contents of this folder to the repository root (keep `.nojekyll`).
3. Settings → Pages → Source: *Deploy from a branch* → `main` / `root` → Save.
4. The site appears at `https://<your-username>.github.io/automotive-electronics-guide/` within a minute or two.

**Cloudflare Pages / Vercel**
Create a new project, choose "direct upload" (Cloudflare) or import the GitHub repo (Vercel), and leave the build command empty and the output directory as `/`.

## Quick jump

From any page, press **Ctrl K** (**⌘ K** on Mac) or **/**, or use the search pill that floats at the top centre of the page, to open search. The best match comes first and the rest are grouped by type. It finds chapters, sections, figures, calculators and glossary terms. The search index is built from the page itself when the palette first opens, so new headings, figures and calculators show up without extra work. Every `h2`, `h3` and numbered figure gets a stable id (e.g. `#networks-can-arbitration`, `#fig-7-3`) that can be shared as a deep link. The rail lists the open chapter's sections and highlights the one being read. On phones, each chapter has an *In this chapter* list instead. Each chapter ends with previous/next links, and long pages show a back-to-top button.

The deep-dive pages (`diagnostics.html`, `ethernet.html`, `someip-sd.html`, `j1939.html`, `crypto.html`) share one file, `deep-search.js`, which adds the same pill and panel. It searches the page it is on, including section text and table rows such as UDS service IDs, and links to the other pages.

## Highlights and notes

Readers can select text on any page, highlight it in one of four colours and add a note. The pen button at the bottom right opens *My highlights*, which lists every highlight by chapter and exports them as a text file. Everything is kept in the reader's own browser (`localStorage`); nothing is sent to a server. A highlight is found again by its words and the text around it, so editing other parts of a chapter does not affect it. If the highlighted passage itself is rewritten, the panel keeps the reader's copy and says the text has changed. Figures, simulators and calculators cannot be highlighted because they redraw themselves. To add the feature to a new page, include `highlights.js` before `</body>`; the page needs `<main>` with a `<section class="view" id="…">`. The feature needs a browser with the CSS Custom Highlight API and stays hidden in older ones.

## Updating

Edit `index.html` and re-upload (Netlify) or commit and push (GitHub Pages). Chapters are `<section class="view" id="…">` blocks; the navigation uses `#hash` links, so no server routing is needed.

## Sources

Concepts and diagram structure reference *Bosch Automotive Electrics and Automotive Electronics* (5th ed.), cross-checked with the author's M.Tech course material, AUTOSAR specifications and Bosch CAN papers. See `docs/drive-sources-verification.md` for the source register and corrections. All diagrams are original drawings; no figures from the book are included.

## Photo credits

Photos are openly licensed files from Wikimedia Commons, hot-linked unchanged with author and licence shown under each photo and in the "Photo credits" list on the home page. All diagrams are original drawings.
