/* ==========================================================================
   Hotel Hassan International — site scripts (vanilla, no dependencies)
   ========================================================================== */
(function () {
  'use strict';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var HOTEL = {
    phone: '+880 1711-000000',
    phoneHref: 'tel:+8801711000000',
    email: 'info@hotelhassanintl.com'
  };

  /* ----------------------------------------------------------------------
     Sticky header
     ---------------------------------------------------------------------- */
  var header = $('.header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
      var top = $('.fab__top');
      if (top) top.classList.toggle('is-show', window.scrollY > 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ----------------------------------------------------------------------
     Latest allowed date (today) for date inputs
     ---------------------------------------------------------------------- */
  var todayISO = new Date().toISOString().slice(0, 10);
  var tomorrowISO = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  $$('input[type="date"]').forEach(function (el) {
    if (el.dataset.past === 'allow') return;
    el.min = el.classList.contains('js-checkout') ? tomorrowISO : todayISO;
    if (!el.value && el.dataset.default !== 'none') {
      el.value = el.classList.contains('js-checkout') ? tomorrowISO : todayISO;
    }
  });

  /* ----------------------------------------------------------------------
     Mobile drawer
     ---------------------------------------------------------------------- */
  var burger  = $('.burger');
  var drawer  = $('.drawer');
  var overlay = $('.overlay');
  var lock    = function (on) { document.body.classList.toggle('is-locked', on); };

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove('is-open');
    if (overlay) overlay.classList.remove('is-open');
    if (burger) { burger.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
    lock(false);
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var open = !drawer.classList.contains('is-open');
      drawer.classList.toggle('is-open', open);
      if (overlay) overlay.classList.toggle('is-open', open);
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      lock(open);
    });
    var dc = $('.drawer__close');
    if (dc) dc.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);
    $$('.drawer__nav a').forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  }

  /* ----------------------------------------------------------------------
     "Not available in demo" modal
     ---------------------------------------------------------------------- */
  var modal = $('#demoModal');
  var lastFocus = null;

  var HINTS = {
    booking:  ['Secure booking', 'Instant confirmation', 'Best rate guarantee'],
    payment:  ['bKash & Nagad', 'Visa / Mastercard', 'Pay at desk'],
    account:  ['Saved guests', 'Booking history', 'Faster checkout'],
    review:   ['Verified guests', 'Photo reviews', 'Helpful votes'],
    contact:  ['Reception 24/7', 'Reply within 1 hour', 'Corporate desk'],
    event:    ['Banquet enquiry', 'Custom menus', 'Site visit'],
    newsletter: ['Monthly deals', 'Seasonal offers', 'No spam']
  };

  function openDemo(kind) {
    if (!modal) return;
    lastFocus = document.activeElement;
    var key = (kind || 'feature').toLowerCase();
    var titleEl = $('.js-demo-title', modal);
    var textEl  = $('.js-demo-text', modal);
    var chips   = $('.js-demo-chips', modal);

    var copy = {
      booking: ['Reservation engine is not live', 'Online booking needs the hotel’s live inventory and payment gateway, which are not connected in this demo. Call the front desk to hold a room right away.'],
      payment: ['Payments are disabled in demo', 'The secure payment gateway is not connected in this preview, so no card, bKash or Nagad transaction can be completed here.'],
      account: ['Guest login is not live', 'Member accounts need a customer database that is not connected in this demo. Guests can still book directly by phone or email.'],
      review:  ['Reviews are read-only here', 'Writing a review needs a guest-verification system, so submitting is disabled in this demo.'],
      contact: ['Message form is a preview', 'The contact form needs a mail or CRM service to send messages. In this demo it will not deliver — please call or email us instead.'],
      event:   ['Enquiry form is a preview', 'Event and banquet enquiries need the booking team’s inbox connected. Please call our events desk for a same-day response.'],
      newsletter: ['Newsletter is not connected', 'Email marketing is not configured in this demo, so the address was not saved.']
    }[key] || ['Not available in demo', 'This feature needs the hotel’s live backend, which is not connected in this preview. Everything you can see is fully browsable.'];

    if (titleEl) titleEl.innerHTML = copy[0].replace(/demo/i, '<em>demo</em>');
    if (textEl)  textEl.textContent = copy[1];
    if (chips) {
      chips.innerHTML = (HINTS[key] || HINTS.booking).map(function (t) {
        return '<span>' + t + '</span>';
      }).join('');
    }
    modal.classList.add('is-open');
    lock(true);
    var btn = $('.modal__close', modal);
    if (btn) btn.focus();
  }

  function closeDemo() {
    if (!modal) return;
    modal.classList.remove('is-open');
    lock(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (modal) {
    $$('[data-demo]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        // honour real links (tel:, mailto:, internal pages)
        var href = el.getAttribute('href');
        if (href && href.charAt(0) !== '#' && href.indexOf('demo:') !== 0) return;
        e.preventDefault();
        openDemo(el.dataset.demo);
      });
    });
    $$('.modal__close, [data-close-demo]', modal).forEach(function (b) {
      b.addEventListener('click', closeDemo);
    });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeDemo(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeDemo();
    });
  }

  /* ----------------------------------------------------------------------
     Toast
     ---------------------------------------------------------------------- */
  var toast = $('#toast');
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    var t = $('.js-toast-text', toast);
    if (t) t.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 3600);
  }
  window.hhiToast = showToast;

  /* ----------------------------------------------------------------------
     Forms (demo-safe): show the "not available" modal
     ---------------------------------------------------------------------- */
  $$('form[data-demo-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      openDemo(form.dataset.demoForm || 'contact');
    });
  });

  /* ----------------------------------------------------------------------
     Hero slider
     ---------------------------------------------------------------------- */
  var hero = $('.hero');
  if (hero) {
    var slides = $$('.hero__slide', hero);
    var dots   = $$('.hero__dot', hero);
    var count  = $('.js-hero-current', hero);
    var idx = 0, timer = null;
    var DURATION = 6500;

    function go(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === idx); });
      if (count) count.textContent = String(idx + 1).padStart(2, '0');
    }
    function next() { go(idx + 1); }
    function play() { stop(); timer = setInterval(next, DURATION); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    dots.forEach(function (d, i) {
      d.addEventListener('click', function () { go(i); play(); });
    });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', play);

    // keyboard + swipe
    hero.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { next(); play(); }
      if (e.key === 'ArrowLeft')  { go(idx - 1); play(); }
    });
    var sx = null;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) { dx < 0 ? next() : go(idx - 1); play(); }
      sx = null;
    }, { passive: true });

    go(0); play();
  }

  /* ----------------------------------------------------------------------
     Scroll reveal
     ---------------------------------------------------------------------- */
  var revealEls = $$('.reveal');
  if (revealEls.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.forEach(function (el) { io.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ----------------------------------------------------------------------
     Animated counters
     ---------------------------------------------------------------------- */
  var counters = $$('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, target = parseFloat(el.dataset.count), dur = 1500, t0 = null;
        var suf = el.dataset.suffix || '';
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + suf;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        cio.unobserve(el);
      });
    }, { threshold: 0.4 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ----------------------------------------------------------------------
     Lightbox (gallery)
     ---------------------------------------------------------------------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = $('.lightbox__img', lb);
    var lbCap = $('.lightbox__caption', lb);
    var items = $$('[data-lightbox]');
    var cur = 0;

    function render(i) {
      cur = (i + items.length) % items.length;
      var el = items[cur];
      var src = el.dataset.lightbox || (el.querySelector('img') || {}).src;
      lbImg.src = src;
      lbImg.alt = el.dataset.caption || '';
      lbCap.textContent = (el.dataset.caption || '') + '  ·  ' + (cur + 1) + ' / ' + items.length;
    }
    function openLB(i) { render(i); lb.classList.add('is-open'); lock(true); }
    function closeLB() { lb.classList.remove('is-open'); lock(false); }

    items.forEach(function (el, i) {
      el.addEventListener('click', function () { openLB(i); });
    });
    $('.lightbox__close', lb).addEventListener('click', closeLB);
    $('.lightbox__nav--prev', lb).addEventListener('click', function () { render(cur - 1); });
    $('.lightbox__nav--next', lb).addEventListener('click', function () { render(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLB(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLB();
      if (e.key === 'ArrowRight') render(cur + 1);
      if (e.key === 'ArrowLeft')  render(cur - 1);
    });
  }

  /* ----------------------------------------------------------------------
     Menu tabs (dining page)
     ---------------------------------------------------------------------- */
  var tabs = $$('.menu-tab');
  if (tabs.length) {
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.toggle('is-active', t === tab); });
        $$('.menu-panel').forEach(function (p) {
          p.classList.toggle('is-active', p.id === tab.dataset.tab);
        });
      });
    });
  }

  /* ----------------------------------------------------------------------
     FAQ accordion
     ---------------------------------------------------------------------- */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.closest('.faq-item');
      var open = item.classList.toggle('is-open');
      q.setAttribute('aria-expanded', String(open));
    });
  });

  /* ----------------------------------------------------------------------
     Booking summary feedback
     ---------------------------------------------------------------------- */
  $$('.js-book-now').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var scope = btn.closest('form, .booking__card, .booking-box') || document;
      var ci = $('.js-checkin', scope), co = $('.js-checkout', scope);
      if (ci && co && ci.value && co.value && co.value <= ci.value) {
        showToast('Check-out must be after check-in.');
        return;
      }
      openDemo('booking');
    });
  });

  /* ----------------------------------------------------------------------
     Desktop preview notice (small screens)
     ---------------------------------------------------------------------- */
  var mobileNote = $('#mobileNote');
  if (mobileNote) {
    var mq = window.matchMedia('(max-width: 760px)');

    var hideNote = function () {
      mobileNote.classList.add('is-leaving');
      mobileNote.classList.remove('is-visible');
      mobileNote.setAttribute('aria-hidden', 'true');
      lock(false);
      setTimeout(function () { mobileNote.classList.remove('is-show', 'is-leaving'); }, 500);
    };

    var showNote = function () {
      mobileNote.classList.add('is-show');
      mobileNote.removeAttribute('aria-hidden');
      lock(true);
      // next frame, so the entrance transition actually runs
      requestAnimationFrame(function () { mobileNote.classList.add('is-visible'); });
    };

    if (mq.matches) showNote();

    // widen past the breakpoint (e.g. rotation) and the notice steps aside
    mq.addEventListener ? mq.addEventListener('change', function (e) {
      if (!e.matches) hideNote();
    }) : mq.addListener(function (e) { if (!e.matches) hideNote(); });
  }

  /* ----------------------------------------------------------------------
     Scroll-to-top
     ---------------------------------------------------------------------- */
  var topBtn = $('.fab__top');
  if (topBtn) {
    topBtn.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ----------------------------------------------------------------------
     Footer year
     ---------------------------------------------------------------------- */
  $$('.js-year').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
