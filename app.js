(function () {
  var CFG = window.DOONA_CONFIG || {};
  var LIVE = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_URL.indexOf("YOUR-") === -1;
  var SITE = { tel: ["0394 714 526", "0394 754 686"], wa: "256787731102", waShow: "+256 787 731102", email: "doonacctv.hub@gmail.com", address: "Pece Laroo, Queen's Avenue Road, Gulu City, Northern Uganda", hours: "Mon–Sat, 8:00am–5:30pm", emergency: "Emergency support 24/7" };
  // Brands always shown in "Shop by brand", even before you add products for them. Edit this list to add or remove brands.
  var FEATURED_BRANDS = ["Hikvision", "EZVIZ", "Imou", "Cofe", "Smartec"];
  var SERVICE_TITLES = ["CCTV installation & maintenance", "Access control & time attendance", "Solar systems", "General electrical wiring", "Internet installation", "Fire & alarm systems", "Electric fence installation", "Burglar alarm & panic systems", "Automatic gates & barriers", "Intercom & video door phones", "Structured cabling & Wi-Fi networks", "UPS & power backup"];
  var DEMO = [
    { id: "demo-1", slug: "bullet-camera-2mp", name: "2MP Bullet Camera", category: "CCTV", description: "Weatherproof outdoor camera with night vision.", price_ugx: 120000, image_url: "installer.jpg", in_stock: true },
    { id: "demo-2", slug: "dvr-8-channel", name: "8-Channel DVR", category: "CCTV", description: "Records up to 8 cameras. Remote viewing from your phone.", price_ugx: 450000, old_price_ugx: 520000, image_url: "control-room.jpg", in_stock: true },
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

  /* ---------- customer account session (optional sign-in) ---------- */
  var U = null; try { U = JSON.parse(localStorage.getItem("doona-user") || "null"); } catch (e) {}
  function saveU(s) { U = s; try { if (s) localStorage.setItem("doona-user", JSON.stringify(s)); else localStorage.removeItem("doona-user"); } catch (e) {} paintAccount(); }
  function uCall(path, body) {
    return fetch(CFG.SUPABASE_URL + "/auth/v1/" + path, { method: "POST", headers: { apikey: CFG.SUPABASE_ANON_KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || j.message || "Something went wrong"); return j; }); });
  }
  function toU(j) { var m = (j.user && j.user.user_metadata) || {}; return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: j.user ? j.user.email : (U && U.email) || "", name: m.name || (U && U.name) || "", phone: m.phone || (U && U.phone) || "" }; }
  function userToken() {
    if (!U) return Promise.resolve(null);
    if (Date.now() < U.exp) return Promise.resolve(U.access);
    return uCall("token?grant_type=refresh_token", { refresh_token: U.refresh }).then(function (j) { saveU(toU(j)); return U.access; }).catch(function () { saveU(null); return null; });
  }

  /* ---------- Supabase (plain fetch, no library) ---------- */
  // New-style "sb_publishable_" keys go in the apikey header only; legacy JWT keys also go in Authorization.
  function authHeaders(extra, tok) {
    var k = CFG.SUPABASE_ANON_KEY, h = { apikey: k, "Content-Type": "application/json" };
    if (tok) h.Authorization = "Bearer " + tok; else if (k && k.indexOf("eyJ") === 0) h.Authorization = "Bearer " + k;
    return Object.assign(h, extra || {});
  }
  function api(path, opts) {
    opts = opts || {};
    return userToken().then(function (tok) {
      return fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, { method: opts.method || "GET", headers: authHeaders(opts.headers, tok), body: opts.body ? JSON.stringify(opts.body) : undefined });
    }).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error(t); return t ? JSON.parse(t) : null; }); });
  }
  var cache, PKEY = "doona-products-v1";
  function fromNet() {
    var p = window.__P; window.__P = null;
    return (p || (LIVE ? api("products?select=*&order=created_at").catch(function () { return null; }) : Promise.resolve(null)))
      .then(function (d) { if (d && d.length) { try { localStorage.setItem(PKEY, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} return d; } return null; });
  }
  // Shows the saved copy instantly, then quietly refreshes it. onFresh runs only if the shelf really changed.
  function getProducts(onFresh) {
    if (!LIVE) return Promise.resolve((cache = DEMO));
    if (cache) return Promise.resolve(cache);
    var c = null; try { c = JSON.parse(localStorage.getItem(PKEY) || "null"); } catch (e) {}
    if (c && c.d && c.d.length) {
      cache = c.d;
      if (Date.now() - c.t >= 60000) fromNet().then(function (d) { if (d && JSON.stringify(d) !== JSON.stringify(cache)) { cache = d; if (onFresh) onFresh(d); } });
      return Promise.resolve(cache);
    }
    return fromNet().then(function (d) { return (cache = d || DEMO); });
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
    add: function (p) { var l = this.get(), x = l.filter(function (i) { return i.id === p.id; })[0]; if (x) x.qty++; else l.push({ id: p.id, name: p.name, price: p.price_ugx, image: p.image_url, cat: p.category, qty: 1 }); this.set(l); },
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
  /* ---------- opening status (Uganda time) ---------- */
  function shopStatus() {
    try {
      var g = {}; new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kampala", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()).forEach(function (x) { g[x.type] = x.value; });
      var m = (parseInt(g.hour, 10) % 24) * 60 + parseInt(g.minute, 10), d = g.weekday, sun = d === "Sun";
      if (!sun && m >= 480 && m < 1050) return { cls: "on", text: "Open now · until 5:30pm" };
      var nxt = sun || (d === "Sat" && m >= 1050) ? "Monday 8:00am" : (m < 480 ? "today 8:00am" : "tomorrow 8:00am");
      return { cls: "off", text: "Closed · opens " + nxt };
    } catch (e) { return { cls: "off", text: SITE.hours }; }
  }
  function statusHtml() { var s = shopStatus(); return '<i class="sdot ' + s.cls + '"></i>' + s.text + '<span class="long"> · Emergency support 24/7</span>'; }

  function chrome() {
    var page = document.body.dataset.page;
    var links = [["index.html", "Home", "home"], ["services.html", "Services", "services"], ["shop.html", "Shop", "shop"], ["deals.html", "Offers", "deals"], ["assess.html", "Find your setup", "assess"], ["contact.html", "Contact", "contact"]];
    $("#site-header").innerHTML = '<div class="topbar"><div class="wrap wide"><span id="tb-status">' + statusHtml() + '</span><span class="tb-help"><span class="long">Need help choosing or ordering?</span><a href="https://wa.me/' + SITE.wa + '"><span class="long">Sales · </span>WhatsApp</a><a href="' + tel(SITE.tel[0]) + '"><span class="long">Support · </span>Call<span class="long"> ' + SITE.tel[0] + '</span></a></span></div></div><header class="nav"><div class="wrap"><a href="index.html" aria-label="Doona home"><img class="logo" src="logo.svg" alt="Doona"></a><nav id="menu" aria-label="Main">' +
      links.map(function (l) { return '<a href="' + l[0] + '"' + (l[2] === page ? ' aria-current="page"' : "") + ">" + l[1] + "</a>"; }).join("") + '</nav><div class="tools">' + themeButton() +
      '<button class="icon-btn" id="acct-btn" aria-label="Your account"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg><span class="dot" id="acct-dot" hidden></span></button><a href="saved.html" class="icon-btn" aria-label="Shortlist">' + HEART + '<span class="badge" id="saved-badge" hidden></span></a><a href="cart.html" id="cart-link" class="icon-btn" aria-label="Basket"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg><span class="badge" id="badge" hidden></span></a>' +
      '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg></button></div></div></header>';
    var fl = function (list) { return list.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join(""); };
    $("#site-footer").innerHTML = '<footer class="footer"><div class="wrap wide"><div class="cols">' +
      '<div class="f-brand"><a href="index.html" class="f-logo"><img class="logo" src="logo.svg" alt=""><b>Doona</b></a><p>Security, power and connectivity for homes and businesses, from Gulu to Northern Uganda.</p>' + socials() + "</div>" +
      '<div><h4>Shop</h4><ul>' + fl([["shop.html", "All products"], ["deals.html", "Offers"], ["saved.html", "Shortlist"], ["track.html", "Track an order"]]) + "</ul></div>" +
      '<div><h4>Services</h4><ul>' + fl([["services.html", "All services"], ["assess.html", "Find your setup"], ["survey.html", "Book a site survey"], ["contact.html", "Request a quote"]]) + "</ul></div>" +
      '<div><h4>Help</h4><ul>' + fl([["delivery.html", "Delivery and collection"], ["payments.html", "Payments and deposits"], ["returns.html", "Returns and warranty"], ["help.html", "Help centre"]]) + "</ul></div>" +
      '<div><h4>Visit and contact</h4><ul><li>Pece Laroo, Queen\'s Avenue Road, Gulu City</li><li>' + SITE.hours + '</li><li><a href="' + tel(SITE.tel[0]) + '">' + SITE.tel[0] + '</a> · <a href="' + tel(SITE.tel[1]) + '">' + SITE.tel[1] + '</a></li><li><a href="https://wa.me/' + SITE.wa + '">WhatsApp ' + SITE.waShow + '</a></li><li><a href="mailto:' + SITE.email + '">' + SITE.email + "</a></li></ul></div>" +
      '</div><div class="f-bottom"><span>© ' + new Date().getFullYear() + " Doona Security &amp; Surveillance. " + SITE.emergency + '.</span><span><a href="careers.html">Careers</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></span></div></div></footer>';
    var wa = function (t) { return "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent(t); };
    var chat = document.createElement("div"); chat.className = "chat";
    chat.innerHTML = '<div class="chat-nudge" id="nudge" hidden><span id="nudge-t">Need help? Chat with us on WhatsApp</span><button id="nudge-x" aria-label="Dismiss">×</button></div>' +
      '<div class="chat-panel" id="chat-panel" hidden><div class="chat-head"><b>Doona Security &amp; Surveillance</b><span>Typically replies within minutes</span></div><div class="chat-body"><p class="bubble">Hi 👋 How can we help you today?</p><div class="chat-opts"><a href="' + wa("Hello Doona, I would like a quote.") + '">Get a quote</a><a href="' + wa("Hello Doona, I have a question about cameras.") + '">Ask about cameras</a><a href="' + wa("Hello Doona, I would like to check on my order.") + '">Check my order</a><a href="assess.html">Find my setup</a><a href="shop.html">Shop</a><a href="help.html">Help centre</a></div><a class="btn wa-go" href="' + wa("Hello Doona, ") + '">Open WhatsApp</a><p class="muted" style="font-size:13px;margin-top:12px">Prefer to call? <a href="' + tel(SITE.tel[0]) + '"><u>' + SITE.tel[0] + '</u></a></p></div></div>' +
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
    var bar = document.createElement("div"); bar.id = "progress"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    var queued = false;
    window.addEventListener("scroll", function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, scrollY / h) : 0) + ")"; queued = false; });
    }, { passive: true });
    badge(); paintSaved(); paintAccount();
    setInterval(function () { var t = $("#tb-status"); if (t) t.innerHTML = statusHtml(); }, 60000);
    var dr = document.createElement("div");
    var panel = function (id, title) { return '<aside class="drawer" id="' + id + '" aria-label="' + title + '" aria-hidden="true"><div class="d-head"><h2>' + title + '</h2><button class="icon-btn" data-close aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="d-body" id="' + id + '-body"></div></aside>'; };
    dr.innerHTML = '<div class="scrim" id="scrim" hidden></div>' + panel("basket", "Your basket") + panel("account", "Your account");
    document.body.appendChild(dr);
    $("#cart-link").onclick = function (e) { if (document.body.dataset.page === "cart") return; e.preventDefault(); openDrawer("basket"); };
    $("#acct-btn").onclick = function () { openDrawer("account"); };
    $("#scrim").onclick = function () { closeDrawers(); };
    dr.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) closeDrawers(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDrawers(); });
  }

  /* ---------- scroll reveal ---------- */
  function reveal() {
    var els = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: 0.15 });
    els.forEach(function (e, i) { e.style.transitionDelay = (e.dataset.delay || 0) + "ms"; io.observe(e); });
  }

  /* ---------- shortlist (saved items) ---------- */
  var Saved = {
    get: function () { try { return JSON.parse(localStorage.getItem("doona-saved") || "[]"); } catch (e) { return []; } },
    has: function (id) { return this.get().indexOf(String(id)) > -1; },
    toggle: function (id) { var l = this.get(), i = l.indexOf(String(id)); if (i > -1) l.splice(i, 1); else l.push(String(id)); try { localStorage.setItem("doona-saved", JSON.stringify(l)); } catch (e) {} paintSaved(); return i === -1; }
  };
  function paintSaved() { var n = Saved.get().length, b = $("#saved-badge"); if (b) { b.hidden = n === 0; b.textContent = n; } }
  function paintAccount() { var d = $("#acct-dot"); if (d) d.hidden = !U; }
  var HEART = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';

  /* ---------- "Complete your setup" suggestions ---------- */
  var SETUP_MAP = {
    "CCTV": ["Cloud and storage", "Electricals", "Solar and back up systems"],
    "Alarm systems": ["Electricals", "Solar and back up systems", "Access Control"],
    "Access Control": ["Electricals", "Networking", "Alarm systems"],
    "Networking": ["Electricals", "Cloud and storage", "Solar and back up systems"],
    "Solar and back up systems": ["Electricals", "Electronics"],
    "Smart homes": ["Networking", "Electricals", "Access Control"],
    "Electricals": ["Solar and back up systems", "Electronics"],
    "Electronics": ["Electricals", "Networking"],
    "Cloud and storage": ["CCTV", "Networking"],
    "Servicing": ["CCTV", "Alarm systems"]
  };
  var SETUP_DEFAULT = ["Electricals", "Solar and back up systems", "Networking"];
  var HINTS = { "CCTV": "Cameras and recorders", "Cloud and storage": "Recorders and hard drives", "Electricals": "Power supplies and cables", "Solar and back up systems": "UPS and backup power", "Networking": "Switches, routers and Wi-Fi", "Access Control": "Locks, readers and keypads", "Alarm systems": "Sensors and sirens", "Electronics": "Monitors and components", "Smart homes": "Smart controls", "Servicing": "Maintenance and repairs" };
  function setupLink(c) { return '<a class="setup-cat" href="shop.html?cat=' + encodeURIComponent(c) + '">' + catIcon(c, 22) + "<span><b>" + esc(c) + "</b><small>" + esc(HINTS[c] || "Browse") + "</small></span></a>"; }
  function setupSection(p, all) {
    var cats = SETUP_MAP[p.category] || SETUP_DEFAULT, picks = [];
    cats.forEach(function (c) { all.filter(function (x) { return x.category === c && x.in_stock && x.id !== p.id; }).slice(0, 2).forEach(function (x) { if (picks.length < 4) picks.push(x); }); });
    return '<section class="setup"><h2>Complete your setup</h2><p class="muted" style="margin:6px 0 24px">Add-ons that go with this, ordered together.</p>' +
      (picks.length ? '<div class="shop-grid four" style="padding-bottom:24px">' + picks.map(card).join("") + "</div>" : "") +
      '<div class="setup-cats">' + cats.map(setupLink).join("") + "</div></section>";
  }

  /* ---------- product cards ---------- */
  function offer(p) { return p.old_price_ugx && p.old_price_ugx > p.price_ugx ? Math.round((1 - p.price_ugx / p.old_price_ugx) * 100) : 0; }
  function priceHtml(p) { return (offer(p) ? '<s class="old">' + ugx(p.old_price_ugx) + "</s> " : "") + ugx(p.price_ugx); }
  function heart(p, inline) {
    var on = Saved.has(p.id);
    return '<button class="p-heart' + (inline ? " inline" : "") + '" data-save="' + esc(p.id) + '" aria-pressed="' + on + '" aria-label="' + (on ? "Remove from shortlist" : "Add to shortlist") + '">' + HEART + (inline ? "<span>Shortlist</span>" : "") + "</button>";
  }
  function card(p, i) {
    var link = "product.html?slug=" + encodeURIComponent(p.slug);
    return '<article class="p"><div class="p-media"><a class="p-img" href="' + link + '" aria-label="' + esc(p.name) + '">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="' + (i < 10 ? "eager" : "lazy") + '" decoding="async"' + (i < 5 ? ' fetchpriority="high"' : "") + '>' : '<img class="ph" src="logo.svg" alt="">') + "</a>" +
      (offer(p) ? '<span class="p-tag">−' + offer(p) + "%</span>" : "") + heart(p) +
      '<button class="p-add" data-add="' + esc(p.id) + '"' + (p.in_stock ? "" : " disabled") + ">" + (p.in_stock ? "Add to basket" : "Out of stock") + "</button></div>" +
      '<div class="p-info"><div><a class="p-name" href="' + link + '" title="' + esc(p.name) + '">' + esc(p.name) + '</a><div class="p-cat">' + esc(p.category) + '</div></div><span class="p-price">' + priceHtml(p) + "</span></div></article>";
  }

  /* ---------- slide-in panels (basket + account) ---------- */
  function openDrawer(id) {
    closeDrawers(true);
    var d = $("#" + id), s = $("#scrim"); if (!d) return;
    if (id === "basket") basket($("#basket-body"), true); else account($("#account-body"));
    d.classList.add("open"); d.setAttribute("aria-hidden", "false"); s.hidden = false;
    requestAnimationFrame(function () { s.classList.add("on"); });
    document.documentElement.classList.add("noscroll");
    var c = d.querySelector("[data-close]"); if (c) c.focus();
  }
  function closeDrawers(keep) {
    document.querySelectorAll(".drawer.open").forEach(function (d) { d.classList.remove("open"); d.setAttribute("aria-hidden", "true"); });
    if (keep) return;
    var s = $("#scrim"); if (!s) return;
    s.classList.remove("on"); setTimeout(function () { if (!s.classList.contains("on")) s.hidden = true; }, 350);
    document.documentElement.classList.remove("noscroll");
  }

  /* ---------- basket (used by the slide-in panel and the cart page) ---------- */
  function suggest(l) {
    var have = {}, out = [];
    l.forEach(function (i) { if (i.cat) have[i.cat] = 1; });
    l.forEach(function (i) { (SETUP_MAP[i.cat] || []).forEach(function (c) { if (!have[c] && out.indexOf(c) === -1) out.push(c); }); });
    return out.length ? '<div class="b-suggest"><p class="b-sug-t">Complete your setup</p><div class="setup-cats">' + out.slice(0, 3).map(setupLink).join("") + "</div></div>" : "";
  }
  function basket(root, inDrawer) {
    var q = function (s) { return root.querySelector(s); };
    function draw() {
      var l = Cart.get();
      if (!l.length) { root.innerHTML = '<p class="lede" style="margin:8px 0 24px;font-size:20px">Your basket is empty.</p><a class="btn" href="shop.html">Browse the shop</a>'; return; }
      var lines = l.map(function (i) {
        return '<div class="line"><img src="' + esc(i.image || "logo.svg") + '" alt=""><div><b>' + esc(i.name) + '</b><div class="qty"><button aria-label="Remove one" data-q="' + esc(i.id) + '" data-d="-1">−</button>' + i.qty + '<button aria-label="Add one" data-q="' + esc(i.id) + '" data-d="1">+</button></div></div><span class="price">' + ugx(i.price * i.qty) + "</span></div>";
      }).join("");
      root.innerHTML = '<div class="' + (inDrawer ? "stack" : "split") + '" style="align-items:start"><div>' + lines + '<p class="price b-total">Total ' + ugx(Cart.total()) + "</p>" + suggest(l) + "</div>" +
        '<form class="form order"><h3>Your details</h3><input name="name" placeholder="Full name" required autocomplete="name"><input name="phone" placeholder="Phone number" required autocomplete="tel" inputmode="tel"><input name="email" type="email" placeholder="Email (optional)" autocomplete="email">' +
        '<select name="delivery_method" aria-label="Delivery"><option value="delivery">Deliver in Gulu</option><option value="collect">Collect in store, Pece Laroo</option></select><input name="address" placeholder="Delivery address in Gulu or town" required>' +
        '<select name="payment_method" aria-label="Payment method"><option value="mtn_momo">Pay with MTN Mobile Money</option><option value="airtel_money">Pay with Airtel Money</option><option value="pay_on_delivery">Pay on collection / delivery</option><option value="bank_transfer">Bank transfer</option></select>' +
        '<label class="check"><input type="checkbox" name="install"><span>Include an installation quote. Installation starts after a 60% deposit.</span></label>' +
        '<textarea name="notes" placeholder="Notes (optional)" rows="3"></textarea><input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="note err" role="alert" hidden></div><button class="btn go">Place order</button><a class="btn ghost wa" href="#">Order via WhatsApp instead ›</a><p class="muted" style="font-size:13px"><a href="delivery.html"><u>Delivery</u></a> · <a href="payments.html"><u>Payments</u></a> · <a href="returns.html"><u>Returns and warranty</u></a> · <a href="help.html"><u>Help</u></a></p></form></div>';
      q(".wa").href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, I would like to order: " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(Cart.total()) + ".");
      root.querySelectorAll("[data-q]").forEach(function (b) { b.onclick = function () { var it = Cart.get().filter(function (x) { return x.id === b.dataset.q; })[0]; Cart.setQty(b.dataset.q, it.qty + Number(b.dataset.d)); draw(); }; });
      var sel = q('[name="delivery_method"]'), addr = q('[name="address"]');
      sel.onchange = function () { var d = sel.value === "delivery"; addr.hidden = !d; addr.required = d; };
      q("form").onsubmit = submit;
      if (U) {
        q('[name="name"]').value = U.name || ""; q('[name="phone"]').value = U.phone || ""; q('[name="email"]').value = U.email || "";
        api("orders?select=address,delivery_method&order=created_at.desc&limit=1").then(function (r) { if (r && r[0] && r[0].delivery_method !== "collect" && r[0].address && !addr.value) addr.value = r[0].address; }).catch(function () {});
      }
    }
    function submit(e) {
      e.preventDefault(); var go = q(".go"), err = q(".err"), f = Object.fromEntries(new FormData(e.target)), l = Cart.get(), total = Cart.total();
      if (f.delivery_method === "collect") f.address = "Collect in store";
      var notes = (f.install ? "[Wants installation quote] " : "") + (f.notes || "");
      err.hidden = true; go.disabled = true; go.textContent = "Placing order…";
      var done = function (id) {
        var text = "New Doona order " + id + ": " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(total) + ". " + f.name + ", " + f.phone + ", " + f.address + ". Payment: " + f.payment_method + "." + (f.install ? " Please include an installation quote." : "");
        Cart.clear();
        root.innerHTML = '<div class="note ok" style="margin-top:8px">Your order reference is <b>' + esc(id) + "</b>. We will call you to confirm delivery and payment." + (f.install ? " We will also arrange a site survey for the installation." : "") + '</div><div class="row" style="margin-top:16px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent(text) + '">Confirm on WhatsApp</a><a class="btn ghost" href="track.html?ref=' + encodeURIComponent(id) + '">Track this order ›</a></div>';
        if (!inDrawer && document.querySelector("h1")) document.querySelector("h1").textContent = "Order received";
      };
      if (f.website) return done("pending");
      if (!LIVE) return done("pending");
      api("rpc/place_order", { method: "POST", body: { customer: { name: f.name, phone: f.phone, email: f.email, address: f.address, delivery_method: f.delivery_method, payment_method: f.payment_method, notes: notes }, items: l.map(function (i) { return { id: i.id, qty: i.qty }; }) } })
        .then(function (id) { done(String(id).slice(0, 8).toUpperCase()); })
        .catch(function () { err.textContent = "We could not save your order. Check your details and try again, or message us on WhatsApp."; err.hidden = false; go.disabled = false; go.textContent = "Place order"; });
    }
    draw();
  }

  /* ---------- account panel ---------- */
  function account(root) {
    var q = function (s) { return root.querySelector(s); };
    if (!LIVE) { root.innerHTML = '<p class="muted">Accounts switch on once the shop is connected to Supabase.</p>'; return; }
    if (U) {
      root.innerHTML = '<p class="lede" style="font-size:24px;margin-bottom:4px">Hello, ' + esc((U.name || U.email).split(" ")[0]) + '</p><p class="muted">' + esc(U.email) + '</p><h3 style="margin:28px 0 12px">Your orders</h3><div class="acc-orders"><p class="muted">Loading…</p></div><p style="margin-top:28px"><button class="btn ghost acc-out">Sign out</button></p>';
      api("orders?select=id,created_at,status,total_ugx,order_items(name,qty)&order=created_at.desc&limit=20").then(function (rows) {
        q(".acc-orders").innerHTML = rows && rows.length ? rows.map(function (o) {
          var ref = String(o.id).slice(0, 8).toUpperCase();
          return '<a class="acc-order" href="track.html?ref=' + ref + '"><div><b>#' + ref + '</b><span class="muted"> · ' + new Date(o.created_at).toLocaleDateString("en-UG", { day: "numeric", month: "short" }) + '</span></div><div class="muted">' + (o.order_items || []).map(function (i) { return i.qty + " × " + esc(i.name); }).join(", ") + '</div><div class="acc-meta"><span>' + ugx(o.total_ugx) + '</span><span class="status">' + esc(o.status) + "</span></div></a>";
        }).join("") : '<p class="muted">No orders yet. Orders you place while signed in show up here.</p>';
      }).catch(function () { q(".acc-orders").innerHTML = '<p class="muted">We could not load your orders.</p>'; });
      q(".acc-out").onclick = function () { saveU(null); account(root); };
      return;
    }
    root.innerHTML = '<p class="muted" style="margin-bottom:16px">Track your orders and check out faster. You can still order without an account.</p><div class="chips"><button class="chip" data-tab="in" aria-pressed="true">Sign in</button><button class="chip" data-tab="up" aria-pressed="false">Create account</button></div>' +
      '<form class="form f-in" style="max-width:none"><input name="email" type="email" placeholder="Email" required autocomplete="username"><input name="password" type="password" placeholder="Password" required autocomplete="current-password"><div class="note" role="alert" hidden></div><button class="btn">Sign in</button><button type="button" class="btn ghost f-forgot" style="justify-self:start;padding-left:0">Forgot your password?</button></form>' +
      '<form class="form f-up" style="max-width:none" hidden><input name="name" placeholder="Full name" required autocomplete="name"><input name="phone" placeholder="Phone number" required autocomplete="tel" inputmode="tel"><input name="email" type="email" placeholder="Email" required autocomplete="email"><input name="password" type="password" minlength="6" placeholder="Password (6 or more characters)" required autocomplete="new-password"><div class="note" role="alert" hidden></div><button class="btn">Create account</button></form>';
    root.querySelectorAll("[data-tab]").forEach(function (b) { b.onclick = function () { var up = b.dataset.tab === "up"; root.querySelectorAll("[data-tab]").forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); q(".f-in").hidden = up; q(".f-up").hidden = !up; }; });
    function handle(form, call) {
      form.onsubmit = function (e) {
        e.preventDefault(); var n = form.querySelector(".note"), b = form.querySelector(".btn"), f = Object.fromEntries(new FormData(form)); n.hidden = true; b.disabled = true;
        call(f).then(function (j) {
          if (j && j.access_token) { saveU(toU(j)); account(root); }
          else { n.className = "note ok"; n.textContent = "We sent a confirmation link to your email. Confirm it, then sign in."; n.hidden = false; b.disabled = false; }
        }).catch(function (er) { n.className = "note"; n.textContent = er.message; n.hidden = false; b.disabled = false; });
      };
    }
    q(".f-forgot").onclick = function () {
      var form = q(".f-in"), em = form.querySelector('[name="email"]'), n = form.querySelector(".note");
      if (!em.value.trim()) { n.className = "note"; n.textContent = "Type your email above first, then press Forgot your password."; n.hidden = false; em.focus(); return; }
      uCall("recover?redirect_to=" + encodeURIComponent(location.origin + "/reset.html"), { email: em.value.trim() })
        .then(function () { n.className = "note ok"; n.textContent = "If that email has an account, a reset link is on its way. Check your inbox and spam folder."; n.hidden = false; })
        .catch(function (er) { n.className = "note"; n.textContent = er.message; n.hidden = false; });
    };
    handle(q(".f-in"), function (f) { return uCall("token?grant_type=password", { email: f.email.trim(), password: f.password }); });
    handle(q(".f-up"), function (f) { return uCall("signup", { email: f.email.trim(), password: f.password, data: { name: f.name, phone: f.phone } }); });
  }

  /* ---------- photo helpers for the site survey ---------- */
  function shrink(file) {
    return new Promise(function (res) {
      try {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          c.toBlob(function (b) { res(b || file); }, "image/jpeg", 0.8);
        };
        img.onerror = function () { res(file); }; img.src = url;
      } catch (e) { res(file); }
    });
  }
  function uploadPhoto(path, blob) {
    return userToken().then(function (tok) {
      var k = CFG.SUPABASE_ANON_KEY, h = { apikey: k, "Content-Type": blob.type || "image/jpeg" };
      if (tok) h.Authorization = "Bearer " + tok; else if (k.indexOf("eyJ") === 0) h.Authorization = "Bearer " + k;
      return fetch(CFG.SUPABASE_URL + "/storage/v1/object/site-photos/" + path, { method: "POST", headers: h, body: blob });
    }).then(function (r) { if (!r.ok) throw new Error("upload"); return path; });
  }

  document.addEventListener("click", function (e) {
    var h = e.target.closest("[data-save]");
    if (h) {
      var on = Saved.toggle(h.dataset.save); h.setAttribute("aria-pressed", on); h.setAttribute("aria-label", on ? "Remove from shortlist" : "Add to shortlist");
      if (document.body.dataset.page === "saved" && !on) pages.saved();
      return;
    }
    var b = e.target.closest("[data-add]"); if (!b) return;
    getProducts().then(function (ps) {
      var p = ps.filter(function (x) { return String(x.id) === b.dataset.add; })[0]; if (!p) return;
      Cart.add(p); var old = b.textContent; b.textContent = "Added"; setTimeout(function () { b.textContent = old; }, 1400);
      if (document.body.dataset.page !== "cart") openDrawer("basket");
    });
  });

  /* ---------- pages ---------- */
  var pages = {
    home: function () {
      var tc = $("#tc");
      if (tc) {
        var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Kampala", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
        var tick = function () { if (!document.hidden) tc.textContent = "GULU " + fmt.format(new Date()); };
        tick(); setInterval(tick, 1000);
      }
      var root = $("#cats");
      if (root) root.innerHTML = CATEGORIES.map(function (c, i) {
        return '<div class="reveal" data-delay="' + (i % 5) * 60 + '"><a class="cat" href="shop.html?cat=' + encodeURIComponent(c[0]) + '">' + icon(c[1], 34) + "<span>" + esc(c[0]) + "</span></a></div>";
      }).join("");
      var bsec = $("#brand-sec"), broot = $("#brands");
      if (bsec) {
        var paintBrands = function (all) {
          var m = {}, label = {};
          all.forEach(function (p) { if (p.brand) { var k = p.brand.toLowerCase(); m[k] = (m[k] || 0) + 1; label[k] = label[k] || p.brand; } });
          var names = Object.keys(m).sort(function (x, y) { return m[y] - m[x] || x.localeCompare(y); }).map(function (k) { return { name: label[k], n: m[k] }; });
          FEATURED_BRANDS.forEach(function (b) { if (!m[b.toLowerCase()]) names.push({ name: b, n: 0 }); });
          bsec.hidden = !names.length;
          broot.innerHTML = names.map(function (b, i) {
            var href = b.n ? "shop.html?brand=" + encodeURIComponent(b.name) : "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, do you stock " + b.name + " products? Please send prices.");
            return '<div class="reveal" data-delay="' + i * 60 + '"><a class="brand" href="' + href + '"><b>' + esc(b.name) + "</b><span>" + (b.n ? b.n + (b.n === 1 ? " product" : " products") : "Ask us about stock") + "</span></a></div>";
          }).join("");
          reveal();
        };
        getProducts(paintBrands).then(paintBrands);
      }
      var reel = $("#reel");
      if (reel) {
        var step = function () { var s = reel.querySelector(".slide"); return s ? s.getBoundingClientRect().width + 16 : 300; };
        var next = function () { var end = reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 8; reel.scrollTo({ left: end ? 0 : reel.scrollLeft + step(), behavior: "smooth" }); };
        $("#reel-next").onclick = next;
        $("#reel-prev").onclick = function () { reel.scrollTo({ left: reel.scrollLeft <= 4 ? reel.scrollWidth : reel.scrollLeft - step(), behavior: "smooth" }); };
        var timer = null, stop = function () { clearInterval(timer); timer = null; }, play = function () { if (timer || matchMedia("(prefers-reduced-motion: reduce)").matches) return; timer = setInterval(next, 4500); };
        ["mouseenter", "touchstart", "focusin"].forEach(function (ev) { reel.addEventListener(ev, stop, { passive: true }); });
        ["mouseleave", "focusout"].forEach(function (ev) { reel.addEventListener(ev, function () { if (visible) play(); }); });
        var visible = false;
        if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; visible ? play() : stop(); }, { threshold: 0.3 }).observe(reel);
        /* ---- click a photo to open the gallery ---- */
        var slides = Array.prototype.slice.call(reel.querySelectorAll(".slide")), items = [], starts = [];
        slides.forEach(function (s) {
          var cap = (s.querySelector("figcaption") || {}).textContent || "", imgs = [s.querySelector("img").getAttribute("src")].concat((s.dataset.more || "").split(",").filter(Boolean));
          starts.push(items.length);
          imgs.forEach(function (src, k) { items.push({ src: src, cap: cap, n: k + 1, of: imgs.length }); });
        });
        var lb = document.createElement("div"); lb.className = "lb"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo gallery");
        lb.innerHTML = '<button class="lb-x" aria-label="Close">×</button><button class="lb-nav lb-prev" aria-label="Previous photo">‹</button><figure><img id="lb-img" alt=""><figcaption id="lb-cap"></figcaption></figure><button class="lb-nav lb-next" aria-label="Next photo">›</button>';
        document.body.appendChild(lb);
        var cur = 0, opener = null, limg = lb.querySelector("#lb-img"), lcap = lb.querySelector("#lb-cap");
        function show(i) {
          cur = (i + items.length) % items.length; var it = items[cur];
          limg.style.opacity = 0;
          setTimeout(function () { limg.src = it.src; limg.alt = it.cap; lcap.textContent = it.cap + (it.of > 1 ? " · photo " + it.n + " of " + it.of : ""); limg.style.opacity = 1; }, 120);
          [cur + 1, cur - 1].forEach(function (j) { var p = new Image(); p.src = items[(j + items.length) % items.length].src; });
        }
        function openLb(i, from) { opener = from; stop(); lb.hidden = false; document.documentElement.classList.add("noscroll"); show(i); lb.querySelector(".lb-x").focus(); }
        function closeLb() { lb.hidden = true; document.documentElement.classList.remove("noscroll"); if (opener) opener.focus(); if (visible) play(); }
        slides.forEach(function (s, idx) {
          s.onclick = function () { openLb(starts[idx], s); };
          s.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLb(starts[idx], s); } };
        });
        lb.querySelector(".lb-x").onclick = closeLb;
        lb.querySelector(".lb-prev").onclick = function () { show(cur - 1); };
        lb.querySelector(".lb-next").onclick = function () { show(cur + 1); };
        lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") closeLb(); });
        document.addEventListener("keydown", function (e) { if (lb.hidden) return; if (e.key === "Escape") closeLb(); else if (e.key === "ArrowRight") show(cur + 1); else if (e.key === "ArrowLeft") show(cur - 1); });
        var sx = null; lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
        lb.addEventListener("touchend", function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); });
      }
      reveal();
    },
    shop: function () {
      var root = $("#shop-root"), qs = new URLSearchParams(location.search), cat = qs.get("cat") || "All", brand = qs.get("brand") || "", all = [], cats = [], brands = [];
      function draw() {
        root.innerHTML = '<div class="chips chips-scroll" role="group" aria-label="Filter by category">' + cats.map(function (c) { return '<button class="chip" aria-pressed="' + (c === cat) + '" data-cat="' + esc(c) + '">' + catIcon(c, 16) + esc(c) + "</button>"; }).join("") + "</div>" +
          (brands.length ? '<div class="chips chips-scroll chips-brand" role="group" aria-label="Filter by brand"><span class="chips-label">Brand</span>' + ["All brands"].concat(brands).map(function (b) { return '<button class="chip" aria-pressed="' + ((b === "All brands" && !brand) || b === brand) + '" data-brand="' + esc(b) + '">' + esc(b) + "</button>"; }).join("") + "</div>" : "") +
          (function () {
            var list = all.filter(function (p) { return (cat === "All" || p.category === cat) && (!brand || p.brand === brand); });
            var what = [brand, cat !== "All" ? cat : ""].filter(Boolean).join(" ");
            return list.length ? '<div class="shop-grid">' + list.map(card).join("") + "</div>" : '<div class="empty"><p class="lede" style="margin:0 auto 20px">No ' + esc(what || "products") + ' here yet.</p><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, do you have " + (what || "more") + " products?") + '">Ask us on WhatsApp</a></div>';
          })();
        root.querySelectorAll("[data-cat]").forEach(function (b) { b.onclick = function () { cat = b.dataset.cat; draw(); }; });
        root.querySelectorAll("[data-brand]").forEach(function (b) { b.onclick = function () { brand = b.dataset.brand === "All brands" ? "" : b.dataset.brand; draw(); }; });
      }
      function render(data) {
        all = data; var names = CATEGORIES.map(function (c) { return c[0]; }); all.forEach(function (p) { if (names.indexOf(p.category) === -1) names.push(p.category); });
        cats = ["All"].concat(names); if (cats.indexOf(cat) === -1) cat = "All";
        brands = []; all.forEach(function (p) { if (p.brand && brands.indexOf(p.brand) === -1) brands.push(p.brand); }); brands.sort();
        if (brand && brands.indexOf(brand) === -1) brand = "";
        draw();
      }
      getProducts(render).then(render);
    },
    product: function () {
      var root = $("#product-root"), slug = new URLSearchParams(location.search).get("slug");
      getProducts().then(function (all) {
        var p = all.filter(function (x) { return x.slug === slug; })[0];
        if (!p) { root.innerHTML = "<h1>Product not found</h1><p style=\"margin-top:16px\"><a class=\"btn ghost\" href=\"shop.html\">Back to the shop ›</a></p>"; return; }
        document.title = p.name + " | Doona";
        root.innerHTML = '<div class="split">' + (p.image_url ? '<img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" style="aspect-ratio:1;object-fit:cover">' : "") +
          '<div><span class="pill">' + esc(p.category) + "</span>" + (p.brand ? ' <span class="pill">' + esc(p.brand) + "</span>" : "") + '<h1 style="font-size:clamp(32px,5vw,52px)">' + esc(p.name) + '</h1><p class="lede" style="margin:16px 0">' + esc(p.description) + '</p><p class="price" style="font-size:28px;margin-bottom:24px">' + priceHtml(p) +
          '</p><div class="row"><button class="btn" data-add="' + esc(p.id) + '"' + (p.in_stock ? "" : " disabled") + ">" + (p.in_stock ? "Add to basket" : "Out of stock") + '</button>' + heart(p, true) + '<a class="btn ghost" href="contact.html">Ask about installation ›</a></div></div></div>';
        root.insertAdjacentHTML("beforeend", setupSection(p, all)); reveal();
      });
    },
    cart: function () { basket($("#cart-root"), false); },
    assess: function () {
      var root = $("#assess-root");
      var SQ = {
        "CCTV installation & maintenance": ["How many cameras do you think you need?", ["1 to 4", "5 to 8", "9 to 16", "More than 16", "Not sure"]],
        "Access control & time attendance": ["What do you want to control?", ["Doors", "Gates", "Doors and gates"]],
        "Solar systems": ["What should the solar power?", ["Lights and small devices", "A whole home or office", "A business with heavy equipment", "Not sure"]],
        "General electrical wiring": ["What kind of wiring job is it?", ["New building", "Rewiring", "Repairs or extra points", "Industrial work"]],
        "Internet installation": ["Which connection would you prefer?", ["Fibre", "Wireless", "Not sure"]],
        "Fire & alarm systems": ["How many floors or buildings?", ["One floor", "2 to 3 floors", "Several buildings"]],
        "Electric fence installation": ["Roughly how long is the perimeter?", ["Under 50 m", "50 to 150 m", "More than 150 m", "Not sure"]],
        "Burglar alarm & panic systems": ["How many doors and windows need sensors?", ["Up to 5", "6 to 15", "More than 15", "Not sure"]],
        "Automatic gates & barriers": ["What type of gate is it?", ["Sliding gate", "Swing gate", "Boom barrier", "Not sure"]],
        "Intercom & video door phones": ["How many entrances or flats?", ["One", "2 to 5", "6 or more"]],
        "Structured cabling & Wi-Fi networks": ["How many network points do you need?", ["Under 10", "10 to 30", "More than 30", "Not sure"]],
        "UPS & power backup": ["What must keep running in a power cut?", ["Computers and tills", "Cameras and alarms", "Lights and fridge", "The whole building"]]
      };
      var GEN = [
        ["What kind of property is it?", ["Home", "Shop or business", "Office", "School or institution", "Farm or large compound", "Factory or warehouse"], "Property"],
        ["Do you already have a system?", ["No, starting fresh", "Yes, it needs repair or an upgrade"], "Existing system"],
        ["When do you need it?", ["As soon as possible", "This month", "Just planning"], "Timing"]
      ];
      var pre = new URLSearchParams(location.search).get("services");
      var sel = pre ? pre.split("|").filter(function (t) { return SERVICE_TITLES.indexOf(t) > -1; }) : [], qs = [], ans = [], i = 0;
      var head = function (n, total) { return '<p class="muted">Question ' + n + " of " + total + '</p><div class="bar"><span style="width:' + ((n - 1) / total * 100) + '%"></span></div>'; };

      function pick() {
        root.innerHTML = '<div class="fade-page"><h2 style="font-size:clamp(28px,4vw,40px)">Which services do you need?</h2><p class="muted" style="margin:8px 0 24px">Tap to select. You can choose more than one.</p><div class="picks">' +
          SERVICE_TITLES.map(function (t) { return '<button type="button" class="pick" aria-pressed="' + (sel.indexOf(t) > -1) + '" data-t="' + esc(t) + '"><span class="tick"></span>' + esc(t) + "</button>"; }).join("") +
          '</div><div class="row" style="margin-top:28px"><button class="btn" id="go"' + (sel.length ? "" : " disabled") + '>Continue</button><span class="muted" id="cnt">' + (sel.length ? sel.length + " selected" : "") + "</span></div></div>";
        root.querySelectorAll(".pick").forEach(function (b) {
          b.onclick = function () {
            var t = b.dataset.t, k = sel.indexOf(t); if (k > -1) sel.splice(k, 1); else sel.push(t);
            b.setAttribute("aria-pressed", k === -1); $("#go").disabled = !sel.length; $("#cnt").textContent = sel.length ? sel.length + " selected" : "";
          };
        });
        $("#go").onclick = function () {
          sel.sort(function (a, b) { return SERVICE_TITLES.indexOf(a) - SERVICE_TITLES.indexOf(b); });
          qs = sel.map(function (t) { return { q: SQ[t][0], a: SQ[t][1], label: t }; }).concat(GEN.map(function (g) { return { q: g[0], a: g[1], label: g[2] }; }));
          ans = []; i = 0; ask();
        };
      }
      function ask() {
        var x = qs[i];
        root.innerHTML = '<div class="fade-page">' + head(i + 1, qs.length) + '<span class="pill" style="margin-top:20px">' + esc(x.label) + '</span><h2 style="font-size:clamp(26px,4vw,38px);margin:4px 0 24px">' + esc(x.q) + '</h2><div class="opts">' +
          x.a.map(function (o) { return '<button class="opt" data-a="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + '</div><p style="margin-top:20px"><button class="btn ghost" id="back">‹ Back</button></p></div>';
        root.querySelectorAll(".opt").forEach(function (b) { b.onclick = function () { ans[i] = b.dataset.a; i++; i < qs.length ? ask() : result(); }; });
        $("#back").onclick = function () { if (i === 0) pick(); else { i--; ask(); } };
      }
      function result() {
        var note = "Services wanted: " + sel.join(", ") + ". " + qs.map(function (x, n) { return x.label + ": " + ans[n]; }).join(". ") + ".";
        root.innerHTML = '<div class="fade-page"><h2 style="font-size:clamp(28px,4vw,40px)">Your brief</h2><p class="muted" style="margin:8px 0 24px">Send this to us and we will come back with a quote or a site visit.</p><dl class="a-dl brief">' +
          qs.map(function (x, n) { return "<dt>" + esc(x.label) + "</dt><dd>" + esc(ans[n]) + "</dd>"; }).join("") + '</dl><div class="row" style="margin-top:28px"><a class="btn" href="contact.html?service=' + encodeURIComponent(sel[0]) + "&note=" + encodeURIComponent(note) + '">Request a quote</a><a class="btn ghost" href="survey.html?services=' + encodeURIComponent(sel.join("|")) + '">Book a site survey ›</a></div>' +
          '<div class="row" style="margin-top:12px"><a class="btn ghost" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona. " + note) + '">Send on WhatsApp ›</a><button class="btn ghost" id="again">Start again</button></div><p class="muted" style="margin-top:20px;font-size:14px">Installation starts after a 60% deposit of the agreed quote.</p></div>';
        $("#again").onclick = function () { sel = []; ans = []; i = 0; pick(); };
      }
      pick();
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
      var f = $("#survey"), pre = new URLSearchParams(location.search).get("services"), files = [];
      var d = $("#visit"); d.min = new Date().toISOString().slice(0, 10);
      if (pre) { var want = pre.split("|"); f.querySelectorAll('input[name="services"]').forEach(function (c) { if (want.indexOf(c.value) > -1) c.checked = true; }); }
      var input = $("#photos"), thumbs = $("#thumbs");
      function paint() {
        thumbs.innerHTML = files.map(function (fl, i) { return '<div class="thumb"><img src="' + URL.createObjectURL(fl) + '" alt=""><button type="button" data-rm="' + i + '" aria-label="Remove photo">×</button></div>'; }).join("");
        $("#photo-count").textContent = files.length ? files.length + " of 5 added" : "";
      }
      input.onchange = function () { Array.prototype.slice.call(input.files).forEach(function (fl) { if (files.length < 5 && /^image\//.test(fl.type)) files.push(fl); }); input.value = ""; paint(); };
      thumbs.onclick = function (e) { var b = e.target.closest("[data-rm]"); if (!b) return; files.splice(Number(b.dataset.rm), 1); paint(); };
      f.onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(f), r = Object.fromEntries(fd), go = $("#ssend"), err = $("#serr");
        r.services = fd.getAll("services").join(", "); r.existing = fd.getAll("existing").join(", ");
        var row = { name: r.name, phone: r.phone, area: r.area, visit_date: r.visit_date || null, property_type: r.property || "", size: r.size || "", walls: r.walls || "", existing_systems: r.existing, power: r.power || "", internet: r.internet || "", services: r.services, timing: r.timing || "", notes: r.notes || "" };
        var text = "Site survey from " + row.name + " (" + row.phone + "). Area: " + row.area + ". Property: " + row.property_type + ", " + (row.size || "size not given") + ". Walls: " + (row.walls || "-") + ". Existing: " + (row.existing_systems || "-") + ". Power: " + (row.power || "-") + ". Internet: " + (row.internet || "-") + ". Needs: " + (row.services || "-") + ". Start: " + (row.timing || "-") + ". Visit date: " + (row.visit_date || "-") + ". Notes: " + (row.notes || "-");
        err.hidden = true;
        var done = function (failed) {
          f.outerHTML = '<div class="note ok">Thank you. We have your brief and will call you to arrange the visit. Installation starts after a 60% deposit of the agreed quote.' + (failed ? " " + failed + (failed === 1 ? " photo" : " photos") + " could not upload, so please send " + (failed === 1 ? "it" : "them") + " on WhatsApp." : "") + '</div><div class="row" style="margin-top:20px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, I just sent a site survey (" + row.name + "). Here are photos of the site.") + '">Send site photos on WhatsApp</a><a class="btn ghost" href="index.html">Back to home ›</a></div>';
          document.querySelector("h1").textContent = "Brief received";
        };
        if (r.website) return done(0);
        if (!LIVE) { location.href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent(text); return; }
        go.disabled = true; go.textContent = "Sending…";
        var folder = window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2), paths = [], failed = 0;
        files.reduce(function (p, fl, i) {
          return p.then(function () {
            go.textContent = "Uploading photo " + (i + 1) + " of " + files.length + "…";
            return shrink(fl).then(function (b) { return uploadPhoto(folder + "/" + (i + 1) + ".jpg", b); }).then(function (path) { paths.push(path); }).catch(function () { failed++; });
          });
        }, Promise.resolve()).then(function () {
          if (paths.length) row.photos = paths.join("\n");
          go.textContent = "Sending…";
          return api("site_surveys", { method: "POST", headers: { Prefer: "return=minimal" }, body: row });
        }).then(function () { done(failed); })
          .catch(function () { err.hidden = false; go.disabled = false; go.textContent = "Send site brief"; });
      };
    },
    "help-centre": function () {
      var q = $("#help-q"), items = Array.prototype.slice.call(document.querySelectorAll(".faq[data-topic]")), chips = document.querySelectorAll("[data-topic-btn]"), count = $("#help-count"), none = $("#help-empty"), topic = "All";
      $("#help-status").innerHTML = statusHtml();
      function run() {
        var words = q.value.toLowerCase().split(/\s+/).filter(Boolean), n = 0;
        items.forEach(function (d) { var t = d.textContent.toLowerCase(), ok = (topic === "All" || d.dataset.topic === topic) && words.every(function (w) { return t.indexOf(w) > -1; }); d.hidden = !ok; if (ok) n++; });
        if (words.length) items.forEach(function (d) { if (!d.hidden) d.open = n <= 3; });
        count.textContent = n + (n === 1 ? " answer" : " answers"); none.hidden = n > 0;
      }
      q.oninput = run;
      chips.forEach(function (c) { c.onclick = function () { topic = c.dataset.topicBtn; chips.forEach(function (x) { x.setAttribute("aria-pressed", x === c); }); run(); }; });
      run();
    },
    reset: function () {
      var box = $("#reset-box"), h = new URLSearchParams(location.hash.replace(/^#/, "")), tok = h.get("access_token"), type = h.get("type");
      if (!tok || type !== "recovery") { box.innerHTML = '<div class="note">' + esc(h.get("error_description") ? h.get("error_description").replace(/\+/g, " ") : "This reset link is not valid, or it has expired.") + '</div><p style="margin-top:20px"><a class="btn" href="index.html">Back to the site</a></p><p class="muted" style="margin-top:12px;font-size:14px">Open the account menu, choose Sign in, then Forgot your password, to get a new link.</p>'; return; }
      var f = $("#reset-form"); f.hidden = false;
      f.onsubmit = function (e) {
        e.preventDefault(); var d = Object.fromEntries(new FormData(f)), n = f.querySelector(".note"), b = f.querySelector(".btn"); n.hidden = true;
        if (d.password !== d.again) { n.className = "note"; n.textContent = "The two passwords do not match."; n.hidden = false; return; }
        b.disabled = true; b.textContent = "Saving…";
        fetch(CFG.SUPABASE_URL + "/auth/v1/user", { method: "PUT", headers: { apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ password: d.password }) })
          .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.msg || j.message || "Could not save the new password"); return j; }); })
          .then(function () { history.replaceState(null, "", location.pathname); f.outerHTML = '<div class="note ok">Your password has been changed.</div><p style="margin-top:20px" class="row"><a class="btn" href="index.html">Go to the site</a><a class="btn ghost" href="admin.html">Staff sign in ›</a></p>'; })
          .catch(function (er) { n.className = "note"; n.textContent = er.message; n.hidden = false; b.disabled = false; b.textContent = "Save new password"; });
      };
    },
    saved: function () {
      var root = $("#saved-root");
      var paint = function (all) {
        var ids = Saved.get(), list = all.filter(function (p) { return ids.indexOf(String(p.id)) > -1; });
        if (!list.length) { root.innerHTML = '<div class="empty"><p class="lede" style="margin:0 auto 20px">Your shortlist is empty. Tap the heart on any product to keep it here.</p><a class="btn" href="shop.html">Browse the shop</a></div>'; return; }
        var text = "Hello Doona, please give me a kit price for these, installation included: " + list.map(function (p) { return p.name; }).join(", ") + ".";
        root.innerHTML = '<div class="shop-grid" style="padding-bottom:32px">' + list.map(card).join("") + '</div><div class="row" style="padding-bottom:96px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent(text) + '">Ask for a kit price on WhatsApp</a><a class="btn ghost" href="survey.html">Book a site survey ›</a></div>';
        reveal();
      };
      getProducts(paint).then(paint);
    },
    deals: function () {
      var root = $("#deals-root");
      var paint = function (all) {
        var list = all.filter(function (p) { return offer(p) > 0 && p.in_stock; });
        var ask = '<a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, do you have any offers or kit packages right now?") + '">Ask about kit prices</a>';
        root.innerHTML = list.length ? '<div class="shop-grid" style="padding-bottom:32px">' + list.map(card).join("") + '</div><div class="row" style="padding-bottom:96px">' + ask + '<span class="muted">Buying several items? We price full kits including installation.</span></div>'
          : '<div class="empty"><p class="lede" style="margin:0 auto 20px">No offers on the shelf right now.</p>' + ask + "</div>";
        reveal();
      };
      getProducts(paint).then(paint);
    },
    careers: function () {
      var f = $("#apply");
      f.onsubmit = function (e) {
        e.preventDefault();
        var fd = new FormData(f), r = Object.fromEntries(fd), go = $("#asend"), err = $("#aerr");
        var row = { name: r.name, phone: r.phone, role: r.role, skills: fd.getAll("skills").join(", "), experience: r.experience || "", area: r.area || "", message: r.message || "" };
        var ok = function () { f.outerHTML = '<div class="note ok">Thank you. We have your details and will call you if there is a fit.</div>'; };
        err.hidden = true;
        if (r.website) return ok();
        if (!LIVE) { location.href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Job enquiry: " + row.name + " (" + row.phone + "), " + row.role + ". Skills: " + (row.skills || "-") + ". Experience: " + (row.experience || "-") + ". " + row.message); return; }
        go.disabled = true; go.textContent = "Sending…";
        api("job_applications", { method: "POST", headers: { Prefer: "return=minimal" }, body: row }).then(ok)
          .catch(function () { err.hidden = false; go.disabled = false; go.textContent = "Send my details"; });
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

  /* give every unlabelled field an accessible name (placeholders alone are not read reliably) */
  function labelise(root) {
    (root || document).querySelectorAll("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([aria-label]), textarea:not([aria-label]), select:not([aria-label])").forEach(function (el) {
      if (el.id && document.querySelector('label[for="' + el.id + '"]')) return; if (el.closest("label")) return;
      var t = el.getAttribute("placeholder") || el.getAttribute("name"); if (t) el.setAttribute("aria-label", t);
    });
  }
  if ("MutationObserver" in window) new MutationObserver(function () { labelise(); }).observe(document.body, { childList: true, subtree: true });
  chrome();
  labelise();
  var run = pages[document.body.dataset.page]; if (run) run();
  reveal();
})();
