// Thin shim forwarding to unified shared assets/lesson.js
(() => {
  const s = document.createElement('script');
  s.src = new URL('../../assets/lesson.js', (document.currentScript && document.currentScript.src) || window.location.href).href;
  document.head.appendChild(s);
})();
