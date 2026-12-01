// Knowledge Systems lesson helpers: code copy & lazy syntax highlighting
(() => {
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const el = document.getElementById(b.dataset.copy);
    if (!el) return;
    try {
      await navigator.clipboard.writeText(el.innerText);
      b.textContent = '已复制';
    } catch {
      b.textContent = '复制失败';
    }
    setTimeout(() => (b.textContent = '复制'), 1500);
  }));

  const blocks = document.querySelectorAll('.lesson pre code, .code-card pre code');
  if (blocks.length) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '../../../assets/vendor/highlight-dark.min.css';
    document.head.appendChild(css);
    const script = document.createElement('script');
    script.src = '../../../assets/vendor/highlight.min.js';
    script.onload = () => blocks.forEach(block => window.hljs?.highlightElement(block));
    document.head.appendChild(script);
  }
})();
