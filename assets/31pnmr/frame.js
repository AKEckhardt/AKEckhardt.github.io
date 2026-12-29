/* Tells the 31P NMR tool on Hugging Face whether the page around it is dark. */
(() => {
  const frame = document.querySelector('iframe');
  const origin = 'https://akeckhardt-31pnmr.hf.space';
  const root = document.documentElement;
  const send = () => frame.contentWindow?.postMessage({eckhardtDark: root.dataset.dark === 'true'}, origin);
  addEventListener('message', event => {
    if (event.origin !== origin || event.source !== frame.contentWindow || event.data !== 'eckhardt-dark?') return;
    frame.classList.add('dark-ready');
    send();
  });
  new MutationObserver(() => frame.classList.contains('dark-ready') && send()).observe(root, {attributeFilter: ['data-dark']});
})();
