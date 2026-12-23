(function(){
"use strict";

var ACIK = true;
var BASLANGIC = Date.parse("2026-12-23T00:00:00+03:00");
var BITIS = Date.parse("2027-01-03T00:00:00+03:00");
var YOGUNLUK = 1;
var UYKU = 2 * 60 * 1000;

var SINIF = [
  {r: 1.4, hiz: 17, alfa: .50, oran: .29},
  {r: 2.1, hiz: 23, alfa: .62, oran: .27},
  {r: 3.0, hiz: 30, alfa: .74, oran: .18},
  {r: 4.2, hiz: 38, alfa: .82, oran: .10},
  {r: 5.5, hiz: 32, alfa: .74, oran: .09, kristal: true},
  {r: 7.5, hiz: 42, alfa: .82, oran: .07, kristal: true}
];

var KARE_ARASI = 23.5;
var YAVAS = 55;
var PIKSEL = 3e6;
var ERIME = 18;
var GIRIS = 36;
var TASMA = 24;
var UFUK = 400;
var BELIRME = 1.4, SONME = .5;

function donemde(an){ return an >= BASLANGIC && an < BITIS; }

function tarihCoz(metin){
  var m = /^(\d{4}-\d\d-\d\d)(?:[T ](\d\d:\d\d)(:\d\d)?)?(Z|[+\- ]\d\d:\d\d)?$/.exec(metin || "");
  if (!m) return NaN;
  return Date.parse(m[1] + "T" + (m[2] || "00:00") + (m[3] || ":00") + (m[4] || "+03:00").replace(" ", "+"));
}

function oranBul(en, boy, dpr){
  return Math.min(dpr || 1, 2, Math.sqrt(PIKSEL / (en * boy)));
}

function taneSayisi(en, boy){
  return Math.round(Math.min(220, Math.max(40, en * boy / 8500)) * YOGUNLUK);
}

function maske(x, y, r, kutular){
  var uzak = ERIME + r, enAz = uzak * uzak, dx, dy, q, i;
  for (i = 0; i < kutular.length; i += 4){
    dx = Math.max(kutular[i] - x, 0, x - kutular[i + 2]);
    dy = Math.max(kutular[i + 1] - y, 0, y - kutular[i + 3]);
    q = dx * dx + dy * dy;
    if (q < enAz){ enAz = q; if (q <= r * r) return 0; }
  }
  var u = (Math.sqrt(enAz) - r) / ERIME;
  return u * u * (3 - 2 * u);
}

function motorKur(bildir){
  var d = {ust: 0, sy: 0, kutular: [], yagsin: false, dursun: false};
  var c = null, damgalar = [], taneler = [], istenen = 0;
  var istek = 0, son = 0, saat = 0;
  var guc = 0, pay = 0, ort = 0, kotu = 0;

  function damgaCiz(s){
    var kenar = Math.ceil(2 * s.r * d.oran) + 2;
    var t = typeof document === "object" ? document.createElement("canvas") : new OffscreenCanvas(kenar, kenar);
    t.width = t.height = kenar;
    var g = t.getContext("2d");
    g.translate(kenar / 2, kenar / 2);
    g.scale(d.oran, d.oran);
    if (s.kristal){
      g.strokeStyle = d.renk;
      g.lineWidth = Math.max(1 / d.oran, s.r * .16);
      g.lineCap = "round";
      for (var k = 0; k < 6; k++){
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -s.r * .92);
        g.moveTo(-s.r * .28, -s.r * .82); g.lineTo(0, -s.r * .54); g.lineTo(s.r * .28, -s.r * .82);
        g.stroke();
        g.rotate(Math.PI / 3);
      }
    } else {
      g.fillStyle = d.renk;
      g.fillRect(-s.r, -s.r, 2 * s.r, 2 * s.r);
      var m = g.createRadialGradient(0, 0, 0, 0, 0, s.r);
      m.addColorStop(0, "#000"); m.addColorStop(.5, "rgba(0,0,0,.9)"); m.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "destination-in";
      g.fillStyle = m;
      g.fillRect(-s.r - 1, -s.r - 1, 2 * s.r + 2, 2 * s.r + 2);
    }
    return t;
  }
  function damgala(){ if (d.renk && d.oran) damgalar = SINIF.map(damgaCiz); }

  function taneYap(p, y){
    var k = 0;
    while (k < SINIF.length - 1 && p > SINIF[k].oran){ p -= SINIF[k].oran; k++; }
    return {
      k: k, x: Math.random(), y: y,
      hiz: SINIF[k].hiz * (.85 + Math.random() * .3),
      faz: Math.random() * 6.283, frekans: .5 + Math.random() * .6,
      salinim: 3 + Math.random() * 8, donus: (Math.random() - .5) * .7
    };
  }

  function boyutla(){
    c.canvas.width = Math.round(d.en * d.oran);
    c.canvas.height = Math.round(d.boy * d.oran);
    istenen = taneSayisi(d.en, d.boy);
    var ilk = !taneler.length;
    for (var i = taneler.length; i < istenen; i++)
      taneler.push(ilk ? taneYap((i + .5) / istenen, Math.random()) : taneYap(Math.random(), -Math.random()));
  }

  function ciz(dt){
    var o = d.oran, genis = d.en + 2 * TASMA, yuksek = d.boy + 2 * TASMA;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.setTransform(o, 0, 0, o, 0, 0);
    var ruzgar = Math.sin(saat * .13) * .28 + Math.sin(saat * .041 + 1) * .2;
    pay *= Math.exp(-dt * 6);
    for (var i = 0; i < taneler.length; i++){
      var t = taneler[i], s = SINIF[t.k];
      t.y += t.hiz * dt / yuksek;
      if (t.y >= 1){
        if (taneler.length > istenen){ taneler.splice(i--, 1); continue; }
        t.y -= 1; t.x = Math.random();
      }
      t.x += t.hiz * ruzgar * dt / genis;
      t.x -= Math.floor(t.x);
      var x = t.x * genis - TASMA + Math.sin(t.faz + saat * t.frekans) * t.salinim;
      var y = t.y * yuksek - TASMA;
      var a = s.alfa * d.alfa * guc * maske(x, y + d.ust + d.sy, s.r + pay, d.kutular);
      if (d.ust) a *= Math.max(0, Math.min(1, y / GIRIS));
      if (a < .02) continue;
      var g = damgalar[t.k], yari = g.width / o / 2;
      c.globalAlpha = a;
      if (s.kristal){
        var aci = t.faz + saat * t.donus, cs = Math.cos(aci) * o, sn = Math.sin(aci) * o;
        c.setTransform(cs, sn, -sn, cs, x * o, y * o);
        c.drawImage(g, -yari, -yari, 2 * yari, 2 * yari);
        c.setTransform(o, 0, 0, o, 0, 0);
      } else c.drawImage(g, x - yari, y - yari, 2 * yari, 2 * yari);
    }
  }

  function yavasMi(ms){
    if (saat < 2) return false;
    ms = Math.min(ms, 100);
    ort = ort ? ort + (ms - ort) * .08 : ms;
    kotu = ort > YAVAS ? kotu + ms : 0;
    return kotu > 2000;
  }

  function sus(){
    if (istek) cancelAnimationFrame(istek);
    istek = son = 0;
  }

  function kare(simdiki){
    istek = requestAnimationFrame(kareG);
    var ms = son ? simdiki - son : 0;
    if (son && ms < KARE_ARASI) return;
    son = simdiki;
    var dt = Math.min(ms, 100) / 1000;
    saat += dt;
    guc = d.yagsin ? Math.min(1, guc + dt / BELIRME) : guc - dt / SONME;
    if (guc <= 0 && !d.yagsin){ guc = 0; sus(); bildir("dindi"); return; }
    if (damgalar.length) ciz(dt);
    if (ms && yavasMi(ms)){ ort = kotu = 0; bildir("yavas"); }
  }
  function korumali(is){
    return function(deger){
      try { is(deger); } catch (e) { sus(); bildir("hata"); }
    };
  }
  var kareG = korumali(kare), damgalaG = korumali(damgala);

  return function(yeni){
    if (yeni.sy !== undefined) pay = Math.min(90, Math.max(pay, Math.abs(yeni.sy - d.sy) * 3));
    for (var ad in yeni) d[ad] = yeni[ad];
    if (yeni.tuval){
      c = yeni.tuval.getContext("2d");
      yeni.tuval.addEventListener("contextrestored", damgalaG);
    }
    if (yeni.en) boyutla();
    if (yeni.oran || yeni.renk) damgala();
    if (d.dursun) sus();
    else if (yeni.yagsin !== undefined && !istek) istek = requestAnimationFrame(kareG);
  };
}

if (typeof WorkerGlobalScope === "function" && self instanceof WorkerGlobalScope){
  var motor = motorKur(function(olay){ self.postMessage(olay); });
  self.onmessage = function(e){ motor(e.data); };
  return;
}
if (typeof module === "object" && module.exports){
  module.exports = {donemde: donemde, tarihCoz: tarihCoz, oranBul: oranBul, taneSayisi: taneSayisi,
    maske: maske, BASLANGIC: BASLANGIC, BITIS: BITIS, ERIME: ERIME, PIKSEL: PIKSEL, SINIF: SINIF, UYKU: UYKU};
  return;
}

var ANAHTAR = "atilimai.kar", YAVAS_ANAHTARI = "atilimai.kar-yavas";
var tercihBellek = null;

function tercihOku(){
  if (tercihBellek !== null) return tercihBellek;
  try { return window.localStorage.getItem(ANAHTAR) !== "kapali"; } catch (e) { return true; }
}
function tercihYaz(acik){
  try {
    if (acik) window.localStorage.removeItem(ANAHTAR);
    else window.localStorage.setItem(ANAHTAR, "kapali");
    tercihBellek = null;
  } catch (e) { tercihBellek = acik; }
}

var STIL =
  ".kar{position:fixed;left:0;width:100%;z-index:2;pointer-events:none}" +
  "@media print{.kar{display:none}}" +
  "#ayarKar .ayar-secenek[hidden],#ayarKar .kar-not[hidden]{display:none}" +
  ".kar-not{padding:0 var(--sp-sm);font-family:var(--body);font-size:13px;line-height:1.5;color:var(--kagit-s)}" +
  ".ayar-panel.kar-var{max-height:calc(100vh - 66px);max-height:calc(100dvh - 66px);" +
    "overflow-y:auto;overscroll-behavior:contain;scroll-padding:var(--sp-xs) 0}" +
  ".ayar-panel.kar-var>*{flex:none}";

function satirKur(panel, dugme, sec){
  var a = window.atilimai;
  a.ekle({
    "ayar.kar": ["Kar", "Snow"],
    "ayar.kar-acik": ["Açık", "On"],
    "ayar.kar-kapali": ["Kapalı", "Off"],
    "ayar.kar-durgun": ["Cihazında animasyonlar kapalı, bu yüzden kar yağmıyor.",
      "Animations are turned off on your device, so there is no snow."],
    "ayar.kar-ad": [" · Dil, tema ve kar", " · Language, theme and snow"]
  });

  function oge(ad, sinif, anahtar){
    var el = document.createElement(ad);
    if (sinif) el.className = sinif;
    if (anahtar) el.textContent = a.t(anahtar);
    return el;
  }

  var grup = oge("div", "ayar-grup");
  grup.id = "ayarKar";
  grup.setAttribute("role", "group");
  grup.setAttribute("aria-labelledby", "ayarKarAd");
  var baslik = oge("p", "ayar-ad", "ayar.kar");
  baslik.id = "ayarKarAd";
  var secenek = oge("div", "ayar-secenek");
  var not = oge("p", "kar-not", "ayar.kar-durgun");
  not.hidden = true;

  var tikla = guvenli(function(e){ sec(e.currentTarget.getAttribute("data-kar-sec") === "acik"); });
  var dugmeler = ["acik", "kapali"].map(function(k){
    var b = oge("button", "", "ayar.kar-" + k);
    b.type = "button";
    b.setAttribute("data-kar-sec", k);
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", tikla);
    secenek.appendChild(b);
    return b;
  });
  grup.appendChild(baslik);
  grup.appendChild(secenek);
  grup.appendChild(not);

  var ad = dugme.querySelector(".gizli"), eskiAd = ad.textContent;
  ad.textContent = a.t("ayar.kar-ad");
  panel.appendChild(grup);
  panel.classList.add("kar-var");

  return {
    yaz: function(durum){
      var durgun = durum === "durgun";
      if (durgun && secenek.contains(document.activeElement)) dugme.focus({preventScroll: true});
      secenek.hidden = durgun;
      not.hidden = !durgun;
      dugmeler.forEach(function(b){
        b.setAttribute("aria-pressed", b.getAttribute("data-kar-sec") === durum ? "true" : "false");
      });
    },
    kaldir: function(){
      if (grup.contains(document.activeElement)) dugme.focus({preventScroll: true});
      if (grup.parentNode) grup.parentNode.removeChild(grup);
      panel.classList.remove("kar-var");
      ad.textContent = eskiAd;
    }
  };
}

var KENDI = document.currentScript && document.currentScript.src;
var tuval = null, isci = null, gonder = null;
var cubuk = null, ust = 0, en = 0, boy = 0, sonBoyut = "";
var aralik = null, kutular = [], olcY = 0, olcBekler = 0, sikOlc = 0, nabizSayac = 0, gozcu = null;

function isciKur(){
  if (/^Apple/.test(navigator.vendor || "") || !KENDI || !window.Worker || !tuval.transferControlToOffscreen) return null;
  try { return new Worker(KENDI); } catch (e) { return null; }
}

function tuvalKur(){
  tuval = document.createElement("canvas");
  tuval.className = "kar";
  tuval.setAttribute("aria-hidden", "true");
  isci = isciKur();
  if (isci){
    isci.onmessage = guvenli(function(e){ duy(e.data); });
    isci.onerror = guvenli(function(e){ e.preventDefault(); sokum(); });
    gonder = function(ileti, aktar){ isci.postMessage(ileti, aktar || []); };
    var ekran = tuval.transferControlToOffscreen();
    gonder({tuval: ekran}, [ekran]);
  } else {
    gonder = motorKur(guvenli(duy));
    gonder({tuval: tuval});
  }
  document.body.appendChild(tuval);
  boya();
  boyutla();
  if (window.ResizeObserver){
    gozcu = new ResizeObserver(guvenli(function(){
      if (tuval.clientWidth !== en) boyutla();
      olcIste();
    }));
    gozcu.observe(document.body);
  }
}

function boya(){
  var h = document.documentElement, t = h.getAttribute("data-tema");
  var acik = t ? t === "acik" : window.matchMedia("(prefers-color-scheme: light)").matches;
  var renk = getComputedStyle(h).getPropertyValue(acik ? "--ekran-iz" : "--metin").trim();
  gonder({renk: renk || (acik ? "#3D6389" : "#F0EADD"), alfa: acik ? .7 : 1});
}

function boyutla(){
  var n = document.querySelector("nav");
  cubuk = n && /sticky/.test(getComputedStyle(n).position) ? n : null;
  ust = cubuk ? cubuk.offsetHeight : 0;
  tuval.style.top = ust + "px";
  tuval.style.height = "calc(100vh - " + ust + "px)";
  en = tuval.clientWidth;
  boy = tuval.clientHeight;
  var oran = oranBul(en, boy, window.devicePixelRatio), boyut = [en, boy, ust, oran].join();
  if (!en || !boy || boyut === sonBoyut) return;
  sonBoyut = boyut;
  gonder({en: en, boy: boy, ust: ust, oran: oran});
  olc();
}

var DOLU = {A: 1, BUTTON: 1, IMG: 1, VIDEO: 1, IFRAME: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, NAV: 1, svg: 1};
function kutuEkle(liste, sy){
  for (var i = 0; i < liste.length; i++){
    var k = liste[i];
    if (k.width > 1 && k.height > 1) kutular.push(k.left, k.top + sy, k.right, k.bottom + sy);
  }
}
function gez(el, sy){
  for (var d = el.firstChild; d; d = d.nextSibling){
    if (d.nodeType === 3){
      if (!/\S/.test(d.nodeValue)) continue;
      aralik.selectNodeContents(d);
      kutuEkle(aralik.getClientRects(), sy);
    } else if (d.nodeType === 1 && d !== cubuk && d.nodeName !== "CANVAS"){
      var k = d.getBoundingClientRect();
      if (k.width <= 1 || k.height <= 1 || k.bottom < -UFUK || k.top > ust + boy + UFUK) continue;
      if (DOLU[d.nodeName]) kutuEkle(d.getClientRects(), sy); else gez(d, sy);
    }
  }
}
function olc(){
  if (!gonder) return;
  var eski = kutular.join(), sy = window.pageYOffset;
  if (!aralik) aralik = document.createRange();
  kutular = [];
  olcY = sy;
  gez(document.body, sy);
  gonder(kutular.join() === eski ? {sy: sy} : {sy: sy, kutular: kutular});
}
function olcIste(){
  if (!olcBekler) olcBekler = window.setTimeout(guvenli(function(){
    olcBekler = 0;
    olc();
    if (window.performance.now() < sikOlc) olcIste();
  }), 150);
}
function kaydi(){
  if (!gonder) return;
  sikOlc = window.performance.now() + 1200;
  olcIste();
  if (Math.abs(window.pageYOffset - olcY) > UFUK * .75) olc(); else gonder({sy: window.pageYOffset});
}

function kaldir(){
  nabziKes();
  if (gozcu) gozcu.disconnect();
  if (isci) isci.terminate();
  else if (tuval){
    gonder({dursun: true});
    tuval.width = tuval.height = 0;
  }
  if (tuval && tuval.parentNode) tuval.parentNode.removeChild(tuval);
  tuval = isci = gonder = gozcu = null;
  sonBoyut = ""; kutular = [];
}

var satir = null, stil = null, zamanlayici = 0, dinleyiciler = [];
var hazir = false, yagiyor = false, yavas = false, bitti = false, azHareket = null, sonEtkinlik = 0;

var kayma = 0;
function simdi(){ return Date.now() + kayma; }
function uykuda(){ return window.performance.now() - sonEtkinlik > UYKU; }

function guncelle(){
  if (bitti) return;
  var donem = donemde(simdi()), durgun = azHareket.matches, istiyor = tercihOku() && !yavas;
  yagiyor = donem && hazir && istiyor && !durgun && !uykuda();
  if (donem) satir.yaz(durgun ? "durgun" : istiyor ? "acik" : "kapali");

  if (yagiyor && !tuval && !document.hidden) tuvalKur();
  if (tuval && durgun) kaldir();
  if (tuval) gonder({yagsin: yagiyor, dursun: document.hidden});
  if (yagiyor && !document.hidden) nabizTut(); else nabziKes();

  window.clearTimeout(zamanlayici);
  if (donem) zamanlayici = window.setTimeout(guncelleG, Math.min(BITIS - simdi() + 20, 2147483647));
  else if (!tuval || document.hidden) sokum();
}
var guncelleG = guvenli(guncelle);

function duy(olay){
  if (olay === "hata") sokum();
  else if (olay === "yavas"){ yavas = true; yavasYaz(); guncelle(); }
  else if (!yagiyor){
    kaldir();
    if (!donemde(simdi())) sokum();
  }
}

function nabiz(){ if (!donemde(simdi()) || uykuda()) guncelle(); else olc(); }
function nabizTut(){ if (!nabizSayac) nabizSayac = window.setInterval(guvenli(nabiz), 1000); }
function nabziKes(){
  window.clearInterval(nabizSayac);
  window.clearTimeout(olcBekler);
  nabizSayac = olcBekler = 0;
}
function etkinlik(){
  var uyuyordu = uykuda();
  sonEtkinlik = window.performance.now();
  if (uyuyordu) guncelle();
}
function donus(){
  sonEtkinlik = window.performance.now();
  guncelle();
}

function sokum(){
  if (bitti) return;
  bitti = true;
  window.clearTimeout(zamanlayici);
  dinleyiciler.forEach(function(birak){ birak(); });
  kaldir();
  if (satir) satir.kaldir();
  if (stil && stil.parentNode) stil.parentNode.removeChild(stil);
}

function guvenli(is){
  return function(){
    try { return is.apply(this, arguments); }
    catch (e) { try { sokum(); } catch (x) {} }
  };
}

function dinle(kim, olay, is){
  is = guvenli(is);
  if (kim.addEventListener){
    kim.addEventListener(olay, is);
    dinleyiciler.push(function(){ kim.removeEventListener(olay, is); });
  } else {
    kim.addListener(is);
    dinleyiciler.push(function(){ kim.removeListener(is); });
  }
}

function yavasYaz(){
  try {
    if (yavas) window.sessionStorage.setItem(YAVAS_ANAHTARI, "1");
    else window.sessionStorage.removeItem(YAVAS_ANAHTARI);
  } catch (e) {}
}
function yavasOku(){
  try { return window.sessionStorage.getItem(YAVAS_ANAHTARI) === "1"; } catch (e) { return false; }
}

function basla(){
  var panel = document.getElementById("ayarPanel"), dugme = document.getElementById("ayarBtn");
  if (!panel || !dugme || !window.atilimai) return;
  if (!document.createElement("canvas").getContext("2d")) return;
  if (window.matchMedia("(forced-colors: active)").matches) return;

  azHareket = window.matchMedia("(prefers-reduced-motion: reduce)");
  yavas = yavasOku();
  sonEtkinlik = window.performance.now();
  stil = document.createElement("style");
  stil.textContent = STIL;
  document.head.appendChild(stil);
  satir = satirKur(panel, dugme, function(acik){
    tercihYaz(acik);
    if (acik && yavas){ yavas = false; yavasYaz(); }
    guncelle();
  });

  dinle(document, "visibilitychange", donus);
  dinle(document, "temadegisti", function(){ if (gonder) boya(); });
  dinle(window, "pageshow", donus);
  dinle(window, "storage", guncelle);
  dinle(window, "resize", function(){ if (gonder) boyutla(); });
  dinle(window, "scroll", kaydi);
  dinle(azHareket, "change", guncelle);
  ["pointermove", "pointerdown", "keydown", "scroll"].forEach(function(o){ dinle(window, o, etkinlik); });
  guncelle();

  var hazirla = guvenli(function(){ hazir = true; guncelle(); });
  function bekle(){
    if (window.requestIdleCallback) window.requestIdleCallback(hazirla, {timeout: 1500});
    else window.setTimeout(hazirla, 200);
  }
  if (document.readyState === "complete") bekle(); else dinle(window, "load", bekle);
}

guvenli(function(){
  if (!ACIK || window.parent !== window && window.origin === "null") return;
  var m = /[?&]kar-tarih=([^&#]*)/.exec(window.location.search);
  var an = m ? tarihCoz(decodeURIComponent(m[1])) : NaN;
  if (!isNaN(an)) kayma = an - Date.now();
  if (!donemde(simdi())) return;
  if (document.readyState === "loading") dinle(document, "DOMContentLoaded", basla); else basla();
})();
})();
