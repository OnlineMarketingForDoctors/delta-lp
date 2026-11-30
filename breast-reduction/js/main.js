(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Header ---------- */
  var header = $('.site-header');
  var toTop = $('#toTop');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 700);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  var menuBtn = $('#menuBtn'), menu = $('#mobileMenu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuBtn.innerHTML = '<svg><use href="#' + (open ? 'i-close' : 'i-menu') + '"/></svg>';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) setMenu(false); });

  // active nav link
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secObs.observe(s); });
  }

  /* ---------- Compare sliders ---------- */
  function initCmp(el) {
    var range = $('input', el);
    function set(v) { el.style.setProperty('--pos', v + '%'); }
    range.addEventListener('input', function () { set(range.value); el.dataset.touched = '1'; });
    set(range.value);
    return { set: function (v) { range.value = v; set(v); } };
  }

  /* ---------- Hero video ---------- */
  var heroVideo = $('#heroVideo');
  if (heroVideo) {
    if (reduce) { heroVideo.removeAttribute('autoplay'); heroVideo.pause(); }
    else {
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () { /* autoplay blocked: poster stays */ });
    }
  }

  /* ---------- Hero mini before/after ---------- */
  var heroPairs = ['p1-1-21', 'p2-1-13', 'p3-1-14'];
  var heroCmpEl = $('.hero-ba .cmp');
  var heroCmp = initCmp(heroCmpEl);
  var heroDots = $$('.hero-ba .dots button');
  var heroIdx = 0, heroTimer = null, sweepRaf = null;
  function showHero(i) {
    heroIdx = i;
    var b = $('.before', heroCmpEl), a = $('.after', heroCmpEl);
    b.src = 'img/ba/' + heroPairs[i] + '-before.webp';
    a.src = 'img/ba/' + heroPairs[i] + '-after.webp';
    b.alt = 'Before breast reduction, patient ' + (i + 1);
    a.alt = 'After breast reduction, patient ' + (i + 1);
    heroDots.forEach(function (d, k) { d.classList.toggle('on', k === i); d.setAttribute('aria-selected', k === i); });
    if (!reduce) sweep(); else heroCmp.set(50);
  }
  function sweep() {
    cancelAnimationFrame(sweepRaf);
    var start = null;
    function step(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / 1800, 1);
      var e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      heroCmp.set(Math.round(88 - e * 50));
      if (p < 1) sweepRaf = requestAnimationFrame(step);
    }
    sweepRaf = requestAnimationFrame(step);
  }
  function startHeroTimer() {
    if (reduce) return;
    clearInterval(heroTimer);
    heroTimer = setInterval(function () { showHero((heroIdx + 1) % heroPairs.length); }, 5000);
  }
  heroDots.forEach(function (d, k) { d.addEventListener('click', function () { showHero(k); startHeroTimer(); }); });
  heroCmpEl.addEventListener('pointerdown', function () { clearInterval(heroTimer); cancelAnimationFrame(sweepRaf); });
  $('input', heroCmpEl).addEventListener('focus', function () { clearInterval(heroTimer); cancelAnimationFrame(sweepRaf); });
  setTimeout(function () { showHero(0); startHeroTimer(); }, 1200);

  /* ---------- Before & After carousel ---------- */
  var cases = [
    { id: 'p1-1-21', t: 'Patient 1, front view', c: 'Very large, heavy breasts reduced and lifted with an anchor incision for a lighter, higher and more balanced shape.' },
    { id: 'p2-1-13', t: 'Patient 2, front view', c: 'Breast reduction and lift after weight loss, restoring a firmer, proportionate profile that suits her frame.' },
    { id: 'p3-1-14', t: 'Patient 3, front view', c: 'A significant reduction to relieve shoulder strain, with the nipples repositioned to a natural height.' },
    { id: 'p1-3-19', t: 'Patient 1, oblique view', c: 'Weight removed from the lower breast while keeping natural projection and a rounded upper pole.' },
    { id: 'p2-2-14', t: 'Patient 2, side view', c: 'Lower breast tightened and lifted, with scars placed along the breast crease.' },
    { id: 'p3-2-15', t: 'Patient 3, oblique view', c: 'Balanced size and symmetry, ready for everyday bras and fitted tops without discomfort.' }
  ];
  var baTrack = $('#baTrack');
  baTrack.innerHTML = cases.map(function (k) {
    return '<figure class="ba-item"><div class="cmp">' +
      '<img class="before" src="img/ba/' + k.id + '-before.webp" width="379" height="380" alt="Before breast reduction, ' + k.t + '" loading="lazy">' +
      '<img class="after" src="img/ba/' + k.id + '-after.webp" width="379" height="380" alt="After breast reduction, ' + k.t + '" loading="lazy">' +
      '<span class="tag b">Before</span><span class="tag a">After</span><span class="handle"></span>' +
      '<input type="range" min="0" max="100" value="50" aria-label="Drag to compare before and after, ' + k.t + '"></div>' +
      '<figcaption><b>' + k.t + '</b>' + k.c + '</figcaption></figure>';
  }).join('');
  $$('.cmp', baTrack).forEach(initCmp);

  function pager(track, prev, next) {
    function update() {
      var max = track.scrollWidth - track.clientWidth - 4;
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft >= max;
    }
    function go(dir) {
      var item = track.firstElementChild;
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      var step = item.getBoundingClientRect().width + gap;
      var perView = Math.max(1, Math.round((track.clientWidth + gap) / step));
      track.scrollBy({ left: dir * step * perView, behavior: reduce ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return update;
  }
  pager(baTrack, $('#baPrev'), $('#baNext'));

  /* ---------- Reviews ticker ---------- */
  var reviews = [
    { n: 'Ash N', m: '1 review', col: '#7a8b4e', t: 'Excellent experience. I recently had a breast reduction at Delta Clinics through Transform Healthcare. Whilst my initial chat with Stacey from Transform was friendly and informative, it was Dr Alfie’s lovely, calm and clearly experienced consultation that made me confident to go ahead with the procedure. On the day of the procedure, I was very nervous but excited. My nurse Siva went through some pre op tests and helped me get ready with my surgical gown and stockings. I also saw my anaesthetist who was lovely and reassuring, before seeing Dr Alfie who went through the consent paperwork. He then marked up where my incisions were going to be etc. When it was time, Dr Alfie walked me through to the theatre. I was even asked what kind of music I wanted not that I was awake long enough, but it made me smile and we had a good laugh. When I woke up I was tended to by Siva, and checked on by Dr Alfie who was very pleased with how the procedure went. I am extremely happy with the results and it’s beyond what I hoped. I unfortunately did get an infection not long after my surgery but I was so well looked after by Nurse Lola and Dr Alfie, who on my follow up appointments came to see me, checked my wounds and most importantly gave me the reassurance that I needed. Every staff member from Delta clinics especially Lola from Transform Healthcare have been kind, understanding and helpful. I couldn’t recommend the brilliant Dr Alfie and his team enough.' },
    { n: 'Imad Ghanem', m: '2 reviews', col: '#4f7a6b', t: 'I had an excellent experience with Dr. Alfie. He was amazing, professional, knowledgeable, and genuinely caring throughout my visit. A special thank you as well to Rayan, who was incredibly kind and helpful. She took the time to explain everything thoroughly, making sure I understood each step and answering all of my questions with patience. Their outstanding care and support made the whole experience comfortable and reassuring. I highly recommend them!' },
    { n: 'jasmine Boyle (Savannah)', m: '1 review', col: '#8a6d5a', t: 'From my first consultation to surgery day and all the after care that has followed Delta Clinics have been exceptional. Dr Alfie is an expert in what he does and his team behind him make you feel at ease from day one. I am so happy with my procedure results and I could not recommend them more! Thank you to the whole team.' },
    { n: 'hawraa nadar', m: '2 reviews', col: '#1f5a46', t: 'Had an amazing experience at Delta Clinics with Dr. Alfie. He made me feel comfortable from the start, and I’m so happy with my results! A huge thank you to Rayan for being so kind, supportive, and caring throughout the whole process. She made everything so much easier. I couldn’t recommend Delta Clinics more!' },
    { n: 'gloria Arraiano Moller', m: 'Local Guide, 86 reviews', col: '#6b7f9a', t: 'I had implants over three decades ago which had ruptured and I had old implants removed and new ones fitted as well as a lift by Dr Alfie. It was quite an intense operation and due to various factors including my age, 62, it has taken me awhile to recover and gain mobility. I’ve had great support from Dr Alfie and his team during my frequent appointments at this practice and now able to enjoy my new breasts and the noticeable difference it’s made. Thank you for all your support.' },
    { n: 'Tom H', m: '8 reviews', col: '#3f8d9a', t: 'I can’t thank Delta Clinics enough for the outstanding care I received. A special thank you to Dr. Alfie for his honesty, professionalism, and for making me feel completely at ease. I also want to sincerely thank Rayan for her incredible care during my recovery, as well as for admitting me, reassuring me, and helping to keep me calm and comfortable before my surgery.' },
    { n: 'Zeina Ayoub', m: '2 reviews', col: '#2f7d6b', t: 'I had an amazing experience at Delta Clinics. Dr. Alfie’s attention to detail and expertise gave me complete confidence from the start. Rayan was always friendly, caring, and happy to help with any questions I had. I highly recommend this clinic.' },
    { n: 'evan garnett', m: '1 review', col: '#e0643c', t: 'I recently had a FDL surgery at Delta Clinics around a year ago now. Overall, I’m really happy with my results. Dr Alfie’s work is precise and natural, and he explained everything clearly before the procedure. Alex was incredibly friendly and welcoming, which helped calm my nerves straight away. If I had to give one small piece of feedback, it would be that appointment waiting times were slightly longer than expected on one of my follow-up visits. That said, once I was seen, I never felt rushed and all my concerns were addressed properly. The entire team were professional and supportive, and I would still recommend the clinic based on the quality of care and results.' },
    { n: 'Julie Shail', m: '10 reviews', col: '#b4471f', t: 'Thank you Dr Alfie and his fantastic team for my earlobe repair. The outstanding service; from the warm welcome from Sophie to the preop and aftercare from Rayan and Susmita completely exceeded my expectations. Thank you Dr Alfie for explaining everything so clearly and being so charming and friendly during the procedure, putting me at ease. I am so delighted with the outcome!' },
    { n: 'Bon Bon Plant Based', m: '2 reviews', col: '#7b2fa0', t: 'Had an amazing surgery at delta clinics with Dr Alfie. Never felt better! Also wanted to thank Sophie for being so amazing during the whole process. She was so lovely! 100% recommend for your surgeries.' }
  ];
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var star = '<svg><use href="#i-star"/></svg>';
  function card(r, dup) {
    return '<article class="r-card"' + (dup ? ' aria-hidden="true"' : '') + '>' +
      '<svg class="g-logo" aria-label="Google review"><use href="#g"/></svg>' +
      '<div class="r-who"><span class="r-avatar" style="background:' + r.col + '">' + esc(r.n.charAt(0).toUpperCase()) + '</span>' +
      '<div><b>' + esc(r.n) + '</b><small>' + esc(r.m) + '</small></div></div>' +
      '<div class="stars" aria-label="5 out of 5 stars">' + star + star + star + star + star + '</div>' +
      '<p class="r-text">' + esc(r.t) + '</p>' +
      '<button class="r-more" type="button"' + (dup ? ' tabindex="-1"' : '') + ' hidden>Read more</button></article>';
  }
  var track = $('#tickerTrack');
  track.innerHTML = reviews.map(function (r) { return card(r, false); }).join('') + reviews.map(function (r) { return card(r, true); }).join('');
  function checkClamp() {
    $$('.r-card', track).forEach(function (c) {
      if (c.classList.contains('open')) return;
      var p = $('.r-text', c), b = $('.r-more', c);
      b.hidden = p.scrollHeight <= p.clientHeight + 2;
    });
  }
  track.addEventListener('click', function (e) {
    var b = e.target.closest('.r-more');
    if (!b) return;
    var c = b.closest('.r-card');
    var open = c.classList.toggle('open');
    b.textContent = open ? 'Read less' : 'Read more';
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(checkClamp);
  window.addEventListener('load', checkClamp);
  window.addEventListener('resize', checkClamp);
  checkClamp();

  /* ---------- Journey track ---------- */
  var jTrack = $('#jTrack'), jBar = $('#jBar');
  var jUpdate = pager(jTrack, $('#jPrev'), $('#jNext'));
  function jProgress() {
    var max = jTrack.scrollWidth - jTrack.clientWidth;
    jBar.style.width = (max > 0 ? Math.max(12, (jTrack.scrollLeft / max) * 100) : 100) + '%';
  }
  jTrack.addEventListener('scroll', jProgress, { passive: true });
  window.addEventListener('resize', jProgress);
  jProgress();
  // mouse drag to scroll
  (function () {
    var down = false, sx = 0, sl = 0, moved = false;
    jTrack.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = jTrack.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 4) { moved = true; jTrack.classList.add('dragging'); }
      jTrack.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return;
      down = false; jTrack.classList.remove('dragging'); jUpdate();
    });
    jTrack.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  })();

  /* ---------- FAQ: one open at a time ---------- */
  var faqs = $$('.faq-item');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- Reveal ---------- */
  var revealEls = $$('.reveal, .rise');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    // Clipped images report no visible area, so .reveal images are watched via their parent.
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        if (t.classList.contains('rise')) {
          var sibs = $$(':scope > .rise', t.parentElement);
          var i = sibs.indexOf(t);
          t.style.transitionDelay = (i > 0 ? i * 80 : 0) + 'ms';
          t.classList.add('in');
        }
        $$(':scope > .reveal', t).forEach(function (img, k) {
          img.style.transitionDelay = (k * 180) + 'ms';
          // reveal only once the pixels are ready, so the wipe never shows an empty frame
          var show = function () { img.classList.add('in'); };
          if (img.complete && img.naturalWidth) show();
          else {
            img.loading = 'eager';
            img.addEventListener('load', show, { once: true });
            img.addEventListener('error', show, { once: true });
          }
        });
        ro.unobserve(t);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: .05 });

    // Clipped images never trigger native lazy-loading, so fetch them well before they scroll in.
    var pre = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        $$(':scope > .reveal', en.target).forEach(function (img) {
          img.loading = 'eager';
          if (img.decode) img.decode().catch(function () {});
        });
        pre.unobserve(en.target);
      });
    }, { rootMargin: '900px 0px 900px 0px' });

    var watched = [];
    revealEls.forEach(function (el) {
      var t = el.classList.contains('reveal') ? el.parentElement : el;
      if (watched.indexOf(t) === -1) {
        watched.push(t); ro.observe(t);
        if (el.classList.contains('reveal')) pre.observe(t);
      }
    });
  }

  /* ---------- Parallax ---------- */
  var par = $$('[data-parallax]');
  if (!reduce && par.length) {
    var ticking = false;
    function para() {
      var vh = window.innerHeight;
      par.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var f = parseFloat(el.dataset.parallax);
        var d = (r.top + r.height / 2 - vh / 2) * f;
        el.style.translate = '0 ' + d.toFixed(1) + 'px';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    window.addEventListener('resize', para);
    para();
  }

  /* ---------- Booking form (not connected yet) ---------- */
  var form = $('#bookForm');
  var rules = {
    first_name: function (v) { return v.trim() ? '' : 'Enter your first name'; },
    last_name: function (v) { return v.trim() ? '' : 'Enter your last name'; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter a valid email address, like name@example.com'; },
    phone: function (v) { return v.replace(/\D/g, '').length >= 10 ? '' : 'Enter a phone number with at least 10 digits'; },
    source: function (v) { return v ? '' : 'Choose how you heard about us'; }
  };
  function validate(el) {
    var rule = rules[el.name];
    if (!rule) return true;
    var msg = rule(el.value);
    var f = el.closest('.field');
    f.classList.toggle('invalid', !!msg);
    $('.err', f).textContent = msg;
    el.setAttribute('aria-invalid', !!msg);
    return !msg;
  }
  $$('input, select', form).forEach(function (el) {
    el.addEventListener('blur', function () { if (el.value) validate(el); });
    el.addEventListener('input', function () { if (el.closest('.field').classList.contains('invalid')) validate(el); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    $$('input, select', form).forEach(function (el) { if (!validate(el) && !first) first = el; });
    if (first) { first.focus(); return; }
    // Form is not connected to a CRM yet. Hook submission up here.
    form.hidden = true;
    var ok = $('#formSuccess');
    ok.classList.add('show');
    ok.focus();
  });

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
