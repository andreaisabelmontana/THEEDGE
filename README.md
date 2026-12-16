# andreamontana.com

Portfolio of Andrea Montaña, B.S. Computer Science & Artificial Intelligence at
IE University (expected July 2028). Static site, deployed to GitHub Pages.

**Live:** https://andreamontana.com

## Pages

| Path | Content |
| --- | --- |
| `/` | Landing page with the WebGL portrait |
| `/online/` | Project index, filterable by subject |
| `/online/<project>/` | Case studies: GLOBO, Boletín, NoteCrafted, Top Living, 3D Anatomy, Robopreneur, DJESTHESIA, Sona, Ladybug Girl, Alma de María, OptiTrack, Isolation, Arcade, Polar Club |
| `/experience/` | Work, research, education, leadership, certificates, skills |
| `/contact/` | Contact details and internship availability |
| `/coursework/` | University coursework |
| `/online/?subject=art` | Design & Art: 34 pictures hung in five rooms |
| `/credits/` | Design references, image sources and software |

`/off-track/`, `/online/battleship/`, `/online/the-shop/` and `/online/plia/`
are redirects kept so old links still resolve.

## Repository layout

```
index.html, <page>/index.html   pages
custom/                         page styles, scripts, images and video
custom/project-page.css         shared layout of the project pages (challenge, approach, outcome, flow, screens, code)
custom/project-screens/         screenshots and charts shown on those pages
ui/                             shared nav, translation (i18n.js) and base styles
assets/                         Webflow stylesheet and runtime, WebGL bundle (runtime/dev-js/site-gl.js)
gl/                             3D models, textures, decoders and font atlases used by the WebGL bundle
rive/, vendor/                  Rive animations and the Rive runtime
projects/plia/                  Android source for NoteCrafted (formerly PLIA)
llms.txt, sitemap.xml, robots.txt
```

## Run locally

```bash
python serve.py        # http://localhost:8735, sends no-store so edits show on reload
```

Any static server works; `serve.py` only disables caching.

## Deploy

Pushing to `main` runs `.github/workflows/pages.yml`, which publishes the
repository root to GitHub Pages. `CNAME` binds the custom domain.

## Editing notes

- **Translations (EN/ES/DE).** English is written in the HTML. Spanish and
  German live in `ui/i18n.js` (site-wide strings), `custom/projects.js`
  (project summaries) and `custom/experience-content.js` (Experience page).
  Change all three languages together.
- **Cache busting.** Stylesheets and scripts are linked with `?v=<date-tag>`.
  Bump the tag when editing a file, or browsers keep the old copy.
- **Internal links** carry `data-taxi-ignore`, which keeps the template's
  page-transition router from intercepting them.

## Credits

Every source is listed at [andreamontana.com/credits](https://andreamontana.com/credits/).
The page shell, WebGL runtime and Rive animations are adapted from the Lando
Norris site by OFF+BRAND. When you add an image, effect or library that is not
original, add it to `credits/index.html`.
