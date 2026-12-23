"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const KOK = path.join(__dirname, "..");
const KAYNAK_YOLU = path.join(KOK, "kar.js");
const kar = require(KAYNAK_YOLU);
const KOD = new vm.Script(fs.readFileSync(KAYNAK_YOLU, "utf8"), {filename: KAYNAK_YOLU});

const an = (s) => Date.parse(s);
const DONEM_ICI = an("2026-12-28T12:00:00+03:00");
const AZ_HAREKET = "(prefers-reduced-motion: reduce)";
const ZORUNLU_RENK = "(forced-colors: active)";

class Hedef {
  constructor(t) { this.t = t; this.dinleyiciler = {}; }
  addEventListener(olay, is) { (this.dinleyiciler[olay] ||= []).push(is); }
  removeEventListener(olay, is) {
    this.dinleyiciler[olay] = (this.dinleyiciler[olay] || []).filter((f) => f !== is);
  }
  yay(olay, ek) {
    const e = Object.assign({type: olay, currentTarget: this, preventDefault() {}}, ek);
    for (const f of (this.dinleyiciler[olay] || []).slice()) this.t.calistir(() => f(e));
  }
  get sayi() { return Object.values(this.dinleyiciler).reduce((n, d) => n + d.length, 0); }
}

const dikdortgen = (sol, ust, en, boy) =>
  ({left: sol, top: ust, width: en, height: boy, right: sol + en, bottom: ust + boy});

function baglam(t, tuval) {
  let m = [1, 0, 0, 1, 0, 0];
  const c = {
    canvas: tuval, globalAlpha: 1,
    setTransform(...a) { m = a; },
    clearRect() { tuval.kare = []; },
    drawImage(g, x, y, w, h) {
      if (t.cizimHatasi) throw new Error("çizim");
      const [a, b, cc, d, e, f] = m, o = Math.hypot(a, b) || 1;
      const mx = x + w / 2, my = y + h / 2;
      tuval.kare.push({x: (a * mx + cc * my + e) / o, y: (b * mx + d * my + f) / o, alfa: this.globalAlpha});
      t.cizim++;
    },
    createRadialGradient: () => ({addColorStop() {}}),
  };
  for (const ad of ["translate", "scale", "rotate", "beginPath", "moveTo", "lineTo", "stroke", "fillRect"]) c[ad] = () => {};
  return c;
}

class Oge extends Hedef {
  constructor(t, ad) {
    super(t);
    this.nodeType = 1;
    this.nodeName = ad === "svg" ? "svg" : ad.toUpperCase();
    this.childNodes = [];
    this.parentNode = null;
    this.nitelik = {};
    this.style = {};
    this.className = "";
    this.id = "";
    this.hidden = false;
    this.metin = "";
    this.kutu = dikdortgen(0, 0, 100, 20);
    this.width = 300;
    this.height = 150;
    this.kare = [];
    const siniflar = new Set();
    this.classList = {add: (s) => siniflar.add(s), remove: (s) => siniflar.delete(s), contains: (s) => siniflar.has(s)};
  }
  get firstChild() { return this.childNodes[0] || null; }
  get nextSibling() {
    const k = this.parentNode && this.parentNode.childNodes;
    return (k && k[k.indexOf(this) + 1]) || null;
  }
  get textContent() { return this.metin; }
  set textContent(v) { this.metin = String(v); }
  appendChild(c) { c.parentNode = this; this.childNodes.push(c); return c; }
  removeChild(c) { this.childNodes.splice(this.childNodes.indexOf(c), 1); c.parentNode = null; return c; }
  setAttribute(k, v) { this.nitelik[k] = String(v); }
  getAttribute(k) { return k in this.nitelik ? this.nitelik[k] : null; }
  contains(o) { for (; o; o = o.parentNode) if (o === this) return true; return false; }
  focus() { this.t.belge.activeElement = this; }
  *agac() { yield this; for (const c of this.childNodes) if (c.nodeType === 1) yield* c.agac(); }
  querySelector(s) {
    for (const o of this.agac()) {
      if (o === this) continue;
      if (s[0] === "." ? o.className === s.slice(1) : o.nodeName === s.toUpperCase()) return o;
    }
    return null;
  }
  getBoundingClientRect() {
    if (this.t.olcumHatasi) throw new Error("ölçüm");
    return this.kutu;
  }
  getClientRects() { return [this.kutu]; }
  getContext() {
    if (this.t.secenek.baglamYok) return null;
    return (this.c ||= baglam(this.t, this));
  }
  get clientWidth() { return this.t.ekran.en; }
  get clientHeight() { return this.t.ekran.boy - parseInt(this.style.top || "0", 10); }
  get offsetHeight() { return this.kutu.height; }
}

