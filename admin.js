(function () {
  var BUILD = "13";
  var CFG = window.DOONA_CONFIG || {}, BASE = (CFG.SUPABASE_URL || "").replace(/\/$/, ""), KEY = CFG.SUPABASE_ANON_KEY;
  var root = document.getElementById("app");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var ugx = function (n) { return "UGX " + Number(n || 0).toLocaleString("en-UG"); };
  var when = function (t) { try { return new Date(t).toLocaleString("en-UG", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return t; } };
  var CATS = ["CCTV", "Alarm systems", "Servicing", "Electricals", "Electronics", "Smart homes", "Access Control", "Solar and back up systems", "Networking", "Cloud and storage"];
  var STATUS = { orders: ["new", "confirmed", "delivered", "cancelled"], quote_requests: ["new", "contacted", "done"], site_surveys: ["new", "contacted", "done"], job_applications: ["new", "contacted", "hired", "not a fit"] };
  var PAY = { mtn_momo: "MTN Mobile Money", airtel_money: "Airtel Money", pay_on_delivery: "Pay on collection / delivery", bank_transfer: "Bank transfer", mobile_money: "Mobile Money" };
  var TABS = [["orders", "Orders"], ["quote_requests", "Quotes"], ["site_surveys", "Site surveys"], ["job_applications", "Careers"], ["products", "Products"]];
  var sess = null, tab = "orders";
  try { sess = JSON.parse(localStorage.getItem("doona-admin") || "null"); } catch (e) {}

  function store(s) { sess = s; try { if (s) localStorage.setItem("doona-admin", JSON.stringify(s)); else localStorage.removeItem("doona-admin"); } catch (e) {} }
  function freshShop() { try { localStorage.removeItem("doona-products-v1"); } catch (e) {} }
  function toast(t) { var n = document.createElement("div"); n.className = "toast"; n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2400); }
  function digits(p) { var d = String(p || "").replace(/\D/g, ""); return d.charAt(0) === "0" ? "256" + d.slice(1) : d; }
  function contactLinks(phone) { return '<a href="tel:' + esc(phone) + '">' + esc(phone) + '</a> · <a href="https://wa.me/' + digits(phone) + '" target="_blank" rel="noopener">WhatsApp</a>'; }

  /* ---------- Supabase auth + data (no library) ---------- */
  function authCall(path, body) {
    return fetch(BASE + "/auth/v1/" + path, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.msg || j.error_description || j.message || "Sign in failed"); return j; }); });
  }
  function toSession(j) { return { access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in - 60) * 1000, email: (j.user && j.user.email) || (sess && sess.email) || "" }; }
  function token() {
    if (!sess) return Promise.reject(new Error("no session"));
    if (Date.now() < sess.exp) return Promise.resolve(sess.access);
    return authCall("token?grant_type=refresh_token", { refresh_token: sess.refresh }).then(function (j) { store(toSession(j)); return sess.access; });
  }
  function rest(path, opts) {
    opts = opts || {};
    return token().then(function (t) {
      return fetch(BASE + "/rest/v1/" + path, { method: opts.method || "GET", headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, opts.headers || {}), body: opts.body ? JSON.stringify(opts.body) : undefined });
    }).then(function (r) { return r.text().then(function (txt) { if (!r.ok) { var e = new Error(txt); e.status = r.status; throw e; } return txt ? JSON.parse(txt) : null; }); });
  }
  function friendly(e) {
    var m = (e && e.message) || "";
    if (/brand/.test(m) && /column|schema cache/i.test(m)) return "Brand needs a one-time database update. Run 00_run_everything.sql in Supabase, then try again.";
    if (/old_price/.test(m) && /column|schema cache/i.test(m)) return "Offers need a database update. Run 00_run_everything.sql in Supabase, then try again.";
    if (/42501|permission denied/i.test(m)) return "Permission problem. Run 00_run_everything.sql in Supabase, then try again.";
    return "Could not save: " + m.replace(/[{}"]/g, "").slice(0, 110);
  }
  function softFail(e) { if (e && (e.status === 401 || /JWT|no session/i.test(e.message || ""))) return fail(e); toast(friendly(e)); }
  function fail(e) {
    if (e && (e.status === 401 || /JWT|no session|refresh_token|Invalid Refresh/i.test(e.message || ""))) { store(null); login("Your session ended. Please sign in again."); return; }
    $("#view").innerHTML = '<div class="note" role="alert">' + esc((e && e.message) || "Something went wrong.") + "</div>";
  }

  /* ---------- sign in ---------- */
  function login(msg) {
    root.innerHTML = '<div class="wrap fade-page" style="max-width:420px;padding:96px 22px"><img class="logo" src="logo.svg" alt="" style="height:48px;width:48px"><h1 style="font-size:36px;margin:20px 0 24px">Staff sign in</h1><form class="form" id="lf" style="max-width:none"><input name="email" type="email" placeholder="Email" required autocomplete="username"><input name="password" type="password" placeholder="Password" required autocomplete="current-password"><div class="note" id="le" role="alert" hidden></div><button class="btn" id="lb">Sign in</button><button type="button" class="btn ghost" id="lf-forgot" style="justify-self:start;padding-left:0">Forgot your password?</button></form></div>';
    var le = $("#le"); if (msg) { le.textContent = msg; le.hidden = false; }
    $("#lf-forgot").onclick = function () {
      var em = $("#lf [name=email]").value.trim();
      if (!em) { le.className = "note"; le.textContent = "Type your email above first."; le.hidden = false; return; }
      fetch(BASE + "/auth/v1/recover?redirect_to=" + encodeURIComponent(location.origin + "/reset.html"), { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email: em }) })
        .then(function () { le.className = "note ok"; le.textContent = "If that email has an account, a reset link is on its way."; le.hidden = false; })
        .catch(function () { le.className = "note"; le.textContent = "Could not send the email. Try again."; le.hidden = false; });
    };
    $("#lf").onsubmit = function (e) {
      e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)), b = $("#lb"); le.hidden = true; b.disabled = true; b.textContent = "Signing in…";
      authCall("token?grant_type=password", { email: f.email.trim(), password: f.password })
        .then(function (j) { store(toSession(j)); return rest("rpc/is_admin", { method: "POST", body: {} }); })
        .then(function (ok) { if (ok !== true) { store(null); throw new Error("This account does not have admin access."); } shell(); })
        .catch(function (err) { le.textContent = err.message; le.hidden = false; b.disabled = false; b.textContent = "Sign in"; });
    };
  }

  /* ---------- shell + tabs ---------- */
  function shell() {
    root.innerHTML = '<header class="nav"><div class="wrap wide"><a href="index.html" aria-label="Back to the site"><img class="logo" src="logo.svg" alt="Doona"></a><b>Admin</b><div class="tools"><span class="muted" style="font-size:13px">' + esc(sess.email) + ' · build ' + BUILD + '</span><button class="icon-btn" id="out">Sign out</button></div></div></header>' +
      '<div class="wrap wide" style="padding-top:32px;padding-bottom:96px"><div class="chips" id="tabs" role="group" aria-label="Sections"></div><div id="view"></div></div>';
    $("#out").onclick = function () { store(null); login(); };
    $("#tabs").innerHTML = TABS.map(function (t) { return '<button class="chip" data-tab="' + t[0] + '" aria-pressed="' + (t[0] === tab) + '">' + t[1] + "</button>"; }).join("");
    $("#tabs").onclick = function (e) { var b = e.target.closest("[data-tab]"); if (!b) return; tab = b.dataset.tab; $("#tabs").querySelectorAll(".chip").forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); load(); };
    $("#view").onchange = onChange; $("#view").onclick = onClick;
    load();
  }
  function load() {
    var v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
    var p = tab === "orders" ? orders() : tab === "products" ? products() : tab === "quote_requests" ? quotes() : tab === "job_applications" ? careers() : surveys();
    p.catch(fail);
  }
  function statusSel(table, id, cur) {
    var o = STATUS[table].slice(); if (o.indexOf(cur) === -1) o.push(cur);
    return '<select class="a-status" data-status="' + table + '" data-id="' + esc(id) + '" aria-label="Status">' + o.map(function (s) { return "<option" + (s === cur ? " selected" : "") + ">" + esc(s) + "</option>"; }).join("") + "</select>";
  }
  var empty = function (t) { return '<p class="muted" style="padding:24px 0">' + t + "</p>"; };

  /* ---------- lists ---------- */
  function orders() {
    return rest("orders?select=*,order_items(name,qty,unit_price_ugx)&order=created_at.desc&limit=100").then(function (rows) {
      $("#view").innerHTML = rows.length ? rows.map(function (o) {
        var items = (o.order_items || []).map(function (i) { return "<li>" + i.qty + " × " + esc(i.name) + " <span class='muted'>(" + ugx(i.unit_price_ugx) + ")</span></li>"; }).join("");
        return '<article class="a-card"><div class="a-top"><div><b>#' + esc(String(o.id).slice(0, 8).toUpperCase()) + '</b> <span class="muted">' + when(o.created_at) + "</span></div>" + statusSel("orders", o.id, o.status) + '</div><p class="a-total">' + ugx(o.total_ugx) + "</p><p>" + esc(o.customer_name) + " · " + contactLinks(o.phone) + (o.email ? " · " + esc(o.email) : "") + '</p><p class="muted">' + (o.delivery_method === "collect" ? "Collect in store" : "Deliver to: " + esc(o.address)) + " · " + esc(PAY[o.payment_method] || o.payment_method) + '</p><ul class="a-items">' + items + "</ul>" + (o.notes ? '<p class="muted" style="margin-top:8px">Note: ' + esc(o.notes) + "</p>" : "") + "</article>";
      }).join("") : empty("No orders yet.");
    });
  }
  function quotes() {
    return rest("quote_requests?select=*&order=created_at.desc&limit=100").then(function (rows) {
      $("#view").innerHTML = rows.length ? rows.map(function (q) {
        return '<article class="a-card"><div class="a-top"><div><b>' + esc(q.name) + '</b> <span class="muted">' + when(q.created_at) + "</span></div>" + statusSel("quote_requests", q.id, q.status || "new") + "</div><p>" + contactLinks(q.phone) + '</p><p class="a-total" style="font-size:16px">' + esc(q.service) + "</p>" + (q.message ? '<p class="muted">' + esc(q.message) + "</p>" : "") + "</article>";
      }).join("") : empty("No quote requests yet.");
    });
  }
  function surveys() {
    var F = [["area", "Area"], ["visit_date", "Preferred visit"], ["property_type", "Property"], ["size", "Size"], ["walls", "Walls and roof"], ["existing_systems", "Already installed"], ["power", "Power"], ["internet", "Internet"], ["services", "Interested in"], ["timing", "Start"], ["notes", "Notes"]];
    return rest("site_surveys?select=*&order=created_at.desc&limit=100").then(function (rows) {
      $("#view").innerHTML = rows.length ? rows.map(function (s) {
        return '<article class="a-card"><div class="a-top"><div><b>' + esc(s.name) + '</b> <span class="muted">' + when(s.created_at) + "</span></div>" + statusSel("site_surveys", s.id, s.status || "new") + "</div><p>" + contactLinks(s.phone) + '</p><dl class="a-dl">' + F.filter(function (f) { return s[f[0]]; }).map(function (f) { return "<dt>" + f[1] + "</dt><dd>" + esc(s[f[0]]) + "</dd>"; }).join("") + "</dl>" + (s.photos ? '<div class="a-photos" data-p="' + esc(String(s.photos).split("\n").join("|")) + '"></div>' : "") + "</article>";
      }).join("") : empty("No site surveys yet.");
      document.querySelectorAll(".a-photos").forEach(function (box) {
        box.dataset.p.split("|").forEach(function (p) { sign(p).then(function (u) { if (u) box.insertAdjacentHTML("beforeend", '<a href="' + u + '" target="_blank" rel="noopener"><img class="a-photo" src="' + u + '" alt="Site photo"></a>'); }).catch(function () {}); });
      });
    });
  }

  function sign(path) {
    return token().then(function (t) { return fetch(BASE + "/storage/v1/object/sign/site-photos/" + path, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 3600 }) }); })
      .then(function (r) { return r.json(); }).then(function (j) { return j.signedURL ? BASE + "/storage/v1" + j.signedURL : null; });
  }
  function careers() {
    return rest("job_applications?select=*&order=created_at.desc&limit=100").then(function (rows) {
      $("#view").innerHTML = rows.length ? rows.map(function (c) {
        return '<article class="a-card"><div class="a-top"><div><b>' + esc(c.name) + '</b> <span class="muted">' + when(c.created_at) + "</span></div>" + statusSel("job_applications", c.id, c.status || "new") + "</div><p>" + contactLinks(c.phone) + '</p><p class="a-total" style="font-size:16px">' + esc(c.role) + '</p><dl class="a-dl">' + [["skills", "Skills"], ["experience", "Experience"], ["area", "Lives in"], ["message", "About them"]].filter(function (f) { return c[f[0]]; }).map(function (f) { return "<dt>" + f[1] + "</dt><dd>" + esc(c[f[0]]) + "</dd>"; }).join("") + "</dl></article>";
      }).join("") : empty("No applications yet.");
    });
  }

  /* ---------- products ---------- */
  function catSel(cur) {
    var o = CATS.slice(); if (cur && o.indexOf(cur) === -1) o.push(cur);
    return '<select data-f="category">' + o.map(function (c) { return "<option" + (c === cur ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select>";
  }
  function fields(p) {
    p = p || {};
    return '<div class="a-grid"><input data-f="name" placeholder="Product name" value="' + esc(p.name) + '">' + catSel(p.category) + '<input data-f="price_ugx" type="number" min="0" inputmode="numeric" placeholder="Price in UGX" value="' + esc(p.price_ugx) + '"><input data-f="old_price_ugx" type="number" min="0" inputmode="numeric" placeholder="Old price (optional, shows as an offer)" value="' + esc(p.old_price_ugx) + '"><input data-f="image_url" placeholder="Photo link (filled in when you upload)" value="' + esc(p.image_url) + '"><input data-f="brand" list="brand-list" placeholder="Brand (for example Hikvision)" value="' + esc(p.brand) + '"><input class="full" data-f="description" placeholder="Short description" value="' + esc(p.description) + '"><div class="full a-photo-row"><img class="a-thumb" alt=""' + (p.image_url ? ' src="' + esc(p.image_url) + '"' : " hidden") + '><label class="a-up">Upload photo<input type="file" accept="image/*" data-up hidden></label><span class="muted a-up-msg"></span></div></div>';
  }
  var filterFn = null;
  function brandsOf(ps) { var s = {}; ["Hikvision", "EZVIZ", "Imou", "Cofe", "Smartec"].forEach(function (b) { s[b] = 1; }); ps.forEach(function (p) { if (p.brand) s[p.brand] = 1; }); return Object.keys(s).sort().map(function (b) { return "<option value=\"" + esc(b) + "\">"; }).join(""); }
  function products() {
    return rest("products?select=*&order=created_at.desc").then(function (ps) {
      var cats = CATS.slice(); ps.forEach(function (p) { if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category); });
      $("#view").innerHTML =
        '<div class="a-tools"><input type="search" id="p-q" placeholder="Search products by name, brand, category or price" aria-label="Search products" autocomplete="off">' +
        '<select id="p-cat" aria-label="Category"><option value="">All categories</option>' + cats.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("") + "</select>" +
        '<select id="p-stock" aria-label="Stock"><option value="">All stock</option><option value="in">In stock</option><option value="out">Out of stock</option><option value="offer">On offer</option></select>' +
        '<span class="muted" id="p-count" aria-live="polite"></span><datalist id="brand-list">' + brandsOf(ps) + '</datalist></div>' +
        '<details class="a-card" id="newp"><summary><b>Add a product</b></summary>' + fields() + '<div class="a-actions"><button class="btn" data-add-new>Add product</button></div></details>' +
        '<p class="muted" style="margin:20px 0 12px;font-size:14px">Photos: press Upload photo on a product. You can also type a file name from your GitHub repo. Changes show on the shop straight away.</p>' +
        '<div id="plist">' + ps.map(function (p) {
          return '<article class="a-card" data-pid="' + esc(p.id) + '"' + ("old_price_ugx" in p ? " data-hasold=\"1\"" : "") + ("brand" in p ? " data-hasbrand=\"1\"" : "") + '><div class="a-top"><b>' + esc(p.name) + '</b><label class="a-stock"><input type="checkbox" data-f="in_stock"' + (p.in_stock ? " checked" : "") + "> In stock</label></div>" + fields(p) + '<div class="a-actions"><button class="btn" data-save>Save</button><button class="btn ghost" data-del style="color:var(--fg2)">Delete</button></div></article>';
        }).join("") + '</div><div class="empty" id="p-none" hidden><p class="lede" style="margin:0 auto">No products match your search.</p></div>';
      filterFn = function () {
        var q = $("#p-q").value.toLowerCase().replace(/,/g, "").trim().split(/\s+/).filter(Boolean), cat = $("#p-cat").value, st = $("#p-stock").value, n = 0, cards = document.querySelectorAll("#plist [data-pid]");
        cards.forEach(function (c) {
          var name = c.querySelector('[data-f="name"]').value, category = c.querySelector('[data-f="category"]').value, price = c.querySelector('[data-f="price_ugx"]').value, old = c.querySelector('[data-f="old_price_ugx"]'), stock = c.querySelector('[data-f="in_stock"]').checked;
          var hay = (name + " " + category + " " + price + " " + c.querySelector('[data-f="brand"]').value).toLowerCase();
          var ok = q.every(function (w) { return hay.indexOf(w) > -1; }) && (!cat || category === cat) && (st !== "in" || stock) && (st !== "out" || !stock) && (st !== "offer" || (old && old.value));
          c.hidden = !ok; if (ok) n++;
        });
        $("#p-count").textContent = n === cards.length ? cards.length + " products" : n + " of " + cards.length;
        $("#p-none").hidden = n > 0;
      };
      $("#p-q").oninput = filterFn; $("#p-cat").onchange = filterFn; $("#p-stock").onchange = filterFn;
      $("#p-q").onkeydown = function (e) { if (e.key === "Escape") { this.value = ""; filterFn(); } };
      filterFn();
    });
  }

  function read(card) {
    var o = {}; card.querySelectorAll("[data-f]").forEach(function (el) { o[el.dataset.f] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    var d = { name: o.name, category: o.category, description: o.description || "", price_ugx: parseInt(o.price_ugx, 10), image_url: o.image_url || null, in_stock: o.in_stock !== false };
    if (card.dataset.hasbrand || o.brand) d.brand = o.brand || null;
    if (card.dataset.hasold || o.old_price_ugx) d.old_price_ugx = o.old_price_ugx ? parseInt(o.old_price_ugx, 10) : null;
    return d;
  }
  var slug = function (n) { return n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "product"; };
  function addProduct(card) {
    var d = read(card); if (!d.name || isNaN(d.price_ugx)) { toast("Add a name and a price"); return; }
    function go(s, retry) {
      rest("products", { method: "POST", headers: { Prefer: "return=minimal" }, body: Object.assign({ slug: s }, d) })
        .then(function () { freshShop(); toast("Product added"); load(); })
        .catch(function (e) { if (!retry && (e.status === 409 || /duplicate|23505/.test(e.message))) go(s + "-" + Math.random().toString(36).slice(2, 6), true); else softFail(e); });
    }
    go(slug(d.name));
  }

  function shrink(file) {
    return new Promise(function (res) {
      try {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
          c.toBlob(function (b) { res(b || file); }, "image/jpeg", 0.82);
        };
        img.onerror = function () { res(file); }; img.src = url;
      } catch (e) { res(file); }
    });
  }
  function uploadPhoto(input) {
    var file = input.files && input.files[0]; if (!file) return;
    var card = input.closest(".a-card"), msg = card.querySelector(".a-up-msg"), field = card.querySelector('[data-f="image_url"]'), thumb = card.querySelector(".a-thumb");
    msg.textContent = "Uploading…";
    shrink(file).then(function (blob) {
      var name = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
      return token().then(function (t) {
        return fetch(BASE + "/storage/v1/object/product-images/" + name, { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": blob.type || "image/jpeg" }, body: blob });
      }).then(function (r) { if (!r.ok) throw new Error("upload"); return BASE + "/storage/v1/object/public/product-images/" + name; });
    }).then(function (url) {
      field.value = url; thumb.src = url; thumb.hidden = false;
      if (card.dataset.pid) {
        return rest("products?id=eq." + encodeURIComponent(card.dataset.pid), { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { image_url: url } }).then(function () { freshShop(); msg.textContent = "Photo saved."; toast("Photo saved"); });
      }
      msg.textContent = "Photo ready. Press Add product.";
    }).catch(function () { msg.textContent = "Upload failed. Make sure 10_product_photo_upload.sql was run."; });
    input.value = "";
  }

  /* ---------- actions ---------- */
  function onChange(e) {
    if (e.target.matches("[data-up]")) { uploadPhoto(e.target); return; }
    var s = e.target.closest("[data-status]"); if (!s) return;
    rest(s.dataset.status + "?id=eq." + encodeURIComponent(s.dataset.id), { method: "PATCH", headers: { Prefer: "return=minimal" }, body: { status: s.value } })
      .then(function () { toast("Status saved"); }).catch(softFail);
  }
  function onClick(e) {
    var card = e.target.closest("[data-pid]");
    if (e.target.closest("[data-add-new]")) { addProduct($("#newp")); return; }
    if (e.target.closest("[data-save]") && card) {
      var d = read(card); if (!d.name || isNaN(d.price_ugx)) { toast("Name and price are needed"); return; }
      rest("products?id=eq." + encodeURIComponent(card.dataset.pid), { method: "PATCH", headers: { Prefer: "return=minimal" }, body: d }).then(function () { freshShop(); toast("Saved"); card.querySelector(".a-top b").textContent = d.name; if (filterFn) filterFn(); }).catch(softFail);
    }
    if (e.target.closest("[data-del]") && card) {
      if (!confirm("Delete this product?")) return;
      rest("products?id=eq." + encodeURIComponent(card.dataset.pid), { method: "DELETE", headers: { Prefer: "return=minimal" } })
        .then(function () { freshShop(); toast("Deleted"); card.remove(); if (filterFn) filterFn(); })
        .catch(function (err) { if (err.status === 409 || /foreign key|23503/.test(err.message)) toast("It is in past orders. Untick In stock instead."); else softFail(err); });
    }
  }

  /* ---------- start ---------- */
  if (!BASE || BASE.indexOf("YOUR-") > -1 || !KEY) { root.innerHTML = '<div class="wrap" style="padding:96px 22px"><div class="note">Supabase is not connected yet. Fill in config.js first.</div></div>'; return; }
  if (sess) { rest("rpc/is_admin", { method: "POST", body: {} }).then(function (ok) { if (ok === true) shell(); else { store(null); login(); } }).catch(function () { store(null); login(); }); }
  else login();
})();
