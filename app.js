(function () {
  var CFG = window.DOONA_CONFIG || {};
  var LIVE = CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_URL.indexOf("YOUR-") === -1;
  var SITE = { tel: ["0394 714 526", "0394 754 686"], wa: "256756249404", waShow: "0756 249 404 / 0772 766 645", email: "doonacctv.hub@gmail.com", address: "Pece Laroo, Queen's Avenue Road, Gulu City, Northern Uganda", hours: "Mon–Sat, 8:00am–5:30pm", emergency: "Emergency support 24/7" };
  var SERVICE_TITLES = ["CCTV installation & maintenance", "Access control & time attendance", "Solar systems", "General electrical wiring", "Internet installation", "Fire & alarm systems", "Electric fence installation", "Burglar alarm & panic systems", "Automatic gates & barriers", "Intercom & video door phones", "Structured cabling & Wi-Fi networks", "UPS & power backup", "GPS vehicle tracking"];
  var DEMO = [
    { id: "demo-1", slug: "bullet-camera-2mp", name: "2MP Bullet Camera", category: "CCTV", description: "Weatherproof outdoor camera with night vision.", price_ugx: 120000, image_url: "installer.jpg", in_stock: true },
    { id: "demo-2", slug: "dvr-8-channel", name: "8-Channel DVR", category: "CCTV", description: "Records up to 8 cameras. Remote viewing from your phone.", price_ugx: 450000, image_url: "control-room.jpg", in_stock: true },
    { id: "demo-3", slug: "keypad-access", name: "Keypad Access Controller", category: "Access control", description: "Code and card entry for doors and gates.", price_ugx: 280000, image_url: "gate.jpg", in_stock: true },
    { id: "demo-4", slug: "electric-fence-kit", name: "Electric Fence Energiser Kit", category: "Electric fence", description: "Perimeter protection with alarm output.", price_ugx: 850000, image_url: "gate.jpg", in_stock: true }
  ];
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ugx = function (n) { return "UGX " + Number(n).toLocaleString("en-UG"); };
  var tel = function (t) { return "tel:" + t.replace(/\s/g, ""); };

  /* ---------- Supabase (plain fetch, no library) ---------- */
  function api(path, opts) {
    opts = opts || {};
    return fetch(CFG.SUPABASE_URL + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: Object.assign({ apikey: CFG.SUPABASE_ANON_KEY, Authorization: "Bearer " + CFG.SUPABASE_ANON_KEY, "Content-Type": "application/json" }, opts.headers || {}),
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

  /* ---------- header + footer ---------- */
  function chrome() {
    var page = document.body.dataset.page;
    var links = [["index.html", "Home", "home"], ["services.html", "Services", "services"], ["shop.html", "Shop", "shop"], ["assess.html", "Find your setup", "assess"], ["contact.html", "Contact", "contact"]];
    $("#site-header").innerHTML = '<header class="nav"><div class="wrap"><a href="index.html" aria-label="Doona home"><img class="logo" src="logo.svg" alt="Doona"></a><nav id="menu" aria-label="Main">' +
      links.map(function (l) { return '<a href="' + l[0] + '"' + (l[2] === page ? ' aria-current="page"' : "") + ">" + l[1] + "</a>"; }).join("") + '</nav><div class="tools">' + themeButton() +
      '<a href="cart.html" class="icon-btn" aria-label="Cart"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg><span class="badge" id="badge" hidden></span></a>' +
      '<button class="icon-btn menu-btn" id="menu-btn" aria-label="Menu" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg></button></div></div></header>';
    $("#site-footer").innerHTML = '<footer class="footer"><div class="wrap"><div class="cols"><div><h4>Visit</h4><p>' + SITE.address + "</p><p>" + SITE.hours + "</p></div><div><h4>Call or message</h4>" +
      SITE.tel.map(function (t) { return '<p><a href="' + tel(t) + '">' + t + "</a></p>"; }).join("") + '<p><a href="https://wa.me/' + SITE.wa + '">WhatsApp ' + SITE.waShow + '</a></p><p><a href="mailto:' + SITE.email + '">' + SITE.email + '</a></p></div><div><h4>Explore</h4><p><a href="services.html">Services</a></p><p><a href="shop.html">Shop</a></p><p><a href="assess.html">Find your setup</a></p><p><a href="track.html">Track an order</a></p><p><a href="contact.html">Request a quote</a></p></div></div><p>© ' + new Date().getFullYear() + " Doona Security &amp; Surveillance. All rights reserved. " + SITE.emergency + ".</p></div></footer>";
    var chat = document.createElement("div"); chat.className = "chat";
    chat.innerHTML = '<div class="chat-panel" id="chat-panel" hidden><div class="chat-head"><b>Doona</b><span>Usually replies within minutes</span></div><div class="chat-body"><p class="bubble">Hi 👋 How can we help you today?</p><div class="chat-opts"><a href="contact.html">Get a quote</a><a href="assess.html">Find my setup</a><a href="shop.html">Order equipment</a><a href="track.html">Track an order</a><a href="https://wa.me/' + SITE.wa + '">Chat on WhatsApp</a></div><p class="muted" style="font-size:13px;margin-top:12px">Prefer to call? <a href="' + tel(SITE.tel[0]) + '"><u>' + SITE.tel[0] + '</u></a></p></div></div><button class="chat-btn" id="chat-btn" aria-label="Chat with us" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.1-4.5A8 8 0 1 1 21 12z"/></svg></button>';
    document.body.appendChild(chat);
    $("#chat-btn").onclick = function () { var p = $("#chat-panel"); p.hidden = !p.hidden; this.setAttribute("aria-expanded", !p.hidden); };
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
    return '<article class="tile reveal"><div class="body"><span class="pill">' + esc(p.category) + '</span><h3><a href="product.html?slug=' + encodeURIComponent(p.slug) + '">' + esc(p.name) + "</a></h3><p>" + esc(p.description) + "</p></div>" +
      (p.image_url ? '<div class="img"><img src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '" loading="lazy"></div>' : "") +
      '<div class="foot row" style="justify-content:space-between"><span class="price">' + ugx(p.price_ugx) + '</span><button class="btn" data-add="' + esc(p.id) + '"' + (p.in_stock ? "" : " disabled") + ">" + (p.in_stock ? "Add to cart" : "Out of stock") + "</button></div></article>";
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
    shop: function () {
      var root = $("#shop-root");
      getProducts().then(function (all) {
        var cats = ["All"].concat(all.map(function (p) { return p.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
        function draw(cat) {
          root.innerHTML = '<div class="chips" role="group" aria-label="Filter by category">' + cats.map(function (c) { return '<button class="chip" aria-pressed="' + (c === cat) + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") +
            '</div><div class="grid five" style="padding-bottom:96px">' + all.filter(function (p) { return cat === "All" || p.category === cat; }).map(card).join("") + "</div>";
          root.querySelectorAll("[data-cat]").forEach(function (b) { b.onclick = function () { draw(b.dataset.cat); }; });
          reveal();
        }
        draw("All");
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
          '<form class="form" id="order"><h3>Delivery details</h3><input name="name" placeholder="Full name" required autocomplete="name"><input name="phone" placeholder="Phone number" required autocomplete="tel" inputmode="tel"><input name="email" type="email" placeholder="Email (optional)" autocomplete="email"><input name="address" placeholder="Delivery address in Gulu or town" required>' +
          '<select name="payment_method" aria-label="Payment method"><option value="pay_on_delivery">Pay on delivery or collection</option><option value="mobile_money">Mobile Money</option><option value="bank_transfer">Bank transfer</option></select><textarea name="notes" placeholder="Notes (optional)" rows="3"></textarea><div class="note" id="err" role="alert" hidden></div><button class="btn" id="go">Place order</button><a class="btn ghost" id="wa" href="#">Order via WhatsApp instead ›</a></form></div>';
        $("#wa").href = "https://wa.me/" + SITE.wa + "?text=" + encodeURIComponent("Hello Doona, I would like to order: " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(Cart.total()) + ".");
        root.querySelectorAll("[data-q]").forEach(function (b) { b.onclick = function () { var it = Cart.get().filter(function (x) { return x.id === b.dataset.q; })[0]; Cart.setQty(b.dataset.q, it.qty + Number(b.dataset.d)); draw(); }; });
        $("#order").onsubmit = submit;
      }
      function submit(e) {
        e.preventDefault(); var go = $("#go"), err = $("#err"), f = Object.fromEntries(new FormData(e.target)), l = Cart.get(), total = Cart.total();
        err.hidden = true; go.disabled = true; go.textContent = "Placing order…";
        var done = function (id) {
          var text = "New Doona order " + id + ": " + l.map(function (i) { return i.qty + " x " + i.name; }).join(", ") + ". Total " + ugx(total) + ". " + f.name + ", " + f.phone + ", " + f.address + ". Payment: " + f.payment_method + ".";
          Cart.clear();
          root.innerHTML = '<div class="note ok" style="max-width:560px;margin-top:24px">Your order reference is <b>' + esc(id) + '</b>. We will call you to confirm delivery and payment.</div><div class="row" style="margin-top:16px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent(text) + '">Confirm on WhatsApp</a><a class="btn ghost" href="track.html?ref=' + encodeURIComponent(id) + '">Track this order ›</a></div>';
          document.querySelector("h1").textContent = "Order received";
        };
        if (!LIVE) return done("pending");
        api("rpc/place_order", { method: "POST", body: { customer: { name: f.name, phone: f.phone, email: f.email, address: f.address, payment_method: f.payment_method, notes: f.notes }, items: l.map(function (i) { return { id: i.id, qty: i.qty }; }) } })
          .then(function (id) { done(String(id).slice(0, 8).toUpperCase()); })
          .catch(function () { err.textContent = "We could not save your order. Check your details and try again, or message us on WhatsApp."; err.hidden = false; go.disabled = false; go.textContent = "Place order"; });
      }
      draw();
    },
    assess: function () {
      var root = $("#assess-root");
      var Q = [
        { q: "What are you securing?", a: ["Home", "Shop or business", "Office", "School or institution", "Farm or large compound"] },
        { q: "What worries you most?", a: ["Theft and break-ins", "Controlling who comes in", "Fire", "Power cuts", "Slow or no internet", "Vehicles"] },
        { q: "How big is the place?", a: ["Small, a few rooms", "Medium, one building", "Large, several buildings or a big compound"] },
        { q: "Do you already have a system?", a: ["No, starting fresh", "Yes, it needs repair or an upgrade"] },
        { q: "When do you need it?", a: ["This week", "This month", "Just planning"] }
      ];
      var MAP = {
        "Theft and break-ins": ["CCTV installation & maintenance", "Burglar alarm & panic systems", "Electric fence installation"],
        "Controlling who comes in": ["Access control & time attendance", "Intercom & video door phones", "Automatic gates & barriers"],
        "Fire": ["Fire & alarm systems", "General electrical wiring"],
        "Power cuts": ["UPS & power backup", "Solar systems"],
        "Slow or no internet": ["Internet installation", "Structured cabling & Wi-Fi networks"],
        "Vehicles": ["GPS vehicle tracking"]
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
        if (ans[0] === "Home" && ans[1] !== "Vehicles") add("Intercom & video door phones");
        rec = rec.slice(0, 4);
        var note = "Property: " + ans[0] + ". Main concern: " + ans[1] + ". Size: " + ans[2] + ". Existing system: " + ans[3] + ". Timing: " + ans[4] + ".";
        root.innerHTML = '<div class="fade-page"><h2 style="font-size:clamp(28px,4vw,40px)">We suggest starting with</h2><div style="display:grid;gap:12px;margin:24px 0">' +
          rec.map(function (t) { return '<a class="tile" style="padding:20px 24px" href="contact.html?service=' + encodeURIComponent(t) + "&note=" + encodeURIComponent(note) + '"><h3>' + esc(t) + '</h3><p class="muted" style="margin-top:4px">Get a quote for this ›</p></a>'; }).join("") +
          '</div><p class="muted">A technician will confirm the right mix after seeing your property.</p><div class="row" style="margin-top:20px"><a class="btn" href="https://wa.me/' + SITE.wa + "?text=" + encodeURIComponent("Hello Doona. " + note + " Suggested: " + rec.join(", ") + ".") + '">Send this on WhatsApp</a><button class="btn ghost" id="again">Start again</button></div></div>';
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
    contact: function () {
      var sel = $("#service"), preset = new URLSearchParams(location.search).get("service") || "";
      var note = new URLSearchParams(location.search).get("note"); if (note) $("#message").value = note;
      sel.innerHTML = SERVICE_TITLES.map(function (t) { return "<option" + (t === preset ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("");
      $("#quote").onsubmit = function (e) {
        e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)), go = $("#send"), err = $("#qerr");
        err.hidden = true;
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