function sayfaAc(secenek = {}) {
  const t = {
    secenek, saat: 1000, no: 0, zamanlayicilar: new Map(), kareler: new Map(),
    kareIstegi: 0, cizim: 0, hatalar: [], isciler: [], gozculer: [], tuvalEklendi: 0,
    kareAraligi: 30, ekran: {en: secenek.en || 1200, boy: secenek.boy || 800},
  };
  const baslangic = secenek.an ?? DONEM_ICI;
  t.calistir = (f) => { try { f(); } catch (e) { t.hatalar.push(e); } };

  const pencere = new Hedef(t);
  const belge = (t.belge = new Hedef(t));
  const kok = new Oge(t, "html"), bas = new Oge(t, "head"), govde = new Oge(t, "body");
  kok.appendChild(bas);
  kok.appendChild(govde);
  const ekle = govde.appendChild.bind(govde);
  govde.appendChild = (c) => { if (c.nodeName === "CANVAS") t.tuvalEklendi++; return ekle(c); };
  Object.assign(t, {pencere, kok, bas, govde});

  const nav = new Oge(t, "nav");
  nav.kutu = dikdortgen(0, 0, t.ekran.en, 64);
  govde.appendChild(nav);
  const dugme = (t.dugme = new Oge(t, "button"));
  dugme.id = "ayarBtn";
  const gizli = (t.gizliMetin = new Oge(t, "span"));
  gizli.className = "gizli";
  gizli.textContent = " · Dil ve tema";
  dugme.appendChild(gizli);
  nav.appendChild(dugme);
  const panel = (t.panel = new Oge(t, "div"));
  panel.id = "ayarPanel";
  if (!secenek.panelYok) nav.appendChild(panel);

  Object.assign(belge, {
    documentElement: kok, head: bas, body: govde, activeElement: null,
    hidden: !!secenek.gizli,
    readyState: secenek.yukleniyor ? "loading" : "complete",
    currentScript: {src: "https://ornek.test/kar.js"},
    querySelector: (s) => kok.querySelector(s),
    createElement(ad) {
      const o = new Oge(t, ad);
      if (ad === "canvas" && secenek.isci) {
        o.transferControlToOffscreen = () => new Oge(t, "canvas");
      }
      return o;
    },
    createRange() {
      let dugum;
      return {selectNodeContents: (d) => { dugum = d; }, getClientRects: () => dugum.kutular};
    },
    getElementById(id) { for (const o of kok.agac()) if (o.id === id) return o; return null; },
  });

  const sorgular = (t.sorgular = {});
  const sorgu = (q) => {
    if (!sorgular[q]) {
      sorgular[q] = new Hedef(t);
      sorgular[q].matches = !!(secenek.ortam || {})[q];
    }
    return sorgular[q];
  };

  const depo = (t.depo = secenek.depo || new Map());
  const depoYap = (kayit) => {
    const dene = () => { if (secenek.depoHata) throw new Error("depo kapalı"); };
    return {
      getItem: (k) => { dene(); return kayit.has(k) ? kayit.get(k) : null; },
      setItem: (k, v) => { dene(); kayit.set(k, String(v)); },
      removeItem: (k) => { dene(); kayit.delete(k); },
    };
  };
  const oturum = (t.oturum = secenek.oturum || new Map());

  const zamanla = (f, ms, aralik) => {
    t.zamanlayicilar.set(++t.no, {f, vakit: t.saat + Math.max(1, ms || 0), aralik: aralik ? ms : 0});
    return t.no;
  };
  const sil = (no) => { t.zamanlayicilar.delete(no); };
  const kareIste = (f) => { t.kareIstegi++; t.kareler.set(++t.no, f); return t.no; };

  const baglamKur = (nesne) => {
    const ctx = vm.createContext(nesne);
    ctx.__simdi = () => baslangic + t.saat - 1000;
    vm.runInContext(
      "Date.now = __simdi; var tohum = 7;" +
      "Math.random = function(){ tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };" +
      "this.self = this;", ctx);
    return ctx;
  };

  class SahteIsci {
    constructor(adres) {
      if (secenek.isci === "kurulamaz") throw new Error("SecurityError");
      this.adres = adres;
      this.iletiler = [];
      this.durdu = false;
      t.isciler.push(this);
      const ic = baglamKur({
        requestAnimationFrame: kareIste,
        cancelAnimationFrame: (no) => { t.kareler.delete(no); },
        OffscreenCanvas: class { constructor() { return new Oge(t, "canvas"); } },
        postMessage: (olay) => { if (!this.durdu) t.calistir(() => this.onmessage({data: olay})); },
      });
      vm.runInContext(
        "var WorkerGlobalScope = function(){};" +
        "Object.defineProperty(WorkerGlobalScope, Symbol.hasInstance, {value: function(o){ return o === self; }});", ic);
      KOD.runInContext(ic);
      this.ic = ic;
    }
    postMessage(ileti) {
      if (this.durdu) return;
      const kopya = Object.assign({}, ileti);
      this.iletiler.push(kopya);
      t.calistir(() => this.ic.onmessage({data: kopya}));
    }
    terminate() { this.durdu = true; t.kareler.clear(); }
  }

  const genel = {
    document: belge,
    navigator: {vendor: secenek.satici || "Google Inc."},
    location: {search: secenek.adres || ""},
    origin: secenek.kokensiz ? "null" : "https://ornek.test",
    devicePixelRatio: secenek.dpr || 1,
    pageYOffset: 0,
    performance: {now: () => t.saat},
    localStorage: depoYap(depo),
    sessionStorage: depoYap(oturum),
    matchMedia: (q) => { if (secenek.matchMediaHata) throw new Error("matchMedia"); return sorgu(q); },
    getComputedStyle: (o) => ({
      position: o.nodeName === "NAV" ? "sticky" : "static",
      getPropertyValue: (ad) => (ad === "--ekran-iz" ? "#111111" : "#eeeeee"),
    }),
    setTimeout: (f, ms) => zamanla(f, ms, false),
    setInterval: (f, ms) => zamanla(f, ms, true),
    clearTimeout: sil,
    clearInterval: sil,
    requestAnimationFrame: kareIste,
    cancelAnimationFrame: (no) => { t.kareler.delete(no); },
    addEventListener: pencere.addEventListener.bind(pencere),
    removeEventListener: pencere.removeEventListener.bind(pencere),
  };
  if (!secenek.bostaYok) genel.requestIdleCallback = (f) => zamanla(f, 10, false);
  if (!secenek.resizeYok) {
    genel.ResizeObserver = class {
      constructor(f) { this.f = f; this.bagli = false; t.gozculer.push(this); }
      observe() { this.bagli = true; }
      disconnect() { this.bagli = false; }
    };
  }
  if (secenek.isci) genel.Worker = SahteIsci;
  if (!secenek.atilimaiYok) {
    const sozluk = {};
    genel.atilimai = {
      ekle: (s) => Object.assign(sozluk, s),
      t: (k) => (sozluk[k] ? sozluk[k][0] : k),
    };
  }

  const ctx = (t.ctx = baglamKur(genel));
  ctx.window = ctx;
  ctx.parent = secenek.kokensiz ? {} : ctx;

  t.ilerle = (ms) => {
    const son = t.saat + ms;
    for (;;) {
      let no = 0, ilk = Infinity;
      for (const [k, z] of t.zamanlayicilar) if (z.vakit < ilk) { ilk = z.vakit; no = k; }
      const kare = t.kareler.size ? (Math.floor(t.saat / t.kareAraligi) + 1) * t.kareAraligi : Infinity;
      if (Math.min(ilk, kare) > son) break;
      if (kare <= ilk) {
        t.saat = kare;
        const bekleyen = [...t.kareler.values()];
        t.kareler.clear();
        for (const f of bekleyen) t.calistir(() => f(t.saat));
      } else {
        t.saat = ilk;
        const z = t.zamanlayicilar.get(no);
        if (z.aralik) z.vakit += z.aralik; else t.zamanlayicilar.delete(no);
        t.calistir(z.f);
      }
    }
    t.saat = son;
  };
  t.tuval = () => govde.childNodes.find((c) => c.nodeName === "CANVAS") || null;
  t.satir = () => panel.childNodes.find((c) => c.id === "ayarKar") || null;
  t.notu = () => t.satir().querySelector(".kar-not");
  t.secenekler = () => t.satir().querySelector(".ayar-secenek");
  t.sec = (hangi) => t.secenekler().childNodes.find((b) => b.getAttribute("data-kar-sec") === hangi).yay("click");
  t.basili = () => t.secenekler().childNodes.map((b) => b.getAttribute("aria-pressed"));
  t.araliklar = () => [...t.zamanlayicilar.values()].filter((z) => z.aralik).length;
  t.dinleyiciSayisi = () =>
    pencere.sayi + belge.sayi + Object.values(sorgular).reduce((n, s) => n + s.sayi, 0);
  t.ortam = (q, deger) => { sorgu(q).matches = deger; sorgu(q).yay("change"); };
  t.gorunurluk = (gizliMi) => { belge.hidden = gizliMi; belge.yay("visibilitychange"); };
  t.yaziKoy = (sol, ust, en, boy) => {
    const p = new Oge(t, "p");
    p.kutu = dikdortgen(sol, ust, en, boy);
    p.childNodes.push({nodeType: 3, nodeValue: "yazı", parentNode: p, kutular: [p.kutu]});
    govde.appendChild(p);
    return p;
  };

  t.calistir(() => KOD.runInContext(ctx));
  return t;
}

