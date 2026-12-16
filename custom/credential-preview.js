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
