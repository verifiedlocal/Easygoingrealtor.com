# easygoingrealtor.com

Plain static website (HTML + CSS, no build step), hosted on Cloudflare Pages.

| Address | Page |
| --- | --- |
| `/` | Home |
| `/selling/` | Listing services form + reviews |
| `/buying/` | Buying cards |
| `/parkway-fields-report/` | Parkway Fields market report |

`_redirects` keeps the old Hostinger addresses working (`/listing-packages`, `/torh`).

## Cloudflare Pages settings

- Framework preset: None
- Build command: leave empty
- Build output directory: `/`

## Before going live

1. Paste the Google Apps Script `/exec` URL into `var SCRIPT_URL = "";` in `selling/index.html`.
2. Paste the RateMastery widget code into `index.html` where the comment marks it.
3. Rebuild "Start The Journey" and "Parties Involved in a Deal" (Buying page), which still link to the Hostinger site.
