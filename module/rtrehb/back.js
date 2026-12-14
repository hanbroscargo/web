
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
const P = page || {};
const tarihYaz = (t) => { const d = new Date(t); return t && !isNaN(d) ? d.toLocaleDateString(json.lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""; };
const yazilar = katSatir(kat).filter((r) => pick(r.name).trim() && r.id !== P.id)
  .map((r, i) => ({ r, i, t: Date.parse(r.date || r.update || "") || 0 })).sort((a, b) => b.t - a.t || a.i - b.i)
  .slice(0, Math.max(2, Math.min(10, parseInt(des.adet, 10) || 6))).map(({ r }) => r);
if (!yazilar.length) { html = ""; } else {
  const kartlar = yazilar.map((r, i) => { const g = sayfaImg(r); return `<li><a class="modulex-rtr-kart" href="${esc(satirUrl(r))}">
    <span class="modulex-rtr-durak" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
    ${g ? `<span class="modulex-rtr-gorsel"><img src="${esc(g)}" alt="" width="640" height="400" loading="lazy" decoding="async" /></span>` : ""}
    <span class="modulex-rtr-tarih">${esc(tarihYaz(r.date || r.update))}</span><strong>${esc(pick(r.name))}</strong></a></li>`; }).join("");
  const tum = pick(des.tumAd).trim() && varMi(des.tumUrl) ? `<a class="modulex-rtr-tum" href="${esc(git(des.tumUrl))}">${esc(pick(des.tumAd))}${ok}</a>` : "";
  html = html.replaceAll("{{rtr_ust}}", () => esc(pick(des.ust))).replaceAll("{{rtr_baslik}}", () => esc(pick(des.baslik))).replaceAll("{{rtr_tum}}", () => tum)
    .replaceAll("{{rtr_kartlar}}", () => kartlar).replaceAll("{{rtr_geri}}", () => esc(pick(des.geriAd))).replaceAll("{{rtr_ileri}}", () => esc(pick(des.ileriAd)));
}
