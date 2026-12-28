(function () {
  "use strict";

  /* ---- Masonry: ogni cella occupa tante righe da 1px quanto è alta ---- */
  function size(cell) {
    var inner = cell.firstElementChild;
    if (!inner) return;
    var pad = parseFloat(getComputedStyle(cell).paddingBottom) || 0;
    var h = inner.getBoundingClientRect().height + pad;
    cell.style.gridRowEnd = "span " + Math.max(1, Math.ceil(h));
  }

  var cells = document.querySelectorAll(".masonry .cell");

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function (entries) {
      entries.forEach(function (e) { size(e.target.parentElement); });
    });
    cells.forEach(function (c) { if (c.firstElementChild) ro.observe(c.firstElementChild); });
  } else {
    var all = function () { cells.forEach(size); };
    window.addEventListener("load", all);
    window.addEventListener("resize", all);
    document.querySelectorAll(".masonry img").forEach(function (img) {
      img.addEventListener("load", function () { size(img.closest(".cell")); });
    });
    all();
  }

  /* ---- Menu ---- */
  var burger = document.querySelector(".burger");
  var menu = document.getElementById("menu");
  if (!burger || !menu) return;

  function setMenu(open) {
    menu.hidden = !open;
    document.documentElement.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? burger.dataset.labelClose : burger.dataset.labelOpen);
  }

  burger.addEventListener("click", function () { setMenu(menu.hidden); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); }
  });
})();

/* ---- Filigrana della home ----
   RELATIONALISM parte in basso a destra, composto come in _config.yml (RE / LAT / ION / AL / ISM).
   Scorrendo, le lettere si spostano a destra e a sinistra in modo irregolare, ognuna nella sua
   riga, e le righe salgono e scendono: si allontanano dalla posizione iniziale, ma non si
   toccano e non si scambiano mai di posto. In fondo alla pagina tornano nella composizione. */
