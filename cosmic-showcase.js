/* NANFENG CITY · COSMIC ARCHIVE interaction layer */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var body = document.body;
  body.classList.add('nf-cosmic');

  // Reading progress + ambient coordinates
  var progress = document.createElement('div');
  progress.className = 'nf-reading-progress';
  progress.innerHTML = '<span></span>';
  document.body.appendChild(progress);
  var progressBar = progress.firstElementChild;
  var ticking = false;
  function updateProgress() {
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    progressBar.style.transform = 'scaleX(' + Math.min(1, Math.max(0, window.scrollY / max)) + ')';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  updateProgress();

  // Hero scene ornaments; existing city/star canvas remains the primary background effect.
  var hero = document.querySelector('#home .hero');
  if (hero) {
    var scene = document.createElement('div');
    scene.className = 'nf-hero-cosmos';
    scene.setAttribute('aria-hidden', 'true');
    scene.innerHTML = '<div class="nf-orbit nf-orbit-a"></div><div class="nf-orbit nf-orbit-b"></div><div class="nf-orbit nf-orbit-c"></div><div class="nf-planet"></div><div class="nf-hero-coordinate">35° N · 118° E<br><span>NANFENG / EARTH-01</span></div><div class="nf-hero-scan"></div>';
    hero.insertBefore(scene, hero.firstChild);
    hero.insertAdjacentHTML('beforeend', '<div class="nf-hero-bottomline" aria-hidden="true"><span>EST. THE CITY OF TOMORROW</span><span>SCROLL TO EXPLORE　⌄</span></div>');
  }

  // Scroll reveals. Elements remain visible if IntersectionObserver is unavailable.
  var revealSelector = '.simulation-entry, .anniv-heading, .anniv-timeline, .anniv-showcase, .anniv-video-card, .anniv-event, .anniv-closing, .module, .split, #galGrid .item, #modGrid .item, #teamGrid .item';
  var observer = null;
  function attachReveal(root) {
    if (!root || !root.querySelectorAll) return;
    var nodes = [];
    if (root.matches && root.matches(revealSelector)) nodes.push(root);
    Array.prototype.forEach.call(root.querySelectorAll(revealSelector), function (el) { nodes.push(el); });
    nodes.forEach(function (el, i) {
      if (el.classList.contains('nf-reveal')) return;
      el.classList.add('nf-reveal');
      el.style.setProperty('--nf-delay', (Math.min(i, 5) * 65) + 'ms');
      if (!observer) el.classList.add('nf-visible');
      else observer.observe(el);
    });
  }
  if (!reduce && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('nf-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  attachReveal(document);
  if ('MutationObserver' in window) {
    var mutations = new MutationObserver(function (records) {
      records.forEach(function (record) {
        Array.prototype.forEach.call(record.addedNodes, function (node) {
          if (node.nodeType === 1) attachReveal(node);
        });
      });
    });
    mutations.observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
  }

  // Spotlight follows the pointer on gallery and people cards, without changing layout.
  if (window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.addEventListener('pointermove', function (event) {
      var card = event.target.closest && event.target.closest('.item, .simulation-entry, .anniv-event, .anniv-video-card');
      if (!card) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--nf-x', (event.clientX - rect.left) + 'px');
      card.style.setProperty('--nf-y', (event.clientY - rect.top) + 'px');
    }, { passive: true });
  }

  // Current section indicator for the horizontal navigation.
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('nav.menu a[href^="#"]'));
  var sections = navLinks.map(function (link) {
    var id = link.getAttribute('href').slice(1);
    return document.getElementById(id);
  }).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        navLinks.forEach(function (link) {
          var active = link.getAttribute('href') === '#' + id;
          link.classList.toggle('nf-current', active);
          if (active && link.scrollIntoView && window.innerWidth < 760) link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
      });
    }, { rootMargin: '-22% 0px -66% 0px', threshold: 0 });
    sections.forEach(function (section) { activeObserver.observe(section); });
  }

  // Gentle image depth on desktop; disabled for touch and reduced-motion users.
  if (!reduce && window.matchMedia && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.addEventListener('pointerover', function (event) {
      var image = event.target.closest && event.target.closest('.img-wrap img, .anniv-showcase-image img');
      if (image) image.classList.add('nf-image-active');
    });
    document.addEventListener('pointerout', function (event) {
      var image = event.target.closest && event.target.closest('.img-wrap img, .anniv-showcase-image img');
      if (image && !image.parentElement.contains(event.relatedTarget)) image.classList.remove('nf-image-active');
    });
  }
})();
