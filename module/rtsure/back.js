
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


const P = page || {};
const buradaki = String(P.pathnext || P.path || "");
const adimlar = (Array.isArray(des.adimlar) ? des.adimlar : []).filter((a) => a && pick(a.baslik).trim());
const li = adimlar.map((a, i) => {
  const y = temiz(a.url);
  const link = pick(a.link).trim() && slugVar.has(y) && y !== buradaki ? `<a class="modulex-rtp-link" href="${esc(wxLangInternalHref(y))}">${esc(pick(a.link))}${ok}</a>` : "";
  return `<li><span class="modulex-rtp-durak" aria-hidden="true"><span class="material-symbols-outlined">${esc(a.ikon || "route")}</span></span>
    <span class="modulex-rtp-no">${esc(pick(des.adimEtiket))} ${String(i + 1).padStart(2, "0")}</span><h3>${esc(pick(a.baslik))}</h3><p>${esc(pick(a.metin))}</p>${link}</li>`;
}).join("");
html = li ? html.replaceAll("{{rtp_ust}}", () => esc(pick(des.ust))).replaceAll("{{rtp_baslik}}", () => esc(pick(des.baslik)))
  .replaceAll("{{rtp_metin}}", () => esc(pick(des.metin))).replaceAll("{{rtp_adimlar}}", () => li) : "";
