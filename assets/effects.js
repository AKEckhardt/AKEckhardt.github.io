/* Marks the page once the blue area at its top has been scrolled away. The bar with the clock follows that. */
(() => {
  const root = document.documentElement;
  const top = document.querySelector('main .intro, main .profile-heading, main h1');
  if (!top) return;
  let waiting = false;
  function look() {
    waiting = false;
    const below = top.matches('.intro') ? 0 : innerWidth > 700 ? 36 : 26;
    const past = top.getBoundingClientRect().bottom + below <= 0;
    if (past === root.classList.contains('past-top')) return;
    root.classList.toggle('past-top', past);
    eckhardtBar(root.dataset.dark === 'true');
    refresh();
  }
  /* Browsers on the iPhone keep the colour of the menu band until something fixed appears at the top edge or leaves it.
     A strip in the present colour does that for a moment. Only its lowest five pixels are on the screen. */
  const iphone = CSS.supports('-webkit-touch-callout', 'none');
  let strip = null, timer = 0;
  function refresh() {
    if (!iphone) return;
    clearTimeout(timer);
    strip?.remove();
    strip = document.createElement('div');
    strip.setAttribute('aria-hidden', 'true');
    strip.style.cssText = 'position:fixed;z-index:499;top:-9px;left:0;width:100%;height:14px;pointer-events:none;background-color:' + getComputedStyle(root).backgroundColor;
    document.body.append(strip);
    timer = setTimeout(() => { strip.remove(); strip = null; }, 120);
  }
  /* The band itself passes the top edge when it comes and goes, and so does a click on the ring change the colours. */
  const band = document.querySelector('body > header');
  band.addEventListener('transitionend', event => {
    if (event.target === band && event.propertyName === 'translate') refresh();
  });
  new MutationObserver(refresh).observe(root, {attributeFilter: ['data-dark']});
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(look); } }, {passive: true});
  addEventListener('resize', look);
  look();
})();

/* Tiles and pictures appear softly when they are scrolled into view. Nothing is ever hidden by the
   stylesheet: without this script, with reduced motion or in print the page is simply complete. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (calm.matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
  const phone = matchMedia('(max-width:850px)');
  const ease = 'cubic-bezier(.22,.8,.2,1)';

  /* Every tile grows by about eight pixels, under the mouse and once more when it is clicked or tapped. */
  const zooming = '.grid a, .news-tiles article, .research-card, .member-card, .funders > *, .news-item, :is(.year-group, .paper-cards) .classic-paper, .profile-card:not(:has(.classic-paper)), .alumni-group, .member-sidebar';
  const grow = tile => 1 + Math.min(.03, 8 / Math.max(tile.offsetWidth, tile.offsetHeight));
  const main = document.querySelector('main');
  main.addEventListener('pointerover', event => {
    const tile = event.target.closest(zooming);
    if (tile && !tile.contains(event.relatedTarget)) tile.style.setProperty('--zoom', grow(tile).toFixed(4));
  });
  main.addEventListener('click', event => {
    const tile = event.target.closest(zooming);
    if (!tile || calm.matches) return;
    tile.style.setProperty('--zoom', grow(tile).toFixed(4));
    tile.animate({scale: [getComputedStyle(tile).scale.replace('none', '1'), String(2 * grow(tile) - 1), tile.matches(':hover') && matchMedia('(hover:hover)').matches ? String(grow(tile)) : '1']},
      {duration: 380, easing: 'ease-out'});
  });

  const tiles = 'main .row, .news-tiles article, .paper-cards .classic-paper, .grid a, .funders > *, .research-card, .member-card, .visit-grid > *, .fold-card, .alumni-group';
  const pictures = '.lab-publications .toc img, .lab-blog .news-image img, .member-content .toc img';
  const firstLook = new WeakSet();
  const watch = new IntersectionObserver(entries => {
    let step = 0;
    for (const {target, isIntersecting, boundingClientRect} of entries) {
      if (!isIntersecting) { firstLook.add(target); continue; }
      watch.unobserve(target);
      /* What is there when the page opens stays still, and so does everything when scrolling up. */
      if (!firstLook.has(target) || boundingClientRect.top < 0 || calm.matches) continue;
      const picture = target.matches('img');
      const from = picture ? {opacity: 0, scale: '.97'} : {opacity: 0, translate: `0 ${phone.matches ? 14 : 26}px`};
      target.animate([from, {opacity: 1, ...(picture ? {scale: '1'} : {translate: '0 0'})}],
        {duration: phone.matches ? 420 : 650, delay: phone.matches ? 0 : 70 * Math.min(step++, 4), easing: ease, fill: 'backwards'});
    }
  });
  document.querySelectorAll(tiles + ',' + pictures).forEach(item => watch.observe(item));

  /* A light parallax: the colours behind the introduction and the research pictures. Large screens only. */
  const glow = document.querySelector('.intro-glow');
  const stages = [...document.querySelectorAll('.research-stage img')];
  if (!glow && !stages.length) return;
  let waiting = false;
  function move() {
    waiting = false;
    const still = phone.matches || calm.matches;
    if (glow && scrollY < innerHeight * 1.2) glow.style.setProperty('--drift', still ? 0 : scrollY);
    for (const image of stages) {
      const box = image.parentElement.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const way = (box.top + box.height / 2) / innerHeight - .5;
      const move = still ? 0 : (way * -18).toFixed(1);
      /* A photo fills its frame, so only the soft copy behind it moves. */
      if (image.parentElement.matches('.photo')) image.parentElement.style.setProperty('--way', move + 'px');
      else image.style.translate = `0 ${move}px`;
    }
  }
  addEventListener('scroll', () => { if (!waiting) { waiting = true; requestAnimationFrame(move); } }, {passive: true});
  addEventListener('resize', move);
  move();
})();
