(() => {
  const sheet = document.querySelector('.brand-edit');
  if (!sheet) return;
  const pages = [...sheet.querySelectorAll('.newspaper-page img')];
  const reader = document.createElement('div');
  reader.className = 'edit-reader-inline';
  reader.setAttribute('aria-label', 'The Teicheir Edit');
  reader.tabIndex = 0;
  reader.innerHTML = '<div class="edit-inline-spread"></div><button class="edit-inline-prev" aria-label="Previous newspaper pages"></button><button class="edit-inline-next" aria-label="Next newspaper pages"></button><p class="edit-inline-status" role="status" aria-live="polite"></p>';
  sheet.after(reader);
  sheet.classList.add('edit-mobile-original');
  const spread = reader.querySelector('.edit-inline-spread');
  const previous = reader.querySelector('.edit-inline-prev');
  const next = reader.querySelector('.edit-inline-next');
  const states = [[0]];
  for (let i = 1; i < pages.length; i += 2) states.push([i, i + 1].filter(n => n < pages.length));
  let state = 0, busy = false;
  function render() {
    spread.replaceChildren();
    const indexes = states[state];
    reader.classList.toggle('is-single', indexes.length === 1);
    indexes.forEach(index => {
      const leaf = document.createElement('div');
      leaf.className = 'edit-inline-leaf';
      const img = pages[index].cloneNode(true);
      img.removeAttribute('id');
      leaf.append(img); spread.append(leaf);
    });
    previous.disabled = state === 0;
    next.disabled = state === states.length - 1;
    reader.querySelector('.edit-inline-status').textContent = (indexes.length === 1 ? 'Page ' : 'Pages ') + indexes.map(i => i + 1).join('–') + ' of ' + pages.length;
  }
  function turn(direction) {
    const target = state + direction;
    if (busy || target < 0 || target >= states.length) return;
    const ghost = spread.cloneNode(true);
    ghost.className = 'edit-inline-ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.width = spread.offsetWidth + 'px';
    ghost.style.height = spread.offsetHeight + 'px';
    state = target; render();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    busy = true;
    reader.append(ghost);
    ghost.animate([{opacity:1,transform:'rotateY(0deg)'},{opacity:0,transform:'rotateY(' + (-direction * 35) + 'deg)'}],{duration:420,easing:'ease-out'}).finished.finally(() => { ghost.remove(); busy = false; });
  }
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  reader.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); turn(event.key === 'ArrowRight' ? 1 : -1); }
  });
  render();
})();