(function () {
  "use strict";
  var wm = document.querySelector('.watermark[data-mode="scroll"]');
  if (!wm) return;

  var START = 0.4;   /* scorrimento per staccarsi dalla composizione, in altezze di finestra */
  var END   = 0.6;   /* scorrimento prima della fine pagina in cui tornano nella composizione */
  var SPEED = 1.2;   /* quanto si muovono per ogni schermo di scroll: più alto = più agitate */
  var WIDTH = 1;     /* spazio in cui si muovono: 1 = tutta la griglia, 0.6 = più raccolte al centro */
  var GAP   = 0.25;  /* spazio minimo tra due lettere vicine, in altezze di lettera */
  var VERTICAL = 1;  /* movimento in verticale delle righe: 1 = su tutta l'altezza, 0 = solo orizzontale */

  var root = document.documentElement;
  var items = Array.prototype.map.call(wm.querySelectorAll("span"), function (el) {
    return { el: el,
             x: parseFloat(el.style.getPropertyValue("--x")) || 0,
             y: parseFloat(el.style.getPropertyValue("--y")) || 0 };
  });

  /* raggruppa per riga (stessa y) e ordina da sinistra a destra */
  var rows = [];
  items.forEach(function (it) {
    var row = rows.filter(function (r) { return Math.abs(r.y - it.y) < 0.3; })[0];
    if (!row) { row = { y: it.y, items: [] }; rows.push(row); }
    row.items.push(it);
  });
  rows.sort(function (a, b) { return a.y - b.y; });

  /* numeri "casuali" ma sempre uguali, così il movimento è lo stesso a ogni visita */
  function rnd(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  rows.forEach(function (r, ri) {
    r.items.sort(function (a, b) { return a.x - b.x; });
    r.waves = [];
    for (var k = 0; k <= r.items.length; k++) {               /* un "elastico" per ogni spazio vuoto della riga */
      var seed = ri * 10 + k;
      r.waves.push({ f1: 1.5 + rnd(seed) * 2.5, p1: rnd(seed + .3) * 6.283,
                     f2: 3 + rnd(seed + .6) * 4, p2: rnd(seed + .9) * 6.283 });
    }
  });

  var vwaves = [];                                            /* un "elastico" per ogni spazio tra le righe */
  for (var k = 0; k <= rows.length; k++) {
    vwaves.push({ f1: 1 + rnd(90 + k) * 2, p1: rnd(90.3 + k) * 6.283,
                  f2: 2.5 + rnd(90.6 + k) * 3, p2: rnd(90.9 + k) * 6.283 });
  }

  var u = 1, half = 1, gap = 1, ax = 0, ay = 0, rowH = 1, topLim = 0, bottomLim = 0;

  function padPx() {                                          /* margine della griglia in pixel */
    var g = document.querySelector(".home-grid");
    return g ? parseFloat(getComputedStyle(g).paddingLeft) || 32 : 32;
  }

  function measure() {
    var size = parseFloat(getComputedStyle(items[0].el).fontSize);
    u = size * 0.72;
    gap = GAP * u;
    var pad = padPx();
    half = (window.innerWidth / 2 - pad) * WIDTH;

    /* composizione raccolta: misura dove finisce e la allinea al margine in basso a destra */
    wm.style.setProperty("--fix-x", "0px");
    wm.style.setProperty("--fix-y", "0px");
    var right = -Infinity, bottom = -Infinity;
    items.forEach(function (it) {
      it.x0 = it.x * u;
      it.el.style.transform = "translate(" + it.x0 + "px, calc(var(--y) * var(--u))) translate(-50%, -50%)";
      var r = it.el.getBoundingClientRect();
      it.w = r.width;
      right = Math.max(right, r.right);
      bottom = Math.max(bottom, r.bottom);
    });
    wm.style.setProperty("--fix-x", (window.innerWidth - pad - right).toFixed(1) + "px");
    wm.style.setProperty("--fix-y", (window.innerHeight - pad - bottom).toFixed(1) + "px");

    ax = parseFloat(getComputedStyle(items[0].el).left) - window.innerWidth / 2;   /* punto di ancoraggio della composizione */
    ay = parseFloat(getComputedStyle(items[0].el).top);         /* ancoraggio verticale, dall'alto dello schermo */
    rowH = u;                                                   /* altezza di una riga = altezza delle maiuscole */
    var g = document.querySelector(".home-grid");
    topLim = g ? parseFloat(getComputedStyle(g).paddingTop) || 0 : 0;   /* dall'inizio della griglia… */
    bottomLim = window.innerHeight - pad;                                /* …al margine in basso */
    update();
  }

  function update() {
    var s = window.scrollY / window.innerHeight;               /* schermi scorsi */
    var p = Math.min(1, s / START);                            /* all'inizio: si staccano */
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var q = Math.min(1, Math.max(0, (max - window.scrollY) / (window.innerHeight * END)));   /* in fondo: tornano */
    var e = p * p * (3 - 2 * p) * q * q * (3 - 2 * q);         /* 0 = composizione, 1 = libere */
    var t = s * SPEED;

    /* in verticale: stesso principio, il vuoto tra le righe cambia con lo scroll,
       le righe restano sempre nello stesso ordine dall'alto in basso */
    var nR = rows.length;
    var freeV = Math.max(0, (bottomLim - topLim) - nR * rowH - gap * (nR - 1));
    var partsV = vwaves.map(function (w) {
      return 1 + 0.85 * (0.6 * Math.sin(w.f1 * t + w.p1) + 0.4 * Math.sin(w.f2 * t + w.p2));
    });
    var totalV = partsV.reduce(function (a, b) { return a + b; }, 0);
    var cursorY = topLim + freeV * partsV[0] / totalV;

    rows.forEach(function (r, ri) {
      var ys = cursorY + rowH / 2;
      cursorY += rowH + gap + freeV * partsV[ri + 1] / totalV;
      var y0 = r.y * u;
      var y = y0 + (ys - ay - y0) * e * VERTICAL;
      var n = r.items.length, used = 0;
      r.items.forEach(function (it) { used += it.w; });
      var free = Math.max(0, 2 * half - used - gap * (n - 1));
      /* il vuoto della riga viene diviso tra gli spazi in parti che cambiano con lo scroll:
         le lettere restano sempre in fila, nello stesso ordine */
      var parts = r.waves.map(function (w) {
        return 1 + 0.85 * (0.6 * Math.sin(w.f1 * t + w.p1) + 0.4 * Math.sin(w.f2 * t + w.p2));
      });
      var total = parts.reduce(function (a, b) { return a + b; }, 0);
      var cursor = -half + free * parts[0] / total;
      r.items.forEach(function (it, i) {
        var xs = cursor + it.w / 2;
        cursor += it.w + gap + free * parts[i + 1] / total;
        var x = it.x0 + (xs - ax - it.x0) * e;
        it.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%, -50%)";
      });
    });
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  measure();
})();

/* ---- margine della griglia in pixel (vale in tutte le pagine) ---- */
function wmPad() {
  var probe = document.createElement("div");
  probe.style.cssText = "position:absolute;visibility:hidden;width:var(--pad)";
  document.body.appendChild(probe);
  var v = probe.getBoundingClientRect().width || 32;
  probe.remove();
  return v;
}

/* ---- spostamento a mano della posizione finale (fine della home e altre pagine) ---- */
var WM_END_X = 0;    /* px verso destra (negativo = sinistra) */
var WM_END_Y = 0;    /* px verso il basso (negativo = verso l'alto) */

/* ---- Filigrana della home, versione "loader" ----
   In cima alla pagina RELATIONALISM è composto al centro (all'apertura su uno schermo pulito,
   come loader). Poi, a scelta con EFFECT:
   - "griglia": scorrendo le lettere si aprono ognuna in una casella della griglia a 8 colonne;
   - "3d": il mouse sfasa le lettere in profondità (sempre rivolte verso chi guarda) e
     scorrendo si aprono su una sfera che il mouse fa ruotare.
   In entrambi i casi, arrivando in fondo alla pagina si ricompongono in basso a destra,
   dove stanno ferme nelle altre pagine. Lo schermo del loader si vede una volta per sessione. */
(function () {
  "use strict";
  var wm = document.querySelector('.watermark[data-mode="loader"]');
  if (!wm) return;

  var EFFECT   = "apri"; /* "griglia" oppure "3d" oppure "apri" */

  var HOLD     = 500;   /* ms dello schermo del loader all'apertura */
  var EXPAND   = 0.8;    /* scorrimento per aprirsi (sulla griglia o sulla sfera), in altezze di finestra */
  var END      = 1;      /* scorrimento prima della fine pagina in cui si ricompongono in basso a destra */
  var ONCE     = false;   /* true = il loader si vede una volta per sessione */

  /* solo per EFFECT = "griglia" */
  var FROM_GRID = true;  /* true = in cima le lettere sono già sulla griglia; false = in cima composte al centro */

  /* solo per EFFECT = "3d" */
  var RADIUS      = 30;   /* raggio della sfera, in altezze di lettera */
  var DEPTH       = 1;     /* profondità della sfera: 1 = sfera, 2 = più profonda, 0.5 = più piatta */
  var BASE        = 0.35;  /* profondità già presente in cima (il mouse muove le lettere anche prima di scorrere) */
  var PERSPECTIVE = 10000;  /* px: più alto = camera più "isometrica" */
  var ROT_Y       = 40;    /* gradi di rotazione orizzontale con il mouse */
  var ROT_X       = 40;    /* gradi di rotazione verticale con il mouse */
  var INERTIA     = 0.06;  /* 0.02 = molto morbido, 0.2 = segue subito */

    /* solo per EFFECT = "apri" (usa anche le regolazioni del 3d): la sfera parte aperta,
     il mouse a sinistra la chiude in basso a destra, a destra la riapre */
  var CLOSE_AT = 0.05;      /* mouse in questo punto (0 = bordo sinistro, 1 = destro) o più a sinistra: chiusa */
  var OPEN_AT  = 0.1;    /* mouse in questo punto o più a destra: aperta */
  var INVERT   = true;    /* true = al contrario (a destra si chiude, a sinistra si apre) */
 
  var FOCUS_IMAGES = true; /* true = col mouse al bordo della pagina le immagini della home vanno a fuoco */
  var FOCUS_EDGE   = 0.96; /* da dove parte il "bordo": 0.95 = l'ultimo 5% della larghezza */

  var INTRO    = false;     /* true = all'apertura la scritta è composta al centro e poi si apre nella sfera */
  var INTRO_MS = 1600;     /* durata dell'apertura nella sfera, in millisecondi */

  var IMAGES_AFTER = 0; /* ms dopo l'inizio dell'apertura in cui compaiono le immagini (0 = insieme alla sfera) */
  var STAGGER      = 200;    /* ms tra un'immagine e la successiva (0 = tutte insieme, es. 80 = una alla volta) */

  var is3d = EFFECT === "3d" || EFFECT === "apri";
  var isOpenMode = EFFECT === "apri";
  var om = 1, ot = 1;      /* quanto è aperta la sfera (1 = aperta, 0 = chiusa in basso a destra) */

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mouse = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* immagini a fuoco col mouse al bordo della pagina (EFFECT "apri" + FOCUS_IMAGES, solo con il mouse) */
  var focusOn = isOpenMode && FOCUS_IMAGES && mouse;
  if (focusOn) root.classList.add("wm-focus");

  var items = Array.prototype.map.call(wm.querySelectorAll("span"), function (el) {
    return { el: el,
             x: parseFloat(el.style.getPropertyValue("--x")) || 0,
             y: parseFloat(el.style.getPropertyValue("--y")) || 0 };
  });
  var rows = [];
  items.forEach(function (it) {
    var row = rows.filter(function (r) { return Math.abs(r.y - it.y) < 0.3; })[0];
    if (!row) { row = { y: it.y, items: [] }; rows.push(row); }
    row.items.push(it);
  });
  rows.sort(function (a, b) { return a.y - b.y; });
  rows.forEach(function (r) { r.items.sort(function (a, b) { return a.x - b.x; }); });

  function rnd(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  /* colonne di arrivo per ogni riga: scelte "a caso" ma sempre uguali, in ordine crescente
     e abbastanza distanti perché le lettere non si tocchino */
  function pickColumns(n, minDist, seed) {
    for (var tries = 0; tries < 200; tries++) {
      var cols = [];
      for (var c = 1; c <= 8; c++) cols.push({ c: c, k: rnd(seed * 31 + tries * 7 + c) });
      cols.sort(function (a, b) { return a.k - b.k; });
      var pick = cols.slice(0, n).map(function (o) { return o.c; }).sort(function (a, b) { return a - b; });
      var ok = true;
      for (var i = 1; i < pick.length; i++) if (pick[i] - pick[i - 1] < minDist) ok = false;
      if (ok) return pick;
    }
    var even = [];
    for (var j = 0; j < n; j++) even.push(n === 1 ? 1 : Math.round(1 + 7 * j / (n - 1)));
    return even;
  }

  /* posti sulla sfera (solo 3d): punti distribuiti in modo uniforme; ogni lettera prende
     il punto libero più vicino alla sua posizione nella composizione */
  (function () {
    var n = items.length, golden = Math.PI * (3 - Math.sqrt(5)), sphere = [];
    for (var k = 0; k < n; k++) {
      var yy = 1 - 2 * (k + 0.5) / n, rr = Math.sqrt(1 - yy * yy), th = k * golden;
      sphere.push({ x: Math.cos(th) * rr, y: yy, z: Math.sin(th) * rr, used: false });
    }
    items.slice().sort(function (p, q) {
      return (q.x * q.x + q.y * q.y) - (p.x * p.x + p.y * p.y);
    }).forEach(function (it) {
      var len = Math.sqrt(it.x * it.x + it.y * it.y) || 1, dx = it.x / len, dy = -it.y / len;
      var best = null, bestScore = -Infinity;
      sphere.forEach(function (s) {
        if (s.used) return;
        var score = s.x * dx + s.y * dy;
        if (score > bestScore) { bestScore = score; best = s; }
      });
      best.used = true;
      it.ux = best.x; it.uy = -best.y; it.uz = best.z;
    });
  })();

  if (is3d) wm.style.perspective = PERSPECTIVE + "px";

  function measure() {
    var size = parseFloat(getComputedStyle(items[0].el).fontSize), u = size * 0.72;
    var pad = wmPad();
    var g = document.querySelector(".home-grid");
    var cs = g ? getComputedStyle(g) : null;
    var padT = cs ? parseFloat(cs.paddingTop) : 200;
    var colGap = cs ? parseFloat(cs.columnGap) || 0 : 33;
    var left = pad, width = window.innerWidth - 2 * pad;
    var colW = (width - 7 * colGap) / 8, pitch = colW + colGap;
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;

    /* composizione al centro: misura dove finisce, per poterla spostare nell'angolo */
    var right = -Infinity, bottom = -Infinity, maxW = 0;
    items.forEach(function (it) {
      it.x0 = it.x * u; it.y0 = it.y * u;
      it.el.style.transform = "translate(" + it.x0 + "px," + it.y0 + "px) translate(-50%, -50%)";
      var r = it.el.getBoundingClientRect();
      it.w = r.width; maxW = Math.max(maxW, it.w);
      right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom);
      it.sx = it.ux * RADIUS * u; it.sy = it.uy * RADIUS * u; it.sz = it.uz * RADIUS * u * DEPTH;   /* sfera */
    });
    var dx = window.innerWidth - pad - right, dy = window.innerHeight - pad - bottom;

    /* il punto d'arrivo è il posto di RELATIONALISM nel footer (invisibile):
       si legge dove sta quando la pagina è scorsa fino in fondo */
    var mark = document.querySelector(".footer-mark");
    var marks = mark && getComputedStyle(mark).display !== "none" ? mark.querySelectorAll("span") : null;
    var maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);

    var minDist = Math.max(1, Math.ceil((maxW + 0.25 * u) / pitch));
    var top = padT + u / 2, low = window.innerHeight - pad - u / 2;
    rows.forEach(function (r, ri) {
      var ty = rows.length === 1 ? (top + low) / 2 : top + (low - top) * ri / (rows.length - 1);
      var cols = pickColumns(r.items.length, minDist, ri + 1);
      r.items.forEach(function (it, i) {
        var c = cols[i];
        var tx = c === 8 ? left + width - it.w / 2 : left + (c - 1) * pitch + it.w / 2;   /* colonna 8: sul bordo destro */
        it.x1 = tx - cx;  it.y1 = ty - cy;                    /* sulla griglia */
        it.x2 = it.x0 + dx; it.y2 = it.y0 + dy;               /* composizione nell'angolo in basso a destra */
        if (marks) {                                          /* …oppure nel footer, allineata con Imprint */
          var m = marks[items.indexOf(it)].getBoundingClientRect();
          it.x2 = m.left + m.width / 2 - cx;
          it.y2 = m.top + m.height / 2 + window.scrollY - maxScroll - cy;
        }
        it.x2 += WM_END_X; it.y2 += WM_END_Y;
      });
    });
    draw();
  }

  /* rotazione col mouse (solo 3d) */
  var rx = 0, ry = 0, tx = 0, ty = 0;

  var isEnded = false;
  var io = 1, introStart = null;                                       /* intro: 0 = composta al centro, 1 = sfera */

  function draw() {
    var p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * EXPAND)));
    var open = p * p * (3 - 2 * p);                                    /* 0 = composto al centro, 1 = aperto */
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var q = 1 - Math.min(1, Math.max(0, (max - window.scrollY) / (window.innerHeight * END)));
    var f = q * q * (3 - 2 * q);                                       /* 1 = ricomposto in basso a destra */
    var ended = f > 0.98;                                              /* in fondo, logo composto: immagini a fuoco */
    if (ended !== isEnded) { isEnded = ended; root.classList.toggle("wm-end", ended); }
    if (!is3d) {
      var k = FROM_GRID ? 1 : open;
      items.forEach(function (it) {
        var x = it.x0 + (it.x1 - it.x0) * k, y = it.y0 + (it.y1 - it.y0) * k;
        x += (it.x2 - x) * f; y += (it.y2 - y) * f;
        it.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%, -50%)";
      });
      return;
    }

    var a = ry * Math.PI / 180, b = rx * Math.PI / 180;
    var ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);

    if (isOpenMode) {                                                  /* "apri": sfera ↔ angolo in basso a destra */
      var g = 1 - om * (1 - f);                                        /* 1 = chiusa nell'angolo */
      var ki = io < .5 ? 4 * io * io * io : 1 - Math.pow(-2 * io + 2, 3) / 2;   /* intro: parte piano, accelera, frena */
      items.forEach(function (it) {
        var x1 = it.sx * ca + it.sz * sa, z1 = -it.sx * sa + it.sz * ca;
        var y2 = it.sy * cb - z1 * sb, z2 = it.sy * sb + z1 * cb;
        if (ki < 1) { x1 = it.x0 + (x1 - it.x0) * ki; y2 = it.y0 + (y2 - it.y0) * ki; z2 *= ki; }   /* dalla composizione alla sfera */
        x1 += (it.x2 - x1) * g; y2 += (it.y2 - y2) * g; z2 *= 1 - g;
        y2 += it.corr || 0;   /* spinta in giù se sale sotto l'header (vedi clampTop) */
        it.el.style.transform = "translate3d(" + x1.toFixed(1) + "px," + y2.toFixed(1) + "px," + z2.toFixed(1) + "px) translate(-50%, -50%)";
      });
      return;
    }

    items.forEach(function (it) {
      /* partenza: la composizione con un po' di profondità compensata (da ferma sembra piatta) */
      var z0 = it.sz * BASE, kk = (PERSPECTIVE - z0) / PERSPECTIVE;
      var x = it.x0 * kk + (it.sx - it.x0 * kk) * open;
      var y = it.y0 * kk + (it.sy - it.y0 * kk) * open;
      var z = z0 + (it.sz - z0) * open;
      var sc = kk + (1 - kk) * open;
      var x1 = x * ca + z * sa, z1 = -x * sa + z * ca;                 /* rotazione orizzontale */
      var y2 = y * cb - z1 * sb, z2 = y * sb + z1 * cb;                /* rotazione verticale */
      x1 += (it.x2 - x1) * f; y2 += (it.y2 - y2) * f; z2 *= 1 - f; sc += (1 - sc) * f;   /* in fondo: piatte nell'angolo */
      y2 += it.corr || 0;   /* spinta in giù se sale sotto l'header (vedi clampTop) */
        it.el.style.transform = "translate3d(" + x1.toFixed(1) + "px," + y2.toFixed(1) + "px," + z2.toFixed(1) + "px) translate(-50%, -50%) scale(" + sc.toFixed(3) + ")";
    });
  }

  /* l'altezza massima delle lettere: un margine (--pad) sotto il fondo dell'header.
     Misuriamo ogni lettera e, se sale sopra questo limite, la spingiamo in giù di quanto basta */
  function clampTop() {
    var wmEl = document.querySelector(".masthead .wordmark");
    if (!wmEl) return false;
    var limit = wmEl.getBoundingClientRect().bottom + parseFloat(getComputedStyle(wmEl).left);
    var moved = false;
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var corr = it.corr || 0;
      var top = it.el.getBoundingClientRect().top - corr;   /* posizione senza la correzione di questo fotogramma */
      var need = Math.max(0, limit - top);
      if (Math.abs(need - corr) > .5) moved = true;
      it.corr = need;
    }
    return moved;
  }

  var running = false;
  function frame(t) {
    if (!mouse && !reduce) {                                           /* senza mouse: rotazione lenta automatica */
      ty = Math.sin(t * 0.00025) * ROT_Y * 0.6;
      tx = Math.cos(t * 0.00019) * ROT_X * 0.5;
    }
    ry += (ty - ry) * INERTIA;
    rx += (tx - rx) * INERTIA;
     om += (ot - om) * INERTIA;
    if (introStart !== null && io < 1) io = Math.min(1, (t - introStart) / INTRO_MS);
    draw();
    var moved = clampTop();
    var still = Math.abs(ty - ry) < .01 && Math.abs(tx - rx) < .01 && Math.abs(ot - om) < .001 && (introStart === null || io >= 1);
    if (still && !moved && (mouse || reduce)) { running = false; return; }
    requestAnimationFrame(frame);
  }
  function kick() { if (is3d && !running) { running = true; requestAnimationFrame(frame); } }

  var seen = false;
  try { seen = ONCE && sessionStorage.getItem("wm-loader") === "1"; } catch (err) {}

  if (isOpenMode && INTRO && !reduce && !seen) io = 0;                 /* intro: si parte composti al centro */
  measure();
  kick();
  if (!reduce && !seen) {                                       /* schermo pulito del loader */
    var veil = document.createElement("div");
    veil.className = "wm-loader";
    document.body.appendChild(veil);
    root.classList.add("wm-loading");
    window.scrollTo(0, 0);
    root.classList.add("wm-hide-cells");                       /* immagini nascoste fino alla fine dell'apertura */
    setTimeout(function () {
      if (io < 1) { introStart = performance.now(); kick(); }   /* parte l'apertura nella sfera */
      try { sessionStorage.setItem("wm-loader", "1"); } catch (err) {}
      setTimeout(function () {                                  /* poi compaiono le immagini */
        veil.classList.add("is-out");
        root.classList.remove("wm-loading");
        setTimeout(function () { veil.remove(); }, 900);
        var cells = document.querySelectorAll(".home-grid .cell");
        for (var i = 0; i < cells.length; i++) cells[i].style.transitionDelay = (i * STAGGER) + "ms";
        root.classList.remove("wm-hide-cells");
        setTimeout(function () {
          for (var j = 0; j < cells.length; j++) cells[j].style.transitionDelay = "";
        }, 900 + cells.length * STAGGER);
      }, IMAGES_AFTER);
    }, HOLD);
  }

  if (is3d && !reduce) {
    window.addEventListener("mousemove", function (e) {
      ty = (e.clientX / window.innerWidth - .5) * 2 * ROT_Y;
      tx = -(e.clientY / window.innerHeight - .5) * 2 * ROT_X;
      if (isOpenMode) {                                                /* apertura secondo la posizione orizzontale */
        var m = e.clientX / window.innerWidth;
        if (INVERT) m = 1 - m;
        ot = Math.min(1, Math.max(0, (m - CLOSE_AT) / (OPEN_AT - CLOSE_AT)));
        ot = ot * ot * (3 - 2 * ot);
      }   
      if (focusOn) {                                                   /* al bordo (dal lato in cui si chiude): a fuoco */
        var xr = e.clientX / window.innerWidth;
        root.classList.toggle("wm-sharp", INVERT ? xr >= FOCUS_EDGE : xr <= 1 - FOCUS_EDGE);
      }         
      kick();
    }, { passive: true });
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; draw(); });
  }, { passive: true });
  window.addEventListener("resize", measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  /* le immagini caricano dopo e allungano la pagina: ricalcola quando cambia altezza */
  if ("ResizeObserver" in window) new ResizeObserver(function () { measure(); }).observe(document.body);
  window.addEventListener("load", measure);
})();