function yagdir(secenek) {
  const t = sayfaAc(secenek);
  t.ilerle(2000);
  return t;
}

function yagdirHafif(secenek) {
  const t = sayfaAc({en: 320, boy: 360, ...secenek});
  t.kareAraligi = 50;
  t.ilerle(2000);
  return t;
}

function izYok(t, ileti = "") {
  assert.equal(t.tuval(), null, "tuval kalmış " + ileti);
  assert.equal(t.bas.childNodes.length, 0, "stil kalmış " + ileti);
  assert.equal(t.satir(), null, "panel satırı kalmış " + ileti);
  assert.equal(t.panel.classList.contains("kar-var"), false, "panel sınıfı kalmış " + ileti);
  assert.equal(t.gizliMetin.textContent, " · Dil ve tema", "düğme adı eski haline dönmemiş " + ileti);
  assert.equal(t.dinleyiciSayisi(), 0, "dinleyici kalmış " + ileti);
  assert.equal(t.zamanlayicilar.size, 0, "zamanlayıcı kalmış " + ileti);
  assert.equal(t.kareler.size, 0, "bekleyen kare kalmış " + ileti);
  assert.ok(t.gozculer.every((g) => !g.bagli), "ResizeObserver bağlı kalmış " + ileti);
  assert.ok(t.isciler.every((i) => i.durdu), "Worker sonlandırılmamış " + ileti);
}
const hatasiz = (t) => assert.deepEqual(t.hatalar.map((e) => e.message), [], "dışarı hata çıktı");

