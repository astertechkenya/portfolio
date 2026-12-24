# Athanasius Otieno: portfolio (stationery edition)

A single-page portfolio styled as a letter: memorandum header, postcard hero, project postcards, tool stamps, the sender's note, a tracking route and a contact form. Plain HTML and CSS, no build step and no JavaScript.

## Folder layout

```
public/                 ← the only folder Netlify publishes (see netlify.toml)
  index.html            ← the whole homepage
  privacy.html          ← privacy policy
  thanks.html           ← shown after the contact form is sent
  404.html              ← "Return to sender" page for missing addresses
  css/stationery.css    ← homepage styles + self-hosted @font-face rules
  css/pages.css         ← layout for privacy / thanks / 404
  fonts/                ← Playfair Display, Inter, Kalam, Courier Prime (woff2)
  images/work/          ← project screenshots
  images/about/         ← portrait
  images/tools/         ← logos for the "What I work with" stamps
  _headers              ← security + caching headers (fonts and scripts may only load from this site)
```

## Contact form (Netlify Forms)

The form in `index.html` has `data-netlify="true"`, so Netlify collects submissions with no backend. After the first deploy:

1. In Netlify, open the site → **Forms**. If form detection is off, turn it on, then redeploy once.
2. A form called **contact** appears. Under **Form notifications**, add an email notification to `contact@athanasiusotieno.com`.
3. Send a test message from the live site and check it arrives.

Spam: the hidden `company` field is a honeypot; Netlify also filters with Akismet. Submitting redirects to `/thanks.html`.

## Editing

- Text: edit `public/index.html` directly. Section headings are `<h2>`; project names are `<h3>`.
- Colours: the red ink is `#7e221a`, golden brown `#a8977f` / `#76644a`, paper `#f4eee2`.
- New fonts must be added as files in `public/fonts/` with an `@font-face` rule at the top of `css/stationery.css`. Google Fonts links will be blocked by `_headers`.

## Still to do

- [ ] Turn on Netlify Forms and the email notification (above).
- [ ] Check the vintage divider licence (Pngtree): free use usually needs a credit line.
- [x] Clean-up: the old Aster files no page used were removed (`delete-unused.ps1`, Dec 2026).
