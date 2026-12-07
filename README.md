# Doona website (plain HTML, CSS and JavaScript)

No install, no build. All files sit together in one folder.

- `index.html`, `services.html`, `shop.html`, `product.html`, `cart.html`, `contact.html`: the pages
- `style.css`: colours, light and dark themes, animations (the Doona red is `--red` at the top)
- `app.js`: menu, theme toggle, cart, shop and forms
- `assess.html`: the five-question "Find your setup" page; `track.html`: order tracking; `survey.html`: site survey brief; `privacy.html` and `terms.html`: short templates, review them
- `og-image.jpg`: the picture shown when the link is shared on WhatsApp. If you move to your own domain, replace `https://doonacctv.vercel.app` in the `og:image` and `og:url` lines at the top of every page.
- `admin.html` and `admin.js`: staff login to manage orders, quotes, surveys and products (see Supabase SETUP.md)
- `saved.html`, `deals.html`, `careers.html`: shortlist, offers and careers pages
- `delivery.html`, `payments.html`, `returns.html`: help pages; `help.html` is the Help centre (faq.html forwards to it) (check each one is accurate for Doona)
- `reset.html`: where the "Forgot your password?" email link lands
- `prefetch.js`: starts loading products as soon as a page opens, so the shop appears faster
- Shop by brand: brands come from the Brand field on each product (set it in the admin). Brands listed in FEATURED_BRANDS at the top of app.js always show on the home page (Hikvision, EZVIZ, Imou, Cofe, Smartec); a brand with no products yet sends an "Are these in stock?" WhatsApp message. The home row and the shop filter appear by themselves once products have brands.
- `config.js`: your two Supabase values (edit this after setting up Supabase)
- photos, and `logo.svg`

To change phone numbers, address or hours: edit the `SITE` block at the top of `app.js`, and the Contact page text in `contact.html`.

Preview on your computer: double-click `index.html`. Until `config.js` is filled in, the shop shows demo products and forms send through WhatsApp.