test("kar 23 Aralık 00:00'da (Türkiye saati) başlar, bir saniye önce yağmaz", () => {
  assert.equal(kar.donemde(an("2026-12-22T23:59:59+03:00")), false);
  assert.equal(kar.donemde(an("2026-12-23T00:00:00+03:00")), true);
  assert.equal(kar.donemde(an("2026-12-22T20:59:59Z")), false);
  assert.equal(kar.donemde(an("2026-12-22T21:00:00Z")), true);
});

test("2 Ocak 23:59:59'da kar yağar, 3 Ocak 00:00'da yağmaz", () => {
  assert.equal(kar.donemde(an("2027-01-01T00:00:00+03:00")), true);
  assert.equal(kar.donemde(an("2027-01-02T23:59:59+03:00")), true);
  assert.equal(kar.donemde(an("2027-01-02T23:59:59.999+03:00")), true);
  assert.equal(kar.donemde(an("2027-01-03T00:00:00+03:00")), false);
  assert.equal(kar.donemde(an("2027-01-02T20:59:59.999Z")), true);
  assert.equal(kar.donemde(an("2027-01-02T21:00:00Z")), false);
});

test("tarihCoz gün, dakika, saniye ve bölge biçimlerini okur; bölgesiz tarih Türkiye saatidir", () => {
  const ciftler = [
    ["2027-01-02", "2027-01-01T21:00:00Z"],
    ["2027-01-02T23:59", "2027-01-02T20:59:00Z"],
    ["2027-01-02T23:59:50", "2027-01-02T20:59:50Z"],
    ["2027-01-02 23:59:50", "2027-01-02T20:59:50Z"],
    ["2027-01-02T23:59:50Z", "2027-01-02T23:59:50Z"],
    ["2027-01-02T23:59:50+03:00", "2027-01-02T20:59:50Z"],
    ["2027-01-02T23:59:50 03:00", "2027-01-02T20:59:50Z"],
    ["2027-01-02T23:59:50-05:00", "2027-01-03T04:59:50Z"],
  ];
  for (const [girdi, beklenen] of ciftler) assert.equal(kar.tarihCoz(girdi), an(beklenen), girdi);
});

test("tarihCoz bozuk girdide NaN verir", () => {
  for (const s of ["", undefined, null, "yarın", "2027-1-2", "02.01.2027", "2027-01-02T23", "2027-01-02x", "2027-13-01", "2027-01-02T23:59+3"]) {
    assert.ok(Number.isNaN(kar.tarihCoz(s)), String(s));
  }
});

test("maske yazının içinde 0, uzakta 1'dir; uzaklaştıkça hiç azalmaz", () => {
  const kutu = [100, 100, 300, 200], r = 4;
  assert.equal(kar.maske(200, 150, r, kutu), 0);
  assert.equal(kar.maske(300 + r, 150, r, kutu), 0);
  assert.equal(kar.maske(1000, 900, r, kutu), 1);
  assert.equal(kar.maske(200, 150, r, []), 1);
  for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [0.7, 0.7]]) {
    let onceki = 0, araDeger = false;
    for (let u = 0; u <= 250; u += 0.5) {
      const m = kar.maske(200 + dx * u, 150 + dy * u, r, kutu);
      assert.ok(m >= 0 && m <= 1, "aralık dışı " + m);
      assert.ok(m >= onceki - 1e-12, "uzaklaşınca azaldı");
      if (m > 0 && m < 1) araDeger = true;
      onceki = m;
    }
    assert.equal(onceki, 1);
    assert.ok(araDeger, "yumuşak geçiş yok");
  }
});

test("maske birden çok kutuda en yakın olana bakar", () => {
  const iki = [0, 0, 10, 10, 100, 100, 110, 110];
  assert.equal(kar.maske(105, 105, 3, iki), 0);
  assert.equal(kar.maske(5, 5, 3, iki), 0);
});

test("tuval piksel sınırını ve 2 kat çözünürlüğü aşmaz", () => {
  for (const [en, boy, dpr] of [[3840, 2160, 3], [2560, 1440, 2], [390, 844, 3], [1920, 1080, 1], [800, 600, undefined]]) {
    const o = kar.oranBul(en, boy, dpr);
    assert.ok(o <= 2 && o <= (dpr || 1));
    assert.ok(en * boy * o * o <= kar.PIKSEL * 1.000001);
  }
});

test("tane sayısı ekranla büyür, alt ve üst sınırı vardır", () => {
  assert.equal(kar.taneSayisi(100, 100), 40);
  assert.equal(kar.taneSayisi(10000, 10000), 220);
  assert.ok(kar.taneSayisi(1920, 1080) > kar.taneSayisi(390, 844));
});

test("tane sınıflarının oranları toplamı 1'dir", () => {
  assert.ok(Math.abs(kar.SINIF.reduce((n, s) => n + s.oran, 0) - 1) < 1e-9);
});

test("dönemde kar yağar: tuval aria-hidden, taneler çizilir, panele satır gelir", () => {
  const t = yagdir();
  hatasiz(t);
  assert.equal(t.tuval().getAttribute("aria-hidden"), "true");
  assert.equal(t.tuval().className, "kar");
  assert.ok(t.cizim > 0 && t.tuval().kare.length > 0);
  assert.equal(t.bas.childNodes.length, 1);
  assert.ok(t.satir());
  assert.deepEqual(t.basili(), ["true", "false"]);
  assert.match(t.gizliMetin.textContent, /kar/);
  assert.equal(t.depo.size, 0, "varsayılan kaydedilmemeli");
});

