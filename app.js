(function () {
  var CFG = window.DOONA_CONFIG || {};
  var LIVE = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_URL.indexOf("YOUR-") === -1;
  var SITE = { tel: ["0394 714 526", "0394 754 686"], wa: "256787731102", waShow: "+256 787 731102", email: "doonacctv.hub@gmail.com", address: "Pece Laroo, Queen's Avenue Road, Gulu City, Northern Uganda", hours: "Mon–Sat, 8:00am–5:30pm", emergency: "Emergency support 24/7" };
  var SERVICE_TITLES = ["CCTV installation & maintenance", "Access control & time attendance", "Solar systems", "General electrical wiring", "Internet installation", "Fire & alarm systems", "Electric fence installation", "Burglar alarm & panic systems", "Automatic gates & barriers", "Intercom & video door phones", "Structured cabling & Wi-Fi networks", "UPS & power backup"];
  var DEMO = [
    { id: "demo-1", slug: "bullet-camera-2mp", name: "2MP Bullet Camera", category: "CCTV", description: "Weatherproof outdoor camera with night vision.", price_ugx: 120000, image_url: "installer.jpg", in_stock: true },
    { id: "demo-2", slug: "dvr-8-channel", name: "8-Channel DVR", category: "CCTV", description: "Records up to 8 cameras. Remote viewing from your phone.", price_ugx: 450000, image_url: "control-room.jpg", in_stock: true },
    { id: "demo-3", slug: "keypad-access", name: "Keypad Access Controller", category: "Access Control", description: "Code and card entry for doors and gates.", price_ugx: 280000, image_url: "gate.jpg", in_stock: true },
    { id: "demo-4", slug: "electric-fence-kit", name: "Electric Fence Energiser Kit", category: "Alarm systems", description: "Perimeter protection with alarm output.", price_ugx: 850000, image_url: "gate.jpg", in_stock: true }
  ];
  /* ---------- shop categories (icons, no images) ---------- */
  var CATEGORIES = [
    ["CCTV", '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>'],
    ["Alarm systems", '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'],
    ["Servicing", '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'],
    ["Electricals", '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'],
    ["Electronics", '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>'],
    ["Smart homes", '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9.5 15.5a3.5 3.5 0 0 1 5 0M7.5 13a6.5 6.5 0 0 1 9 0"/><path d="M12 18.5h.01"/>'],
    ["Access Control", '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'],
    ["Solar and back up systems", '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'],
    ["Networking", '<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M12 20h.01"/>'],
    ["Cloud and storage", '<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>']
  ];
  function icon(path, size) { return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>"; }
  function catIcon(name, size) { var c = CATEGORIES.filter(function (x) { return x[0] === name; })[0]; return c ? icon(c[1], size) : ""; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ugx = function (n) { return "UGX " + Number(n).toLocaleString("en-UG"); };
  var tel = function (t) { return "tel:" + t.replace(/\s/g, ""); };

  /* ---------- Supabase (plain fetch, no library) ---------- */
  // New-style "sb_publishable_" keys go in the apikey header only; legacy JWT keys also go in Authorization.
  function authHeaders(extra) {
    var k = CFG.SUPABASE_ANON_KEY, h = { apikey: k, "Content-Type": "application/json" };
    if (k && k.indexOf("eyJ") === 0) h.Authorization = "Bearer " + k;
    return Object.assign(h, extra || {});
  }
  function api(path, opts) {
    opts = opts || {};
    return fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: authHeaders(opts.headers),
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t); return t ? JSON.parse(t) : null; }); });
  }
  var cache;
  function getProducts() {
    if (cache) return Promise.resolve(cache);
    if (!LIVE) return Promise.resolve((cache = DEMO));
    return api("products?select=*&order=created_at").then(function (d) { return (cache = d && d.length ? d : DEMO); }).catch(function () { return (cache = DEMO); });
  }

  /* ---------- theme ---------- */
  function themeButton() {
    var dark = document.documentElement.dataset.theme === "dark";
    return '<button class="icon-btn" id="theme" aria-label="Switch to ' + (dark ? "light" : "dark") + ' theme"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">' +
      (dark ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>' : '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>') + "</svg></button>";
  }

  /* ---------- cart ---------- */
  var Cart = {
    get: function () { try { return JSON.parse(localStorage.getItem("doona-cart") || "[]"); } catch (e) { return []; } },
    set: function (l) { try { localStorage.setItem("doona-cart", JSON.stringify(l)); } catch (e) {} badge(); },
    add: function (p) { var l = this.get(), x = l.filter(function (i) { return i.id === p.id; })[0]; if (x) x.qty++; else l.push({ id: p.id, name: p.name, price: p.price_ugx, image: p.image_url, qty: 1 }); this.set(l); },
    setQty: function (id, q) { var l = this.get(); l = q <= 0 ? l.filter(function (i) { return i.id !== id; }) : l.map(function (i) { if (i.id === id) i.qty = q; return i; }); this.set(l); },
    clear: function () { this.set([]); },
    count: function () { return this.get().reduce(function (n, i) { return n + i.qty; }, 0); },
    total: function () { return this.get().reduce(function (n, i) { return n + i.qty * i.price; }, 0); }
  };
  function badge() { var n = Cart.count(), b = $("#badge"); if (!b) return; b.hidden = n === 0; b.textContent = n; b.style.animation = "none"; void b.offsetWidth; b.style.animation = ""; }

  /* ---------- social links: paste your URLs between the quotes later ---------- */
  var SOCIAL = [
    ["Facebook", "", '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>', 0],
    ["Instagram", "", '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>', 0],
    ["X", "", '<path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>', 1],
    ["TikTok", "", '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 4.5 4.5"/>', 0],
    ["LinkedIn", "", '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>', 0],
    ["YouTube", "", '<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>', 0],
    ["WhatsApp", "https://wa.me/256787731102", '<path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.1-4.5A8 8 0 1 1 21 12z"/><path d="M9 8.5c0 3 3.5 6.5 6.5 6.5l1.3-1.6-2.2-1.3-.9.9c-.9-.4-1.9-1.4-2.3-2.3l.9-.9L11 7.2z"/>', 0]
  ];
  function socials() {
    return '<div class="social" aria-label="Social media">' + SOCIAL.map(function (s) {
      return '<a href="' + (s[1] || "#") + '"' + (s[1] ? ' target="_blank" rel="noopener"' : "") + ' aria-label="' + s[0] + '" title="' + s[0] + '"><svg width="20" height="20" viewBox="0 0 24 24" ' + (s[3] ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"') + ">" + s[2] + "</svg></a>";
    }).join("") + "</div>";
  }

  /* ---------- header + footer ---------- */
  function chrome() {
    var page = document.body.dataset.page;
    var links = [["index.html", "Home", "home"], ["services.html", "Services", "services"], ["shop.html", "Shop", "shop"], ["assess.html", "Find your setup", "assess"], ["contact.html", "Contact", "contact"]];
    $("#site-header").innerHTML = '<header class="nav"><div class="wrap"><a href="index.html" aria-label="Doona home"><img class="logo" src="logo.svg" alt="Doona"></a><nav id="menu" aria-label="Main">' +
      links.map(function (l) { return '<a href="' + l[0] + '"' + (l[2] === page ? ' aria-current="page"' : "") + ">" + l[1] + "</a>"; }).join("") + '</nav><div class="tools">' + themeButton() +
      '<a href="cart.html" class="icon-btn" aria-label="Cart"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg><span class="badge" id="badge" hidden></span></a>' +
      '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg></button></div></div></header>';
    $("#site-footer").innerHTML = '<footer class="footer"><div class="wrap"><div class="cols"><div><h4>Visit</h4><p>' + SITE.address + "</p><p>" + SITE.hours + "</p></div><div><h4>Call or message</h4>" +
      SITE.tel.map(function (t) { return '<p><a href="' + tel(t) + '">' + t + "</a></p>"; }).join("") + '<p><a href="https://wa.me/' + SITE.wa + '">WhatsApp ' + SITE.waShow + '</a></p><p><a href="mailto:' + SITE.email + '">' + SITE.email + '</a></p></div><div><h4>Explore</h4><p><a href="services.html">Services</a></p><p><a href="shop.html">Shop</a></p><p><a href="assess.html">Find your setup</a></p><p><a href="survey.html">Book a site survey</a></p><p><a href="track.html">Track an order</a></p><p><a href="contact.html">Request a quote</a></p></div></div>' + socials() + '<p>© ' + new Date().getFullYear() + " Doona Security &amp; Surveillance. All rights reserved. " + SITE.emergency + '. <a href="privacy.html"><u>Privacy</u></a> · <a href="terms.html"><u>Terms</u></a></p></div></footer>';
    var wa = function (t) { return "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent(t); };
    var chat = document.createElement("div"); chat.className = "chat";
    chat.innerHTML = '<div class="chat-nudge" id="nudge" hidden><span id="nudge-t">Need help? Chat with us on WhatsApp</span><button id="nudge-x" aria-label="Dismiss">×</button></div>' +
      '<div class="chat-panel" id="chat-panel" hidden><div class="chat-head"><b>Doona Security &amp; Surveillance</b><span>Typically replies within minutes</span></div><div class="chat-body"><p class="bubble">Hi 👋 How can we help you today?</p><div class="chat-opts"><a href="' + wa("Hello Doona, I would like a quote.") + '">Get a quote</a><a href="' + wa("Hello Doona, I have a question about cameras.") + '">Ask about cameras</a><a href="' + wa("Hello Doona, I would like to check on my order.") + '">Check my order</a><a href="assess.html">Find my setup</a><a href="shop.html">Shop</a></div><a class="btn wa-go" href="' + wa("Hello Doona, ") + '">Open WhatsApp</a><p class="muted" style="font-size:13px;margin-top:12px">Prefer to call? <a href="' + tel(SITE.tel[0]) + '"><u>' + SITE.tel[0] + '</u></a></p></div></div>' +
      '<button class="chat-btn" id="chat-btn" aria-label="Chat with us on WhatsApp" aria-expanded="false"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.1-4.5A8 8 0 1 1 21 12z"/><path d="M9 8.5c0 3 3.5 6.5 6.5 6.5l1.3-1.6-2.2-1.3-.9.9c-.9-.4-1.9-1.4-2.3-2.3l.9-.9L11 7.2z"/></svg></button>';
    document.body.appendChild(chat);
    function togglePanel(open) { var p = $("#chat-panel"); p.hidden = open === undefined ? !p.hidden : !open; $("#chat-btn").setAttribute("aria-expanded", !p.hidden); $("#nudge").hidden = true; }
    $("#chat-btn").onclick = function () { togglePanel(); };
    $("#nudge-t").onclick = function () { togglePanel(true); };
    $("#nudge-x").onclick = function () { $("#nudge").hidden = true; };
    try { if (!sessionStorage.getItem("wa-nudge")) setTimeout(function () { sessionStorage.setItem("wa-nudge", "1"); if (!$("#chat-panel").hidden) return; $("#nudge").hidden = false; setTimeout(function () { $("#nudge").hidden = true; }, 12000); }, 6000); } catch (e) {}
    function flip() {
      var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("doona-theme", next); } catch (e) {}
      $("#theme").outerHTML = themeButton(); $("#theme").onclick = flip;
    }
    $("#theme").onclick = flip;
    $("#menu-btn").onclick = function () { var o = $("#menu").classList.toggle("open"); this.setAttribute("aria-expanded", o); };
    badge();
  }

  /* ---------- scroll reveal ---------- */
  function reveal() {
    var els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    els.forEach(function (e, i) { e.style.transitionDelay = (e.dataset.delay || 0) + "ms"; io.observe(e); });
  }

  /* ---------- product cards ---------- */
  function card(p) {
    var link = "product.html?slug=" + encodeURIComponent(p.slug);
    return '<article class="p reveal"><div class="p-media"><a class="p-img" href="' + link + '" aria-label="' + esc(p.name) + '">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy">' : "") + "</a>" +
      '<button class="p-add" data-add="' + esc(p.id) + '"' + (p.in_stock ? "" : " disabled") + ">" + (p.in_stock ? "Add to cart" : "Out of stock") + "</button></div>" +
      '<div class="p-info"><div><a class="p-name" href="' + link + '">' + esc(p.name) + '</a><div class="p-cat">' + esc(p.category) + '</div></div><span class="p-price">' + ugx(p.price_ugx) + "</span></div></article>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    getProducts().then(function (ps) {
      var p = ps.filter(function (x) { return String(x.id) === b.dataset.add; })[0]; if (!p) return;
      Cart.add(p); var old = b.textContent; b.textContent = "Added"; setTimeout(function () { b.textContent = old; }, 1400);
    });
  });

  /* ---------- pages ---------- */
  var pages = {
    home: function () {
      var root = $("#cats"); if (!root) return;
      root.innerHTML = CATEGORIES.map(function (c, i) {
        return '<div class="reveal" data-delay="' + (i % 5) * 60 + '"><a class="cat" href="shop.html?cat=' + encodeURIComponent(c[0]) + '">' + icon(c[1], 34) + "<span>" + esc(c[0]) + "</span></a></div>";
      }).join("");
      reveal();
    },
    shop: function () {
      var root = $("#shop-root");
      getProducts().then(function (all) {
        var names = CATEGORIES.map(function (c) { return c[0]; }); all.forEach(function (p) { if (names.indexOf(p.category) === -1) names.push(p.category); }); var cats = ["All"].concat(names);
        function draw(cat) {
          root.innerHTML = '<div class="chips" role="group" aria-label="Filter by category">' + cats.map(function (c) { return '<button class="chip" aria-pressed="' + (c === cat) + '" data-cat="' + esc(c) + '">' + catIcon(c, 16) + esc(c) + "</button>"; }).join("") +
            '</div>' + (function () { var list = all.filter(function (p) { return cat === "All" || p.category === cat; }); return list.length ? '<div class="shop-grid">' + list.map(card).join("") + "</div>" : '<div class="empty"><p class="lede" style="margin:0 auto 20px">Nothing in ' + esc(cat) + ' yet.</p><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, do you have " + cat + " products?") + '">Ask us on WhatsApp</a></div>'; })();
          root.querySelectorAll("[data-cat]").forEach(function (b) { b.onclick = function () { draw(b.dataset.cat); }; });
          reveal();
        }
        var want = new URLSearchParams(location.search).get("cat"); draw(cats.indexOf(want) > -1 ? want : "All");
      });
    },
    product: function () {
      var root = $("#product-root"), slug = new URLSearchParams(location.search).get("slug");
      getProducts().then(function (all) {
        var p = all.filter(function (x) { return x.slug === slug; })[0];
        if (!p) { root.innerHTML = "<h1>Product not found</h1><p style=\"margin-top:16px\"><a class=\"btn ghost\" href=\"shop.html\">Back to the shop ›</a></p>"; return; }
        document.title = p.name + " | Doona";
        root.innerHTML = '<div class="split">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" style="aspect-ratio:1;object-fit:cover">' : "") +
          '<div><span class="pill">' + esc(p.category) + '</span><h1 style="font-size:clamp(32px,5vw,52px)">' + esc(p.name) + '</h1><p class="lede" style="margin:16px 0">' + esc(p.description) + '</p><p class="price" style="font-size:28px;margin-bottom:24px">' + ugx(p.price_ugx) +
          '</p><div class="row"><button class="btn" data-add="' + esc(p.id) + '"' + (p.in_stock ? "" : " disabled") + ">" + (p.in_stock ? "Add to cart" : "Out of stock") + '</button><a class="btn ghost" href="contact.html">Ask about installation ›</a></div></div></div>';
      });
    },
    cart: function () {
      var root = $("#cart-root");
      function draw() {
        var l = Cart.get();
        if (!l.length) { root.innerHTML = '<p class="lede" style="margin:16px 0 24px">Your cart is empty.</p><a class="btn" href="shop.html">Browse the shop</a>'; return; }
        root.innerHTML = '<div class="split" style="align-items:start;margin-top:32px"><div>' + l.map(function (i) {
          return '<div class="line"><img src="' + esc(i.image || "logo.svg") + '" alt=""><div><b>' + esc(i.name) + '</b><div class="qty"><button aria-label="Remove one" data-q="' + esc(i.id) + '" data-d="-1">−</button>' + i.qty + '<button aria-label="Add one" data-q="' + esc(i.id) + '" data-d="1">+</button></div></div><span class="price">' + ugx(i.price * i.qty) + "</span></div>";
        }).join("") + '<p class="price" style="font-size:24px;margin-top:20px">Total ' + ugx(Cart.total()) + '</p></div>' +
          '<form class="form" id="order"><h3>Delivery details</h3><input name="name" placeholder="Full name" required autocomplete="name"><input name="phone" placeholder="Phone number" required autocomplete="tel" inputmode="tel"><input name="email" type="email" placeholder="Email (optional)" autocomplete="email"><select name="delivery_method" id="dm" aria-label="Delivery"><option value="delivery">Deliver in Gulu</option><option value="collect">Collect in store, Pece Laroo</option></select><input name="address" id="addr" placeholder="Delivery address in Gulu or town" required>' +
          '<select name="payment_method" aria-label="Payment method"><option value="mtn_momo">Pay with MTN Mobile Money</option><option value="airtel_money">Pay with Airtel Money</option><option value="pay_on_delivery">Pay on collection / delivery</option><option value="bank_transfer">Bank transfer</option></select><textarea name="notes" placeholder="Notes (optional)" rows="3"></textarea><input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="note" id="err" role="alert" hidden></div><button class="btn" id="go">Place order</button><a class="btn ghost" id="wa" href="#">Order via WhatsApp instead ›</a></form></div>';
        $("#wa").href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, I would like to order: " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(Cart.total()) + ".");
        root.querySelectorAll("[data-q]").forEach(function (b) { b.onclick = function () { var it = Cart.get().filter(function (x) { return x.id === b.dataset.q; })[0]; Cart.setQty(b.dataset.q, it.qty + Number(b.dataset.d)); draw(); }; });
        $("#dm").onchange = function () { var d = this.value === "delivery"; $("#addr").hidden = !d; $("#addr").required = d; };
        $("#order").onsubmit = submit;
      }
      function submit(e) {
        e.preventDefault(); var go = $("#go"), err = $("#err"), f = Object.fromEntries(new FormData(e.target)), l = Cart.get(), total = Cart.total();
        if (f.delivery_method === "collect") f.address = "Collect in store"; err.hidden = true; go.disabled = true; go.textContent = "Placing order…";
        var done = function (id) {
          var text = "New Doona order " + id + ": " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(total) + ". " + f.name + ", " + f.phone + ", " + f.address + ". Payment: " + f.payment_method + ".";
          Cart.clear();
          root.innerHTML = '<div class="note ok" style="max-width:560px;margin-top:24px">Your order reference is <b>' + esc(id) + '</b>. We will call you to confirm delivery and payment.</div><div class="row" style="margin-top:16px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent(text) + '">Confirm on WhatsApp</a><a class="btn ghost" href="track.html?ref=' + encodeURIComponent(id) + '">Track this order ›</a></div>';
          document.querySelector("h1").textContent = "Order received";
        };
        if (f.website) return done("pending");
        if (!LIVE) return done("pending");
        api("rpc/place_order", { method: "POST", body: { customer: { name: f.name, phone: f.phone, email: f.email, address: f.address, delivery_method: f.delivery_method, payment_method: f.payment_method, notes: f.notes }, items: l.map(function (i) { return { id: i.id, qty: i.qty }; }) } })
          .then(function (id) { done(String(id).slice(0, 8).toUpperCase()); })
          .catch(function () { err.textContent = "We could not save your order. Check your details and try again, or message us on WhatsApp."; err.hidden = false; go.disabled = false; go.textContent = "Place order"; });
      }
      draw();
    },
    assess: function () {
      var root = $("#assess-root");
      var Q = [
        { q: "What are you securing?", a: ["Home", "Shop or business", "Office", "School or institution", "Farm or large compound"] },
        { q: "What worries you most?", a: ["Theft and break-ins", "Controlling who comes in", "Fire", "Power cuts", "Slow or no internet"] },
        { q: "How big is the place?", a: ["Small, a few rooms", "Medium, one building", "Large, several buildings or a big compound"] },
        { q: "Do you already have a system?", a: ["No, starting fresh", "Yes, it needs repair or an upgrade"] },
        { q: "When do you need it?", a: ["This week", "This month", "Just planning"] }
      ];
      var MAP = {
        "Theft and break-ins": ["CCTV installation & maintenance", "Burglar alarm & panic systems", "Electric fence installation"],
        "Controlling who comes in": ["Access control & time attendance", "Intercom & video door phones", "Automatic gates & barriers"],
        "Fire": ["Fire & alarm systems", "General electrical wiring"],
        "Power cuts": ["UPS & power backup", "Solar systems"],
        "Slow or no internet": ["Internet installation", "Structured cabling & Wi-Fi networks"]
      };
      var ans = [], i = 0;
      function ask() {
        var q = Q[i];
        root.innerHTML = '<div class="fade-page"><p class="muted">Question ' + (i + 1) + " of " + Q.length + '</p><div class="bar"><span style="width:' + (i / Q.length * 100) + '%"></span></div><h2 style="font-size:clamp(28px,4vw,40px);margin:20px 0 24px">' + q.q + '</h2><div class="opts">' +
          q.a.map(function (o) { return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + "</div>" + (i ? '<p style="margin-top:20px"><button class="btn ghost" id="back">‹ Back</button></p>' : "") + "</div>";
        root.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { ans[i] = b.dataset.a; i++; i < Q.length ? ask() : result(); }; });
        if (i) $("#back").onclick = function () { i--; ask(); };
      }
      function result() {
        var rec = (MAP[ans[1]] || []).slice();
        function add(t) { if (rec.indexOf(t) === -1) rec.push(t); }
        if (ans[2].indexOf("Large") === 0) { add("Electric fence installation"); add("Automatic gates & barriers"); }
        if (ans[0] === "Shop or business" || ans[0] === "Office") add("Access control & time attendance");
        if (ans[0] === "Home") add("Intercom & video door phones");
        rec = rec.slice(0, 4);
        var note = "Property: " + ans[0] + ". Main concern: " + ans[1] + ". Size: " + ans[2] + ". Existing system: " + ans[3] + ". Timing: " + ans[4] + ".";
        root.innerHTML = '<div class="fade-page"><h2 style="font-size:clamp(28px,4vw,40px)">We suggest starting with</h2><div style="display:grid;gap:12px;margin:24px 0">' +
          rec.map(function (t) { return '<a class="tile" style="padding:20px 24px" href="contact.html?service=' + encodeURIComponent(t) + "&note=" + encodeURIComponent(note) + '"><h3>' + esc(t) + '</h3><p class="muted" style="margin-top:4px">Get a quote for this ›</p></a>'; }).join("") +
          '</div><p class="muted">A technician will confirm the right mix after seeing your property.</p><div class="row" style="margin-top:20px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona. " + note + " Suggested: " + rec.join(", ") + ".") + '">Send this on WhatsApp</a><a class="btn ghost" href="survey.html?services=' + encodeURIComponent(rec.join("|")) + '">Book a site survey ›</a><button class="btn ghost" id="again">Start again</button></div></div>';
        $("#again").onclick = function () { ans = []; i = 0; ask(); };
      }
      ask();
    },
    track: function () {
      var inp = $("#ref"), out = $("#track-out");
      var note = function (t) { return '<div class="note">' + esc(t) + "</div>"; };
      var STEPS = [["new", "Received"], ["confirmed", "Confirmed"], ["delivered", "Delivered"]];
      function go(r) {
        r = r.trim(); if (!r) return;
        if (!LIVE) { out.innerHTML = note("Order tracking works once the shop is connected to Supabase."); return; }
        out.innerHTML = note("Looking up your order…");
        api("rpc/track_order", { method: "POST", body: { ref: r } }).then(function (d) {
          if (!d || !d.length) { out.innerHTML = note("We could not find that order. Check the reference and try again, or call us."); return; }
          var o = d[0], at = STEPS.map(function (s) { return s[0]; }).indexOf(o.status);
          if (o.status === "cancelled") { out.innerHTML = note("This order was cancelled. Call us if that is a surprise."); return; }
          out.innerHTML = '<div class="steps">' + STEPS.map(function (s, n) { return '<div class="step' + (n <= at ? " on" : "") + '"><i></i><span>' + s[1] + "</span></div>"; }).join("") + '</div><p class="muted" style="margin-top:16px">Ordered ' + new Date(o.created_at).toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" }) + ". Total " + ugx(o.total_ugx) + ".</p>";
        }).catch(function () { out.innerHTML = note("Something went wrong. Try again in a moment."); });
      }
      var ref = new URLSearchParams(location.search).get("ref"); if (ref) { inp.value = ref; go(ref); }
      $("#track").onsubmit = function (e) { e.preventDefault(); go(inp.value); };
    },
    survey: function () {
      var f = $("#survey"), pre = new URLSearchParams(location.search).get("services");
      var d = $("#visit"); d.min = new Date().toISOString().slice(0, 10);
      if (pre) { var want = pre.split("|"); f.querySelectorAll('input[name="services"]').forEach(function (c) { if (want.indexOf(c.value) > -1) c.checked = true; }); }
      f.onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(f), r = Object.fromEntries(fd), go = $("#ssend"), err = $("#serr");
        r.services = fd.getAll("services").join(", "); r.existing = fd.getAll("existing").join(", ");
        var row = { name: r.name, phone: r.phone, area: r.area, visit_date: r.visit_date || null, property_type: r.property || "", size: r.size || "", walls: r.walls || "", existing_systems: r.existing, power: r.power || "", internet: r.internet || "", services: r.services, timing: r.timing || "", notes: r.notes || "" };
        var text = "Site survey from " + row.name + " (" + row.phone + "). Area: " + row.area + ". Property: " + row.property_type + ", " + (row.size || "size not given") + ". Walls: " + (row.walls || "-") + ". Existing: " + (row.existing_systems || "-") + ". Power: " + (row.power || "-") + ". Internet: " + (row.internet || "-") + ". Needs: " + (row.services || "-") + ". Start: " + (row.timing || "-") + ". Visit date: " + (row.visit_date || "-") + ". Notes: " + (row.notes || "-");
        err.hidden = true;
        var done = function () {
          f.outerHTML = '<div class="note ok">Thank you. We have your brief and will call you to arrange the visit. Installation starts after a 60% deposit of the agreed quote.</div><div class="row" style="margin-top:20px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, I just sent a site survey (" + row.name + "). Here are photos of the site.") + '">Send site photos on WhatsApp</a><a class="btn ghost" href="index.html">Back to home ›</a></div>';
          document.querySelector("h1").textContent = "Brief received";
        };
        if (r.website) return done();
        if (!LIVE) { location.href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent(text); return; }
        go.disabled = true; go.textContent = "Sending…";
        api("site_surveys", { method: "POST", headers: { Prefer: "return=minimal" }, body: row }).then(done)
          .catch(function () { err.hidden = false; go.disabled = false; go.textContent = "Send site brief"; });
      };
    },
    contact: function () {
      var sel = $("#service"), preset = new URLSearchParams(location.search).get("service") || "";
      var note = new URLSearchParams(location.search).get("note"); if (note) $("#message").value = note;
      sel.innerHTML = SERVICE_TITLES.map(function (t) { return "<option" + (t === preset ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("");
      $("#quote").onsubmit = function (e) {
        e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)), go = $("#send"), err = $("#qerr");
        err.hidden = true;
        if (f.website) { e.target.outerHTML = '<div class="note ok">Request sent. We will call you within one working day.</div>'; return; }
        if (!LIVE) { location.href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Quote request: " + f.service + ". " + f.message + " (" + f.name + ", " + f.phone + ")"); return; }
        go.disabled = true; go.textContent = "Sending…";
        api("quote_requests", { method: "POST", headers: { Prefer: "return=minimal" }, body: { name: f.name, phone: f.phone, service: f.service, message: f.message } })
          .then(function () { e.target.outerHTML = '<div class="note ok">Request sent. We will call you within one working day.</div>'; })
          .catch(function () { err.hidden = false; go.disabled = false; go.textContent = "Request a quote"; });
      };
    }
  };

  chrome();
  var run = pages[document.body.dataset.page]; if (run) run();
  reveal();
})();
