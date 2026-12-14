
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


const kat = String(des.kategori || "blog").replace(/[^a-z0-9_-]/gi, "");
const yerel = json.lang === "tr" ? "tr-TR" : "en-GB";
const tarihYaz = (t) => { const d = new Date(t); return t && !isNaN(d) ? d.toLocaleDateString(yerel, { day: "numeric", month: "long", year: "numeric" }) : ""; };
const gun = (t) => { const d = new Date(t); return t && !isNaN(d) ? String(d.getDate()).padStart(2, "0") : ""; };
const ayYil = (t) => { const d = new Date(t); return t && !isNaN(d) ? d.toLocaleDateString(yerel, { month: "short", year: "numeric" }) : ""; };
const yazilar = katSatir(kat).filter((r) => pick(r.name).trim())
  .map((r, i) => ({ r, i, t: Date.parse(r.date || r.update || "") || 0 })).sort((a, b) => b.t - a.t || a.i - b.i)
  .slice(0, Math.max(1, Math.min(60, parseInt(des.azami, 10) || 24))).map(({ r }) => r);
if (!yazilar.length) { html = ""; } else {
  const [k, ...kalan] = yazilar;
  const g = sayfaImg(k);
  const kt = k.date || k.update;
  const kapak = `<a class="modulex-rtb-kapak" href="${esc(satirUrl(k))}">${g ? `<span class="modulex-rtb-kgorsel"><img src="${esc(g)}" alt="" width="1200" height="760" decoding="async" /></span>` : ""}
    <span class="modulex-rtb-kyazi"><span class="modulex-rtb-etiket"><span class="material-symbols-outlined" aria-hidden="true">pin_drop</span>${esc(pick(des.yeniEtiket))}</span>
    <strong>${esc(pick(k.name))}</strong><span class="modulex-rtb-ozet">${esc(kisalt(pick(k.description).trim(), 200))}</span>
    <span class="modulex-rtb-alt"><span>${esc(tarihYaz(kt))}</span><span class="modulex-rtb-oku">${esc(pick(des.okuAd))}${ok}</span></span></span></a>`;
  const satir = kalan.map((r) => { const t = r.date || r.update; const gg = sayfaImg(r); return `<li><a class="modulex-rtb-satir" href="${esc(satirUrl(r))}">
    <span class="modulex-rtb-tarih"><b>${esc(gun(t))}</b><span>${esc(ayYil(t))}</span></span><span class="modulex-rtb-nokta" aria-hidden="true"></span>
    <span class="modulex-rtb-kart">${gg ? `<span class="modulex-rtb-sgorsel" aria-hidden="true"><img src="${esc(gg)}" alt="" width="320" height="200" loading="lazy" decoding="async" /></span>` : ""}
    <span class="modulex-rtb-syazi"><strong>${esc(pick(r.name))}</strong><span class="modulex-rtb-ozet">${esc(kisalt(pick(r.description).trim(), 160))}</span></span></span></a></li>`; }).join("");
  html = html.replaceAll("{{rtb_kapak}}", () => kapak).replaceAll("{{rtb_listebaslik}}", () => (satir ? `<h2 class="modulex-rtb-lbaslik">${esc(pick(des.listeBaslik))}</h2>` : ""))
    .replaceAll("{{rtb_liste}}", () => (satir ? `<ol class="modulex-rtb-liste">${satir}</ol>` : ""));
}