test("sayfa yüklenmeden tuval kurulmaz", () => {
  const t = sayfaAc({yukleniyor: true});
  assert.equal(t.satir(), null);
  t.belge.readyState = "interactive";
  t.belge.yay("DOMContentLoaded");
  t.ilerle(1000);
  assert.ok(t.satir());
  assert.equal(t.tuval(), null);
  t.pencere.yay("load");
  t.ilerle(1000);
  assert.ok(t.tuval());
  hatasiz(t);
});

test("requestIdleCallback olmayan tarayıcıda da yağar", () => {
  const t = yagdir({bostaYok: true});
  assert.ok(t.cizim > 0);
  hatasiz(t);
});

test("dönem dışında sayfaya hiçbir şey eklenmez ve dinleyici bağlanmaz", () => {
  for (const vakit of ["2026-12-22T23:59:00+03:00", "2027-01-03T00:00:00+03:00", "2027-06-15T12:00:00+03:00"]) {
    for (const yukleniyor of [false, true]) {
      const t = sayfaAc({an: an(vakit), yukleniyor});
      izYok(t, vakit);
      assert.equal(t.kareIstegi, 0);
      hatasiz(t);
    }
  }
});

test("?kar-tarih= saati o ana kaydırır ve saat oradan akar", () => {
  const haziran = an("2027-06-15T12:00:00+03:00");
  const t = yagdir({an: haziran, adres: "?x=1&kar-tarih=2027-01-02T23:59:50"});
  assert.ok(t.tuval(), "kaydırılan tarihte yağmalı");
  t.ilerle(12000);
  izYok(t, "(on saniye sonra)");
  hatasiz(t);
});

test("?kar-tarih= kodlanmış artı işaretini okur; bozuk değer gerçek saati bırakır", () => {
  const t = yagdir({an: an("2027-06-15T12:00:00+03:00"), adres: "?kar-tarih=2026-12-25T10:00%2B03:00"});
  assert.ok(t.tuval());
  const bozuk = yagdir({adres: "?kar-tarih=dun"});
  assert.ok(bozuk.tuval());
  const disari = yagdir({adres: "?kar-tarih=2027-03-01"});
  izYok(disari);
});

test("dönem açık sayfada bitince kar söner ve her şey sökülür", () => {
  for (const isci of [false, true]) {
    const t = yagdir({an: kar.BITIS - 10000, isci});
    assert.ok(t.tuval());
    t.ilerle(7900);
    assert.ok(t.tuval(), "bitmeden kalkmamalı");
    t.ilerle(2000);
    izYok(t, isci ? "(Worker)" : "");
    hatasiz(t);
  }
});

test("dönem gizli sekmede biterse hemen sökülür", () => {
  const t = yagdir({an: kar.BITIS - 10000});
  t.gorunurluk(true);
  t.ilerle(9000);
  izYok(t);
  hatasiz(t);
});

test("dönem kar kapalıyken ya da uyurken biterse de sökülür", () => {
  const kapali = yagdir({an: kar.BITIS - 10000, depo: new Map([["atilimai.kar", "kapali"]])});
  kapali.ilerle(10000);
  izYok(kapali, "(kapalı)");
  const uyuyan = yagdirHafif({an: kar.BITIS - kar.UYKU - 60000});
  uyuyan.ilerle(kar.UYKU + 61000);
  izYok(uyuyan, "(uykuda)");
});

test("kapatınca kayıt yazılır ve tuval gider; yeni sayfa kapalı başlar; açınca kayıt silinir", () => {
  const depo = new Map();
  const t = yagdir({depo});
  t.pencere.yay("scroll");
  t.sec("kapali");
  assert.equal(depo.get("atilimai.kar"), "kapali");
  assert.deepEqual(t.basili(), ["false", "true"]);
  t.ilerle(2000);
  assert.equal(t.tuval(), null);
  assert.equal(t.zamanlayicilar.size, 1, "yalnız dönem sonu zamanlayıcısı kalmalı");
  assert.equal(t.kareler.size, 0);

  const yeni = yagdir({depo});
  assert.equal(yeni.tuvalEklendi, 0);
  assert.equal(yeni.kareIstegi, 0);
  assert.deepEqual(yeni.basili(), ["false", "true"]);
  yeni.sec("acik");
  assert.equal(depo.has("atilimai.kar"), false);
  assert.deepEqual(yeni.basili(), ["true", "false"]);
  yeni.ilerle(2000);
  assert.ok(yeni.tuval() && yeni.cizim > 0);
  hatasiz(yeni);
});

test("sönerken yeniden açılırsa tuval kalır", () => {
  const t = yagdir();
  const tuval = t.tuval();
  t.sec("kapali");
  t.ilerle(200);
  t.sec("acik");
  t.ilerle(2000);
  assert.equal(t.tuval(), tuval);
  assert.ok(tuval.kare.length > 0);
});

