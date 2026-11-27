# Doona website (plain HTML, CSS and JavaScript)

No install, no build. All files sit together in one folder.

- `index.html`, `services.html`, `shop.html`, `product.html`, `cart.html`, `contact.html`: the pages
- `style.css`: colours, light and dark themes, animations (the Doona red is `--red` at the top)
- `app.js`: menu, theme toggle, cart, shop and forms
- `assess.html`: the five-question "Find your setup" page; `track.html`: order tracking; `privacy.html` and `terms.html`: short templates, review them
- `config.js`: your two Supabase values (edit this after setting up Supabase)
- photos, and `logo.svg`

To change phone numbers, address or hours: edit the `SITE` block at the top of `app.js`, and the Contact page text in `contact.html`.

Preview on your computer: double-click `index.html`. Until `config.js` is filled in, the shop shows demo products and forms send through WhatsApp.
