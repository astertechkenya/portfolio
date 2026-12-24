/* letter.js: one-time "paper" animations for the homepage.
   Loaded with defer, so it never holds up the first paint. The few lines that must run before
   anything paints (setting .anim, and .env-pre for the envelope) are inline in index.html's <head>;
   the Content-Security-Policy in _headers allows exactly that snippet by its SHA-256 hash, so if
   it's ever edited, its hash in _headers must be updated too (or the browser will block it). */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('anim')) return;          // reduced motion or an old browser: everything just shows
  var intro = root.classList.contains('env-pre');        // 13: first visit in this tab, so the envelope plays

  document.addEventListener('DOMContentLoaded', function () {
    // 1: wrap each handwritten note's words so CSS can reveal them like handwriting
    document.querySelectorAll('.sh-tag').forEach(function (t) {
      var nodes = Array.prototype.filter.call(t.childNodes, function (n) {
        return (n.nodeType === 3 && n.textContent.trim()) || (n.nodeType === 1 && n.tagName.toLowerCase() !== 'svg');
      });
      if (!nodes.length) return;
      var s = document.createElement('span'); s.className = 'sh-txt';
      nodes[0].parentNode.insertBefore(s, nodes[0]);
      nodes.forEach(function (n) { s.appendChild(n); });
    });

    // 1, 2, 9: give drawn strokes a length of 1 so one dash value "draws" any path
    document.querySelectorAll('.sh-tag svg path, #hero-h svg path, .letterhead>div:last-child>svg:nth-of-type(2) path')
      .forEach(function (p) { p.setAttribute('pathLength', '1'); });

    // reveal-on-scroll is held back until the envelope has gone,
    // otherwise the hero's own animations would play unseen underneath it
    function start() {
    document.documentElement.classList.add('go');   // starts the letterhead's stamp and postmark
    // reveal each block once, the first time it scrolls into view
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.35 });
    document.querySelectorAll('.sh-tag, .hpc__prints, .hpc__card, .snd__photo, .snd__note, .route, .route__cols')
      .forEach(function (el) { io.observe(el); });

    // 8b: on phones the TRACKING timeline follows the scroll. A "reading line" sits 72% of the
    // way down the screen: a step stamps in once its top passes it, and the dotted line below
    // each step fills by how far the reading line has travelled towards the next step.
    var steps = [].slice.call(document.querySelectorAll('.route__cols > li'));
    var phone = window.matchMedia('(max-width:760px)');
    var queued = false;
    function follow() {
      queued = false;
      if (!phone.matches) return;
      var y = innerHeight * 0.72;
      steps.forEach(function (li, i) {
        var r = li.getBoundingClientRect();
        if (y > r.top + 20) li.classList.add('on');          // stamped once, stays stamped
        if (i < steps.length - 1) {
          var from = r.top + 56, to = r.bottom;                // the line runs from under the postmark to the next step
          var f = Math.max(0, Math.min(1, (y - from) / (to - from)));
          li.style.setProperty('--fill', f.toFixed(3));        // the line scrubs back if they scroll up
        }
      });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(follow); } }  // at most once a frame
    if (steps.length) {
      addEventListener('scroll', queue, { passive: true });
      addEventListener('resize', queue);
      follow();
    }

    // 12: big blocks (project cards, the CONTACT letter) can be taller than a phone screen,
    // so they start as soon as their top fifth or so is in view
    var ioBig = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); ioBig.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -18% 0px' });
    document.querySelectorAll('.pcard, .cf__card').forEach(function (el) { ioBig.observe(el); });
    }

    // 13: the envelope loading screen. Built here rather than in the HTML so visitors without
    // JavaScript (or with reduced motion) never see it. It's decoration only, hidden from screen
    // readers, and any click, tap, key or scroll skips straight to the page.
    if (!intro) { start(); }
    else {
      var SEAL = 'M111.7 60.0 113.7 67.1 111.3 73.7 106.9 79.4 102.9 84.7 100.1 90.7 93.7 93.7 91.5 101.0 86.8 106.4 79.7 107.6 74.0 112.3 66.7 110.6 60.0 110.2 53.5 109.3 46.9 108.8 41.3 105.0 37.3 99.4 31.4 97.3 24.5 95.5 17.7 92.4 15.0 86.0 13.8 79.1 9.4 73.5 10.0 66.6 11.1 60.0 14.8 54.1 15.1 48.0 12.7 40.4 16.4 34.8 16.9 26.9 19.8 19.8 27.4 17.5 34.3 15.4 40.9 13.9 47.9 14.7 53.7 12.0 60.0 11.0 66.6 9.7 73.0 11.7 80.1 11.5 87.2 13.0 91.6 18.9 94.6 25.4 97.2 31.4 101.4 36.1 104.5 41.6 106.3 47.6 108.5 53.6Z';
      var env = document.createElement('div');
      env.className = 'env'; env.setAttribute('aria-hidden', 'true');
      env.innerHTML =
        '<div class="env__stage">' +
          // the envelope's mouth: a see-through window whose huge shadow paints the rest of the screen,
          // so when the stage zooms in on it, the window grows until the page fills the screen
          '<div class="env__hole"></div>' +
          '<div class="env__back"></div>' +
          '<div class="env__front"></div>' +
          // pencil-thin fold lines: the pocket's V and the creases running into it from the bottom corners
          '<svg class="env__folds" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 50 50 100 0M2.2 96.6 50 50 97.8 96.6"/></svg>' +
          // the flap sits in a wrapper so it can cast a shadow (a clipped element can't shadow itself)
          '<div class="env__flapw"><div class="env__flap"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 50 100 100 0"/></svg></div></div>' +
          // the same wax seal as the EMAIL button, with a thin white ring inside it that draws
          // itself all the way round as the page loads
          '<svg class="env__seal" viewBox="0 0 120 120"><g filter="url(#wax)"><path d="' + SEAL + '" fill="url(#waxfill)" stroke="#5c140e" stroke-width="1"/>' +
          '<circle cx="60" cy="60" r="36" fill="#5c140e" fill-opacity=".55"/></g>' +
          '<circle class="env__track" cx="60" cy="60" r="30"/>' +
          '<circle class="env__ring" cx="60" cy="60" r="30" pathLength="1" transform="rotate(-90 60 60)"/></svg>' +
        '</div>';
      document.body.appendChild(env);
      var stage = env.querySelector('.env__stage'), ring = env.querySelector('.env__ring');

      // real progress, in four equal parts: the page itself, its fonts, its first images, everything else
      var parts = { dom: 1, fonts: 0, imgs: 0, all: 0 };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { parts.fonts = 1; }); else parts.fonts = 1;
      var eager = Array.prototype.filter.call(document.images, function (i) { return i.loading !== 'lazy'; });
      var left = eager.length;
      function imgDone() { left--; parts.imgs = eager.length ? 1 - left / eager.length : 1; }
      if (!eager.length) parts.imgs = 1;
      eager.forEach(function (i) {
        if (i.complete) imgDone(); else { i.addEventListener('load', imgDone); i.addEventListener('error', imgDone); }
      });
      if (document.readyState === 'complete') parts.all = 1; else addEventListener('load', function () { parts.all = 1; });
      var t0 = performance.now(), done = false;

      // the ring never fills faster than 1.1s (so it never just flickers past), and a slow
      // connection never holds the visitor here longer than 6s
      (function tick(now) {
        if (done) return;
        var real = (parts.dom + parts.fonts + parts.imgs + parts.all) / 4;
        if (now - t0 > 6000) real = 1;
        var shown = Math.min(real, (now - t0) / 1100);
        ring.style.strokeDashoffset = (1 - shown).toFixed(3);   // 1 = empty, 0 = full circle
        if (shown >= 1) { done = true; env.classList.add('sealed'); setTimeout(open, 350); }
        else requestAnimationFrame(tick);
      })(t0);

      var opened = false;
      function open() {
        if (opened) return; opened = true; done = true;
        // zoom in on a point inside the mouth, far enough that its nearest edge passes the screen's farthest corner
        var r = stage.getBoundingClientRect(), w = r.width, h = r.height;
        var ox = w / 2, oy = h * 0.24;                                    // just above the V of the pocket
        var vLine = Math.abs((w / 2) * oy - (h / 2) * ox) / Math.hypot(w / 2, h / 2); // distance to the V's sides
        var dMin = Math.min(oy, Math.abs(vLine));
        var px = r.left + ox, py = r.top + oy;
        var far = Math.max(Math.hypot(px, py), Math.hypot(innerWidth - px, py), Math.hypot(px, innerHeight - py), Math.hypot(innerWidth - px, innerHeight - py));
        stage.style.transformOrigin = ox + 'px ' + oy + 'px';
        stage.style.setProperty('--zoom', (far / dMin * 1.15).toFixed(2));
        env.classList.add('open');
        // the page appears inside the envelope as the flap finishes
        setTimeout(function () { document.documentElement.classList.remove('env-pre'); }, 600);
        // the page's own animations wait until the envelope is completely gone
        setTimeout(function () { env.remove(); start(); }, 1550);
        ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { removeEventListener(t, skip, true); });
      }
      function skip() {
        if (opened) return; opened = true; done = true;
        document.documentElement.classList.remove('env-pre');
        env.classList.add('skip'); setTimeout(function () { env.remove(); start(); }, 300);
      }
      ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { addEventListener(t, skip, { capture: true, passive: true }); });
    }

    // 10: SEND presses in, a blue SENT postmark lands on the letter, then the form submits as normal
    var form = document.querySelector('form[name="contact"]');
    if (!form) return;
    form.addEventListener('submit', function (ev) {
      if (form.dataset.sending) return;            // second pass: let the real submit through
      ev.preventDefault();
      form.dataset.sending = '1';
      var btn = form.querySelector('.send-stamp');
      if (btn) btn.classList.add('press');
      setTimeout(function () {
        if (btn) btn.classList.remove('press');
        var stamp = document.createElement('div');
        stamp.className = 'a-sent'; stamp.setAttribute('aria-hidden', 'true');
        stamp.innerHTML = '<span>AIR MAIL</span><b>SENT</b><span>NAIROBI</span>';
        document.body.appendChild(stamp);   // on <body> so it sits mid-screen on any device
      }, 140);
      setTimeout(function () { form.submit(); }, 1300);   // on to /thanks.html
    });
  });
})();
