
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


const kat = String(des.kategori || "hizmetler").replace(/[^a-z0-9_-]/gi, "");
const kisa = des.hizmetKisa && typeof des.hizmetKisa === "object" ? des.hizmetKisa : {};
const P = page || {};
const tum = katSatir(kat);
const buradaMi = tum.some((r) => r.id === P.id);
const liste = tum.filter((r) => r.id !== P.id);
const kalemler = liste.map((r, i) => {
  const ad = pick(kisa[r.path]).trim() || pick(r.name).trim();
  if (!ad) return "";
  const g = sayfaImg(r);
  const u = esc(satirUrl(r));
  return `<li class="modulex-rth-kalem"><span class="modulex-rth-durak" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    <a class="modulex-rth-gorsel" href="${u}" tabindex="-1" aria-hidden="true">${g ? `<img src="${esc(g)}" alt="" width="800" height="500" loading="lazy" decoding="async" />` : ""}</a>
    <h3><a href="${u}">${esc(ad)}</a></h3><p>${esc(kisalt(pick(r.description).trim(), 150))}</p>
    <a class="modulex-rth-link" href="${u}">${esc(pick(des.incele))}${ok}</a></li>`;
}).join("");
const ust = buradaMi ? pick(des.digerUst) : pick(des.ust);
const baslik = buradaMi ? pick(des.digerBaslik) : pick(des.baslik);
const bas = ust.trim() || baslik.trim() ? `<header class="modulex-rth-bas"><p class="modulex-rth-ust">${esc(ust)}</p><h2 class="modulex-rth-baslik">${esc(baslik)}</h2></header>` : "";
html = kalemler ? html.replaceAll("{{rth_govde}}", () => bas + `<ol class="modulex-rth-liste${buradaMi ? " modulex-rth-liste--diger" : ""}">${kalemler}</ol>`) : "";
