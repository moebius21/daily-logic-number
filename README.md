# Daily Logic Number

Static MVP for a daily number logic puzzle:

- Daily logic puzzle online
- Daily number puzzle online
- Number logic puzzle online
- Free online logic puzzle, no download

## Local preview

```bash
python3 -m http.server 4174
```

Then open `http://localhost:4174`.

## Launch notes

- Initial launch target: `https://daily-logic-number.vercel.app/`.
- Replace canonical URLs in `index.html`, `robots.txt`, and `sitemap.xml` after choosing a final domain.
- Add the Google Analytics measurement ID to `window.DLN_GA_ID` in `index.html`.
- Add the Google Search Console verification meta tag in the marked `<head>` slot in `index.html`.
- Submit `https://daily-logic-number.vercel.app/sitemap.xml` to Google Search Console.
- Use `launch-checklist.md` and `backlink-seeds.md` for the post-launch loop.

## Deploy

```bash
vercel deploy --prod --yes --scope moebius21s-projects
```
