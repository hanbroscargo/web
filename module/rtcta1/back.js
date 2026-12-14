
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


const tel = telNo();
const ctaY = temiz(des.ctaUrl);
const sayfaY = String(page && (page.pathnext || page.path) || "");
const b1 = pick(des.ctaAd).trim() && slugVar.has(ctaY) && ctaY !== sayfaY ? `<a class="modulex-rtc-btn" href="${esc(wxLangInternalHref(ctaY))}">${esc(pick(des.ctaAd))}${ok}</a>` : "";
const b2 = tel && pick(des.waAd).trim() ? `<a class="modulex-rtc-cizgi" href="https://wa.me/${tel}" target="_blank" rel="noopener"><span class="material-symbols-outlined" aria-hidden="true">chat</span>${esc(pick(des.waAd))}</a>` : "";
const t = tel ? `<a class="modulex-rtc-tel" href="tel:+${tel}"><span class="material-symbols-outlined" aria-hidden="true">call</span><span><small>${esc(pick(des.telEtiket))}</small><bdi dir="ltr">${esc(pick(des.telYazi) || "+" + tel)}</bdi></span></a>` : "";
html = html.replaceAll("{{rtc_ust}}", () => esc(pick(des.ust))).replaceAll("{{rtc_baslik}}", () => esc(pick(des.baslik))).replaceAll("{{rtc_metin}}", () => esc(pick(des.metin)))
  .replaceAll("{{rtc_butonlar}}", () => b1 + b2).replaceAll("{{rtc_tel}}", () => t);
