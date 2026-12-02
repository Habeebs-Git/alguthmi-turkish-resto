(function () {
  var S = window.SITE || {};
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var mapsDir = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(S.mapsQuery || '');
  var mapsSearch = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(S.mapsQuery || '');

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpUrl(u) {
    return /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
  }

  /* ---------- bind business info ---------- */
  function bind() {
    $$('[data-tel]').forEach(function (a) { a.href = 'tel:' + (S.phoneTel || ''); });
    $$('[data-phone]').forEach(function (e) { e.textContent = S.phoneDisplay || ''; });
    $$('[data-directions]').forEach(function (a) { a.href = mapsDir; a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    $$('[data-maps]').forEach(function (a) { a.href = mapsSearch; a.target = '_blank'; a.rel = 'noopener noreferrer'; });
    $$('[data-address]').forEach(function (e) { e.innerHTML = (S.address || []).map(esc).join('<br>'); });
    if (S.google) {
      $$('[data-rating]').forEach(function (e) { e.textContent = S.google.rating.toFixed(1); });
      $$('[data-reviews]').forEach(function (e) { e.textContent = S.google.reviews; });
      $$('[data-stars]').forEach(function (e) {
        var pct = (S.google.rating / 5) * 100;
        e.style.setProperty('--pct', pct + '%');
      });
    }
    $$('[data-price-range]').forEach(function (e) { e.textContent = S.priceRange || ''; });
    $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

    var h = $('[data-hours]');
    if (h) {
      h.innerHTML = (S.hours || []).map(function (r) {
        return '<div class="flex justify-between gap-6 py-3 border-b border-[rgba(181,139,82,.25)]"><dt class="lbl">' + esc(r.label) + '</dt><dd class="text-right">' + esc(r.value) + '</dd></div>';
      }).join('');
    }

    var waNum = String(S.whatsappNumber || '').replace(/\D/g, '');
    var waMsg = S.whatsappMessage || 'Hello AlGuthmi Turkish Resto! I visited your website and would like to know more about your menu and place an order.';
    var waHref = waNum ? ('https://wa.me/' + waNum + '?text=' + encodeURIComponent(waMsg)) : '';
    if (S.whatsappEnabled && waHref) {
      $$('[data-whatsapp]').forEach(function (a) {
        a.href = waHref;
        a.hidden = false;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      });
    }

    var map = $('#map');
    if (map && S.mapsQuery) {
      map.src = 'https://www.google.com/maps?q=' + encodeURIComponent(S.mapsQuery) + '&output=embed';
    }

    var soc = $('[data-social]');
    if (soc) {
      var links = Object.keys(S.social || []).filter(function (k) { return !!safeHttpUrl(S.social[k]); });
      soc.innerHTML = links.map(function (k) {
        return '<a class="flink" target="_blank" rel="noopener noreferrer" href="' + esc(safeHttpUrl(S.social[k])) + '">' + esc(k) + '</a>';
      }).join('');
      if (!links.length) soc.remove();
    }
  }

  /* ---------- menu ---------- */
  function renderMenu() {
    var tabs = $('#menu-tabs'), list = $('#menu-list');
    if (!tabs || !list || !S.menu) return;
    var cats = ['All'].concat(S.menu.map(function (c) { return c.category; }));
    tabs.innerHTML = cats.map(function (c, i) {
      return '<button type="button" role="tab" aria-controls="menu-list" class="tab' + (i === 0 ? ' is-on' : '') + '" aria-selected="' + (i === 0) + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    list.setAttribute('role', 'tabpanel');

    function draw(cat, fromClick) {
      var groups = S.menu.filter(function (g) { return cat === 'All' || g.category === cat; });
      list.innerHTML = groups.map(function (g) {
        return '<div class="mgroup"><h3 class="mcat"><span>' + esc(g.category) + '</span></h3><ul>' +
          g.items.map(function (it) {
            return '<li class="mitem"><div class="mrow"><span class="mname">' + esc(it.name) + '</span><span class="mdots" aria-hidden="true"></span><span class="mprice">₹' + esc(it.price) + '</span></div>' +
              (it.desc ? '<p class="mdesc">' + esc(it.desc) + '</p>' : '') + '</li>';
          }).join('') + '</ul></div>';
      }).join('');
      if (window.gsap && !reduce) {
        gsap.fromTo($$('.mitem', list), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .035, ease: 'power2.out' });
      }
      if (fromClick && window.ScrollTrigger) {
        requestAnimationFrame(function () { ScrollTrigger.refresh(); });
      }
    }

    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.tab');
      if (!b) return;
      $$('.tab', tabs).forEach(function (t) { t.classList.remove('is-on'); t.setAttribute('aria-selected', 'false'); });
      b.classList.add('is-on');
      b.setAttribute('aria-selected', 'true');
      draw(b.dataset.cat, true);
    });
    draw('All', false);
  }

  /* ---------- smooth scroll & mobile nav ---------- */
  var lenis = null;
  var closeMenu = function () {};

  function smooth() {
    if (!reduce && window.Lenis) {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
      function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
      requestAnimationFrame(raf);
    }
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (!id || id.length < 2) return;
        var t = $(id);
        if (!t) return;
        e.preventDefault();
        closeMenu(false);
        if (lenis) {
          lenis.start();
          lenis.scrollTo(t, { offset: -70, force: true });
        } else {
          t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    });
  }

  function nav() {
    var n = $('#nav'), burger = $('#burger'), mm = $('#mmenu');
    if (!n || !burger || !mm) return;
    mm.inert = true;
    var onScroll = function () { n.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function setOpen(open, restoreFocus) {
      document.body.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mm.setAttribute('aria-hidden', String(!open));
      mm.inert = !open;
      if (lenis) {
        if (open) lenis.stop();
        else lenis.start();
      }
      if (open) {
        var first = $('a', mm);
        if (first) setTimeout(function () {
          if (document.body.classList.contains('menu-open')) first.focus({ preventScroll: true });
        }, 80);
      } else if (restoreFocus) {
        burger.focus({ preventScroll: true });
      }
    }

    closeMenu = function (restoreFocus) {
      if (!document.body.classList.contains('menu-open')) return;
      setOpen(false, restoreFocus);
    };

    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !document.body.classList.contains('menu-open');
      setOpen(open, !open);
    });

    mm.addEventListener('click', function (e) {
      if (!document.body.classList.contains('menu-open')) return;
      if (!e.target.closest('nav a, [data-phone]')) closeMenu(true);
    });

    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('menu-open')) return;
      if (!n.contains(e.target) && !mm.contains(e.target)) closeMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (!document.body.classList.contains('menu-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key === 'Tab') {
        var focusables = [burger].concat($$('a', mm));
        var idx = focusables.indexOf(document.activeElement);
        if (e.shiftKey && (idx <= 0)) {
          e.preventDefault();
          focusables[focusables.length - 1].focus();
        } else if (!e.shiftKey && idx === focusables.length - 1) {
          e.preventDefault();
          focusables[0].focus();
        }
      }
    });

    var mq = window.matchMedia('(min-width: 1024px)');
    var onMq = function (ev) { if (ev.matches) closeMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------- lightbox ---------- */
  function lightbox() {
    var lb = $('#lightbox'), img = $('#lb-img'), cap = $('#lb-cap');
    var items = $$('[data-lb]'), idx = 0, lastTrigger = null;
    if (!lb || !img || !items.length) return;

    function show(i) {
      idx = (i + items.length) % items.length;
      var el = items[idx];
      var primary = el.dataset.lb || '';
      var fallback = el.dataset.lbFallback || '';
      img.onerror = function () {
        if (fallback && img.getAttribute('src') !== fallback) {
          img.onerror = null;
          img.src = fallback;
        }
      };
      img.src = primary;
      img.alt = el.dataset.cap || '';
      if (cap) cap.textContent = el.dataset.cap || '';
    }

    items.forEach(function (el, i) {
      el.addEventListener('click', function () {
        lastTrigger = el;
        show(i);
        lb.classList.add('open');
        lb.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lb-open');
        if (lenis) lenis.stop();
        var closeBtn = $('#lb-close');
        if (closeBtn) closeBtn.focus();
      });
    });

    function close() {
      if (!lb.classList.contains('open')) return;
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lb-open');
      if (lenis) lenis.start();
      if (lastTrigger) lastTrigger.focus();
    }

    $('#lb-close').addEventListener('click', close);
    $('#lb-prev').addEventListener('click', function () { show(idx - 1); });
    $('#lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  /* ---------- scroll animations ---------- */
  function animate() {
    document.documentElement.classList.add('js-ready');
    if (reduce || !window.gsap || !window.ScrollTrigger) {
      $$('.rv').forEach(function (e) { e.style.opacity = 1; e.style.transform = 'none'; });
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    $$('.rv').forEach(function (el) {
      gsap.fromTo(el, { y: 40, opacity: 0 }, {
        y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', delay: (+el.dataset.d || 0),
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });
    $$('.clip').forEach(function (el) {
      gsap.fromTo(el, { clipPath: 'inset(18% 10% 18% 10%)' }, {
        clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', end: 'top 35%', scrub: true }
      });
    });
    $$('[data-par]').forEach(function (el) {
      gsap.fromTo(el, { yPercent: -(+el.dataset.par) }, {
        yPercent: +el.dataset.par, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    gsap.to('.hero-img', {
      scale: 1.12, yPercent: 8, ease: 'none', overwrite: 'auto',
      scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true }
    });
    gsap.to('.hero-copy', {
      yPercent: -25, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: '#home', start: 'center center', end: 'bottom top', scrub: true }
    });
  }

  function heroIntro() {
    document.body.classList.add('wa-ready');
    if (reduce || !window.gsap) return;
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hero-img', { scale: 1.25, filter: 'brightness(.3)' }, { scale: 1.04, filter: 'brightness(1)', duration: 2.2, ease: 'power2.out', overwrite: 'auto' })
      .fromTo('.hero-k', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .9 }, .3)
      .fromTo('.hero-h .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.2, stagger: .12 }, .4)
      .fromTo('.hero-p', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 1 }, .9)
      .fromTo('.hero-cta > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .12 }, 1.1)
      .fromTo('#nav', { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: 1, clearProps: 'transform,opacity' }, .6);
  }

  /* ---------- preloader (never blocks) ---------- */
  function preloader(done) {
    var pl = $('#preloader');
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      document.body.classList.remove('loading');
      if (pl) {
        pl.classList.add('gone');
        setTimeout(function () { pl.remove(); }, 1200);
      }
      done();
    }
    if (!pl || reduce) {
      if (pl) pl.remove();
      document.body.classList.remove('loading');
      done();
      return;
    }
    setTimeout(finish, 4200);
    var minTime = new Promise(function (r) { setTimeout(r, 2400); });
    var loaded = new Promise(function (r) {
      if (document.readyState === 'complete') r();
      else window.addEventListener('load', r);
      setTimeout(r, 3600);
    });
    Promise.all([minTime, loaded]).then(finish);
  }

  function init() {
    try { bind(); } catch (e) { console.warn(e); }
    try { renderMenu(); } catch (e) { console.warn(e); }
    try { smooth(); } catch (e) { console.warn(e); }
    try { nav(); } catch (e) { console.warn(e); }
    try { lightbox(); } catch (e) { console.warn(e); }
    try { animate(); } catch (e) { $$('.rv').forEach(function (el) { el.style.opacity = 1; }); }
    preloader(function () { try { heroIntro(); } catch (e) { document.body.classList.add('wa-ready'); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
