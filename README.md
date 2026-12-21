# Prakhar Kaushik — Research Website

This repository contains a static, GitHub Pages–compatible personal research website.
The site is mostly plain HTML + a single shared stylesheet, with a small amount of
JavaScript for a light/dark theme toggle and publication BibTeX viewer.

The research profile bridges **cognitive AI and NeuroAI** with **3D computer
vision, computer graphics, continual learning, interpretability, and reasoning**.
**3D part-based representation learning** is the signature specialization,
within a broader program of human-like, structured and compositional understanding
of the world and learned models. Continual learning, interpretable/explainable AI,
and physics of AI support efficiency, robustness, and interpretability.
Analysis by synthesis is one
approach within this broader program. Keep this framing consistent in the
homepage, Research page, publication summaries, and page metadata.
The homepage biography should demonstrate this specialization through concrete
contributions and project links, rather than listing fields of expertise alone.
Keep the tone understated: show the distinctive connection through the work,
without declarations such as “I lead research” or unverified comparisons with
other researchers.
Show the distinctive combination through concrete contributions and welcome
researchers interested in developing these connections. Retain the emphasis on
first/co-first authorship, independent thinking, novelty, creativity, and ethical
research. Do not equate independent thinking with absence of institutional support.

## Structure

- `index.html` — Research profile, highlights, selected publications, research themes and talks.
- `research/index.html` — Research stack + ideas.
- `publications/index.html` — Publications with thematic/chronological toggle + BibTeX modal.
- `misc/index.html` — Talks, community and press, linked as Talks in the header.
- `contact/index.html` — Contact information.
- `roadmap/index.html`, `talks/index.html`, `leadership/index.html`, and
  `press/index.html` — Compatibility routes to the consolidated sections.
- `assets/css/research.css` — Main stylesheet for all updated pages.
- `assets/js/theme-toggle.js` — Light/dark theme toggle logic.
- `assets/js/site-news.js` — Renders homepage news from JSON with a static fallback.
- `assets/data/news.json` — Easy-to-edit homepage news/update feed.
- `assets/bibliography/your_paper.bib` — BibTeX source for publications.
- `assets/img/` — Images (headshot + publication thumbnails).
- `assets/img/coaster.png` — Shared 192 × 192 header image and favicon.
- `cv/index.html` — Links to the current PDF in `assets/pdf/` for viewing and download.
- `news/index.html` — Complete static news archive.

## Local Preview

The site is static. You can open `index.html` directly, or run a local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Editing Guide

### 1) Add News

Home page news is defined in `assets/data/news.json`.

Steps:
1) Add a new object at the top or anywhere in the array:
   ```json
   {
     "date": "2026-05-29",
     "displayDate": "May 29, 2026",
     "tag": "Talk",
     "title": "Research seminar",
     "summary": "Short one-sentence update.",
     "url": "/misc/#talks",
     "links": [
       {
         "label": "Related project",
         "url": "https://example.com/"
       }
     ]
   }
   ```
2) `links` is optional; use it for extra related project/paper links on the same news item.
3) Use absolute `https://...` URLs for external links. The renderer automatically adds safe external-link attributes.
4) Use `YYYY-MM-DD` for verified dates, or `YYYY-MM` when only the month is known; do not invent a day for sorting. The feed sorts these strings in descending order.
5) Add the entry to `news/index.html`. The homepage shows the four newest
   items without `"archiveOnly": true`. Use that flag for archive entries that
   should stay off the homepage. Mirror the four highlights in `index.html`.

The renderer lives in `assets/js/site-news.js`. If JavaScript is unavailable or
the page is opened directly from `file://`, the fallback news items in
`index.html` remain visible.

### 2) Add Publications

Publications use the chronological cards in `publications/index.html` as their
canonical authoring records. Thematic copies are also kept in the HTML so the
page works in direct-file and no-script previews. Each canonical card carries
explicit paper-theme probabilities in `data-pub-theme-scores`. The BibTeX modal pulls entries from
`assets/bibliography/your_paper.bib`; missing thematic-copy generation,
probability sorting, search/filter behavior, and quick abstract injection live in
`assets/js/publication-filters.js`.

Steps:
1) Add a BibTeX entry to `assets/bibliography/your_paper.bib`.
   The BibTeX key (e.g., `kaushik2025universalweightsubspacehypothesis`)
   must match the `data-bibtex-key` used in the HTML.

2) Add one publication card to the chronological section under the correct
   year. Assign every relevant theme a 1–100 editorial relevance score:
   ```html
   <article class="pub-item"
            data-pub-theme-scores="efficient:98 explainable-ai:88">
   ```
   Available theme keys are `efficient`, `3d`, `perception`,
   `domain-adaptation`, `explainable-ai`, `robustness`, `generative`, and
   `security`. Scores should reflect the paper's title, abstract, method, and
   main contribution. Thematic cards are sorted from highest to lowest score
   and display their section-specific match. Keep static thematic copies for
   direct-file previews; when served with JavaScript, missing copies are filled
   and re-sorted automatically.

