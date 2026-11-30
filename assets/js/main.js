(function () {
  'use strict';

  /* --- Synced Video Caption Bar + Clickable Jump Steps --- */
  var fmtTime = function (sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  };

  document.querySelectorAll('[data-video-cues]').forEach(function (frame) {
    var video = frame.querySelector('video');
    var bar = frame.querySelector('.caption-bar');
    if (!video || !bar) return;

    var cues;
    try {
      cues = JSON.parse(frame.getAttribute('data-video-cues'));
    } catch (e) {
      return;
    }
    if (!cues || !cues.length) return;

    var timeEl = bar.querySelector('.caption-time');
    var textEl = bar.querySelector('.caption-text');
    var stepsWrap = bar.querySelector('.caption-steps');

    var stepBtns = cues.map(function (cue, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'caption-step' + (idx === 0 ? ' active' : '');
      btn.textContent = (idx + 1) + '. ' + fmtTime(cue.t);
      btn.title = cue.text;
      btn.addEventListener('click', function () {
        video.currentTime = cue.t + 0.05;
        if (video.paused) video.play().catch(function () {});
        renderCue(idx);
      });
      if (stepsWrap) stepsWrap.appendChild(btn);
      return btn;
    });

    var activeIdx = -1;
    var renderCue = function (idx) {
      if (idx === activeIdx) return;
      activeIdx = idx;
      var cue = cues[idx];
      if (timeEl) timeEl.textContent = fmtTime(cue.t);
      if (textEl) textEl.textContent = cue.text;
      stepBtns.forEach(function (b, i) {
        b.classList.toggle('active', i === idx);
      });
    };

    renderCue(0);

    video.addEventListener('timeupdate', function () {
      var t = video.currentTime;
      var idx = 0;
      for (var i = 0; i < cues.length; i++) {
        if (t >= cues[i].t) idx = i;
      }
      renderCue(idx);
    });
  });

  /* --- Autoplay Demo Videos When Scrolled Into View --- */
  var autoVideos = Array.prototype.slice.call(document.querySelectorAll('video[data-autoplay-in-view]'));
  if (autoVideos.length && 'IntersectionObserver' in window) {
    var vidObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var v = entry.target;
        if (entry.isIntersecting) {
          v.play().catch(function () {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.35 });

    autoVideos.forEach(function (v) { vidObserver.observe(v); });
  }

  /* --- Screenshot Lightbox for Video Interviews --- */
  var lightbox = document.getElementById('lightbox');
  if (!lightbox) return;

  var lbImg = lightbox.querySelector('img');
  var lbTitle = lightbox.querySelector('.lightbox-title');
  var lbClose = lightbox.querySelector('.lightbox-close');
  var lastTrigger = null;

  var openLightbox = function (src, alt, triggerEl) {
    lastTrigger = triggerEl || null;
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbTitle.textContent = alt || 'Preview';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  var closeLightbox = function () {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-lightbox]').forEach(function (el) {
    el.addEventListener('click', function () {
      var img = el.querySelector('img');
      if (img) openLightbox(img.getAttribute('src'), img.getAttribute('alt'), el);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var img = el.querySelector('img');
        if (img) openLightbox(img.getAttribute('src'), img.getAttribute('alt'), el);
      }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });
})();
