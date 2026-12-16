(() => {
  const section = document.getElementById('credentials');
  if (!section || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'am-credential-dialog';
  dialog.setAttribute('aria-labelledby', 'am-credential-dialog-title');
  dialog.innerHTML = '<div class="am-credential-dialog-sheet"><div class="am-credential-dialog-header"><h3 id="am-credential-dialog-title"></h3><form method="dialog"><button type="submit" class="am-credential-dialog-close" autofocus aria-label="Close">×</button></form></div><div class="am-credential-dialog-media"></div><div class="am-credential-dialog-meta"></div></div>';
  section.append(dialog);

  const dialogTitle = dialog.querySelector('h3');
  const dialogClose = dialog.querySelector('.am-credential-dialog-close');
  const media = dialog.querySelector('.am-credential-dialog-media');
  const details = dialog.querySelector('.am-credential-dialog-meta');
  const language = () => document.documentElement.lang.split('-')[0];
  const closeLabels = { en:'Close', es:'Cerrar', de:'Schließen' };
  let opener = null;
  let active = null;

  function renderDetails() {
    if (!active) return;
    const { preview, image, body, title } = active;
    dialogTitle.textContent = title.textContent;
    dialogClose.setAttribute('aria-label', closeLabels[language()] || closeLabels.en);
    const art = image.cloneNode();
    art.loading = 'eager';

    // In the full view, offer the original image/PDF when there is one.
    if (preview.getAttribute('href')?.startsWith('../')) {
      const full = document.createElement('a');
      full.href = preview.href;
      full.target = '_blank';
      full.rel = 'noopener noreferrer';
      full.setAttribute('data-taxi-ignore', '');
      full.append(art);
      media.replaceChildren(full);
    } else {
      media.replaceChildren(art);
    }
    const meta = [...body.children].map((node) => node.cloneNode(true));
    for (const node of meta) node.querySelector('h4')?.remove();
    details.replaceChildren(...meta);
  }

  for (const card of section.querySelectorAll('.am-credential-list > .am-credential-card')) {
    const preview = card.querySelector('.am-credential-preview');
    const image = preview?.querySelector('img');
    const body = card.querySelector('.am-credential-card-body');
    const title = body?.querySelector('h4');
    if (!image || !title) continue;

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'am-credential-tile';
    trigger.setAttribute('aria-haspopup', 'dialog');
    const thumb = image.cloneNode();
    thumb.alt = '';
    thumb.removeAttribute('data-leadership-alt');
    const label = document.createElement('span');
    label.textContent = title.textContent;
    trigger.append(thumb, label);
    trigger.addEventListener('click', () => {
      opener = trigger;
      active = { preview, image, body, title };
      renderDetails();
      dialog.showModal();
    });

    card.prepend(trigger);
    preview.hidden = true;
    body.hidden = true;
    card.classList.add('am-credential-compact');
  }

  // Certificates that share data-credential-stack take turns on one card.
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const stacks = new Map();
  for (const card of section.querySelectorAll('[data-credential-stack]')) {
    const name = card.dataset.credentialStack;
    stacks.set(name, [...(stacks.get(name) || []), card]);
  }
  for (const cards of stacks.values()) {
    if (cards.length < 2) continue;
    const stack = document.createElement('li');
    stack.className = 'am-credential-stack';
    const list = document.createElement('ul');
    const dots = document.createElement('div');
    dots.className = 'am-credential-dots';
    cards[0].before(stack);
    list.append(...cards);
    stack.append(list, dots);
    let front = 0, timer = 0, visible = false, startX = null, swiped = false;

    const place = () => cards.forEach((card, i) => {
      card.inert = i !== front;
      dots.children[i].setAttribute('aria-current', String(i === front));
    });
    const show = (next, back) => {
      if (next === front) return;
      const leaving = cards[front], entering = cards[next], side = back ? -100 : 100;
      const slide = { duration: calm.matches ? 0 : 650, easing: 'cubic-bezier(.45, 0, .2, 1)' };
      front = next;
      place();
      leaving.animate({ transform: ['none', `translateX(${-side}%)`], visibility: ['visible', 'visible'] }, slide);
      entering.animate({ transform: [`translateX(${side}%)`, 'none'] }, slide);
    };
    // Every few seconds while in view. A moving mouse restarts the wait, so nothing
    // slides away under a click; keyboard focus and the open dialog hold it still.
    const run = () => {
      clearInterval(timer);
      if (!visible || calm.matches) return;
      timer = setInterval(() => {
        if (!dialog.open && !stack.querySelector(':focus-visible')) show((front + 1) % cards.length);
      }, 3400);
    };

    cards.forEach((card, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', card.querySelector('h4').textContent);
      dot.addEventListener('click', () => { show(i, i < front); run(); });
      dots.append(dot);
    });
    stack.addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') run(); });
    stack.addEventListener('touchstart', (event) => { startX = event.touches[0].clientX; swiped = false; }, { passive: true });
    stack.addEventListener('touchend', (event) => {
      const moved = event.changedTouches[0].clientX - startX;
      if (Math.abs(moved) < 40) return;
      swiped = true;
      show((front + (moved < 0 ? 1 : cards.length - 1)) % cards.length, moved > 0);
      run();
    });
    stack.addEventListener('click', (event) => {
      if (!swiped) return;
      swiped = false;
      event.preventDefault();
      event.stopPropagation();
    }, true);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { threshold: .5 }).observe(stack);
    calm.addEventListener('change', run);
    place();
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    active = null;
    media.replaceChildren();
    details.replaceChildren();
    opener?.focus({ preventScroll:true });
    opener = null;
  });
  document.addEventListener('edge:lang', () => {
    if (dialog.open) requestAnimationFrame(renderDetails);
  });
})();
