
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


const kaynak = (W.modules && Array.isArray(W.modules.data) ? W.modules.data : []).find((m) => m && m.path === String(des.kaynakModul || "contact-4") && Array.isArray(m.data));
const ofisler = (kaynak ? kaynak.data : []).map((o) => {
  const yer = (Array.isArray(o && o.data) ? o.data : []).find((x) => x && x.icon === "location_on") || {};
  const map = String(o && o.map || "");
  const ad = pick(yer.name).trim();
  const [sehir, ulke] = ad.split(/\s+-\s+/);
  return { sehir: (sehir || ad).trim(), ulke: (ulke || "").trim(), adres: String(yer.text || "").replace(/\s+/g, " ").trim(), map: /^https:\/\/www\.google\.com\/maps\/embed\?/.test(map) ? map : "" };
}).filter((o) => o.sehir);
const grup = {};
ofisler.forEach((o) => { (grup[o.ulke || "—"] = grup[o.ulke || "—"] || []).push(o); });
const ofisH = Object.keys(grup).map((u, i) => `<li class="modulex-rti-grup"><p class="modulex-rti-durak"><span class="modulex-rti-sayi" aria-hidden="true">${grup[u].length}</span><span>${esc(u)}</span><small>${esc(pick(des.ofisEtiket).replace("{n}", String(grup[u].length)))}</small></p>
  <ul>${grup[u].map((o) => `<li><span class="material-symbols-outlined" aria-hidden="true">location_on</span><div><strong>${esc(o.sehir)}</strong><span>${esc(o.adres)}</span>${o.map ? `<button type="button" class="modulex-rti-harita" data-map="${esc(o.map)}" data-ad="${esc(o.sehir)}"><span class="material-symbols-outlined" aria-hidden="true">map</span>${esc(pick(des.haritaAd))}</button>` : ""}</div></li>`).join("")}</ul></li>`).join("");
const tel = telNo();
const eposta = pick(des.eposta).trim();
const hat = (ik, etiket, icerik) => `<li><span class="material-symbols-outlined modulex-rti-hatikon" aria-hidden="true">${ik}</span><span class="modulex-rti-etiket">${esc(pick(etiket))}</span>${icerik}</li>`;
const hatlar = [tel ? hat("call", des.telEtiket, `<a href="tel:+${tel}"><bdi dir="ltr">${esc(pick(des.telYazi) || "+" + tel)}</bdi></a>`) : "",
  tel && pick(des.waAd).trim() ? hat("chat", des.waEtiket, `<a href="https://wa.me/${tel}" target="_blank" rel="noopener">${esc(pick(des.waAd))}</a>`) : "",
  eposta ? hat("mail", des.epostaEtiket, `<a href="mailto:${esc(eposta)}">${esc(eposta)}</a>`) : "",
  pick(des.destek).trim() ? hat("support_agent", des.destekEtiket, `<span class="modulex-rti-deger">${esc(pick(des.destek))}</span>`) : ""].join("");
html = html.replaceAll("{{rti_hatlar}}", () => hatlar).replaceAll("{{rti_ust}}", () => esc(pick(des.ust))).replaceAll("{{rti_baslik}}", () => esc(pick(des.baslik)))
  .replaceAll("{{rti_metin}}", () => esc(pick(des.metin))).replaceAll("{{rti_ofisler}}", () => ofisH)
  .replaceAll("{{rti_kapat}}", () => esc(pick(des.kapatAd))).replaceAll("{{rti_haritabaslik}}", () => esc(pick(des.haritaBaslik)));
