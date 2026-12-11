(() => {
  const sheet = document.querySelector('.brand-edit');
  if (!sheet) return;
  const desktop = matchMedia('(min-width: 761px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pages = [...sheet.querySelectorAll('.newspaper-page img')];
  const reader = document.createElement('dialog');
  reader.className = 'edit-reader';
  reader.setAttribute('aria-label', 'The Teicheir Edit magazine reader');
  reader.innerHTML = `<button class="edit-reader-close" aria-label="Close newspaper">×</button><div class="edit-reader-spread"><div class="edit-reader-leaf edit-reader-left"></div><div class="edit-reader-leaf edit-reader-right"></div><button class="edit-reader-side edit-reader-back" aria-label="Previous spread"></button><button class="edit-reader-side edit-reader-forward" aria-label="Next spread"></button></div><div class="edit-reader-toolbar"><button class="edit-reader-previous" aria-label="Previous spread">←</button><span role="status" aria-live="polite"></span><button class="edit-reader-next" aria-label="Next spread">→</button></div>`;
  document.body.append(reader);
  const spread = reader.querySelector('.edit-reader-spread');
  const leaves = [...reader.querySelectorAll('.edit-reader-leaf')];
  const previous = [...reader.querySelectorAll('.edit-reader-back,.edit-reader-previous')];
  const next = [...reader.querySelectorAll('.edit-reader-forward,.edit-reader-next')];
  let start = 0, busy = false;
  function image(index) {
    if (!pages[index]) return null;
    const img = pages[index].cloneNode(true);
    img.removeAttribute('id');
    img.removeAttribute('fetchpriority');
    return img;
  }
  function render() {
    leaves.forEach((leaf, offset) => {
      const img = image(start + offset);
      leaf.replaceChildren(...(img ? [img] : []));
    });
    previous.forEach(button => button.disabled = start === 0);
    next.forEach(button => button.disabled = start + 2 >= pages.length);
    reader.querySelector('[role="status"]').textContent = `Pages ${start + 1}–${Math.min(start + 2, pages.length)} of ${pages.length}`;
  }
  function turn(direction) {
    const target = start + direction * 2;
    if (busy || target < 0 || target >= pages.length) return;
    const ghost = document.createElement('div');
    ghost.className = `edit-reader-turn ${direction > 0 ? 'edit-reader-turn-next' : 'edit-reader-turn-back'}`;
    ghost.setAttribute('aria-hidden', 'true');
    ghost.append(image(start + (direction > 0 ? 1 : 0)));
    start = target;
    render();
    if (reduced.matches) return;
    busy = true;
    spread.append(ghost);
    ghost.animate([
      { transform: 'rotateY(0deg)', filter: 'brightness(1)', opacity: 1 },
      { transform: `rotateY(${-direction * 100}deg)`, filter: 'brightness(.84)', opacity: 1, offset: .75 },
      { transform: `rotateY(${-direction * 175}deg)`, filter: 'brightness(.95)', opacity: 0 }
    ], { duration: 650, easing: 'cubic-bezier(.25,.6,.25,1)' }).finished.finally(() => { ghost.remove(); busy = false; });
  }
  previous.forEach(button => button.addEventListener('click', () => turn(-1)));
  next.forEach(button => button.addEventListener('click', () => turn(1)));
  reader.querySelector('.edit-reader-close').addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => { if (event.target === reader) reader.close(); });
  reader.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); event.stopPropagation(); turn(event.key === 'ArrowRight' ? 1 : -1); }
  });
  function open() { start = 0; render(); reader.showModal(); }
  sheet.addEventListener('click', event => {
    if (!desktop.matches) return;
    event.preventDefault(); event.stopImmediatePropagation(); open();
  }, true);
  sheet.addEventListener('keydown', event => {
    if (desktop.matches && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); event.stopImmediatePropagation(); open(); }
  }, true);
  desktop.addEventListener('change', () => { if (!desktop.matches && reader.open) reader.close(); });
})();
