# Daily Logic Number Launch Checklist

Launch URL: https://daily-logic-number.vercel.app/

## Done

- [x] Static site deployed on Vercel.
- [x] `robots.txt` allows crawling.
- [x] `sitemap.xml` exists and includes the homepage.
- [x] Canonical URL points to the Vercel launch URL.
- [x] Game can be played without login or download.
- [x] Reset button exists for testing the daily puzzle.

## Needs Account Access

- [ ] Create a Google Analytics property for Daily Logic Number.
- [ ] Create a web data stream for `https://daily-logic-number.vercel.app/`.
- [ ] Paste the GA measurement ID into `window.DLN_GA_ID` in `index.html`.
- [ ] Redeploy and verify the GA script appears in page source.
- [ ] Add the site to Google Search Console as a URL-prefix property.
- [ ] Paste the GSC verification meta tag into the marked `<head>` slot in `index.html`.
- [ ] Redeploy and verify ownership in GSC.
- [ ] Submit `https://daily-logic-number.vercel.app/sitemap.xml`.
- [ ] Record the first indexed date and any GSC warnings.

## QA Commands

```bash
curl -I https://daily-logic-number.vercel.app/
curl -I https://daily-logic-number.vercel.app/robots.txt
curl -I https://daily-logic-number.vercel.app/sitemap.xml
curl -Ls https://daily-logic-number.vercel.app/ | rg "canonical|DLN_GA_ID|analytics.js"
```

## Indexing Log

| Date | Action | Result |
|---|---|---|
| 2026-05-16 | Production deployment | Live |
| 2026-05-16 | Sitemap prepared | Ready to submit |