3) For each card:
   - Use the full paper title in the `<h3>`.
   - Keep `pub-authors` static in both views. Display Prakhar first except on
     Perceptual Taxonomy, where he is co-last. Preserve the paper’s original
     author order in the BibTeX entry.
   - If published, add a venue line:
     ```html
     <p class="pub-meta"><span class="pub-venue">ICCV 2025</span></p>
     ```
   - If the paper was an oral, include:
     ```html
     <span class="pub-oral">Oral</span>
     ```
   - Use arXiv/HTML/website links if available:
     ```html
     <div><a href="https://arxiv.org/abs/..." target="_blank" rel="external noopener">arXiv</a></div>
     <div><a href="https://project-site.example" target="_blank" rel="external noopener">Website</a></div>
     ```
   - Add the BibTeX button:
     ```html
     <a class="btn btn-secondary btn-small pub-bibtex-button"
        href="/assets/bibliography/your_paper.bib"
        data-bibtex-key="your-bibtex-key">BibTeX</a>
     ```

4) Optional thumbnail image:
   - Add an image to `assets/img/publications/`.
   - Add a `<figure class="pub-media">` block in the card:
     ```html
     <figure class="pub-media">
       <a class="pub-media-link" href="/assets/img/publications/your_image.png">
         <img src="/assets/img/publications/your_image.png" alt="Preview image for ..." loading="lazy">
       </a>
     </figure>
     ```

The BibTeX modal logic lives inside `publications/index.html`. It reads
`your_paper.bib`, so keep keys consistent.

5) Optional abstract/search polish:
   - Add or update the matching title rule in `assets/js/publication-filters.js`
     so the expanded card shows a concise abstract.
   - Keep theme membership and match scores explicit in
     `data-pub-theme-scores`; do not infer them from title keywords at runtime.

### Publication videos

The homepage highlights Honeycomb-Surfels, FurE, and Can These Views Be One
Scene? with locally served videos. Previews have playback controls; the
homepage and publication lists leave playback to the reader. Use `muted`, `playsinline`, and
`preload="metadata"`, plus a descriptive `aria-label` and a poster when available.
Keep canonical and static thematic publication copies consistent.

- `assets/video/honeycomb-surfels-preview.mp4` (4,194,320 bytes): the kitchen
  novel-view render from the [Honeycomb-Surfels project](https://honeycomb-surfels.github.io/).
  Its source is the public media bucket configured in the project's
  `static/js/config.js`, key `nvs/mipnerf360/kitchen/ours.mp4`, media version 2.
- `assets/img/publications/honeycomb-surfels-preview.jpg` (168,655 bytes):
  the corresponding 1078×720 project poster.
- `assets/video/fure-preview.mp4`: the existing compressed copy of the fox
  wind animation shown on the [FurE project](https://toshi2k2.github.io/fure/#motion).
  Reuse this web preview instead of embedding the 301 MB original.
- `assets/img/publications/fure-preview.webp` (248,026 bytes): the project's
  1920×1080 fox-wind poster, from `assets/images/fox-wind-poster.webp`.
- `assets/video/can-these-views-gaussian-noise.mp4`: the existing multiview
  consistency example; keep its current project and paper links.

### Invited talks

The complete selected list lives at `misc/index.html#talks`. The homepage
includes the January 8, 2027 [DLCT talk](https://mlcollective.org/dlct/)
and summarizes 2026 university and industry hosts. The user-supplied talk inventory
provides dates for Tufts (January 13), Caltech (April 7), CMU (June 26),
Princeton (July 21), MIT/Sur Lab (August 6), Brown (August 12), Apple (August 25
and September 14), and Honda (August 31). It also records the speaker-confirmed
WACV LENS spotlight on March 7. All dates are in 2026; July 21 corrects the
previous Princeton June 21 entry.

The second MIT talk and Amazon Prime Video, Samsung Research, and Amazon AGI
retain speaker-confirmed year-only dates. MIT and Apple each represent two
talks. Add exact dates or titles only when verified; keep email addresses,
calendar event links, and private invitation details out of the public page.

### 3) Change the Photo

The portrait is in the introduction on the home page.

```html
<img class="profile-portrait" src="/assets/img/prof_pic.jpg" alt="Portrait of Prakhar Kaushik" width="1378" height="1837" fetchpriority="high">
```

To update:
1) Replace `assets/img/prof_pic.jpg` with a new image (same filename), or
2) Update the `src` in `index.html` to a new file.

Update the intrinsic width and height when replacing the file. Check the 3:4 desktop and square mobile crops.

### 4) Add/Change Social Media Links

Update the `.profile-links` lists in `index.html` and `contact/index.html`.
The shared header contains navigation, CV and the theme toggle.

Example:
```html
<a href="https://www.linkedin.com/in/your-handle"
   rel="external noopener" target="_blank">LinkedIn</a>
```

Keep the theme toggle in the header’s `.utility-links` block.

```html
<button class="theme-toggle" type="button" data-theme-toggle aria-label="Toggle theme">
  <span class="theme-toggle-label" data-theme-label>Light</span>
</button>
```

## Theme Toggle (Light/Dark)

The theme toggle uses `assets/js/theme-toggle.js` and sets:

```html
<html data-theme="light"> ... </html>
```

Dark theme variables are defined in `assets/css/research.css` under:

```css
html[data-theme="dark"] { ... }
```

## Adding a New Page

1) Create a folder with an `index.html`, e.g., `newpage/index.html`.
2) Copy the header/footer from an existing page.
3) Add the new page to the nav list in every page header.

## Notes

- The site uses a single shared stylesheet: `assets/css/research.css`.
- Keep the chronological publication year and venue labels in sync with the
  thematic cards, homepage highlights and BibTeX when a preprint is accepted.