/* ---- Filigrana nelle altre pagine: ferma sullo schermo, in basso a destra, nel punto in cui
        a fine pagina coincide con il suo posto nel footer (allineata con Imprint) ---- */
(function () {
  "use strict";
  var wm = document.querySelector('.watermark[data-mode="static"]');
  var mark = document.querySelector(".footer-mark");
  if (!wm || !mark) return;
  var spans = wm.querySelectorAll("span"), marks = mark.querySelectorAll("span");
  var root = document.documentElement;

  function place() {
    var maxScroll = Math.max(0, root.scrollHeight - window.innerHeight);
    var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
    Array.prototype.forEach.call(spans, function (el, i) {
      var m = marks[i].getBoundingClientRect();
      var x = m.left + m.width / 2 - cx;
      var y = m.top + m.height / 2 + window.scrollY - maxScroll - cy + WM_END_Y;
      x += WM_END_X;
      el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) translate(-50%, -50%)";
    });
  }
  window.addEventListener("resize", place);
  window.addEventListener("load", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  if ("ResizeObserver" in window) new ResizeObserver(place).observe(document.body);
  place();
})();


/* ---------- Home: le immagini compaiono allo scroll ---------- */
(function () {
  var REVEAL      = true;  /* true = le immagini compaiono quando entrano nello schermo */
  var REVEAL_GAP  = 0;       /* ms tra immagini che entrano insieme (0 = tutte insieme) */
  var REVEAL_FROM = 0.2;   /* quanto dell'immagine deve essere visibile perché compaia (0.1 = 10%) */

  var cells = document.querySelectorAll(".home-grid .cell");
  if (!REVEAL || !cells.length || !("IntersectionObserver" in window)) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.documentElement.classList.add("reveal-on");
  var io = new IntersectionObserver(function (entries) {
    var n = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      el.style.transitionDelay = (n++ * REVEAL_GAP) + "ms";
      el.classList.add("is-in");
      setTimeout(function () { el.style.transitionDelay = ""; }, 1200 + n * REVEAL_GAP);
      io.unobserve(el);
    });
  }, { threshold: REVEAL_FROM });
  for (var i = 0; i < cells.length; i++) io.observe(cells[i]);
})();

/* ---- Home: passando su una foto, si evidenziano le altre foto dello stesso post ---- */
(function () {
  "use strict";
  var grid = document.querySelector(".home-grid");
  if (!grid) return;
  var current = null;
  function clear() {
    if (current === null) return;
    var old = grid.querySelectorAll(".cell.is-same");
    for (var i = 0; i < old.length; i++) old[i].classList.remove("is-same");
    current = null;
  }
  grid.addEventListener("mouseover", function (e) {
    var cell = e.target.closest ? e.target.closest(".cell") : null;
    var post = cell && cell.getAttribute("data-post");
    if (post === current) return;
    clear();
    if (!post) return;
    current = post;
    var same = grid.querySelectorAll(".cell[data-post]");
    for (var i = 0; i < same.length; i++) {
      if (same[i].getAttribute("data-post") === post) same[i].classList.add("is-same");
    }
  });
  grid.addEventListener("mouseleave", clear);
})();
