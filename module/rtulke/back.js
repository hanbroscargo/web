
const pick = (v) => {
  if (v == null) return "";
  if (typeof v !== "object") return String(v);
  if (typeof wmPickLang === "function") { try { return wmPickLang(v, json.lang) || ""; } catch (e) {  } }
  return String(v[json.lang] ?? v.tr ?? Object.values(v)[0] ?? "");
};
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const des = json.desing || {};
const W = webmakerdata || {};
const ATLA = new Set(["setting", "modules", "pagesetting", "desing"]);
const slugVar = new Set([""]);
for (const k of Object.keys(W)) {
  const kol = W[k];
  if (!kol || !Array.isArray(kol.data) || ATLA.has(k)) continue;
  for (const r of kol.data) { if (r && r.status === "play") slugVar.add(String(r.pathnext || r.path || "")); }
}
const temiz = (v) => String(pick(v) || "").trim().replace(/^\/[a-z]{2}(\/|$)/i, "").replace(/^\/+|\/+$/g, "");
const varMi = (v) => slugVar.has(temiz(v));
const git = (v) => wxLangInternalHref(temiz(v));
const satirUrl = (r) => wxLangInternalHref(r.pathnext || r.path || "");
const kisalt = (s, n) => (s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s);
const katSatir = (k) => (W[k] && Array.isArray(W[k].data) ? W[k].data : []).filter((r) => r && r.status === "play");
const sayfaImg = (r) => (r && r.img && !/^(logo\d*|icon|favicon|info|tracking)\./i.test(r.img) ? `/page/${encodeURIComponent(r.id)}/${encodeURIComponent(r.img)}` : "");
const telNo = () => { const t = String(pick(des.tel) || (W.setting && W.setting.phone) || "").replace(/[^\d]/g, ""); return t.length >= 8 ? t : ""; };
const ok = '<svg class="modulex-ok" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';


const kat = String(des.ulkeKategori || "ulkeler").replace(/[^a-z0-9_-]/gi, "");
const kisa = des.ulkeKisa && typeof des.ulkeKisa === "object" ? des.ulkeKisa : {};
const kodlar = des.ulkeKod && typeof des.ulkeKod === "object" ? des.ulkeKod : {};
const konum = des.konum && typeof des.konum === "object" ? des.konum : {};
const cikis = String(des.cikisKod || "TR");

const xy = (k) => { const p = konum[k]; if (!Array.isArray(p)) return null; return [Math.round((p[0] + 11) * 14.5), Math.round((59 - p[1]) * 20)]; };
const satirlar = katSatir(kat).map((r) => ({ r, kod: String(kodlar[r.path] || "").slice(0, 3), ad: pick(kisa[r.path]).trim() || pick(r.name).trim() })).filter((x) => x.ad);
if (!satirlar.length) { html = ""; } else {
  const o = xy(cikis) || [600, 400];
  const yaylar = satirlar.map((x, i) => {
    const h = xy(x.kod);
    if (!h) return "";
    
    const cx = Math.round((o[0] + h[0]) / 2 - 40), cy = Math.round(Math.min(o[1], h[1]) - 70 - i * 6);
    const sag = ["NL", "LU", "AT", "DE"].includes(x.kod);
    return `<g class="modulex-rtu-yol" data-kod="${esc(x.kod)}"><path d="M${o[0]} ${o[1]} Q ${cx} ${cy} ${h[0]} ${h[1]}" />
      <circle class="modulex-rtu-halka" cx="${h[0]}" cy="${h[1]}" r="11" /><circle class="modulex-rtu-durak" cx="${h[0]}" cy="${h[1]}" r="5.5" />
      <text x="${h[0] + (sag ? 12 : -12)}" y="${h[1] + 5}" text-anchor="${sag ? "start" : "end"}">${esc(x.kod)}</text></g>`;
  }).join("");
  
  const nk = [o].concat(satirlar.map((x) => xy(x.kod)).filter(Boolean));
  const x0 = Math.min(...nk.map((p) => p[0])) - 70, x1 = Math.max(...nk.map((p) => p[0])) + 70;
  const y0 = Math.min(...nk.map((p) => p[1])) - 110, y1 = Math.max(...nk.map((p) => p[1])) + 56;
  const harita = `<svg class="modulex-rtu-harita" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" aria-hidden="true" focusable="false">${yaylar}
    <circle class="modulex-rtu-cikishalka" cx="${o[0]}" cy="${o[1]}" r="18" /><circle class="modulex-rtu-cikis" cx="${o[0]}" cy="${o[1]}" r="8" />
    <text class="modulex-rtu-cikisad" x="${o[0]}" y="${o[1] + 36}" text-anchor="middle">${esc(pick(des.cikisAd) || cikis)}</text></svg>`;
  const liste = satirlar.map((x, i) => `<li><a class="modulex-rtu-satir" href="${esc(satirUrl(x.r))}" data-kod="${esc(x.kod)}">
    <span class="modulex-rtu-no">${String(i + 1).padStart(2, "0")}</span>
    <span class="modulex-rtu-yazi"><span class="modulex-rtu-ad">${x.kod ? `<b>${esc(x.kod)}</b>` : ""}${esc(x.ad)}</span><span class="modulex-rtu-acik">${esc(kisalt(pick(x.r.description).trim(), 110))}</span></span>
    <span class="modulex-rtu-ok" aria-hidden="true">${ok}</span></a></li>`).join("");
  const bas = (pick(des.ust).trim() || pick(des.baslik).trim())
    ? `<header class="modulex-rtu-bas"><p class="modulex-rtu-ust">${esc(pick(des.ust))}</p><h2 class="modulex-rtu-baslik">${esc(pick(des.baslik))}</h2>${pick(des.metin).trim() ? `<p class="modulex-rtu-metin">${esc(pick(des.metin))}</p>` : ""}</header>` : "";
  html = html.replaceAll("{{rtu_bas}}", () => bas).replaceAll("{{rtu_harita}}", () => harita).replaceAll("{{rtu_liste}}", () => liste)
    .replaceAll("{{rtu_listeetiket}}", () => esc(pick(des.listeEtiket)));
}