test("depo hata fırlatırken seçim o sayfada yine çalışır", () => {
  const t = yagdir({depoHata: true});
  assert.ok(t.tuval(), "okunamayan depo açık sayılır");
  t.sec("kapali");
  t.ilerle(2000);
  assert.equal(t.tuval(), null);
  assert.deepEqual(t.basili(), ["false", "true"]);
  t.gorunurluk(false);
  assert.deepEqual(t.basili(), ["false", "true"]);
  t.sec("acik");
  t.ilerle(2000);
  assert.ok(t.tuval());
  hatasiz(t);
});

test("bilinmeyen kayıt değeri açık sayılır", () => {
  const t = yagdir({depo: new Map([["atilimai.kar", "belki"]])});
  assert.ok(t.tuval());
  assert.deepEqual(t.basili(), ["true", "false"]);
});

test("başka sekmede kapatılınca storage olayı bu sekmeyi de durdurur", () => {
  const depo = new Map();
  const a = yagdir({depo}), b = yagdir({depo});
  a.sec("kapali");
  b.pencere.yay("storage", {key: "atilimai.kar"});
  b.ilerle(2000);
  assert.equal(b.tuval(), null);
  assert.deepEqual(b.basili(), ["false", "true"]);
});

test("hareketi azaltan cihazda tuval hiç kurulmaz, kare istenmez, açıklama görünür", () => {
  const t = yagdir({ortam: {[AZ_HAREKET]: true}});
  assert.equal(t.tuvalEklendi, 0);
  assert.equal(t.kareIstegi, 0);
  assert.equal(t.cizim, 0);
  assert.equal(t.secenekler().hidden, true);
  assert.equal(t.notu().hidden, false);
  assert.ok(t.notu().textContent.length > 0);
  assert.deepEqual(t.basili(), ["false", "false"]);
  hatasiz(t);
});

test("hareketi azaltma canlı açılıp kapanınca kar iki yönde de uyar", () => {
  for (const isci of [false, true]) {
    const t = yagdir({isci});
    t.belge.activeElement = t.secenekler().childNodes[0];
    t.ortam(AZ_HAREKET, true);
    assert.equal(t.tuval(), null);
    assert.equal(t.kareler.size, 0);
    assert.equal(t.araliklar(), 0);
    assert.equal(t.secenekler().hidden, true);
    assert.equal(t.notu().hidden, false);
    assert.equal(t.belge.activeElement, t.dugme, "odak gizlenen düğmede kalmamalı");
    const once = t.cizim;
    t.ortam(AZ_HAREKET, false);
    t.ilerle(2000);
    assert.ok(t.tuval() && t.cizim > once);
    assert.equal(t.secenekler().hidden, false);
    assert.equal(t.notu().hidden, true);
    hatasiz(t);
  }
});

test("yazı kutusunun üstüne düşen tane çizilmez", () => {
  const icinde = (k) => k.x >= 200 && k.x <= 1000 && k.y + 64 >= 164 && k.y + 64 <= 664;
  const say = (t) => {
    let icerde = 0, disarda = 0;
    for (let i = 0; i < 60; i++) {
      t.ilerle(t.kareAraligi);
      for (const k of t.tuval().kare) if (icinde(k)) icerde++; else disarda++;
    }
    return {icerde, disarda};
  };
  const bos = say(yagdir());
  assert.ok(bos.icerde > 0, "yazı yokken o bölgede tane olmalı");
  const t = sayfaAc();
  t.yaziKoy(200, 164, 800, 500);
  t.ilerle(2000);
  const dolu = say(t);
  assert.equal(dolu.icerde, 0);
  assert.ok(dolu.disarda > 0);
});

test("sonradan yeri değişen yazı bir saniye içinde yeniden ölçülür", () => {
  const t = sayfaAc();
  const p = t.yaziKoy(0, 5000, 10, 10);
  t.ilerle(2000);
  p.kutu = dikdortgen(-100, 0, 1400, 2000);
  p.childNodes[0].kutular = [p.kutu];
  t.ilerle(1500);
  assert.equal(t.tuval().kare.length, 0);
});

function nabizSonrasi(t) {
  const nabiz = [...t.zamanlayicilar.values()].find((z) => z.aralik);
  t.ilerle(nabiz.vakit - t.saat + 1);
}
const ekraniKapla = (p) => {
  p.kutu = dikdortgen(-100, 0, 1400, 2000);
  p.childNodes[0].kutular = [p.kutu];
};

test("kaydırmadan sonra yer değiştiren yazı nabız beklenmeden ölçülür, 1,2 sn sonra ölçüm seyrelir", () => {
  const t = sayfaAc();
  const p = t.yaziKoy(0, 5000, 10, 10);
  t.ilerle(2000);
  nabizSonrasi(t);
  t.pencere.yay("scroll");
  t.ilerle(400);
  ekraniKapla(p);
  t.ilerle(200);
  assert.equal(t.tuval().kare.length, 0);
  t.ilerle(1000);
  assert.equal(t.zamanlayicilar.size, 2, "yalnız nabız ve dönem sonu kalmalı");
  hatasiz(t);
});

test("sayfa boyu değişince (ResizeObserver) yazı 150 ms içinde yeniden ölçülür", () => {
  const t = sayfaAc();
  const p = t.yaziKoy(0, 5000, 10, 10);
  t.ilerle(2000);
  nabizSonrasi(t);
  ekraniKapla(p);
  t.calistir(() => t.gozculer[0].f());
  t.ilerle(200);
  assert.equal(t.tuval().kare.length, 0);
});

