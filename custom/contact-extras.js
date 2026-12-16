/* Contact: copy the email, Madrid's current time, and the toy figure's outfits. */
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

  const figure = document.querySelector('[data-lego]');
  if (!figure) return;
  const body = figure.querySelector('.lego-body'), hand = figure.querySelector('.lego-hand');
  const folder = body.getAttribute('src').replace(/[^/]+$/, '');
  const outfits = ['vest', 'fleece', 'cap', 'headset', 'astronaut'];
  const src = (name) => folder + name + '.webp';
  const load = (name) => { const image = new Image(); image.src = src(name); return image.decode().catch(() => {}); };
  const handFor = (name) => (name === 'astronaut' ? 'glove' : 'hand');
  let index = 0;
  const preload = () => ['glove', ...outfits].forEach(load);
  figure.addEventListener('pointerenter', preload, { once: true });
  figure.addEventListener('focus', preload, { once: true });
  figure.addEventListener('click', async () => {
    index = (index + 1) % outfits.length;
    const name = outfits[index];
    await Promise.all([load(name), load(handFor(name))]);
    if (outfits[index] !== name) return; // a newer click won
    body.src = src(name);
    hand.src = src(handFor(name));
  });
})();
