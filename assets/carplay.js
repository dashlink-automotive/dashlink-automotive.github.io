/* ============================================================
   DashLink CarPlay (beta): the live head unit and the waitlist.
   Loaded on /carplay/ and the home page, after site.js.
   ============================================================ */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PAGE = document.documentElement.getAttribute('data-page') || '';
  function track(name, p) { var a = window.dashlinkAnalytics; if (a && a.track) { p = p || {}; p.page = PAGE; a.track(name, p); } }

  /* ---------- the city (made up, the same for every visitor) ----------
     The route is a square of right turns, so the drive loops without a cut. */
  var L = 640, R = 34, SIDE = L - 2 * R, ARC = Math.PI * R / 2, LEG = SIDE + ARC, LOOP = LEG * 4;
  var STREETS = ['Harbour Road', 'Station Street', 'Park Avenue', 'Mill Lane'];
  var city = null;
  function build() {
    var s = 11; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function lines() {
      var a = [0, L], v;
      for (v = 0; v < 3;) a.push([170, 330, 480][v++]);
      for (v = -150; v > -900; v -= 120 + rnd() * 70) a.push(v);
      for (v = L + 140; v < L + 900; v += 120 + rnd() * 70) a.push(v);
      return a.sort(function (x, y) { return x - y; });
    }
    var X = lines(), Y = lines(), blocks = [], homes = [];
    for (var i = 0; i < X.length - 1; i++) for (var j = 0; j < Y.length - 1; j++) {
      var x0 = X[i] + 15, x1 = X[i + 1] - 15, y0 = Y[j] + 15, y1 = Y[j + 1] - 15, park = rnd() < 0.13;
      blocks.push([x0, y0, x1, y1, park]);
      if (park) continue;
      var nx = 2, ny = 2, w = (x1 - x0) / nx, h = (y1 - y0) / ny;
      for (var a = 0; a < nx; a++) for (var b = 0; b < ny; b++) if (rnd() > 0.16) {
        var m = 5 + rnd() * 6;
        homes.push([x0 + a * w + m, y0 + b * h + m, x0 + (a + 1) * w - m, y0 + (b + 1) * h - m, 9 + rnd() * rnd() * 64]);
      }
    }
    return { blocks: blocks, homes: homes };
  }
  // distance along the loop → position and heading (0 = north, clockwise)
  function at(d) {
    d = ((d % LOOP) + LOOP) % LOOP;
    var leg = Math.floor(d / LEG), t = d - leg * LEG, x, y, h = 0;
    if (t < SIDE) { x = 0; y = R + t; } else { h = (t - SIDE) / R; x = R - R * Math.cos(h); y = L - R + R * Math.sin(h); }
    for (var i = 0; i < leg; i++) { var nx = y, ny = L - x; x = nx; y = ny; }
    return { x: x, y: y, h: h + leg * Math.PI / 2, leg: leg, left: SIDE - t };
  }

  document.querySelectorAll('[data-cp-screen]').forEach(function (unit) {
    var cv = unit.querySelector('canvas'), g = cv.getContext('2d');
    var dist = unit.querySelector('[data-cp-dist]'), street = unit.querySelector('[data-cp-street]'), clock = unit.querySelector('[data-cp-clock]');
    var W = 0, H = 0, d = LEG * 0.3, raf = 0, last = 0, seen = false, state = 'off', timer = 0, label = '';
    try { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: false }); } catch (e) {}
    city = city || build();

    function size() {
      var r = cv.clientWidth, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!r) return;
      W = cv.width = Math.round(r * dpr); H = cv.height = Math.round(cv.clientHeight * dpr); draw();
    }
    var PITCH = 0.62, CP = Math.cos(PITCH), SP = Math.sin(PITCH), BACK = 205, UP = 215, NEAR = 20;
    var car, ch, sh, cx, cy, F;
    // world → camera [right, up, depth]
    function cam(x, y, z) {
      var dx = x - car.x, dy = y - car.y, f = dx * sh + dy * ch + BACK, r = dx * ch - dy * sh, h = z - UP;
      return [r, h * CP + f * SP, f * CP - h * SP];
    }
    function poly(pts, fill) {
      var out = [], n = pts.length, i;
      for (i = 0; i < n; i++) {
        var a = pts[i], b = pts[(i + 1) % n], ia = a[2] > NEAR, ib = b[2] > NEAR;
        if (ia) out.push(a);
        if (ia !== ib) { var t = (NEAR - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]); }
      }
      if (out.length < 3) return;
      g.beginPath();
      for (i = 0; i < out.length; i++) { var sx = cx + F * out[i][0] / out[i][2], sy = cy - F * out[i][1] / out[i][2]; if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy); }
      g.closePath(); g.fillStyle = fill; g.fill();
    }
    // taller buildings catch more light: navy to blue
    function roof(z) { var t = Math.min(1, (z - 9) / 40); return 'rgb(' + Math.round(34 + 40 * t) + ',' + Math.round(54 + 62 * t) + ',' + Math.round(92 + 84 * t) + ')'; }
    function flat(x0, y0, x1, y1, z) { return [cam(x0, y0, z), cam(x1, y0, z), cam(x1, y1, z), cam(x0, y1, z)]; }

    function draw() {
      if (!W) return;
      car = at(d); ch = Math.cos(car.h); sh = Math.sin(car.h);
      F = H * 1.15; cx = W * 0.42; cy = H * 0.47;
      g.globalAlpha = 1; g.fillStyle = '#34466a'; g.fillRect(0, 0, W, H);           // streets are the gaps between blocks
      var i, b, c, far = 900;
      for (i = 0; i < city.blocks.length; i++) {
        b = city.blocks[i]; c = cam((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0);
        if (c[2] < -60 || c[2] > far + 300) continue;
        poly(flat(b[0], b[1], b[2], b[3], 0), b[4] ? '#12493d' : '#0f1a2e');
      }
      // route: from the car to 420 ahead, around the corner
      var pl = null, k, p, col;
      function strip(w, color, from) {
        pl = null;
        for (k = from; k <= 420; k += 10) {
          p = at(d + k); var px = Math.cos(p.h) * w, py = -Math.sin(p.h) * w, cur = [cam(p.x - px, p.y - py, 0), cam(p.x + px, p.y + py, 0)];
          if (pl) poly([pl[0], pl[1], cur[1], cur[0]], color || 'rgb(' + Math.round(138 - 43 * k / 420) + ',' + Math.round(184 + 40 * k / 420) + ',' + Math.round(255 - 73 * k / 420) + ')');
          pl = cur;
        }
      }
      strip(8.5, '#0b2b3f', 0); strip(6, null, 0);
      // buildings, far to near
      var list = [];
      for (i = 0; i < city.homes.length; i++) {
        b = city.homes[i]; c = cam((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0);
        if (c[2] < 70 || c[2] > far || Math.abs(c[0]) > c[2] * 1.1 + 60) continue;
        list.push([c[2], b]);
      }
      list.sort(function (m, n) { return n[0] - m[0]; });
      for (i = 0; i < list.length; i++) {
        b = list[i][1]; var z = b[4], x0 = b[0], y0 = b[1], x1 = b[2], y1 = b[3];
        g.globalAlpha = Math.max(0, Math.min(0.94, (far - list[i][0]) / 420));
        // only the two walls that face the camera
        var ex = car.x - sh * BACK, ey = car.y - ch * BACK;
        if (ex < x0) poly([cam(x0, y0, 0), cam(x0, y1, 0), cam(x0, y1, z), cam(x0, y0, z)], '#15233f'); else if (ex > x1) poly([cam(x1, y0, 0), cam(x1, y1, 0), cam(x1, y1, z), cam(x1, y0, z)], '#15233f');
        if (ey < y0) poly([cam(x0, y0, 0), cam(x1, y0, 0), cam(x1, y0, z), cam(x0, y0, z)], '#1d3054'); else if (ey > y1) poly([cam(x0, y1, 0), cam(x1, y1, 0), cam(x1, y1, z), cam(x0, y1, z)], '#1d3054');
        poly(flat(x0, y0, x1, y1, z), roof(z)); g.lineWidth = W / 1100; g.strokeStyle = 'rgba(150,190,255,.38)'; g.stroke();
      }
      // a faint copy over the buildings, so the turn is never hidden
      g.globalAlpha = 0.45; strip(6, null, 0); g.globalAlpha = 1;
      // night haze at the horizon
      var gr = g.createLinearGradient(0, 0, 0, H * 0.5); gr.addColorStop(0, '#0a1020'); gr.addColorStop(0.25, 'rgba(12,22,42,.92)'); gr.addColorStop(1, 'rgba(12,22,42,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.5);
      // the car
      function pt(r, f) { return cam(car.x + r * ch + f * sh, car.y - r * sh + f * ch, 3); }
      var q = pt(0, 0), qx = cx + F * q[0] / q[2], qy = cy - F * q[1] / q[2], qr = F * 34 / q[2];
      var ha = g.createRadialGradient(qx, qy, 0, qx, qy, qr); ha.addColorStop(0, 'rgba(138,184,255,.55)'); ha.addColorStop(1, 'rgba(138,184,255,0)');
      g.fillStyle = ha; g.fillRect(qx - qr, qy - qr, qr * 2, qr * 2);
      poly([pt(0, 21), pt(14, -14), pt(0, -7), pt(-14, -14)], '#2a62cc');
      poly([pt(0, 17), pt(10, -10), pt(0, -4), pt(-10, -10)], '#ffffff');

      var m = car.left * 0.35, txt = m > 12 ? Math.ceil(m / 10) * 10 + ' m' : 'Turn now';
      if (txt !== label) { label = txt; dist.textContent = txt; street.textContent = STREETS[(car.leg + 1) % 4]; }
    }
    function frame(ts) {
      var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
      var sp = car.left < 0 ? 30 : Math.min(62, 30 + Math.max(0, car.left) * 0.35);  // eases into each corner
      d += sp * dt; draw(); raf = requestAnimationFrame(frame);
    }
    function run() { cancelAnimationFrame(raf); last = 0; if (seen && state === 'on' && !reduce) raf = requestAnimationFrame(frame); }

    function on() { state = 'on'; unit.classList.remove('linking'); unit.classList.add('on'); size(); run(); }
    function start(user) {
      if (state !== 'off') return;
      clearTimeout(timer);
      if (user) track('carplay_start', {});
      if (reduce) { on(); return; }
      state = 'linking'; unit.classList.add('linking'); setTimeout(on, 1500);
    }
    unit.querySelector('[data-cp-start]').addEventListener('click', function () { start(true); });
    if (reduce || !('IntersectionObserver' in window)) { seen = true; on(); }
    else new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      clearTimeout(timer);
      if (seen && state === 'off') timer = setTimeout(start, 2200);   // starts by itself if nobody taps
      run();
    }, { threshold: 0.3 }).observe(unit);
    size();
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else window.addEventListener('resize', size);
  });

  /* ---------- waitlist ---------- */
  var form = document.querySelector('[data-cp-form]');
  if (!form) return;
  var pass = document.querySelector('[data-cp-pass]'), stage = document.querySelector('[data-cp-tilt]');
  var done = document.querySelector('[data-cp-done]'), err = form.querySelector('.cp-err'), btn = form.querySelector('.cp-submit');
  var JOINED = 'dashlink_carplay_v1';
  var FIELDS = ['name', 'email', 'car', 'country', 'headUnit', 'connection'];

  function val(n) { return (form.elements[n].value || '').trim(); }
  function fill() {
    pass.querySelectorAll('[data-pass]').forEach(function (el) {
      var v = val(el.getAttribute('data-pass'));
      el.textContent = v || el.getAttribute('data-empty'); el.classList.toggle('empty', !v);
    });
  }
  form.addEventListener('input', fill); form.addEventListener('change', fill); fill();

  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var sec = document.getElementById('join');
    sec.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var dx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width)), dy = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height));
      pass.style.setProperty('--ry', (dx * 14).toFixed(1) + 'deg'); pass.style.setProperty('--rx', (-dy * 10).toFixed(1) + 'deg');
    });
  }

  function showDone(name, focus) {
    done.querySelector('[data-cp-done-title]').textContent = name ? 'You\u2019re on the list, ' + name.split(/\s+/)[0] + '.' : 'You\u2019re on the list.';
    form.hidden = true; done.hidden = false; pass.classList.add('stamped');
    if (focus) done.focus({ preventScroll: true });
    if (focus && window.innerWidth <= 900) stage.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  }
  function message(text, contact) {
    err.textContent = text; err.hidden = false;
    if (!contact) return;
    var body = 'Please add me to the DashLink CarPlay waitlist.\n\n' + FIELDS.map(function (f) { return val(f) ? { name: 'Name', email: 'Email', car: 'Car', country: 'Country', headUnit: 'Head unit', connection: 'Connection' }[f] + ': ' + val(f) : ''; }).filter(Boolean).join('\n');
    function link(href, t) { var a = document.createElement('a'); a.href = href; a.textContent = t; a.style.textDecoration = 'underline'; return a; }
    var wa = link(form.getAttribute('data-wa') + '?text=' + encodeURIComponent(body), 'WhatsApp'); wa.target = '_blank'; wa.rel = 'noopener';
    err.append(' You can also send them by ', link('mailto:' + form.getAttribute('data-email') + '?subject=' + encodeURIComponent('DashLink CarPlay waitlist') + '&body=' + encodeURIComponent(body), 'email'), ' or ', wa, '.');
  }
  function invalid(n, text) { form.elements[n].setAttribute('aria-invalid', 'true'); form.elements[n].focus(); message(text); }
  function newId() {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', b = crypto.getRandomValues(new Uint8Array(20)), s = '';
    for (var i = 0; i < 20; i++) s += A[b[i] % 62];
    return s;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    ['name', 'email'].forEach(function (n) { form.elements[n].removeAttribute('aria-invalid'); });
    if (!val('name')) return invalid('name', 'Add your name so we know who to write to.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val('email'))) return invalid('email', 'Check your email address. It should look like name@example.com.');
    var FAIL = 'We couldn\u2019t save your details. Please try again in a moment.';
    if (form.elements.cp_extra.value) return message(FAIL, true);      // only bots fill this one in

    var fields = {};
    FIELDS.forEach(function (f) { if (val(f)) fields[f] = { stringValue: val(f) }; });
    var doc = form.getAttribute('data-doc') + newId(), name = val('name');
    var ctl = 'AbortController' in window ? new AbortController() : null, t = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    btn.disabled = true; btn.firstElementChild.textContent = 'Saving\u2026';
    fetch(form.getAttribute('data-endpoint'), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl ? ctl.signal : undefined,
      body: JSON.stringify({ writes: [{ update: { name: doc, fields: fields }, currentDocument: { exists: false }, updateTransforms: [{ fieldPath: 'createdAt', setToServerValue: 'REQUEST_TIME' }] }] })
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      try { localStorage.setItem(JOINED, '1'); } catch (x) {}
      track('waitlist_join', { method: 'carplay' });
      showDone(name, true);
    }).catch(function (x) {
      if (window.console) console.warn('[waitlist]', x.message);
      track('waitlist_error', { method: 'carplay' });
      message(FAIL, true);
    }).then(function () { clearTimeout(t); btn.disabled = false; btn.firstElementChild.textContent = 'Join the waitlist'; });
  });

  done.querySelector('[data-cp-again]').addEventListener('click', function () {
    try { localStorage.removeItem(JOINED); } catch (x) {}
    form.reset(); fill(); pass.classList.remove('stamped'); done.hidden = true; form.hidden = false; form.elements.name.focus();
  });
  done.querySelector('[data-cp-share]').addEventListener('click', function () {
    var label = this.firstElementChild, url = document.querySelector('link[rel=canonical]').href;
    track('waitlist_share', {});
    if (navigator.share) { navigator.share({ title: 'DashLink CarPlay', text: 'CarPlay for Android head units, now in beta.', url: url }).catch(function () {}); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { label.textContent = 'Link copied'; setTimeout(function () { label.textContent = 'Share this page'; }, 2500); }, function () { label.textContent = url; });
    else label.textContent = url;
  });
  try { if (localStorage.getItem(JOINED)) showDone('', false); } catch (x) {}

  // on phones, the sticky bar and the WhatsApp button would cover the form
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { document.body.classList.toggle('cp-joining', es[es.length - 1].isIntersecting); }).observe(document.getElementById('join'));
})();
