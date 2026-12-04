// Unified lesson helper across all AI Fieldnotes tracks:
// 1. One-click clipboard copy for [data-copy] buttons (both explicit target ID and nearest .code-card / .lab <pre>)
// 2. On-demand Highlight.js loading for code blocks from any directory depth
(() => {
  if (window.__AI_FIELDNOTES_LESSON_INIT__) return;
  window.__AI_FIELDNOTES_LESSON_INIT__ = true;

  const currentScript = document.currentScript || document.querySelector('script[src*="lesson.js"]');
  let assetsBaseUrl = '../../../assets/';
  if (currentScript && currentScript.src) {
    try {
      const u = new URL(currentScript.src, window.location.href);
      const idx = u.href.lastIndexOf('/assets/lesson.js');
      if (idx >= 0) {
        assetsBaseUrl = u.href.slice(0, idx) + '/assets/';
      } else {
        assetsBaseUrl = new URL('../../assets/', u.href).href;
      }
    } catch {}
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy');
      const el = (targetId && document.getElementById(targetId))
        || btn.closest('.code-card')?.querySelector('pre code, pre')
        || btn.closest('.lab')?.querySelector('pre');
      if (!el) return;
      const origLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(el.innerText);
        btn.textContent = '已复制 ✓';
      } catch {
        btn.textContent = '复制失败';
      }
      setTimeout(() => { btn.textContent = origLabel || '复制'; }, 1500);
    });
  });

  const blocks = document.querySelectorAll('.lesson pre code, .foundation-article pre code, .code-card pre code');
  if (blocks.length && !window.hljs) {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${assetsBaseUrl}vendor/highlight-dark.min.css`;
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.src = `${assetsBaseUrl}vendor/highlight.min.js`;
    script.onload = () => blocks.forEach(block => window.hljs?.highlightElement(block));
    document.head.appendChild(script);
  } else if (blocks.length && window.hljs) {
    blocks.forEach(block => window.hljs.highlightElement(block));
  }
})();
