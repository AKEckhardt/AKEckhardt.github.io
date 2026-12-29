/* Dark mode of the lab tools. Inside the website a tool follows the page around it,
   in its own tab the choice made on the website or the setting of the device. */
(() => {
  const root = document.documentElement;
  const show = dark => { root.dataset.dark = String(dark); };
  try {
    const page = parent !== self && parent.document.documentElement;
    if (page && page.dataset.dark) {
      const follow = () => show(page.dataset.dark === 'true');
      follow();
      new MutationObserver(follow).observe(page, {attributeFilter: ['data-dark']});
      return;
    }
  } catch {}
  const device = matchMedia('(prefers-color-scheme: dark)');
  const read = () => {
    let choice = null;
    try { choice = localStorage.getItem('eckhardt-theme'); } catch {}
    show(choice ? choice === 'dark' : device.matches);
  };
  read();
  device.addEventListener('change', read);
  addEventListener('storage', read);
})();
