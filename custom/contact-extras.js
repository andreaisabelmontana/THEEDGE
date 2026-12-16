/* Contact: copy the email, Madrid's current time, and the waving toy pilot. */
(() => {
  'use strict';
  const copy = document.querySelector('[data-copy-email]');
  if (copy && navigator.clipboard) {
    let timer;
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copy.dataset.copyEmail); } catch (e) { return; }
      copy.classList.add('is-copied');
      clearTimeout(timer);
      timer = setTimeout(() => copy.classList.remove('is-copied'), 1800);
    });
  }

  const clock = document.querySelector('[data-madrid-time]');
  if (clock) {
    const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const tick = () => {
      const now = new Date();
      clock.textContent = format.format(now);
      setTimeout(tick, 60000 - now % 60000 + 50);
    };
    tick();
    clock.parentElement.hidden = false;
  }

  // The toy pilot's hand turns in its socket: 17 pictures side by side, moved one frame at a time.
  const hand = document.querySelector('[data-toy-hand]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (hand && hand.animate) {
    const frames = 17, steps = 252, swings = 3, waving = .45; // share of the loop spent waving
    const wave = hand.animate(Array.from({ length: steps }, (_, i) => {
      const t = Math.min(1, i / steps / waving);
      const ease = Math.min(1, t * 6, (1 - t) * 6);
      const frame = Math.round((frames - 1) / 2 * (1 - ease * Math.sin(t * swings * 2 * Math.PI)));
      return { transform: `translateX(${-100 * frame / frames}%)`, easing: 'step-end' };
    }), { duration: 4200, iterations: Infinity });
    const sync = () => (calm.matches ? wave.cancel() : wave.play());
    calm.addEventListener('change', sync);
    sync();
  }
})();