test("4K ekranda DPR 3 ile tuval piksel sınırını aşmaz", () => {
  const t = yagdir({en: 3840, boy: 2160, dpr: 3});
  const c = t.tuval();
  assert.ok(c.width > 0 && c.height > 0);
  assert.ok(c.width * c.height <= kar.PIKSEL * 1.01, c.width + "x" + c.height);
});

test("tuval yapışkan çubuğun altından başlar ve pencere boyutunu izler", () => {
  const t = yagdir();
  assert.equal(t.tuval().style.top, "64px");
  assert.equal(t.tuval().width, 1200);
  t.ekran.en = 600;
  t.pencere.yay("resize");
  assert.equal(t.tuval().width, 600);
  hatasiz(t);
});

test("kaydırma çubuğu belirince (resize gelmeden) tuval yeni genişliğe uyar", () => {
  for (const isci of [false, true]) {
    const t = yagdir({isci});
    t.ekran.en = 1185;
    t.calistir(() => t.gozculer[0].f());
    if (isci) assert.equal(t.isciler[0].iletiler.findLast((i) => i.en).en, 1185);
    else assert.equal(t.tuval().width, 1185);
    hatasiz(t);
  }
});

test("gizli sekmede kare ve aralıklı zamanlayıcı kalmaz, dönünce sürer", () => {
  for (const isci of [false, true]) {
    const t = yagdir({isci});
    t.pencere.yay("scroll");
    t.gorunurluk(true);
    assert.equal(t.kareler.size, 0);
    assert.equal(t.zamanlayicilar.size, 1, "yalnız dönem sonu zamanlayıcısı kalmalı");
    const once = t.cizim;
    t.ilerle(5000);
    assert.equal(t.cizim, once);
    assert.equal(t.kareler.size, 0);
    t.gorunurluk(false);
    t.ilerle(1000);
    assert.ok(t.cizim > once);
    assert.equal(t.araliklar(), 1);
    hatasiz(t);
  }
});

test("gizli açılan sekmede tuval görünür olana kadar kurulmaz", () => {
  const t = yagdir({gizli: true});
  assert.equal(t.tuvalEklendi, 0);
  assert.equal(t.kareIstegi, 0);
  assert.equal(t.araliklar(), 0);
  t.gorunurluk(false);
  t.ilerle(1000);
  assert.ok(t.cizim > 0);
});

test("UYKU süresi dokunulmazsa kar diner, pointermove ile döner", () => {
  const t = yagdirHafif();
  t.ilerle(kar.UYKU - 4000);
  assert.ok(t.tuval(), "süre dolmadan uyumamalı");
  t.ilerle(5000);
  assert.equal(t.tuval(), null);
  assert.equal(t.kareler.size, 0);
  assert.equal(t.zamanlayicilar.size, 1, "yalnız dönem sonu zamanlayıcısı kalmalı");
  assert.deepEqual(t.basili(), ["true", "false"], "uyku tercihi değiştirmez");
  t.pencere.yay("pointermove");
  t.ilerle(1000);
  assert.ok(t.tuval() && t.tuval().kare.length > 0);
  hatasiz(t);
});

test("arada hareket eden kullanıcıda kar uyumaz", () => {
  const t = yagdirHafif();
  for (let i = 0; i < 2; i++) {
    t.ilerle(kar.UYKU * 0.6);
    t.pencere.yay("keydown");
  }
  assert.ok(t.tuval());
  assert.equal(t.araliklar(), 1);
});

test("yetişemeyen cihazda kar diner, sekme boyunca hatırlanır, 'Açık' yeniden dener", () => {
  const t = sayfaAc();
  t.kareAraligi = 80;
  t.ilerle(10000);
  assert.equal(t.tuval(), null);
  assert.equal(t.oturum.get("atilimai.kar-yavas"), "1");
  assert.deepEqual(t.basili(), ["false", "true"]);
  assert.equal(t.depo.size, 0);

  const yeni = yagdir({oturum: t.oturum});
  assert.equal(yeni.tuvalEklendi, 0);
  yeni.sec("acik");
  yeni.ilerle(1000);
  assert.ok(yeni.tuval());
  assert.equal(t.oturum.has("atilimai.kar-yavas"), false);
  hatasiz(t);
  hatasiz(yeni);
});

test("Worker varsa çizim orada döner: tuval devredilir, ana sayfa motoru çalışmaz", () => {
  const t = yagdir({isci: true});
  assert.equal(t.isciler.length, 1);
  const isci = t.isciler[0];
  assert.equal(isci.adres, "https://ornek.test/kar.js");
  assert.ok(isci.iletiler.some((i) => i.tuval));
  assert.ok(isci.iletiler.some((i) => i.renk));
  assert.ok(isci.iletiler.some((i) => i.en && i.boy && i.oran));
  assert.ok(isci.iletiler.some((i) => i.yagsin === true));
  assert.ok(t.cizim > 0, "gerçek motor Worker bağlamında çizmeli");
  t.gorunurluk(true);
  assert.equal(isci.iletiler.at(-1).dursun, true);
  t.gorunurluk(false);
  assert.equal(isci.iletiler.at(-1).dursun, false);
  t.sec("kapali");
  assert.equal(isci.iletiler.at(-1).yagsin, false);
  t.ilerle(2000);
  assert.equal(isci.durdu, true);
  assert.equal(t.tuval(), null);
  hatasiz(t);
});

