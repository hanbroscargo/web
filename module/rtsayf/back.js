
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
if (!P.path || !P.id) { html = ""; } else {
  let kat = "";
  for (const k of Object.keys(W)) {
    const kol = W[k];
    if (!kol || !Array.isArray(kol.data) || ATLA.has(k)) continue;
    if (kol.data.some((r) => r && r.id === P.id)) { kat = k; break; }
  }
  const ps = W.pagesetting && Array.isArray(W.pagesetting.data) ? W.pagesetting.data.find((it) => it && it.modulestatus && it.modulestatus.page) : null;
  const sayfaKat = ps ? ps.path : "page";
  let hub = null;
  if (kat && kat !== sayfaKat) {
    for (const k of Object.keys(W)) {
      const kol = W[k];
      if (!kol || !Array.isArray(kol.data) || ATLA.has(k) || k === kat) continue;
      const r = kol.data.find((x) => x && x.status === "play" && (x.id === kat || x.path === kat));
      if (r) { hub = { ad: pick(r.name).trim(), url: satirUrl(r) }; break; }
    }
  }
  const ad = pick(P.name).trim() || pick(P.title).trim();
  const ozet = pick(P.description).trim();
  const durak = (ic, son) => `<li${son ? ' aria-current="page"' : ""}><span class="modulex-rts-nokta" aria-hidden="true"></span>${ic}</li>`;
  const kirinti = [durak(`<a href="${esc(wxLangInternalHref(""))}">${esc(pick(des.anaSayfa))}</a>`)]
    .concat(hub && hub.ad && hub.url !== satirUrl(P) ? [durak(`<a href="${esc(hub.url)}">${esc(hub.ad)}</a>`)] : [])
    .concat([durak(`<span>${esc(ad)}</span>`, true)]).join("");

  
  const kodlar = des.ulkeKod && typeof des.ulkeKod === "object" ? des.ulkeKod : {};
  const ulkeMi = kat === String(des.ulkeKategori || "ulkeler");
  const hedefKod = ulkeMi ? String(kodlar[P.path] || kodlar[P.pathnext] || "").slice(0, 3) : "";
  const cip = hedefKod
    ? `<p class="modulex-rts-cip"><span>${esc(pick(des.rotaEtiket))}</span><b>${esc(String(des.cikisKod || "TR"))}</b><span class="modulex-rts-cipok" aria-hidden="true">${ok}</span><b>${esc(hedefKod)}</b></p>`
    : hub && hub.ad ? `<p class="modulex-rts-cip"><span>${esc(hub.ad)}</span></p>` : "";

  
  let metin = "";
  const ham = pick(P.text);
  if (ham && ham.trim()) {
    const htmlMi = ham.trim().indexOf("<") === 0 || ham.indexOf("<style") !== -1;
    metin = htmlMi ? ham : ham.split("\n").filter((s) => s.trim()).map((s) => `<p>${s}</p>`).join("\n");
  }
  
  metin = metin.replace(/(<(?:h2|h3|p)\b[^>]*?)\sstyle="[^"]*font-size[^"]*"/gi, "$1");
  const basliklar = [];
  let n = 0;
  const sssKonum = metin.search(/class="modulex-pd5-faq"/);
  metin = metin.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, (m, attr, ic, konum) => {
    const a = attr || "";
    n++;
    const yazi = ic.replace(/<[^>]+>/g, "").trim();
    if (yazi) basliklar.push({ id: `rts-${n}`, yazi, sss: sssKonum !== -1 && konum > sssKonum });
    return /\sid=/.test(a) ? m : `<h2 id="rts-${n}"${a}>${ic}</h2>`;
  });
  
  const IKON = [[/gümrük|customs|tor\s?1|\btor\b|belge|document|beyan|declar|t1|ata karne/i, "description"], [/sigorta|insur|güvence|cmr/i, "verified_user"],
    [/takip|track/i, "my_location"], [/sefer|haftalık|weekly|düzenli|regular/i, "event_repeat"], [/depo|warehous|storage/i, "warehouse"],
    [/paket|pack|ambalaj|wrap/i, "inventory_2"], [/araç|araba|vehicle|\bcar\b|oto/i, "directions_car"], [/mobilya|furnit/i, "chair"],
    [/ticari|commerc|e-ticaret|e-commerce|ihracat|export/i, "storefront"], [/kargo|cargo|koli|parcel/i, "package_2"],
    [/teslim|deliver|kapı|door/i, "door_front"], [/uzman|expert|ekip|team|deneyim|danışman|consult|destek|support/i, "support_agent"],
    [/fiyat|price|maliyet|cost|teklif|quote|ekonomik|budget/i, "request_quote"], [/hız|fast|zaman|time|süre|hafta|day|gün/i, "schedule"],
    [/ev\b|evden|home|house|removal|taşın/i, "home"], [/parsiyel|grupaj|groupage|komple|full load|part load/i, "local_shipping"]];
  const ikonBul = (t) => { for (const [re, ik] of IKON) { if (re.test(t)) return ik; } return "route"; };
  metin = metin.replace(/<ul class="modulex-pd5-features"[^>]*>([\s\S]*?)<\/ul>/gi, (m, ic) => m.replace(/<li>([\s\S]*?)<\/li>/gi, (lm, li) => {
    const anahtar = (li.match(/<strong>([\s\S]*?)<\/strong>/i) || [, li])[1].replace(/<[^>]+>/g, " ");
    return `<li><span class="material-symbols-outlined modulex-rts-ikon" aria-hidden="true">${ikonBul(anahtar)}</span><div>${li}</div></li>`;
  }));
  const kelime = metin ? metin.replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length : 0;
  const dakika = kelime > 120 ? Math.max(1, Math.round(kelime / 200)) : 0;
  const tarih = (() => { const d = new Date(P.date || ""); return P.date && !isNaN(d) ? d.toLocaleDateString(json.lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""; })();
  const metaCip = (ik, etiket, deger) => `<li><span class="material-symbols-outlined" aria-hidden="true">${ik}</span><span class="modulex-rts-metaetiket">${esc(pick(etiket))}</span>${esc(deger)}</li>`;
  const meta = [tarih ? metaCip("event", des.tarihEtiket, tarih) : "", dakika ? metaCip("schedule", des.okumaEtiket, pick(des.okumaYazi).replace("{dk}", String(dakika))) : "",
    basliklar.filter((b) => !b.sss).length >= 2 ? metaCip("alt_route", des.durakEtiket, String(basliklar.filter((b) => !b.sss).length)) : ""].join("");

  
  let gorsel = "";
  const imgAd = String(P.img || "").trim();
  if (imgAd && !/^(https?:)?\/\//i.test(imgAd) && !imgAd.includes("..") && !/^(logo\d*|icon|favicon|info|tracking)\.(png|svg|webp|jpe?g)$/i.test(imgAd)) {
    const wd = typeof webDir === "string" ? webDir : "";
    const fsx = typeof fsSync !== "undefined" ? fsSync : null;
    const var_ = wd && fsx && typeof fsx.existsSync === "function" && typeof path !== "undefined" ? fsx.existsSync(path.join(wd, "page", String(P.id), imgAd)) : true;
    if (var_) gorsel = `/page/${encodeURIComponent(P.id)}/${encodeURIComponent(imgAd)}`;
  }
  const seritli = (Array.isArray(des.seritliKategori) ? des.seritliKategori : []).includes(kat);
  const yay = `<svg class="modulex-rts-yay" viewBox="0 0 400 220" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">
    <path class="modulex-rts-yayiz" d="M36 188 C 120 60, 270 30, 360 52" />
    <circle class="modulex-rts-yaybas" cx="36" cy="188" r="7" /><circle class="modulex-rts-yayhalka" cx="360" cy="52" r="15" /><circle class="modulex-rts-yayhedef" cx="360" cy="52" r="7" />
    <text x="36" y="214" text-anchor="middle">${esc(String(des.cikisKod || "TR"))}</text>${hedefKod ? `<text x="360" y="26" text-anchor="middle">${esc(hedefKod)}</text>` : ""}</svg>`;
  const sag = gorsel
    ? `<figure class="modulex-rts-gorsel${seritli ? " modulex-rts-gorsel--seritli" : ""}"><img src="${esc(gorsel)}" alt="${esc(ad)}" width="960" height="720" fetchpriority="high" decoding="async" />${yay}</figure>`
    : `<div class="modulex-rts-sema">${yay}</div>`;

  const govde = P.desing && Array.isArray(P.desing.body) ? P.desing.body.map((x) => (x && typeof x === "object" ? x.id : x)) : [];
  const h1Atla = Array.isArray(des.h1Atla) ? des.h1Atla : [];
  const etiket = govde.some((id) => h1Atla.includes(id)) ? "p" : "h1";
  const islevKip = govde.some((id) => (Array.isArray(des.islevModul) ? des.islevModul : []).includes(id));

  let icerik = "";
  if (metin && islevKip) {
    icerik = `<details class="modulex-rts-not"><summary><span class="material-symbols-outlined" aria-hidden="true">info</span><span>${esc(pick(des.notBaslik))}</span>${dakika ? `<small>${esc(pick(des.okumaYazi).replace("{dk}", String(dakika)))}</small>` : ""}</summary><div class="modulex-rts-metin">${metin}</div></details>`;
  } else if (metin) {
    const eylem = (Array.isArray(des.eylemler) ? des.eylemler : []).map((e) => {
      const y = temiz(e.url);
      return pick(e.ad).trim() && slugVar.has(y) && y !== String(P.pathnext || P.path)
        ? `<a href="${esc(wxLangInternalHref(y))}"><span class="material-symbols-outlined" aria-hidden="true">${esc(e.ikon || "arrow_forward")}</span><span>${esc(pick(e.ad))}</span>${ok}</a>` : "";
    }).join("");
    const toc = basliklar.length >= 2 ? `<nav class="modulex-rts-toc" aria-label="${esc(pick(des.tocBaslik))}"><p>${esc(pick(des.tocBaslik))}</p><ol>${basliklar.map((b) => `<li${b.sss ? ' class="modulex-rts-tocsss"' : ""}><a href="#${b.id}"><span class="modulex-rts-tocno" aria-hidden="true"></span><span>${esc(b.yazi)}</span></a></li>`).join("")}</ol></nav>` : "";
    const yan = toc || eylem ? `<aside class="modulex-rts-yan">${toc}${eylem ? `<div class="modulex-rts-eylem"><p>${esc(pick(des.eylemBaslik))}</p>${eylem}</div>` : ""}</aside>` : "";
    icerik = `<div class="modulex-rts-govde${yan ? "" : " modulex-rts-govde--tek"}">${yan}<div class="modulex-rts-metin">${metin}</div></div>`;
  }
  html = html
    .replaceAll("{{rts_kirinti}}", () => kirinti).replaceAll("{{rts_kirintietiket}}", () => esc(pick(des.kirintiEtiket)))
    .replaceAll("{{rts_cip}}", () => cip)
    .replaceAll("{{rts_baslik}}", () => `<${etiket} class="modulex-rts-baslik">${esc(ad)}</${etiket}>`)
    .replaceAll("{{rts_ozet}}", () => (ozet ? `<p class="modulex-rts-ozet">${esc(kisalt(ozet, 240))}</p>` : ""))
    .replaceAll("{{rts_meta}}", () => (meta ? `<ul class="modulex-rts-meta">${meta}</ul>` : ""))
    .replaceAll("{{rts_sag}}", () => sag)
    .replaceAll("{{rts_icerik}}", () => icerik)
    .replaceAll("{{rts_sinif}}", () => (islevKip ? " modulex-rts--islev" : "") + (icerik && !islevKip ? "" : " modulex-rts--kisa") + (gorsel ? "" : " modulex-rts--gorselsiz"));
}
