(function () {
  'use strict';
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var labels = {
    en: { pause: 'Pause preview', play: 'Play preview', pauseLabel: 'Pause {project} preview', playLabel: 'Play {project} preview' },
    es: { pause: 'Pausar vista previa', play: 'Reproducir vista previa', pauseLabel: 'Pausar la vista previa de {project}', playLabel: 'Reproducir la vista previa de {project}' },
    de: { pause: 'Vorschau pausieren', play: 'Vorschau abspielen', pauseLabel: '{project}-Vorschau pausieren', playLabel: '{project}-Vorschau abspielen' }
  };
  var previews = Array.from(document.querySelectorAll('[data-project-preview]')).map(function (host) {
    var media = host.querySelector('.project-preview-media') || host;
    var video = media.querySelector('.project-preview-video');
    var button = host.querySelector('.project-preview-toggle');
    var projectName = host.getAttribute('data-preview-name') || 'Top Living';
    if (!video) return null;
    var visible = false, userPaused = false, loaded = false, failed = false;
    var pending = false, requestId = 0, retries = 0, retryTimer = 0;
    video.muted = true;
    video.defaultMuted = true;

    function shouldPlay() {
      return visible && !document.hidden && !host.closest('[hidden]') && !reducedMotion.matches && !userPaused && !failed;
    }
    function render() {
      if (!button) return;
      var copy = labels[document.documentElement.lang] || labels.en;
      button.hidden = !loaded || failed || reducedMotion.matches;
      button.textContent = userPaused ? copy.play : copy.pause;
      button.setAttribute('aria-label', (userPaused ? copy.playLabel : copy.pauseLabel).replace('{project}', projectName));
    }
    function pause() {
      requestId++;
      clearTimeout(retryTimer);
      pending = false;
      video.pause();
    }
    function prepareVideo() {
      if (loaded || failed || reducedMotion.matches) return;
      var src = video.getAttribute('data-preview-src');
      if (!src) return;
      video.preload = 'auto';
      video.src = src;
      loaded = true;
      video.load();
    }
    function sync() {
      if (!shouldPlay()) {
        pause();
        if (reducedMotion.matches) media.classList.remove('project-preview-has-frame');
        render();
        return;
      }
      prepareVideo();
      render();
      if (!video.paused || pending || (video.ended && video.hasAttribute('data-preview-once'))) return;
      var currentRequest = ++requestId;
      pending = true;
      var playback = video.play();
      if (playback && typeof playback.then === 'function') {
        playback.then(function () {
          if (currentRequest !== requestId) return;
          pending = false;
          if (!shouldPlay()) pause();
        }).catch(function (error) {
          if (currentRequest !== requestId) return;
          pending = false;
          if (error.name === 'NotSupportedError') {
            failed = true;
            media.classList.remove('project-preview-has-frame');
            render();
          } else if (error.name === 'NotAllowedError') {
            // The browser wants a first click or tap before it plays anything.
            document.addEventListener('pointerdown', sync, { once: true, passive: true });
          } else if (retries++ < 6) {
            // A busy browser can interrupt a start. Ask again instead of leaving a still picture.
            retryTimer = setTimeout(sync, 300);
          }
        });
      } else {
        pending = false;
      }
    }
    video.addEventListener('playing', function () {
      retries = 0;
      if (shouldPlay()) media.classList.add('project-preview-has-frame');
      else pause();
    });
    video.addEventListener('error', function () {
      failed = true;
      pause();
      media.classList.remove('project-preview-has-frame');
      render();
    });
    if (button) button.addEventListener('click', function () {
      userPaused = !userPaused;
      sync();
    });
    // Filtering sets hidden on the card; stop immediately even before an intersection callback.
    if ('MutationObserver' in window) {
      new MutationObserver(sync).observe(host, { attributes: true, attributeFilter: ['hidden'] });
    }
    if ('IntersectionObserver' in window) {
      // Load each clip about a screen before it is reached, so it moves as soon as it is seen.
      var warmup = new IntersectionObserver(function(entries) {
        if (!entries[entries.length - 1].isIntersecting || host.closest('[hidden]')) return;
        prepareVideo();
        if (loaded) warmup.disconnect();
      }, { rootMargin:'700px 0px' });
      warmup.observe(media);
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        sync();
      }).observe(media);
    } else {
      function checkVisibility() {
        var rect = media.getBoundingClientRect();
        visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight;
        sync();
      }
      window.addEventListener('scroll', checkVisibility, { passive: true });
      window.addEventListener('resize', checkVisibility);
      checkVisibility();
    }
    return { sync: sync, pause: pause, render: render };
  }).filter(Boolean);

  function syncAll() { previews.forEach(function (preview) { preview.sync(); }); }
  document.addEventListener('visibilitychange', syncAll);
  window.addEventListener('pageshow', syncAll);
  window.addEventListener('pagehide', function () { previews.forEach(function (preview) { preview.pause(); }); });
  document.addEventListener('edge:lang', function () { previews.forEach(function (preview) { preview.render(); }); });
  if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', syncAll);
  else reducedMotion.addListener(syncAll);
})();
