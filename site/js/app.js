/* ==========================================================================
   نوورا. — منطق سایت: ساخت بخش‌ها از config.js، سبد خرید، و صحنه‌ی اسکرولی
   ========================================================================== */
(function () {
  'use strict';

  var C = window.CONFIG;
  var DATA = window.FRAME_DATA;
  var N = DATA.count;
  var FS_W = 1600, FS_H = 900;          // اندازه‌ی فریم‌های دسکتاپ (مبنای مختصات جعبه‌ها)

  /* ---------- ابزارها ---------- */
  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function fa(str) {
    return String(str).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; });
  }
  function toFaNumber(n) {
    var s = Math.round(n).toLocaleString('en-US').replace(/,/g, '٬');
    return fa(s);
  }
  function formatPrice(n) {
    n = Math.round(n);
    if (n % 1000 === 0) return toFaNumber(n / 1000) + ' هزار تومان';
    return toFaNumber(n) + ' تومان';
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = function () { return reduceMQ.matches; };
  function scrollBehavior() { return reduced() ? 'auto' : 'smooth'; }
  var compactMQ = window.matchMedia('(max-width: 900px), (max-width: 1180px) and (orientation: portrait)');

  var productById = {};
  C.products.items.forEach(function (p) { productById[p.id] = p; });
  function deviceByName(name) {
    for (var i = 0; i < C.scene.devices.length; i++) if (C.scene.devices[i].name === name) return C.scene.devices[i];
    return C.scene.devices[0];
  }

  /* ---------- آیکون‌ها ---------- */
  function beanSvg(on) {
    return '<svg class="bean-ico' + (on ? ' on' : '') + '" viewBox="0 0 12 16" aria-hidden="true">' +
      '<ellipse class="b" cx="6" cy="8" rx="4.6" ry="7.2"/>' +
      '<path class="c" d="M6 1.6 C3.8 5 8.2 11 6 14.4"/></svg>';
  }
  function drawnBean(on) {
    return '<svg class="dbean' + (on ? ' on' : '') + '" viewBox="0 0 22 32" aria-hidden="true">' +
      '<ellipse cx="11" cy="16" rx="8.6" ry="13.6" fill="currentColor"/>' +
      '<path d="M11 3.2 C7 10 15 22 11 28.8" fill="none" stroke="#f7f3ee" stroke-opacity=".45" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }
  var checkSvg = '<svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true"><path d="M3 8.4l3.1 3L13 4.6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function labelHtml(text) { return '<div class="label">' + esc(text) + '</div>'; }
  function titleHtml(lines) {
    return '<h2 class="title">' + lines.map(function (l, i) {
      return '<span' + (i === 0 ? ' class="thin"' : '') + '>' + esc(l) + '</span>';
    }).join('') + '</h2>';
  }

  /* ======================================================================
     ساخت بخش‌های ثابت از روی config.js
     ====================================================================== */

  /* ---------- هدر و منو ---------- */
  function buildHeader() {
    $('#loaderBrand').textContent = C.brand;
    $('.brand').textContent = C.brand;
    document.title = C.brand + ' — برشته‌کاری کوچک قهوه';
    var navHtml = C.nav.map(function (n) {
      return '<a href="' + n.href + '">' + esc(n.label) + '</a>';
    }).join('');
    $('#mainNav').innerHTML = navHtml;
    $('#mobileNav').innerHTML = navHtml;
    var mm = $('#mobileMenu');
    var foot = document.createElement('div');
    foot.className = 'mobile-menu-foot';
    foot.innerHTML = '<a href="mailto:' + esc(C.email) + '" dir="ltr">' + esc(C.email) + '</a>';
    mm.appendChild(foot);
  }

  /* ---------- صحنه ---------- */
  var textEls = [], cardEls = [];
  var deviceState = { device: C.scene.moments[1].defaultDevice };

  function buildSceneDom() {
    var CSN = C.scene;
    var dots = $('#sceneDots');
    var textsHost = $('#sceneTexts');
    var cardsHost = $('#sceneCards');
    $('.scroll-hint-text').textContent = CSN.scrollHint;

    CSN.moments.forEach(function (m, i) {
      /* کارت‌ها (لایه‌ی جدا) */
      var cardHtml = '';
      if (m.id === 'grind') {
        cardHtml = '<div class="scard"><div class="scard-label">' + esc(CSN.grindCardTitle) + '</div>' +
          '<div class="scard-grind"><div class="scard-value" data-grind-value></div>' +
          '<span class="grains" data-grains aria-hidden="true">' +
          '<i class="grain"></i><i class="grain"></i><i class="grain"></i><i class="grain"></i><i class="grain"></i>' +
          '</span></div></div>';
      } else if (m.cards && m.cards.length) {
        cardHtml = m.cards.map(function (c) {
          return '<div class="scard"><div class="scard-label">' + esc(c.label) + '</div>' +
            '<div class="scard-value">' + esc(c.value) + '</div></div>';
        }).join('');
      }
      var setEl = document.createElement('div');
      setEl.className = 'scard-set';
      setEl.setAttribute('data-m', i);
      setEl.innerHTML = cardHtml;
      if (cardHtml) cardsHost.appendChild(setEl);
      cardEls[i] = cardHtml ? setEl : null;

      /* متن */
      var t = document.createElement('div');
      t.className = 'scene-text';
      t.setAttribute('data-m', i);
      t.setAttribute('data-side', m.side);
      var html = labelHtml(m.label);
      html += '<h2 class="scene-title">' + m.title.map(function (l, k) {
        return '<span' + (k === 0 ? ' class="thin"' : '') + '>' + esc(l) + '</span>';
      }).join('') + '</h2>';
      if (m.text) html += '<p class="scene-sentence">' + esc(m.text) + '</p>';
      if (m.id === 'grind') {
        html += '<div class="choices" role="group" aria-label="وسیله‌ی دم">' +
          m.devices.map(function (d) {
            var on = d === deviceState.device;
            return '<button class="choice" type="button" data-device="' + esc(d) + '" aria-pressed="' + on + '">' + esc(d) + '</button>';
          }).join('') + '</div>';
      }
      if (m.stats) {
        html += '<div class="stats">' + m.stats.map(function (s) {
          return '<div><div class="stat-value">' + esc(s.value) + '</div><div class="stat-label">' + esc(s.label) + '</div></div>';
        }).join('') + '</div>';
      }
      if (m.buttons) {
        html += '<div class="scene-actions">' + m.buttons.map(function (b) {
          return '<a class="pill ' + (b.style === 'outline' ? 'pill-outline' : 'pill-dark') + '" href="' + b.href + '">' + esc(b.label) + '</a>';
        }).join('') + '</div>';
      }
      if (cardHtml) t.className += ' has-cards';
      t.innerHTML = html;
      textsHost.appendChild(t);
      textEls[i] = t;

      /* نقطه‌ی لبه‌ی چپ */
      var db = document.createElement('button');
      db.type = 'button';
      db.setAttribute('data-dot', i);
      db.setAttribute('aria-label', m.label);
      db.title = m.label;
      dots.appendChild(db);
    });
    updateGrindCard();
  }

  function updateGrindCard() {
    var dev = deviceByName(deviceState.device);
    var val = $('[data-grind-value]');
    var grains = $('[data-grains]');
    if (val) val.textContent = dev.grind;
    if (grains) grains.style.setProperty('--gs', String(dev.size));
  }

  /* ---------- فروشگاه ---------- */
  function buildProducts() {
    var P = C.products;
    var html = '<div class="wrap">' +
      '<div class="split" data-reveal>' +
        '<div>' + labelHtml(P.label) + titleHtml(P.title) + '</div>' +
        '<p class="lead">' + esc(P.text) + '</p>' +
      '</div><div class="prod-grid">';
    P.items.forEach(function (p, i) {
      var beans = '';
      for (var k = 1; k <= 5; k++) beans += beanSvg(k <= p.roast);
      html += '<article class="pcard" style="--card:' + p.color + '" data-reveal data-delay="' + (i * 90) + '">' +
        '<div class="pcard-top">' + (p.badge ? '<span class="badge">' + esc(p.badge) + '</span>' : '') + '</div>' +
        '<div class="pcard-bag"><img src="' + p.bag + '" alt="بسته‌ی قهوه‌ی ' + esc(p.name) + '" width="800" height="1004"></div>' +
        '<div class="pcard-row"><h3>' + esc(p.name) + '</h3><span>' + esc(p.origin) + '</span></div>' +
        '<hr>' +
        '<div class="pcard-meta"><span class="k">' + esc(P.roastLabel) + '</span>' +
          '<span class="roast" role="img" aria-label="' + esc(P.roastLabel) + ' ' + fa(p.roast) + ' از ۵">' + beans + '</span></div>' +
        '<div class="pcard-meta"><span class="k">' + esc(P.tasteLabel) + '</span><span>' + esc(p.taste) + '</span></div>' +
        '<div class="pcard-buy"><span class="price">' + esc(p.priceText) + '</span>' +
          '<button class="pill pill-dark" type="button" data-add-coffee="' + p.id + '">' + esc(P.addLabel) + '</button></div>' +
        '</article>';
    });
    html += '</div></div>';
    $('#products').innerHTML = html;
  }

  /* ---------- انتخاب آسان ---------- */
  var finderState = { q1: C.finder.q1.default, q2: C.finder.q2.default };

  function buildFinder() {
    var F = C.finder;
    var q1 = F.q1.options.map(function (o) {
      return '<button class="qchoice" type="button" data-fq1="' + esc(o) + '" aria-pressed="' + (o === finderState.q1) + '">' + esc(o) + '</button>';
    }).join('');
    var q2 = F.q2.options.map(function (o, i) {
      return '<button class="qchoice" type="button" data-fq2="' + i + '" aria-pressed="' + (i === finderState.q2) + '">' + esc(o.label) + '</button>';
    }).join('');
    $('#finder').innerHTML = '<div class="wrap"><div class="finder-panel" data-reveal>' +
      '<div class="finder-q">' + labelHtml(F.label) + titleHtml(F.title) +
        '<p class="lead">' + esc(F.text) + '</p>' +
        '<div class="q-block"><div class="q-title">' + esc(F.q1.title) + '</div><div class="qchoices">' + q1 + '</div></div>' +
        '<div class="q-block"><div class="q-title">' + esc(F.q2.title) + '</div><div class="qchoices">' + q2 + '</div></div>' +
      '</div>' +
      '<div class="finder-res" id="finderRes">' +
        '<div class="label">' + esc(F.resultLabel) + '</div>' +
        '<img class="finder-bag" id="finderBag" src="" alt="" width="800" height="1004">' +
        '<h3 id="finderName"></h3>' +
        '<div class="finder-origin" id="finderOrigin"></div>' +
        '<p class="finder-reason" id="finderReason"></p>' +
        '<div class="finder-grind" id="finderGrind"></div>' +
        '<div class="finder-buy"><span class="price" id="finderPrice"></span>' +
          '<button class="pill pill-dark" type="button" id="finderAdd">' + esc(F.addLabel) + '</button></div>' +
      '</div>' +
    '</div></div>';
    updateFinder();
  }

  function updateFinder() {
    var F = C.finder;
    var opt = F.q2.options[finderState.q2];
    var p = productById[opt.product];
    var dev = deviceByName(finderState.q1);
    var res = $('#finderRes');
    res.style.backgroundColor = p.color;
    var bag = $('#finderBag');
    bag.src = p.bag;
    bag.alt = 'بسته‌ی قهوه‌ی ' + p.name;
    $('#finderName').textContent = p.name;
    $('#finderOrigin').textContent = p.origin;
    $('#finderReason').textContent = opt.reason;
    $('#finderGrind').textContent = F.grindLabel + ': ' + dev.grind;
    $('#finderPrice').textContent = p.priceText;
    $('#finderAdd').setAttribute('data-add-coffee', p.id);
    $('#finderAdd').setAttribute('data-grind', dev.grind);
    $all('[data-fq1]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-fq1') === finderState.q1)); });
    $all('[data-fq2]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-fq2') === finderState.q2)); });
  }

  /* ---------- چرا نوورا ---------- */
  function buildWhy() {
    var W = C.why, it = W.items;
    var days = it.week.days.map(function (d, i) {
      return '<span class="day' + (i === 0 ? ' on' : '') + '">' + esc(d) + '</span>';
    }).join('');
    var beans = '';
    for (var i = 0; i < 6; i++) beans += drawnBean(i === 2);
    $('#why').innerHTML = '<div class="wrap">' +
      '<div class="split" data-reveal><div>' + labelHtml(W.label) + titleHtml(W.title) + '</div>' +
      '<p class="lead">' + esc(W.text) + '</p></div>' +
      '<div class="why-grid">' +
        '<article class="tile t-beans" data-reveal>' +
          '<img class="tile-img" src="img/beans.webp" alt="" loading="lazy" decoding="async" width="1040" height="780">' +
          '<div class="tile-txt"><h3>' + esc(it.beans.title) + '</h3><p>' + esc(it.beans.text) + '</p></div>' +
        '</article>' +
        '<article class="tile t-grind" data-reveal data-delay="90">' +
          '<img class="tile-img" src="img/grind.webp" alt="" loading="lazy" decoding="async" width="1100" height="1320">' +
          '<div class="tile-txt"><h3>' + esc(it.grind.title) + '</h3><p>' + esc(it.grind.text) + '</p></div>' +
        '</article>' +
        '<article class="tile t-week on-dark" data-reveal>' +
          '<h3>' + esc(it.week.title) + '</h3><p>' + esc(it.week.text) + '</p>' +
          '<div class="days" aria-hidden="true">' + days + '</div>' +
          '<div class="day-tag">' + esc(it.week.tag) + '</div>' +
        '</article>' +
        '<article class="tile t-batch" data-reveal data-delay="90">' +
          '<div class="draw-beans" aria-hidden="true">' + beans + '</div>' +
          '<h3>' + esc(it.batches.title) + '</h3><p>' + esc(it.batches.text) + '</p>' +
        '</article>' +
      '</div>' +
    '</div>';
  }

  /* ---------- راهنمای دم‌آوری ---------- */
  var brewState = { method: C.brew.defaultMethod, cups: C.brew.defaultCups };

  function buildBrew() {
    var B = C.brew;
    $('#brew').innerHTML = '<div class="wrap"><div class="brew-grid">' +
      '<div class="brew-img" data-reveal><img src="' + B.image + '" alt="دم‌آوری قهوه با دراپر سفالی" loading="lazy" decoding="async" width="1200" height="1200"></div>' +
      '<div class="brew-content" data-reveal data-delay="90">' +
        labelHtml(B.label) + titleHtml(B.title) +
        '<p class="lead">' + esc(B.text) + '</p>' +
        '<div class="brew-methods" role="group" aria-label="وسیله‌ی دم">' +
          B.methods.map(function (m) {
            return '<button class="qchoice" type="button" data-method="' + esc(m.name) + '" aria-pressed="' + (m.name === brewState.method) + '">' + esc(m.name) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="counter">' +
          '<span class="counter-label" id="cupsLabel">' + esc(B.cupsLabel) + '</span>' +
          '<span class="counter-ctl" role="group" aria-labelledby="cupsLabel">' +
            '<button class="cbtn" type="button" id="cupsMinus" aria-label="' + esc(B.decreaseLabel) + '">−</button>' +
            '<span class="cval" id="cupsVal" aria-live="polite">' + fa(brewState.cups) + '</span>' +
            '<button class="cbtn" type="button" id="cupsPlus" aria-label="' + esc(B.increaseLabel) + '">+</button>' +
          '</span>' +
        '</div>' +
        '<div class="brew-table" id="brewTable"></div>' +
        '<ol class="brew-steps" id="brewSteps"></ol>' +
      '</div>' +
    '</div></div>';
    updateBrew();
  }

  function updateBrew() {
    var B = C.brew;
    var m = null;
    B.methods.forEach(function (x) { if (x.name === brewState.method) m = x; });
    if (!m) m = B.methods[0];
    var cups = brewState.cups;
    var values = {
      coffee: toFaNumber(m.coffee * cups) + ' گرم قهوه',
      water: toFaNumber(m.water * cups) + ' میلی‌لیتر' + (m.waterNote ? ' ' + m.waterNote : ' آب'),
      temp: m.temp,
      time: m.time,
      grind: m.grind
    };
    $('#brewTable').innerHTML = B.columns.map(function (c) {
      return '<div class="brew-cell"><span class="k">' + esc(c.label) + '</span><span class="v">' + esc(values[c.key]) + '</span></div>';
    }).join('');
    $('#brewSteps').innerHTML = m.steps.map(function (s, i) {
      return '<li><span class="step-num" aria-hidden="true">' + fa(i + 1) + '</span><span>' + esc(s) + '</span></li>';
    }).join('');
    $('#cupsVal').textContent = fa(cups);
    $('#cupsMinus').disabled = cups <= B.minCups;
    $('#cupsPlus').disabled = cups >= B.maxCups;
    $all('[data-method]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-method') === m.name)); });
  }

  /* ---------- اشتراک ماهانه ---------- */
  function buildPlan() {
    var P = C.plan;
    $('#plan').innerHTML = '<div class="wrap"><div class="plan-panel" data-reveal>' +
      '<div class="plan-txt on-dark">' + labelHtml(P.label) + titleHtml(P.title) +
        '<p class="plan-lead">' + esc(P.text) + '</p>' +
        '<ul class="plan-points">' + P.points.map(function (pt) {
          return '<li><span class="check" aria-hidden="true">' + checkSvg + '</span><span>' + esc(pt) + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="plan-price">' + esc(P.priceText) + '</div>' +
        '<button class="pill pill-cream" type="button" data-add-plan>' + esc(P.button) + '</button>' +
      '</div>' +
      '<div class="plan-img"><img src="' + P.image + '" alt="فنجان لاته با طرح قلب" loading="lazy" decoding="async" width="1400" height="867"></div>' +
    '</div></div>';
  }

  /* ---------- کافه ما ---------- */
  function buildStory() {
    var S = C.story;
    $('#story').innerHTML = '<div class="wrap"><div class="story-grid">' +
      '<div data-reveal>' + labelHtml(S.label) + titleHtml(S.title) +
        '<p class="story-large">' + esc(S.large) + '</p>' +
        '<p class="story-small">' + esc(S.small) + '</p>' +
        '<a class="pill pill-dark" href="#products">' + esc(S.button) + '</a>' +
      '</div>' +
      '<div class="story-img" data-reveal data-delay="90"><img src="' + S.image + '" alt="ریختن قهوه از شیر برنجی در دراپر سفالی" loading="lazy" decoding="async" width="1200" height="1200"></div>' +
    '</div></div>';
  }

  /* ---------- سوال‌ها ---------- */
  function buildFaq() {
    var F = C.faq;
    $('#faq').innerHTML = '<div class="wrap"><div class="faq-grid">' +
      '<div data-reveal>' + labelHtml(F.label) + titleHtml(F.title) +
        '<p class="faq-mail">' + esc(F.text) + ' <a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a></p>' +
      '</div>' +
      '<div class="faq-list" data-reveal data-delay="90">' +
        F.items.map(function (it, i) {
          var open = i === 0;
          return '<div class="faq-item' + (open ? ' open' : '') + '">' +
            '<h3><button class="faq-q" type="button" id="faqQ' + i + '" aria-expanded="' + open + '" aria-controls="faqA' + i + '">' +
              '<span>' + esc(it.q) + '</span><span class="faq-icon" aria-hidden="true"></span>' +
            '</button></h3>' +
            '<div class="faq-a" id="faqA' + i + '" role="region" aria-labelledby="faqQ' + i + '"><div><p>' + esc(it.a) + '</p></div></div>' +
          '</div>';
        }).join('') +
      '</div>' +
    '</div></div>';
  }

  /* ---------- پایین صفحه ---------- */
  function buildFooter() {
    var F = C.footer;
    var prodLinks = C.products.items.map(function (p) {
      return '<li><a href="#products">' + esc(p.name) + '</a></li>';
    }).join('') + '<li><a href="#plan">' + esc(F.colPlan) + '</a></li>';
    var secLinks = C.nav.map(function (n) {
      return '<li><a href="' + n.href + '">' + esc(n.label) + '</a></li>';
    }).join('');
    $('#footer').innerHTML = '<div class="wrap">' +
      '<div class="footer-top">' +
        '<h2 class="title">' + F.title.map(function (l, i) {
          return '<span' + (i === 0 ? ' class="thin"' : '') + '>' + esc(l) + '</span>';
        }).join('') + '</h2>' +
        '<a class="pill pill-cream" href="#products">' + esc(F.button) + '</a>' +
      '</div>' +
      '<div class="footer-cols">' +
        '<div><a class="f-brand" href="#top">' + esc(C.brand) + '</a><p>' + esc(F.text) + '</p></div>' +
        '<div><h4>' + esc(F.colProducts) + '</h4><ul>' + prodLinks + '</ul></div>' +
        '<div><h4>' + esc(F.colSections) + '</h4><ul>' + secLinks + '</ul></div>' +
        '<div><h4>' + esc(F.colContact) + '</h4><ul><li>' + esc(C.city) + '</li>' +
          '<li><a class="f-mail" href="mailto:' + esc(C.email) + '" dir="ltr">' + esc(C.email) + '</a></li></ul></div>' +
      '</div>' +
      '<div class="footer-bottom">' +
        '<span>© ' + esc(C.year) + ' ' + esc(C.brand) + ' · ' + esc(F.rights) + '</span>' +
        '<a href="#top">' + esc(F.top) + '</a>' +
      '</div>' +
    '</div>';
  }

  /* ======================================================================
     سبد خرید
     ====================================================================== */
  var CART_KEY = 'noora_cart_v1';
  var cart = [];
  var cartOpenState = false;
  var lastFocus = null;
  var orderReady = false;

  function loadCart() {
    try {
      var raw = null;
      try { raw = window.localStorage.getItem(CART_KEY); } catch (e) { raw = null; }
      var arr = raw ? JSON.parse(raw) : [];
      if (Array.isArray(arr)) {
        cart = arr.filter(function (it) {
          return it && typeof it.uid === 'string' && typeof it.qty === 'number' && it.qty > 0 && typeof it.price === 'number';
        });
      }
    } catch (e) { cart = []; }
  }
  function saveCart() {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* حالت بی‌نام */ }
  }
  function uid() { return 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function cartCount() {
    return cart.reduce(function (n, it) { return n + it.qty; }, 0);
  }
  function cartTotal() {
    return cart.reduce(function (n, it) { return n + it.price * it.qty; }, 0);
  }
  function currentGrind() {
    return deviceByName(deviceState.device).grind;
  }
  function addCoffee(id, grind) {
    var p = productById[id];
    if (!p) return;
    grind = grind || currentGrind();
    var found = null;
    cart.forEach(function (it) {
      if (it.type === 'coffee' && it.id === id && it.grind === grind) found = it;
    });
    if (found) found.qty = Math.min(99, found.qty + 1);
    else cart.push({ uid: uid(), type: 'coffee', id: id, name: p.name, origin: p.origin, bag: p.bag, grind: grind, qty: 1, price: p.price });
    cartChanged(true);
  }
  function addPlan() {
    var P = C.plan;
    var found = null;
    cart.forEach(function (it) { if (it.type === 'plan') found = it; });
    if (found) found.qty = Math.min(99, found.qty + 1);
    else cart.push({ uid: uid(), type: 'plan', id: 'plan', name: P.name, bag: P.image, grind: '', qty: 1, price: P.price });
    cartChanged(true);
  }
  function cartChanged(open) {
    saveCart();
    orderReady = false;
    renderCart();
    if (open) openCart();
  }

  function renderCart() {
    var K = C.cart;
    $('#cartCount').textContent = fa(cartCount());
    $('#cartTitle').textContent = K.title;
    var body = $('#cartBody');
    var foot = $('#cartFoot');
    if (!cart.length) {
      body.innerHTML = '<div class="cart-empty"><p>' + esc(K.empty) + '</p>' +
        '<button class="pill pill-dark" type="button" data-cart-cta>' + esc(K.emptyCta) + '</button></div>';
      foot.innerHTML = '';
      foot.style.display = 'none';
      return;
    }
    foot.style.display = '';
    body.innerHTML = cart.map(function (it) {
      var isPlan = it.type === 'plan';
      var img = isPlan ? '<img class="ci-img" src="' + it.bag + '" alt="" style="object-fit:cover;border-radius:12px">'
        : '<img class="ci-img" src="' + it.bag + '" alt="">';
      var sub = isPlan ? K.planGrind : (it.origin || '۲۵۰ گرم');
      var grind = '';
      if (!isPlan) {
        grind = '<label class="ci-grind"><span>' + esc(K.grindLabel) + '</span>' +
          '<select data-grind-select="' + it.uid + '" aria-label="' + esc(K.grindLabel + ' ' + it.name) + '">' +
          K.grindOptions.map(function (g) {
            return '<option value="' + esc(g) + '"' + (g === it.grind ? ' selected' : '') + '>' + esc(g) + '</option>';
          }).join('') + '</select></label>';
      }
      return '<div class="cart-item" data-uid="' + it.uid + '">' + img +
        '<div class="ci-main">' +
          '<div class="ci-name">' + esc(it.name) + '</div>' +
          '<div class="ci-sub">' + esc(sub) + '</div>' +
          grind +
          '<div class="ci-qty" role="group" aria-label="' + esc(K.qtyLabel + ' ' + it.name) + '">' +
            '<button class="qbtn" type="button" data-qty="-1" aria-label="' + esc(K.minus) + '">−</button>' +
            '<span class="ci-qval">' + fa(it.qty) + '</span>' +
            '<button class="qbtn" type="button" data-qty="1" aria-label="' + esc(K.plus) + '">+</button>' +
            '<button class="ci-remove" type="button" data-remove>' + esc(K.remove) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="ci-side"><span class="ci-price">' + esc(formatPrice(it.price * it.qty)) + '</span></div>' +
      '</div>';
    }).join('');
    foot.innerHTML = '<div class="cart-total"><span>' + esc(K.total) + '</span><strong>' + esc(formatPrice(cartTotal())) + '</strong></div>' +
      '<button class="pill pill-dark cart-order" type="button" id="cartOrder">' + esc(K.order) + '</button>' +
      '<div class="cart-copy-wrap' + (orderReady ? ' show' : '') + '" id="cartCopyWrap">' +
        '<p class="cart-copy-hint">' + esc(K.copyHint) + '</p>' +
        '<button class="pill cart-copy" type="button" id="cartCopy">' + esc(K.copy) + '</button>' +
        '<textarea class="order-text" id="orderText" readonly aria-label="' + esc(K.copy) + '"></textarea>' +
      '</div>';
  }

  function buildOrderText() {
    var K = C.cart;
    var lines = [];
    lines.push(K.orderGreeting);
    lines.push(K.orderIntro);
    lines.push('');
    cart.forEach(function (it, i) {
      var line = fa(i + 1) + '. ' + it.name;
      if (it.type === 'coffee') line += ' — ' + K.orderGrind + ': ' + it.grind;
      else line += ' — ' + K.planGrind;
      line += ' — ' + K.orderQty + ': ' + fa(it.qty) + ' — ' + formatPrice(it.price * it.qty);
      lines.push(line);
    });
    lines.push('');
    lines.push(K.orderTotal + ': ' + formatPrice(cartTotal()));
    lines.push('');
    lines.push(K.orderName + ' ');
    lines.push(K.orderPhone + ' ');
    lines.push(K.orderAddress + ' ');
    lines.push('');
    lines.push(K.orderThanks);
    return lines.join('\n');
  }

  var toastTimer = null;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  function placeOrder() {
    if (!cart.length) return;
    var K = C.cart;
    var text = buildOrderText();
    var subject = K.orderSubject + ' — ' + C.brand;
    var url = 'mailto:' + C.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
    orderReady = true;
    var wrap = $('#cartCopyWrap');
    if (wrap) {
      wrap.classList.add('show');
      var ta = $('#orderText');
      if (ta) ta.value = text;
    }
    try { window.location.href = url; } catch (e) { /* متن سفارش برای کپی نمایش داده شد */ }
  }

  function copyOrder() {
    var K = C.cart;
    var text = buildOrderText();
    var ta = $('#orderText');
    if (ta) { ta.value = text; ta.focus(); ta.select(); }
    var done = function () { toast(K.copied); };
    var fail = function () {
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      toast(ok ? K.copied : K.copyFailed);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else fail();
  }

  function openCart() {
    if (cartOpenState) return;
    cartOpenState = true;
    lastFocus = document.activeElement;
    var bd = $('#cartBackdrop');
    var panel = $('#cartPanel');
    bd.hidden = false;
    renderCart();
    requestAnimationFrame(function () {
      bd.classList.add('open');
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');
      var closeBtn = $('#cartClose');
      if (closeBtn) closeBtn.focus();
    });
  }
  function closeCart() {
    if (!cartOpenState) return;
    cartOpenState = false;
    var bd = $('#cartBackdrop');
    var panel = $('#cartPanel');
    bd.classList.remove('open');
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    setTimeout(function () { if (!cartOpenState) bd.hidden = true; }, 320);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { } }
  }

  function bindCart() {
    $('#cartOpen').addEventListener('click', openCart);
    $('#cartClose').addEventListener('click', closeCart);
    $('#cartBackdrop').addEventListener('click', closeCart);
    $('#cartPanel').addEventListener('click', function (e) {
      var t = e.target;
      var qbtn = t.closest('[data-qty]');
      if (qbtn) {
        var row = qbtn.closest('.cart-item'); if (!row) return;
        var it = cart.find(function (x) { return x.uid === row.getAttribute('data-uid'); });
        if (!it) return;
        it.qty = clamp(it.qty + (+qbtn.getAttribute('data-qty')), 0, 99);
        if (it.qty <= 0) cart = cart.filter(function (x) { return x !== it; });
        orderReady = false; saveCart(); renderCart();
        var sel = $('[data-uid="' + it.uid + '"]');
        if (sel) { var f = sel.querySelector('[data-qty="1"]') || sel.querySelector('[data-remove]'); if (f) f.focus(); }
        return;
      }
      var rm = t.closest('[data-remove]');
      if (rm) {
        var row2 = rm.closest('.cart-item'); if (!row2) return;
        var id = row2.getAttribute('data-uid');
        cart = cart.filter(function (x) { return x.uid !== id; });
        orderReady = false; saveCart(); renderCart();
        var nf = $('#cartClose'); if (nf) nf.focus();
        return;
      }
      if (t.closest('#cartOrder')) { placeOrder(); return; }
      if (t.closest('#cartCopy')) { copyOrder(); return; }
      var cta = t.closest('[data-cart-cta]');
      if (cta) {
        closeCart();
        var p = $('#products');
        if (p) setTimeout(function () { p.scrollIntoView({ behavior: scrollBehavior(), block: 'start' }); }, 60);
      }
    });
    $('#cartPanel').addEventListener('change', function (e) {
      var sel = e.target.closest('[data-grind-select]');
      if (!sel) return;
      var row = sel.closest('.cart-item'); if (!row) return;
      var it = cart.find(function (x) { return x.uid === row.getAttribute('data-uid'); });
      if (!it) return;
      it.grind = sel.value;
      orderReady = false; saveCart(); renderCart();
      // اگر با تغییر آسیاب، قلم تکراری شد، آن را با قلم قبلی یکی کن
      var same = cart.filter(function (x) { return x.type === 'coffee' && x.id === it.id && x.grind === it.grind; });
      if (same.length > 1) {
        var keep = same[0];
        same.slice(1).forEach(function (x) { keep.qty = Math.min(99, keep.qty + x.qty); });
        cart = cart.filter(function (x) { return same.indexOf(x) === -1 || x === keep; });
        orderReady = false; saveCart(); renderCart();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (cartOpenState) { e.preventDefault(); closeCart(); }
        else if (menuOpen) closeMenu(true);
      }
      if (e.key === 'Tab' && cartOpenState) {
        var panel = $('#cartPanel');
        var f = $all('button, a[href], select, textarea, input', panel).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ======================================================================
     منوی موبایل
     ====================================================================== */
  var menuOpen = false;
  function openMenu() {
    menuOpen = true;
    document.body.classList.add('menu-open');
    $('#mobileMenu').hidden = false;
    $('#menuBtn').setAttribute('aria-expanded', 'true');
    $('#menuBtn').setAttribute('aria-label', 'بستن منو');
    var first = $('#mobileNav a'); if (first) first.focus();
  }
  function closeMenu(restoreFocus) {
    if (!menuOpen) return;
    menuOpen = false;
    document.body.classList.remove('menu-open');
    $('#mobileMenu').hidden = true;
    $('#menuBtn').setAttribute('aria-expanded', 'false');
    $('#menuBtn').setAttribute('aria-label', 'منو');
    if (restoreFocus) $('#menuBtn').focus();
  }
  function bindMenu() {
    $('#menuBtn').addEventListener('click', function () { menuOpen ? closeMenu(true) : openMenu(); });
    $('#mobileMenu').addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu(false);
    });
  }

  /* ======================================================================
     لینک‌های اسکرول نرم + ظاهر شدن بخش‌ها + سوال‌ها
     ====================================================================== */
  function bindScrollLinks() {
    document.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (href === '#' || href === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
        return;
      }
      var el = document.getElementById(href.slice(1));
      if (!el) return;
      e.preventDefault();
      el.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      if (history.replaceState) { try { history.replaceState(null, '', href); } catch (err) { } }
    });
  }

  function bindReveal() {
    var els = $all('[data-reveal]');
    els.forEach(function (el) {
      if (el.getAttribute('data-delay')) el.style.setProperty('--d', (+el.getAttribute('data-delay') / 1000) + 's');
    });
    if (!('IntersectionObserver' in window) || reduced()) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  function bindFaq() {
    var list = $('.faq-list');
    if (!list) return;
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.faq-q');
      if (!btn) return;
      var item = btn.closest('.faq-item');
      var isOpen = item.classList.contains('open');
      $all('.faq-item', list).forEach(function (it) {
        it.classList.remove('open');
        var b = $('.faq-q', it); if (b) b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  }

  /* ======================================================================
     صحنه: ویدیوی اسکرولی
     ====================================================================== */
  var scene = null, pin = null, canvas = null, ctx = null, headerEl = null;
  var vw = 0, vh = 0, bmpScale = 1, compact = false;
  var zones = null, zonesDirty = true;
  var MAXP = 8.9, maxScroll = 1;
  var POOL_SIZE = 26, POOL_W = 1280, POOL_H = 720;
  var poolCanvas = [], poolCtx = [], slotFrame = [], slotReady = [], slotLast = [];
  var slotOf = new Int16Array(N).fill(-1);
  var imgs = [], imgState = new Uint8Array(N), decPromises = new Array(N).fill(null);
  var stampCounter = 0;
  var started = false, frameSet = 'desktop';
  var filterF1 = null, filterF2 = null, filterP1 = null, filterP2 = null;
  var cur = null, lastLo = -1, lastHi = -1;
  var dotsEls = [], activeMoment = -1, hintHidden = false;
  var frameUrlBase = '';

  function frameUrl(n) {
    return frameUrlBase + 'f' + ('00' + n).slice(-3) + '.webp';
  }

  /* بافر فریم‌ها به اندازه‌ی فریم‌های همان نسخه است؛ روی موبایل بزرگ‌تر از آن،
     فقط حافظه‌ی گوشی را پر می‌کند و انیمیشن را سنگین می‌کند */
  function setPoolSize(isCompact) {
    POOL_W = isCompact ? 1040 : 1280;
    POOL_H = isCompact ? 585 : 720;
    FEATHER_X = POOL_W * 0.06; FEATHER_Y = POOL_H * 0.05;
    for (var s = 0; s < poolCanvas.length; s++) {
      if (poolCanvas[s].width !== POOL_W || poolCanvas[s].height !== POOL_H) {
        poolCanvas[s].width = POOL_W; poolCanvas[s].height = POOL_H;
      }
    }
  }

  function initScene() {
    scene = $('#scene'); pin = $('#scenePin'); canvas = $('#sceneCanvas'); headerEl = $('#header');
    ctx = canvas.getContext('2d');
    compact = compactMQ.matches;
    frameSet = compact ? 'mobile' : 'desktop';
    frameUrlBase = 'frames/' + frameSet + '/';

    for (var s = 0; s < POOL_SIZE; s++) {
      var c = document.createElement('canvas');
      c.width = POOL_W; c.height = POOL_H;
      poolCanvas.push(c);
      poolCtx.push(c.getContext('2d'));
      slotFrame.push(-1); slotReady.push(0); slotLast.push(0);
    }
    setPoolSize(compact);
    for (var i = 0; i < N; i++) {
      var im = new Image();
      im.decoding = 'async';
      im.draggable = false;
      imgs.push(im);
    }
    dotsEls = $all('#sceneDots button');

    /* دکمه‌های صحنه */
    $('#sceneTexts').addEventListener('click', function (e) {
      var b = e.target.closest('[data-device]');
      if (!b) return;
      deviceState.device = b.getAttribute('data-device');
      $all('[data-device]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      updateGrindCard();
    });
    $('#sceneDots').addEventListener('click', function (e) {
      var b = e.target.closest('[data-dot]');
      if (!b) return;
      var i = +b.getAttribute('data-dot');
      var m = C.scene.moments[i];
      var span = Math.max(1, scene.offsetHeight - pin.offsetHeight);
      var p = m.range[0] + (m.range[1] - m.range[0]) * 0.05;
      var top = scene.offsetTop + (p / MAXP) * span;
      window.scrollTo({ top: top, behavior: scrollBehavior() });
    });

    resizeScene();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { zonesDirty = true; });
  }

  function onResize() {
    var nowCompact = compactMQ.matches;
    if (nowCompact !== compact) {
      resizeScene();
      if (started) switchFrameSet(nowCompact);
      else {
        compact = nowCompact;
        frameSet = compact ? 'mobile' : 'desktop';
        frameUrlBase = 'frames/' + frameSet + '/';
        zonesDirty = true;
      }
      return;
    }
    resizeScene();
  }

  /* تغییر بین فریم‌های دسکتاپ و موبایل (چرخش گوشی یا تغییر اندازه‌ی پنجره) */
  function switchFrameSet(isCompact) {
    compact = isCompact;
    setPoolSize(compact);
    frameSet = compact ? 'mobile' : 'desktop';
    frameUrlBase = 'frames/' + frameSet + '/';
    for (var i = 0; i < N; i++) {
      imgState[i] = 0; decPromises[i] = null; slotOf[i] = -1;
      try { imgs[i].removeAttribute('src'); } catch (e) { }
    }
    for (var s = 0; s < POOL_SIZE; s++) { slotFrame[s] = -1; slotReady[s] = 0; slotLast[s] = 0; }
    lastLo = -1; lastHi = -1; cur = null; zonesDirty = true;
    decInFlight = 0;
  }

  function resizeScene() {
    if (!canvas) return;
    vw = canvas.clientWidth || window.innerWidth;
    vh = canvas.clientHeight || window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cw = Math.round(vw * dpr);
    if (cw > 1920) { dpr = 1920 / vw; cw = 1920; }
    var ch = Math.round(vh * dpr);
    if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
    bmpScale = cw / vw;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#c8c2c0';
    ctx.fillRect(0, 0, cw, ch);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';
    compact = compactMQ.matches;
    zonesDirty = true;
    cur = null;
    maxScroll = Math.max(1, scene.offsetHeight - pin.offsetHeight);
  }

  function computeZones() {
    zones = C.scene.moments.map(function (m, i) {
      if (compact) {
        var top = 72;
        var minTop = textEls[i].offsetTop;
        if (cardEls[i]) minTop = Math.min(minTop, cardEls[i].offsetTop);
        var bottom = Math.min(vh - 90, minTop - 14);
        if (bottom - top < 140) bottom = top + Math.max(120, vh * 0.42);
        return { x: 12, y: top, w: vw - 24, h: Math.max(110, bottom - top) };
      }
      var margin = Math.max(24, (vw - 1320) / 2);
      var textW = Math.min(520, Math.max(330, vw * 0.35));
      var cardsReserve = m.cards ? 140 : 40;
      var objAtLeft = m.side === 'right';
      var x = objAtLeft ? 16 : margin + textW + 40;
      var w = objAtLeft ? (vw - margin - textW - 40 - 16) : (vw - 16 - x);
      var y = 84;
      var h = Math.max(140, vh - y - cardsReserve);
      return { x: x, y: y, w: Math.max(140, w), h: h };
    });
    zonesDirty = false;
  }

  /* ---------- منحنی فریم بر حسب اسکرول (PCHIP) ---------- */
  var KX = [], KY = [], KM = [];
  function buildFrameCurve() {
    C.scene.moments.forEach(function (m) {
      KX.push(m.range[0]); KY.push(m.frames[0]);
      KX.push(m.range[1]); KY.push(m.frames[1]);
    });
    var n = KX.length, h = [], d = [], m = new Array(n);
    for (var i = 0; i < n - 1; i++) { h[i] = KX[i + 1] - KX[i]; d[i] = (KY[i + 1] - KY[i]) / h[i]; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (var j = 1; j < n - 1; j++) {
      if (d[j - 1] * d[j] <= 0) m[j] = 0;
      else {
        var w1 = 2 * h[j] + h[j - 1], w2 = h[j] + 2 * h[j - 1];
        m[j] = (w1 + w2) / (w1 / d[j - 1] + w2 / d[j]);
      }
    }
    KM = m;
  }
  function frameAt(p) {
    var n = KX.length;
    if (p <= KX[0]) return KY[0];
    if (p >= KX[n - 1]) return KY[n - 1];
    var i = 0;
    while (i < n - 2 && p > KX[i + 1]) i++;
    var h = KX[i + 1] - KX[i];
    var t = (p - KX[i]) / h;
    var t2 = t * t, t3 = t2 * t;
    var h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2;
    var f = h00 * KY[i] + h10 * h * KM[i] + h01 * KY[i + 1] + h11 * h * KM[i + 1];
    return clamp(f, KY[i], KY[i + 1]);
  }

  /* ---------- بارگذاری فریم‌ها ---------- */
  function ensureDecoded(n) {
    if (imgState[n] === 2) return Promise.resolve();
    if (decPromises[n]) return decPromises[n];
    imgState[n] = 1;
    var fset = frameSet;
    var img = imgs[n];
    if (img.getAttribute('src') !== frameUrl(n)) img.src = frameUrl(n);
    decInFlight++;
    var done = function () {
      if (frameSet !== fset) return;
      decInFlight = Math.max(0, decInFlight - 1);
      imgState[n] = 2; decPromises[n] = null;
    };
    var p;
    if (img.decode) {
      p = img.decode().catch(function () {
        return new Promise(function (res) {
          if (img.complete && img.naturalWidth) { res(); return; }
          var fin = function () { res(); };
          img.addEventListener('load', fin, { once: true });
          img.addEventListener('error', fin, { once: true });
          setTimeout(fin, 4000);
        });
      }).then(done);
    } else {
      p = new Promise(function (res) {
        if (img.complete && img.naturalWidth) { res(); return; }
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      }).then(done);
    }
    decPromises[n] = p;
    return p;
  }

  function releaseFrame(n) {
    imgState[n] = 0;
    decPromises[n] = null;
    try { imgs[n].removeAttribute('src'); } catch (e) { }
  }

  /* لبه‌های بریده‌شده‌ی فریم (که در ویدیوی اصلی از کادر بیرون بوده‌اند)
     نرم به پس‌زمینه محو می‌شوند تا خط برش دیده نشود */
  var FEATHER_X, FEATHER_Y, EDGE_ZONE = 0.09;
  function featherStops(g) {
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.45, 'rgba(0,0,0,.6)');
    g.addColorStop(0.78, 'rgba(0,0,0,.18)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
  }
  function featherPool(c, box) {
    if (!box) return;
    /* با destination-out فقط نوار لبه پاک (شفاف) می‌شود؛ بقیه‌ی تصویر دست‌نخورده می‌ماند */
    c.globalCompositeOperation = 'destination-out';
    var g;
    if (box[1] < EDGE_ZONE) {
      g = c.createLinearGradient(0, 0, 0, FEATHER_Y); featherStops(g);
      c.fillStyle = g; c.fillRect(0, 0, POOL_W, FEATHER_Y);
    }
    if (box[3] > 1 - EDGE_ZONE) {
      g = c.createLinearGradient(0, POOL_H, 0, POOL_H - FEATHER_Y); featherStops(g);
      c.fillStyle = g; c.fillRect(0, POOL_H - FEATHER_Y, POOL_W, FEATHER_Y);
    }
    if (box[0] < EDGE_ZONE) {
      g = c.createLinearGradient(0, 0, FEATHER_X, 0); featherStops(g);
      c.fillStyle = g; c.fillRect(0, 0, FEATHER_X, POOL_H);
    }
    if (box[2] > 1 - EDGE_ZONE) {
      g = c.createLinearGradient(POOL_W, 0, POOL_W - FEATHER_X, 0); featherStops(g);
      c.fillStyle = g; c.fillRect(POOL_W - FEATHER_X, 0, FEATHER_X, POOL_H);
    }
    c.globalCompositeOperation = 'source-over';
  }
  function copyToSlot(n) {
    var s = slotOf[n];
    if (s < 0 || slotFrame[s] !== n) return false;
    if (slotReady[s]) return true;
    var img = imgs[n];
    if (!img || !img.complete || !img.naturalWidth) return false;
    if (img.getAttribute('src') !== frameUrl(n)) return false;
    try {
      var c = poolCtx[s];
      c.globalCompositeOperation = 'source-over';
      c.globalAlpha = 1;
      c.clearRect(0, 0, POOL_W, POOL_H);
      c.drawImage(img, 0, 0, POOL_W, POOL_H);
      featherPool(c, DATA.boxes[n]);
      slotReady[s] = 1;
      return true;
    } catch (e) { return false; }
  }
  function ensureInPool(n) {
    var fset = frameSet;
    ensureDecoded(n).then(function () {
      if (frameSet !== fset) return;
      if (copyToSlot(n)) return;
      var tries = 0;
      (function again() {
        if (frameSet !== fset) return;
        var s = slotOf[n];
        if (s < 0 || slotFrame[s] !== n || slotReady[s]) return;
        if (copyToSlot(n)) return;
        if (++tries < 24) setTimeout(again, 120);
      })();
    });
  }
  function slotReadyFor(n) {
    var s = slotOf[n];
    return s >= 0 && slotFrame[s] === n && slotReady[s] === 1;
  }

  function fillWindow(center) {
    var lo = Math.max(0, Math.floor(center) - 6);
    var hi = Math.min(N - 1, Math.ceil(center) + 17);
    if (lo === lastLo && hi === lastHi) return;
    lastLo = lo; lastHi = hi;
    for (var n = lo; n <= hi; n++) {
      if (slotOf[n] >= 0) continue;
      var best = -1, bestStamp = Infinity;
      for (var s = 0; s < POOL_SIZE; s++) {
        var f = slotFrame[s];
        if (f >= lo && f <= hi) continue;
        if (slotLast[s] < bestStamp) { bestStamp = slotLast[s]; best = s; }
      }
      if (best < 0) break;
      var old = slotFrame[best];
      if (old >= 0) {
        slotOf[old] = -1;
        /* فریم دیکدشده‌ای که دیگر در پنجره نیست آزاد می‌شود تا حافظه‌ی مرورگر بالا نرود */
        if (imgState[old] === 2) releaseFrame(old);
      }
      slotFrame[best] = n; slotOf[n] = best; slotReady[best] = 0; slotLast[best] = ++stampCounter;
    }
  }

  /* دیکد فریم‌ها را کم‌کم و از نزدیک‌ترین فریم به مرکز شروع می‌کند؛
     در اسکرول سریع (پرش با نقطه‌ها یا نوار اسکرول) فریم‌های میانی بی‌دلیل دیکد نمی‌شوند */
  var DECODE_INFLIGHT = 8, decInFlight = 0;
  function pumpDecodes(center) {
    var cand = [];
    for (var s = 0; s < POOL_SIZE; s++) {
      var n = slotFrame[s];
      if (n < 0 || slotReady[s]) continue;
      if (decPromises[n]) continue;
      if (imgState[n] === 2) { copyToSlot(n); continue; }
      cand.push(n);
    }
    var room = DECODE_INFLIGHT - decInFlight;
    if (room <= 0 || !cand.length) return;
    cand.sort(function (a, b) { return Math.abs(a - center) - Math.abs(b - center); });
    for (var i = 0; i < cand.length && i < room; i++) ensureInPool(cand[i]);
  }

  function nearestReady(n) {
    for (var d = 1; d < N; d++) {
      if (n - d >= 0 && slotReadyFor(n - d)) return n - d;
      if (n + d < N && slotReadyFor(n + d)) return n + d;
    }
    return -1;
  }

  /* ---------- جای‌گذاری شیء روی صفحه ---------- */
  function placement(box, zone) {
    var bw = Math.max(1, (box[2] - box[0]) * FS_W);
    var bh = Math.max(1, (box[3] - box[1]) * FS_H);
    var s = Math.min(zone.w / bw, zone.h / bh);
    var cx = zone.x + zone.w / 2, cy = zone.y + zone.h / 2;
    var ox = (box[0] + box[2]) / 2 * FS_W, oy = (box[1] + box[3]) / 2 * FS_H;
    return { s: s, dx: cx - s * ox, dy: cy - s * oy };
  }
  function zoneBlend(p) {
    var M = C.scene.moments, n = M.length;
    if (p <= M[0].range[1]) return [0, 0, 0];
    for (var i = 0; i < n - 1; i++) {
      if (p <= M[i].range[1]) return [i, i, 0];
      if (p < M[i + 1].range[0]) return [i, i + 1, smooth((p - M[i].range[1]) / (M[i + 1].range[0] - M[i].range[1]))];
    }
    return [n - 1, n - 1, 0];
  }
  function targetTransform(f, p) {
    var a = Math.floor(f), w = f - a, b = Math.min(N - 1, a + 1);
    var ba = DATA.boxes[a], bb = DATA.boxes[b];
    var box = [ba[0] + (bb[0] - ba[0]) * w, ba[1] + (bb[1] - ba[1]) * w, ba[2] + (bb[2] - ba[2]) * w, ba[3] + (bb[3] - ba[3]) * w];
    var z = zoneBlend(p);
    var A = placement(box, zones[z[0]]);
    if (z[2] <= 0.0001) return A;
    var B = placement(box, zones[z[1]]);
    return { s: A.s + (B.s - A.s) * z[2], dx: A.dx + (B.dx - A.dx) * z[2], dy: A.dy + (B.dy - A.dy) * z[2] };
  }

  function drawFrame(n, tr) {
    var s = slotOf[n];
    if (s < 0 || slotFrame[s] !== n || !slotReady[s]) return false;
    var dw = FS_W * tr.s, dh = FS_H * tr.s;
    ctx.drawImage(poolCanvas[s], 0, 0, POOL_W, POOL_H, tr.dx, tr.dy, dw, dh);
    return true;
  }

  /* ---------- متن‌ها و کارت‌های صحنه ---------- */
  function updateSceneText(p) {
    var M = C.scene.moments;
    for (var i = 0; i < M.length; i++) {
      var r = M[i].range;
      var aIn = 1, aOut = 1;
      if (i > 0) aIn = clamp((p - (r[0] - 0.55)) / 0.49, 0, 1);
      if (i < M.length - 1) aOut = 1 - clamp((p - (r[1] + 0.06)) / 0.42, 0, 1);
      var alpha = Math.min(aIn, aOut);
      var el = textEls[i];
      var visible = alpha > 0.002;
      if (el._vis !== visible) {
        el.style.visibility = visible ? 'visible' : 'hidden';
        el.classList.toggle('active', alpha > 0.2);
        el.setAttribute('aria-hidden', visible ? 'false' : 'true');
        var links = $all('a, button', el);
        links.forEach(function (l) { if (visible) l.removeAttribute('tabindex'); else l.setAttribute('tabindex', '-1'); });
        el._vis = visible;
      }
      if (visible) {
        var ty = reduced() ? 0 : (1 - smooth(aIn)) * 64 - (1 - smooth(aOut)) * 64;
        el.style.opacity = alpha.toFixed(3);
        el.style.transform = 'translate3d(0,' + ty.toFixed(2) + 'px,0)';
      }
      var ce = cardEls[i];
      if (ce) {
        var cv = alpha > 0.002;
        if (ce._vis !== cv) {
          ce.style.visibility = cv ? 'visible' : 'hidden';
          ce.classList.toggle('active', alpha > 0.2);
          ce.style.pointerEvents = alpha > 0.2 ? 'auto' : 'none';
          ce._vis = cv;
        }
        if (cv) ce.style.opacity = alpha.toFixed(3);
      }
    }
    /* نقطه‌ی فعال */
    var act = 0, best = Infinity;
    for (var k = 0; k < M.length; k++) {
      var rr = M[k].range;
      var d = p < rr[0] ? rr[0] - p : p > rr[1] ? p - rr[1] : 0;
      if (d < best - 1e-6) { best = d; act = k; }
    }
    if (act !== activeMoment) {
      activeMoment = act;
      dotsEls.forEach(function (b, idx) {
        if (idx === act) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    var hideHint = p > 0.03;
    if (hideHint !== hintHidden) {
      hintHidden = hideHint;
      $('#scrollHint').classList.toggle('hide', hideHint);
    }
  }

  /* ---------- حلقه‌ی رندر ---------- */
  var lastT = 0;
  function tick(now) {
    if (!lastT) lastT = now;
    var dt = clamp(now - lastT, 0, 50);
    lastT = now;

    var rect = scene.getBoundingClientRect();
    var rawP = clamp(-rect.top / maxScroll, 0, 1) * MAXP;
    var rawF = frameAt(rawP);
    if (filterF1 === null) { filterF1 = rawF; filterF2 = rawF; filterP1 = rawP; filterP2 = rawP; }
    else {
      var k = 1 - Math.exp(-dt / 95);
      filterF1 += (rawF - filterF1) * k;
      filterF2 += (filterF1 - filterF2) * k;
      filterP1 += (rawP - filterP1) * k;
      filterP2 += (filterP1 - filterP2) * k;
      if (Math.abs(rawF - filterF2) < 0.0004 && Math.abs(filterF1 - filterF2) < 0.0004) { filterF1 = rawF; filterF2 = rawF; }
    }

    /* هدر */
    var header = headerEl || (headerEl = $('#header'));
    var solid = rect.bottom <= 73;
    if (header._solid !== solid) { header._solid = solid; header.classList.toggle('solid', solid); }

    var inView = rect.bottom > 0 && rect.top < window.innerHeight;
    if (zonesDirty) computeZones();
    updateSceneText(filterP2);

    if (inView && started && zones) {
      fillWindow(filterF2);
      pumpDecodes(filterF2);
      var f2 = filterF2;
      var a = Math.floor(f2), w = f2 - a, b = Math.min(N - 1, a + 1);
      var move = Math.abs(filterF1 - filterF2);
      var settled = clamp(1 - move / 0.045, 0, 1);
      var wTarget = w < 0.5 ? 0 : 1;
      var we = w * (1 - settled) + wTarget * settled;
      var na = slotReadyFor(a) ? a : nearestReady(a);
      if (na >= 0) {
        var nb = slotReadyFor(b) ? b : na;
        if (nb !== na && we > 0.02 && we < 0.98) {
          var tgt = targetTransform(f2, filterP2);
          if (!cur) cur = { s: tgt.s, dx: tgt.dx, dy: tgt.dy };
          else {
            var ks = 1 - Math.exp(-dt / 45);
            cur.s += (tgt.s - cur.s) * ks; cur.dx += (tgt.dx - cur.dx) * ks; cur.dy += (tgt.dy - cur.dy) * ks;
          }
          ctx.setTransform(bmpScale, 0, 0, bmpScale, 0, 0);
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#c8c2c0';
          ctx.fillRect(0, 0, vw, vh);
          drawFrame(na, cur);
          ctx.globalAlpha = clamp(we, 0, 1);
          drawFrame(nb, cur);
          ctx.globalAlpha = 1;
        } else {
          var single = we >= 0.98 ? nb : na;
          var boxF = Math.abs(single - f2) > 1.5 ? single : f2;
          var tgt2 = targetTransform(boxF, filterP2);
          if (!cur) cur = { s: tgt2.s, dx: tgt2.dx, dy: tgt2.dy };
          else {
            var k2 = 1 - Math.exp(-dt / 45);
            cur.s += (tgt2.s - cur.s) * k2; cur.dx += (tgt2.dx - cur.dx) * k2; cur.dy += (tgt2.dy - cur.dy) * k2;
          }
          ctx.setTransform(bmpScale, 0, 0, bmpScale, 0, 0);
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#c8c2c0';
          ctx.fillRect(0, 0, vw, vh);
          drawFrame(single, cur);
        }
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------- صفحه‌ی بارگذاری ---------- */
  function startIntro() {
    /* فقط فریم آغازین را آماده کن؛ بارگذاری ۹۱ تصویر در شروع حذف شد. */
    var bar = $('#loaderBar');
    var finished = false;
    var timer = setTimeout(finish, 1800);
    ensureDecoded(0).then(function () {
      bar.style.transform = 'scaleX(1)';
      finish();
    });
    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      started = true;
      lastLo = -1; lastHi = -1;
      document.body.classList.add('loaded');
      var l = $('#loader'); if (l) l.setAttribute('aria-hidden', 'true');
      setTimeout(warmFrames, 0);
    }

    /* همه‌ی فریم‌ها را در پس‌زمینه (با چند درخواست همزمان) در کش مرورگر می‌گذارد،
       تا هنگام اسکرول منتظر شبکه نمانیم و انیمیشن مثل ویدیو نرم پیش برود */
    function warmFrames() {
      var next = 0, active = 0, LIMIT = 4;
      function pump() {
        while (active < LIMIT && next < N) {
          var n = next++;
          active++;
          fetch(frameUrl(n), { cache: 'force-cache' })
            .then(function (r) { return r.arrayBuffer(); })
            .catch(function () { })
            .then(function () { active--; pump(); });
        }
      }
      pump();
    }
  }

  /* ======================================================================
     راه‌اندازی
     ====================================================================== */
  function init() {
    buildHeader();
    buildSceneDom();
    buildProducts();
    buildFinder();
    buildWhy();
    buildBrew();
    buildPlan();
    buildStory();
    buildFaq();
    buildFooter();

    loadCart();
    renderCart();
    bindCart();
    bindMenu();
    bindScrollLinks();
    bindFaq();

    /* رویدادهای بخش‌ها (واگذاری رویداد) */
    document.addEventListener('click', function (e) {
      var add = e.target.closest('[data-add-coffee]');
      if (add) {
        var g = add.getAttribute('data-grind');
        addCoffee(add.getAttribute('data-add-coffee'), g || currentGrind());
        return;
      }
      if (e.target.closest('[data-add-plan]')) { addPlan(); return; }
      var fq1 = e.target.closest('[data-fq1]');
      if (fq1) { finderState.q1 = fq1.getAttribute('data-fq1'); updateFinder(); return; }
      var fq2 = e.target.closest('[data-fq2]');
      if (fq2) { finderState.q2 = +fq2.getAttribute('data-fq2'); updateFinder(); return; }
      var mb = e.target.closest('[data-method]');
      if (mb) { brewState.method = mb.getAttribute('data-method'); updateBrew(); return; }
      if (e.target.closest('#cupsMinus')) { brewState.cups = clamp(brewState.cups - 1, C.brew.minCups, C.brew.maxCups); updateBrew(); return; }
      if (e.target.closest('#cupsPlus')) { brewState.cups = clamp(brewState.cups + 1, C.brew.minCups, C.brew.maxCups); updateBrew(); return; }
    });

    bindReveal();
    initScene();
    buildFrameCurve();
    startIntro();
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