test("tema değişince yeni renk motora gider", () => {
  const t = yagdir({isci: true});
  t.kok.setAttribute("data-tema", "acik");
  t.belge.yay("temadegisti");
  assert.equal(t.isciler[0].iletiler.at(-1).renk, "#111111");
  t.kok.setAttribute("data-tema", "koyu");
  t.belge.yay("temadegisti");
  assert.equal(t.isciler[0].iletiler.at(-1).renk, "#eeeeee");
});

test("Worker hata verince kar sessizce sökülür", () => {
  const t = yagdir({isci: true});
  let onlendi = false;
  t.calistir(() => t.isciler[0].onerror({preventDefault: () => { onlendi = true; }}));
  assert.equal(onlendi, true, "hata konsola çıkmamalı");
  assert.equal(t.isciler[0].durdu, true);
  izYok(t);
  hatasiz(t);
});

test("Worker'da çizim hatası olunca kar sökülür", () => {
  const t = yagdir({isci: true});
  t.cizimHatasi = true;
  t.ilerle(200);
  izYok(t);
  hatasiz(t);
});

test("Worker kurulamazsa çizim ana iş parçacığında sürer", () => {
  const t = yagdir({isci: "kurulamaz"});
  assert.equal(t.isciler.length, 0);
  assert.ok(t.cizim > 0);
  hatasiz(t);
});

test("Safari'de Worker açılmaz, ana iş parçacığında yağar", () => {
  const t = yagdir({isci: true, satici: "Apple Computer, Inc."});
  assert.equal(t.isciler.length, 0);
  assert.ok(t.cizim > 0);
});

test("2d bağlam yoksa sayfaya hiçbir şey eklenmez", () => {
  const t = yagdir({baglamYok: true});
  izYok(t);
  hatasiz(t);
});

test("çizim ortasında hata dışarı çıkmaz, kar sökülür", () => {
  const t = yagdir();
  t.cizimHatasi = true;
  t.ilerle(200);
  izYok(t);
  hatasiz(t);
});

test("ekran kartı sıfırlanınca damgalar yeniden çizilir; orada hata çıkarsa kar sökülür", () => {
  const t = yagdir();
  t.tuval().yay("contextrestored");
  t.ilerle(500);
  assert.ok(t.tuval().kare.length > 0);
  hatasiz(t);

  t.secenek.baglamYok = true;
  t.tuval().yay("contextrestored");
  izYok(t);
  hatasiz(t);
});

test("ölçümde hata dışarı çıkmaz, kar sökülür (ilk ölçümde ve sonradan)", () => {
  const ilk = sayfaAc();
  ilk.yaziKoy(0, 100, 100, 20);
  ilk.olcumHatasi = true;
  ilk.ilerle(2000);
  izYok(ilk, "(ilk)");
  hatasiz(ilk);

  const sonra = sayfaAc();
  sonra.yaziKoy(0, 100, 100, 20);
  sonra.ilerle(2000);
  sonra.olcumHatasi = true;
  sonra.ilerle(2000);
  izYok(sonra, "(nabız)");
  hatasiz(sonra);
});

test("panel ya da atilimai yoksa hiçbir şey olmaz", () => {
  for (const secenek of [{panelYok: true}, {atilimaiYok: true}]) {
    const t = yagdir(secenek);
    izYok(t);
    assert.equal(t.tuvalEklendi, 0);
    hatasiz(t);
  }
});

test("matchMedia hata fırlatırsa dışarı çıkmaz ve iz kalmaz", () => {
  const t = yagdir({matchMediaHata: true});
  izYok(t);
  hatasiz(t);
});

test("düğme tıklamasındaki hata siteye çıkmaz", () => {
  const t = yagdir();
  const b = t.secenekler().childNodes[1];
  t.calistir(() => b.dinleyiciler.click[0]({currentTarget: null}));
  t.ilerle(500);
  izYok(t);
  hatasiz(t);
});

test("kökensiz iframe'de (panel önizlemesi) yağmaz", () => {
  const t = yagdir({kokensiz: true});
  izYok(t);
  assert.equal(t.kareIstegi, 0);
  hatasiz(t);
});

test("zorunlu renklerde yağmaz", () => {
  const t = yagdir({ortam: {[ZORUNLU_RENK]: true}});
  izYok(t);
  assert.equal(t.kareIstegi, 0);
  hatasiz(t);
});

test("kar.js beş sayfada tam bir kez çağrılır, 404'te çağrılmaz", () => {
  const sayi = (ad, aranan) => fs.readFileSync(path.join(KOK, ad), "utf8").split(aranan).length - 1;
  for (const ad of ["index", "haberler", "haber", "duyurular", "katil"]) {
    assert.equal(sayi(ad + ".html", '<script async src="kar.js"></script>'), 1, ad);
    assert.equal(sayi(ad + ".html", 'src="kar.js"'), 1, ad);
  }
  assert.equal(sayi("404.html", "kar.js"), 0);
});
