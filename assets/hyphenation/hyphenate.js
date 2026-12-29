/* Soft hyphens for justified text, only in browsers without English hyphenation of their own.
   en-us.txt holds the hyphenation patterns of TeX (Donald E. Knuth, hyphen.tex)
   and one more for "infrastructure" at its end. */
(async () => {
  const path = document.currentScript.src.replace(/[^/]*$/, '');
  /* Copied text comes without soft hyphens. */
  document.addEventListener('copy', event => {
    const selection = getSelection();
    if (!selection.rangeCount || !selection.toString().includes('\u00ad')) return;
    const box = document.createElement('div');
    box.append(selection.getRangeAt(0).cloneContents());
    event.clipboardData.setData('text/plain', selection.toString().replaceAll('\u00ad', ''));
    event.clipboardData.setData('text/html', box.innerHTML.replaceAll('\u00ad', ''));
    event.preventDefault();
  });

  const test = document.createElement('div');
  test.lang = 'en';
  test.style.cssText = 'position:absolute;visibility:hidden;width:4em;font:16px/20px monospace;-webkit-hyphens:auto;hyphens:auto';
  test.textContent = 'characterization';
  document.body.append(test);
  const supported = test.offsetHeight > 20;
  test.remove();
  if (supported) return;

  const texts = [...document.querySelectorAll('main *')].filter(element => {
    const style = getComputedStyle(element);
    return style.textAlign === 'justify' && (style.hyphens || style.webkitHyphens) === 'auto';
  });
  if (!texts.length) return;
  const response = await fetch(path + 'en-us.txt');
  if (!response.ok) return;
  const patterns = new Map((await response.text()).trim().split(' ').map(pattern => {
    const points = [0];
    for (const sign of pattern) /\d/.test(sign) ? points[points.length - 1] = +sign : points.push(0);
    return [pattern.replace(/\d/g, ''), points];
  }));

  const known = new Map();
  function hyphenate(word) {
    if (known.has(word)) return known.get(word);
    const padded = `.${word}.`, points = Array(padded.length + 1).fill(0);
    for (let from = 0; from < padded.length; from++)
      for (let to = from + 1; to <= padded.length; to++)
        patterns.get(padded.slice(from, to))?.forEach((point, i) => points[from + i] = Math.max(points[from + i], point));
    let result = '';
    for (let i = 0; i < word.length; i++)
      result += (i > 2 && i < word.length - 2 && points[i + 1] % 2 ? '\u00ad' : '') + word[i];
    known.set(word, result);
    return result;
  }
  /* Names, formulas and words next to digits or signs stay whole, as in the browsers. */
  for (const element of texts)
    for (const node of element.childNodes)
      if (node.nodeType === 3)
        node.data = node.data.replace(/(?<![\p{L}\p{N}\u00ad])[a-z]{6,}(?![\p{L}\p{N}\u00ad])/gu, hyphenate);

})();
