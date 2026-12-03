// Unified lesson helper across all AI Fieldnotes tracks:
// 1. One-click clipboard copy for [data-copy] buttons
// 2. On-demand Highlight.js loading for code blocks
(() => {
  if (window.__AI_FIELDNOTES_LESSON_INIT__) return;
  window.__AI_FIELDNOTES_LESSON_INIT__ = true;

  const currentScript = document.currentScript || document.querySelector('script[src*="lesson.js"]');
  let rootPrefix = '../../../';
  if (currentScript) {
    const src = currentScript.getAttribute('src') || '';
    const assetsIdx = src.indexOf('assets/lesson.js');
    if (assetsIdx >= 0) {
      rootPrefix = src.slice(0, assetsIdx);
    } else if (src.startsWith('../lesson.js')) {
      rootPrefix = '../../../';
    }
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copy);
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.innerText);
        btn.textContent = '已复制';
      } catch {
        btn.textContent = '复制失败';
      }
      setTimeout(() => { btn.textContent = '复制'; }, 1500);
    });
  });

  const blocks = document.querySelectorAll('.lesson pre code, .foundation-article pre code, .code-card pre code');
  if (blocks.length && !window.hljs) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${rootPrefix}assets/vendor/highlight-dark.min.css`;
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.src = `${rootPrefix}assets/vendor/highlight.min.js`;
    script.onload = () => blocks.forEach(block => window.hljs?.highlightElement(block));
    document.head.appendChild(script);
  } else if (blocks.length && window.hljs) {
    blocks.forEach(block => window.hljs.highlightElement(block));
  }
})();
