# Vyshali Healthcare

Website for **Vyshali Healthcare**, a multi-speciality clinic at No. 961, 6th Block, HMT Layout, Vidyaranyapura, Bengaluru 560097.

Obstetrics & gynaecology · Paediatrics · Family medicine & diabetes care · Day care

## Structure

```
index.html    Single-page site (all sections)
styles.css    Styles (brand purple #5a1c9a, pink #d81b7e)
script.js     Open/closed status, mobile menu, WhatsApp booking form, scroll effects
images/       Logo, icons, clinic and doctor photos
```

Plain HTML/CSS/JS with no build step.

## Run locally

```
python -m http.server 8765
```

Then open http://localhost:8765.

## Editing

- **Phone / WhatsApp number for the booking form:** `CLINIC` at the top of `script.js`.
- **Clinic hours:** `SESSIONS` and `OPEN_DAYS` in `script.js`, plus the hours table in `index.html`.
- **Doctor photos:** add `images/dr-vyshali.jpg` or `images/dr-sucharitha.jpg`. They appear automatically in place of the initials.

## Deploy

Any static host works (GitHub Pages, Netlify, Cloudflare Pages). For GitHub Pages: Settings → Pages → Deploy from branch → `main` / root.
