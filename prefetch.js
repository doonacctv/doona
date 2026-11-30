// Starts loading the product list as soon as the page begins, before the main script has run.
// app.js then picks the result up, so the shop does not wait for the page to finish loading first.
(function () {
  var C = window.DOONA_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || C.SUPABASE_URL.indexOf("YOUR-") > -1) return;
  var age = Infinity;
  try { var c = JSON.parse(localStorage.getItem("doona-products-v1") || "null"); if (c) age = Date.now() - c.t; } catch (e) {}
  if (age < 60000) return;   // saved copy is under a minute old, nothing to fetch
  var k = C.SUPABASE_ANON_KEY, h = { apikey: k };
  if (k.indexOf("eyJ") === 0) h.Authorization = "Bearer " + k;
  window.__P = fetch(C.SUPABASE_URL + "/rest/v1/products?select=*&order=created_at", { headers: h })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (d) { if (d && d.length) { try { localStorage.setItem("doona-products-v1", JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} } return d; })
    .catch(function () { return null; });
})();
