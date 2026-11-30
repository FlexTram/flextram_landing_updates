/* Homepage scroll-reveal hero. See assets/css/hero-reveal.css for the beats.
   No scroll listener (site rule): an IntersectionObserver starts a rAF loop
   while the reveal is on screen and stops it when it leaves. Each frame reads
   the track's position once and eases toward it.
   Phones (<768px) and reduced motion get the finished frame, no loop. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var track = $('revealTrack'), stage = $('revealStage');
  if (!track || !stage) return;
  var root = document.documentElement;
  var lit = $('revealLit'), logo = $('revealLogo'), scrim = $('revealScrim'),
      surge = $('revealSurge'), turb = $('revealTurb'), disp = $('revealDisp'),
      glow = $('revealGlow'), ground = $('revealPlane'), gshade = $('revealGshade'),
      hint = $('revealHint'), gline = $('revealLine');
  var paths = stage.querySelectorAll('.reveal-fx path');
  var staticMQ = matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)');

  var clamp = function (t) { return t < 0 ? 0 : t > 1 ? 1 : t; };
  var ease = function (t) { return t * t * t * (t * (t * 6 - 15) + 10); }; // smootherstep
  var span = function (p, a, b) { return ease(clamp((p - a) / (b - a))); };

  /* Beat timings, as fractions of the scroll track. The prototype ran on a
     580vh track; this one is 250vh, so the beats are compressed toward the
     start while keeping their order and overlaps. */
  var T = {
    lit: [0.00, 0.40],     // 1. lights come up
    surge: [0.28, 0.50],   // 2. outline fades in while the lights still rise
    trace: [0.30, 0.68],   //    and traces bumper to rear tram
    energy: [0.36, 0.72],  //    crackle builds
    logo: [0.52, 0.78],    // 3. logo rises over the sky
    scrim: [0.48, 0.78],
    ground: [0.66, 0.90],  // 4. lettering settles on the pavement
    gshade: [0.62, 0.86]
  };

  var target = 0, p = 0, flick = 1, flickTo = 1, seed = 1, last = 0, raf = 0, visible = false;

  function read() {
    var r = track.getBoundingClientRect();
    var run = r.height - innerHeight;
    target = run > 0 ? clamp(-r.top / run) : 1;
  }

  function paint(t) {
    lit.style.opacity = span(p, T.lit[0], T.lit[1]).toFixed(3);
    var pres = span(p, T.surge[0], T.surge[1]);
    var tr = span(p, T.trace[0], T.trace[1]);
    for (var i = 0; i < paths.length; i++) paths[i].style.strokeDashoffset = (1 - tr).toFixed(4);
    var energy = span(p, T.energy[0], T.energy[1]);
    disp.setAttribute('scale', (0.6 + 1.9 * energy).toFixed(2));
    glow.setAttribute('stdDeviation', (2.5 + 3 * energy).toFixed(2));
    flick += (flickTo - flick) * 0.18;
    surge.style.opacity = (pres * flick).toFixed(3);
    var l = span(p, T.logo[0], T.logo[1]);
    logo.style.opacity = l.toFixed(3);
    logo.style.transform = 'translate(-50%,' + (26 * (1 - l)).toFixed(1) + 'px) scale(' + (0.975 + 0.025 * l).toFixed(4) + ')';
    logo.style.filter = 'blur(' + (7 * (1 - l)).toFixed(2) + 'px) drop-shadow(0 0 ' + (6 + 14 * l).toFixed(1) + 'px rgba(57,255,20,' + (0.42 * l).toFixed(2) + '))';
    scrim.style.opacity = span(p, T.scrim[0], T.scrim[1]).toFixed(3);
    var g = span(p, T.ground[0], T.ground[1]);
    ground.style.opacity = g.toFixed(3);
    gshade.style.opacity = span(p, T.gshade[0], T.gshade[1]).toFixed(3);
    ground.style.transform = 'translateX(-50%) rotateX(64deg) translateY(' + (170 * (1 - g)).toFixed(1) + 'px)';
    hint.style.opacity = p > 0.015 ? 0 : 0.8;
    if (pres > 0 && t - last > 95) {
      last = t; seed = seed % 97 + 1;
      turb.setAttribute('seed', seed);
      flickTo = 0.86 + Math.random() * 0.14;
    }
  }

  var painted = -1, prevT = 0;
  function frame(t) {
    raf = 0;
    if (!visible || staticMQ.matches) { prevT = 0; return; }
    read();
    // glide toward the scroll position: 8.5% of the gap per 60fps frame, scaled
    // by real elapsed time so a slow device doesn't lag further behind
    var dt = prevT ? Math.min(t - prevT, 100) : 16.7; prevT = t;
    p += (target - p) * (1 - Math.pow(1 - 0.085, dt / 16.7));
    if (Math.abs(target - p) < 0.0004) p = target;
    // skip the writes when nothing moves; the crackle keeps frames coming while the outline shows
    if (p !== painted || span(p, T.surge[0], T.surge[1]) > 0) { paint(t); painted = p; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && visible && !staticMQ.matches) raf = requestAnimationFrame(frame); }

  /* Pavement lettering: as wide as the train, centred, its far edge half the
     logo-to-roof gap below the tires. Everything is measured from the stage box
     (the viewport, in the sticky version) and the frame's cover scaling. */
  var rows = gline.querySelectorAll('span');
  var SIN = Math.sin(64 * Math.PI / 180), COS = Math.cos(64 * Math.PI / 180), D = 300;
  function fit() {
    var vw = stage.clientWidth, vh = stage.clientHeight;
    if (!vw || !vh) return;
    if (!ground.parentElement.offsetWidth) return;                       // lettering hidden (phones use the flat tagline)
    var ls = getComputedStyle(logo);
    var logoW = parseFloat(ls.width), logoBottom = parseFloat(ls.top) + logoW * 24.3304 / 158.7455;
    var sc = Math.max(vw / 1376, vh / 768), offY = (vh - 768 * sc) / 2; // where the photo's vehicles land
    var vehTop = 278 * sc + offY, vehBottom = 498 * sc + offY;
    var gap = Math.max(20 * Math.min(1, vh / 600), vehTop - logoBottom);
    // bumper to rear tram; on screens narrower in proportion than the photo the
    // train itself runs off the edges, so never wider than 94% of the screen
    var textW = Math.min((1298 - 108) * sc, vw * 0.94);
    var W = textW;
    // Size by what the browser actually draws. The old estimate (offsetWidth x
    // D / (D + depth x sin)) undershot the nearest line by ~17% on 1.6:1 laptop
    // screens, so "WORLD CLASS VENUES" ran off both edges (fixed 2026-11-29).
    // Measure the projected row widths with the plane in its final pose, then
    // put back whatever the scroll loop had written.
    var savedTransform = ground.style.transform;
    ground.style.transform = 'translateX(-50%) rotateX(64deg)';
    for (var i = 0; i < 6; i++) {
      ground.style.width = W + 'px'; ground.style.fontSize = '40px';
      ground.style.fontSize = (40 * W / gline.offsetWidth).toFixed(2) + 'px';
      var vis = 0;
      for (var j = 0; j < rows.length; j++) vis = Math.max(vis, rows[j].getBoundingClientRect().width);
      if (!vis) break;
      W *= textW / vis;
    }
    ground.style.transform = savedTransform;
    var box = ground.parentElement, Hp = ground.offsetHeight;
    var topRel = vehBottom + gap * 0.5 - (vh - box.offsetHeight);         // far edge of the text, inside the ground box
    var yb = topRel * (D + Hp * SIN) / D + Hp * COS;                      // plane position that projects there
    ground.style.bottom = (box.offsetHeight - yb).toFixed(1) + 'px';
  }
  function refit() {
    fit();
    if (!document.fonts || document.fonts.check('1em Michroma')) ground.classList.add('is-fit');
  }

  addEventListener('resize', function () { refit(); start(); });
  if (document.fonts && document.fonts.load) {
    document.fonts.load('1em Michroma').then(refit, refit).then(function () { ground.classList.add('is-fit'); });
  }
  refit();

  function onMode() {
    if (staticMQ.matches) {
      // finished state comes from the CSS; clear anything the loop wrote inline
      [lit, logo, scrim, surge, ground, gshade, hint].forEach(function (el) {
        el.style.opacity = ''; el.style.transform = ''; el.style.filter = '';
      });
      for (var i = 0; i < paths.length; i++) paths[i].style.strokeDashoffset = '';
      painted = -1;
    } else {
      read(); p = target; start();
    }
    refit();
  }
  if (staticMQ.addEventListener) staticMQ.addEventListener('change', onMode);
  else if (staticMQ.addListener) staticMQ.addListener(onMode);

  // Navbar logo: hidden while the reveal is on screen, back once it scrolls out.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      visible = e.isIntersecting;
      root.classList.toggle('reveal-past', !visible);
      if (visible) start();
    }, { threshold: 0 }).observe(track);
  } else {
    visible = true; root.classList.add('reveal-past'); start();
  }
  if (!staticMQ.matches) { read(); p = target; }
})();
