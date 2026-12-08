// AI Fieldnotes Personal Learning Workbench Shell
// Provides: Light/Dark theme, Cmd+K quick switcher, reading progress,
// mastered checkboxes, auto right-hand TOC, scroll indicator, and MD reader routing.
(() => {
  const THEME_KEY = 'ai_notebook_theme';
  const PROGRESS_KEY = 'ai_notebook_progress_v1';

  // 1. Determine site root relative prefix from the loaded script tag
  const currentScript = document.currentScript || document.querySelector('script[src*="workbench.js"]');
  let rootPrefix = '';
  if (currentScript) {
    const src = currentScript.getAttribute('src') || '';
    const idx = src.indexOf('assets/workbench.js');
    if (idx >= 0) rootPrefix = src.slice(0, idx);
  }

  function toSiteUrl(relPath) {
    return rootPrefix + relPath;
  }

  function normalizePath(pathname) {
    // Extract canonical repo-relative path (e.g. courses/dsh/chapters/00-mental-model.html)
    const clean = pathname.replace(/\\/g, '/');
    const markers = ['courses/', 'foundations/', 'docs/', 'reader.html', 'index.html'];
    for (const m of markers) {
      const i = clean.lastIndexOf(m);
      if (i >= 0) return clean.slice(i);
    }
    return 'index.html';
  }

  // 2. Theme Management
  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {}
    return 'light'; // Warm ivory paper default for long-form technical reading
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#11141b' : '#f8f7f4');
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    updateThemeIcon(theme);
  }

  const SUN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  const MOON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const SEARCH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
  const CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  function updateThemeIcon(theme) {
    const btn = document.getElementById('wb-theme-toggle');
    if (!btn) return;
    btn.innerHTML = theme === 'dark' ? SUN_SVG : MOON_SVG;
    btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到暗色模式');
    btn.title = theme === 'dark' ? '切换到浅色阅读模式' : '切换到暗色模式';
  }

  // Apply theme immediately to avoid flash
  applyTheme(getSavedTheme());

  // 3. Progress Storage
  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          done: parsed.done || {},
          last: parsed.last || null
        };
      }
    } catch {}
    return { done: {}, last: null };
  }

  function saveProgress(data) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(data)); } catch {}
  }

  function findCatalogItem(currentPath) {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return null;
    for (const track of cat.tracks) {
      for (const item of track.items) {
        if (item.path === currentPath) return { track, item };
      }
    }
    return null;
  }

  // 4. Inject Unified Topbar Controls (Cmd+K + Theme Toggle)
  function enhanceTopbar() {
    const topbar = document.querySelector('.topbar');
    if (!topbar) return;

    // Ensure brand mark consistency on pages that lacked it (e.g., foundations)
    const brand = topbar.querySelector('.brand');
    if (brand && !brand.querySelector('.brand-mark')) {
      brand.innerHTML = '<span class="brand-mark">AI</span><span>AI Fieldnotes<small>个人 AI 工程工作台</small></span>';
    }

    // Sync unified topbar links across all non-home pages so all tracks link cleanly to the Harness Hub & other tracks
    const curPath = normalizePath(window.location.pathname);
    const nav = topbar.querySelector('nav');
    if (nav && curPath !== 'index.html') {
      const ghLink = nav.querySelector('a.github');
      const existingTools = nav.querySelector('.topbar-tools');
      const harnessPrefixes = [
        'courses/harness/', 'courses/dsh/', 'courses/pi/', 'courses/opencode/',
        'courses/cline/', 'courses/codex/', 'courses/goose/', 'courses/openhands/'
      ];
      const isHarness = harnessPrefixes.some(p => curPath.startsWith(p));
      const navItems = [
        { label: '工作台', href: 'index.html', active: false, mobileHide: false },
        { label: 'Agent Harness', href: 'courses/harness/index.html', active: isHarness, mobileHide: true },
        { label: '演练场', href: 'playground.html', active: curPath === 'playground.html', mobileHide: false },
        { label: '生成器', href: 'builder.html', active: curPath === 'builder.html', mobileHide: true },
        { label: '自测台', href: 'study.html', active: curPath === 'study.html', mobileHide: false },
        { label: '图谱', href: 'graph.html', active: curPath === 'graph.html', mobileHide: true },
        { label: '知识系统', href: 'courses/knowledge-base/index.html', active: curPath.startsWith('courses/knowledge-base/'), mobileHide: true },
        { label: '智能体平台', href: 'courses/agent-platforms/index.html', active: curPath.startsWith('courses/agent-platforms/'), mobileHide: true },
        { label: '模型部署', href: 'courses/model-deployment/index.html', active: curPath.startsWith('courses/model-deployment/'), mobileHide: true },
        { label: '基础知识', href: 'foundations/index.html', active: curPath.startsWith('foundations/'), mobileHide: true }
      ];
      nav.innerHTML = '';
      for (const item of navItems) {
        const a = document.createElement('a');
        a.href = toSiteUrl(item.href);
        a.textContent = item.label;
        if (item.active) a.classList.add('active');
        else if (item.mobileHide) a.classList.add('hide-mobile');
        nav.appendChild(a);
      }
      if (ghLink) nav.appendChild(ghLink);
      if (existingTools) nav.appendChild(existingTools);
    }

    let tools = topbar.querySelector('.topbar-tools');
    if (!tools) {
      tools = document.createElement('div');
      tools.className = 'topbar-tools';
      const navEl = topbar.querySelector('nav');
      if (navEl) navEl.appendChild(tools);
      else topbar.appendChild(tools);
    }

    if (!document.getElementById('wb-cmd-btn')) {
      const cmdBtn = document.createElement('button');
      cmdBtn.id = 'wb-cmd-btn';
      cmdBtn.type = 'button';
      cmdBtn.className = 'cmd-trigger';
      cmdBtn.innerHTML = `${SEARCH_SVG}<span>速查跳转</span><kbd>⌘K</kbd>`;
      cmdBtn.addEventListener('click', openCommandPalette);
      tools.appendChild(cmdBtn);
    }

    if (!document.getElementById('wb-theme-toggle')) {
      const themeBtn = document.createElement('button');
      themeBtn.id = 'wb-theme-toggle';
      themeBtn.type = 'button';
      themeBtn.className = 'theme-toggle';
      themeBtn.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') || 'light';
        applyTheme(cur === 'dark' ? 'light' : 'dark');
      });
      tools.appendChild(themeBtn);
      updateThemeIcon(document.documentElement.getAttribute('data-theme') || 'light');
    }

    if (!document.getElementById('wb-help-btn')) {
      const helpBtn = document.createElement('button');
      helpBtn.id = 'wb-help-btn';
      helpBtn.type = 'button';
      helpBtn.className = 'theme-toggle';
      helpBtn.textContent = '?';
      helpBtn.style.fontFamily = 'var(--mono)';
      helpBtn.style.fontWeight = '700';
      helpBtn.title = '快捷键与阅读偏好 (?)';
      helpBtn.setAttribute('aria-label', '快捷键与阅读偏好');
      helpBtn.addEventListener('click', openHelpDialog);
      tools.appendChild(helpBtn);
    }
  }

  // 5. Command Palette (Cmd+K / Ctrl+K / '/')
  let cmdDialog = null;
  let cmdActiveIndex = 0;
  let cmdFlatItems = [];

  function buildSearchCorpus() {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return [];
    const prog = loadProgress();
    const entries = [];

    // Domain Hub entry
    entries.push({
      kind: 'harness',
      group: '专题总览',
      no: '01',
      title: 'Agent Harness 工程体系大专题 · 7 门开源子课总览',
      meta: '大专题中枢',
      url: toSiteUrl('courses/harness/index.html'),
      search: 'agent harness 工程体系 dsh pi opencode cline codex goose openhands s01 s06 大专题'.toLowerCase(),
      done: false
    });

    // Track overview entries
    for (const track of cat.tracks) {
      entries.push({
        kind: track.domain === 'harness' ? 'harness' : 'chapters',
        group: '专题总览',
        no: track.code,
        title: `${track.title} · ${track.shortTitle}`,
        meta: `${track.items.length} 篇`,
        url: toSiteUrl(track.url),
        search: `${track.title} ${track.shortTitle} ${track.tagline}`.toLowerCase(),
        done: false
      });
    }

    // All chapters & foundations
    for (const track of cat.tracks) {
      for (const item of track.items) {
        entries.push({
          kind: track.domain === 'harness' ? 'harness' : 'chapters',
          group: track.title,
          no: item.no,
          title: item.title,
          meta: item.group,
          url: toSiteUrl(item.path),
          search: `${item.no} ${item.title} ${item.tags || ''} ${track.title} ${item.group}`.toLowerCase(),
          done: Boolean(prog.done[item.path])
        });
      }
    }

    // Markdown docs via reader.html
    for (const doc of cat.docs || []) {
      entries.push({
        kind: 'docs',
        group: doc.group,
        no: doc.path.endsWith('.py') ? 'PY' : 'MD',
        title: doc.title,
        meta: '站内阅读',
        url: toSiteUrl(`reader.html?doc=${encodeURIComponent(doc.path)}`),
        search: `${doc.title} ${doc.tags || ''} ${doc.path}`.toLowerCase(),
        done: false
      });
    }

    entries.unshift(
      {
        kind: 'harness',
        group: '交互演练工作台',
        no: 'LAB',
        title: 'Agent Harness 实时单步沙箱演练场 · 6 大开源架构可视化调试与 A/B 对抗',
        meta: '演练场',
        url: toSiteUrl('playground.html'),
        search: 'playground 演练场 沙箱 单步调试 a/b 对抗 pi opencode cline codex goose openhands'.toLowerCase(),
        done: false
      },
      {
        kind: 'chapters',
        group: '交互演练工作台',
        no: 'QUIZ',
        title: '工程自测刷题与个人笔记台 · 全站 126 道源码检查点间隔复习',
        meta: '自测台',
        url: toSiteUrl('study.html'),
        search: 'study quiz 自测 刷题 面试 检查点 笔记 收藏 复习'.toLowerCase(),
        done: false
      },
      {
        kind: 'chapters',
        group: '交互演练工作台',
        no: 'MAP',
        title: '全栈 AI 系统知识图谱与按角色定制学习路线规划器',
        meta: '知识图谱',
        url: toSiteUrl('graph.html'),
        search: 'graph map 图谱 路线 规划 角色 kv cache 沙箱 aci mcp'.toLowerCase(),
        done: false
      },
      {
        kind: 'harness',
        group: '交互演练工作台',
        no: 'BUILD',
        title: '融合版 Harness 架构生成器 · 六层配方权衡与可运行 Python 骨架导出',
        meta: '架构生成器',
        url: toSiteUrl('builder.html'),
        search: 'builder fusion 架构 生成器 adr starter 配方 混搭 python'.toLowerCase(),
        done: false
      }
    );

    // Append 674 H2 deep-section anchors when search-index.js is loaded
    if (Array.isArray(window.AI_NOTEBOOK_SECTIONS)) {
      for (const sec of window.AI_NOTEBOOK_SECTIONS) {
        entries.push({
          kind: sec.d === 'harness' ? 'harness' : 'chapters',
          group: `小节深链 · ${sec.tl}`,
          no: `#${sec.no}`,
          title: `${sec.st} — ${sec.ct}`,
          meta: '直达本节',
          url: toSiteUrl(sec.p),
          search: `${sec.st} ${sec.ct} ${sec.tl} ${sec.t}`.toLowerCase(),
          done: false
        });
      }
    }

    return entries;
  }

  function ensureCommandPalette() {
    if (cmdDialog) return cmdDialog;
    cmdDialog = document.createElement('dialog');
    cmdDialog.className = 'cmd-dialog';
    cmdDialog.setAttribute('aria-label', '全站速查与快速跳转');
    cmdDialog.innerHTML = `
      <div class="cmd-header">
        ${SEARCH_SVG}
        <input class="cmd-input" type="text" placeholder="搜索章节、概念、专题或实战源码（如 Pi、Seatbelt、9 级容错、KV Cache）…" autocomplete="off" />
        <span class="cmd-esc">ESC</span>
      </div>
      <div class="cmd-filters" role="tablist">
        <button type="button" class="cmd-filter-btn active" data-filter="all">全部</button>
        <button type="button" class="cmd-filter-btn" data-filter="harness">Agent Harness</button>
        <button type="button" class="cmd-filter-btn" data-filter="chapters">全部讲义</button>
        <button type="button" class="cmd-filter-btn" data-filter="docs">文档与源码</button>
      </div>
      <div class="cmd-results" role="listbox"></div>
      <div class="cmd-footer">
        <span><kbd>↑</kbd> <kbd>↓</kbd> 选择 · <kbd>Enter</kbd> 打开 · <kbd>[</kbd> <kbd>]</kbd> 翻章 · <kbd>M</kbd> 标记已掌握</span>
        <span><kbd>⌘K</kbd> / <kbd>/</kbd></span>
      </div>
    `;
    document.body.appendChild(cmdDialog);

    const input = cmdDialog.querySelector('.cmd-input');
    const resultsEl = cmdDialog.querySelector('.cmd-results');
    let activeFilter = 'all';

    cmdDialog.querySelectorAll('.cmd-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter || 'all';
        cmdDialog.querySelectorAll('.cmd-filter-btn').forEach(b => b.classList.toggle('active', b === btn));
        render(input.value);
        input.focus();
      });
    });

    function highlightTitle(text, terms) {
      let safe = escapeHtml(text);
      for (const t of terms) {
        if (t.length < 2) continue;
        const esc = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        safe = safe.replace(new RegExp(`(${esc})`, 'ig'), '<mark class="cmd-mark">$1</mark>');
      }
      return safe;
    }

    function render(query) {
      let corpus = buildSearchCorpus();
      if (activeFilter === 'harness') corpus = corpus.filter(e => e.kind === 'harness');
      else if (activeFilter === 'chapters') corpus = corpus.filter(e => e.kind === 'chapters' || e.kind === 'harness');
      else if (activeFilter === 'docs') corpus = corpus.filter(e => e.kind === 'docs');

      const q = (query || '').trim().toLowerCase();
      const terms = q ? q.split(/\s+/) : [];
      const filtered = terms.length
        ? corpus.filter(e => terms.every(t => e.search.includes(t)))
        : corpus.slice(0, 28);

      cmdFlatItems = filtered;
      cmdActiveIndex = 0;

      if (!filtered.length) {
        resultsEl.innerHTML = '<div class="cmd-empty">没有找到匹配的章节或文档，试试换个关键词。</div>';
        return;
      }

      let html = '';
      let lastGroup = '';
      filtered.forEach((item, idx) => {
        if (item.group !== lastGroup) {
          lastGroup = item.group;
          html += `<div class="cmd-group-label">${escapeHtml(lastGroup)}</div>`;
        }
        html += `
          <a class="cmd-item${idx === 0 ? ' active' : ''}" data-idx="${idx}" href="${item.url}">
            <span class="cmd-item-left">
              <span class="cmd-item-no">${escapeHtml(item.no)}</span>
              <span class="cmd-item-title">${highlightTitle(item.title, terms)}</span>
            </span>
            <span class="cmd-item-meta">${item.done ? '<span class="cmd-done-dot">✓</span>' : ''}${escapeHtml(item.meta)}</span>
          </a>
        `;
      });
      resultsEl.innerHTML = html;
    }

    input.addEventListener('input', () => render(input.value));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!cmdFlatItems.length) return;
        cmdActiveIndex = (cmdActiveIndex + 1) % cmdFlatItems.length;
        syncActiveItem();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!cmdFlatItems.length) return;
        cmdActiveIndex = (cmdActiveIndex - 1 + cmdFlatItems.length) % cmdFlatItems.length;
        syncActiveItem();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cmdDialog.close();
      } else if (e.key === 'Enter') {
        if (cmdFlatItems[cmdActiveIndex]) {
          e.preventDefault();
          window.location.href = cmdFlatItems[cmdActiveIndex].url;
        }
      }
    });

    function syncActiveItem() {
      const nodes = resultsEl.querySelectorAll('.cmd-item');
      nodes.forEach((n, i) => {
        n.classList.toggle('active', i === cmdActiveIndex);
        if (i === cmdActiveIndex) n.scrollIntoView({ block: 'nearest' });
      });
    }

    cmdDialog.addEventListener('click', (e) => {
      if (e.target === cmdDialog) cmdDialog.close();
    });

    cmdDialog._render = render;
    return cmdDialog;
  }

  function ensureDeepSearchIndex(onReady) {
    if (Array.isArray(window.AI_NOTEBOOK_SECTIONS)) { onReady(); return; }
    if (document.querySelector('script[data-deep-search-idx]')) return;
    const s = document.createElement('script');
    s.src = toSiteUrl('assets/search-index.js');
    s.setAttribute('data-deep-search-idx', '1');
    s.onload = onReady;
    document.head.appendChild(s);
  }

  function openCommandPalette() {
    const dlg = ensureCommandPalette();
    const input = dlg.querySelector('.cmd-input');
    input.value = '';
    dlg._render('');
    if (!dlg.open) dlg.showModal();
    input.focus();
    ensureDeepSearchIndex(() => dlg._render(input.value));
  }

  // Global keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const inField = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdDialog && cmdDialog.open) cmdDialog.close();
      else openCommandPalette();
    } else if (e.key === '/' && !inField && !(cmdDialog && cmdDialog.open)) {
      e.preventDefault();
      openCommandPalette();
    }
  });

  // 6. Auto-Generated Right TOC + Scroll Progress + Mastered Toggle for Lessons/Foundations
  function enhanceReadingPage() {
    const article = document.querySelector('article.lesson, article.foundation-article');
    if (!article) return;

    const currentPath = normalizePath(window.location.pathname);
    const match = findCatalogItem(currentPath);
    const prog = loadProgress();

    // Record last visited
    if (match) {
      prog.last = {
        path: match.item.path,
        title: match.item.title,
        no: match.item.no,
        trackId: match.track.id,
        trackTitle: match.track.title,
        ts: Date.now()
      };
      saveProgress(prog);
    }

    // Add hairline reading progress bar
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    document.body.appendChild(bar);
    const updateScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    // Add Study Bar (breadcrumb + Mark as Mastered button) at top of article
    if (match) {
      const studyBar = document.createElement('div');
      studyBar.className = 'study-bar';
      const isDone = Boolean(prog.done[currentPath]);
      const domainCrumb = match.track.domain === 'harness'
        ? `<a href="${toSiteUrl('courses/harness/index.html')}">Agent Harness 体系</a><span>/</span>`
        : '';
      studyBar.innerHTML = `
        <div class="study-breadcrumb">
          <a href="${toSiteUrl('index.html')}">工作台</a>
          <span>/</span>
          ${domainCrumb}
          <a href="${toSiteUrl(match.track.url)}">${escapeHtml(match.track.title)}</a>
          <span>/</span>
          <span>${escapeHtml(match.item.no)}</span>
        </div>
        <div class="study-actions">
          <span class="study-meta-pill" id="wb-read-time"></span>
          <button type="button" class="focus-btn" id="wb-notes-btn" title="打开本章个人笔记与收藏 (快捷键 N)">笔记</button>
          <button type="button" class="focus-btn" id="wb-focus-btn" title="切换专注阅读模式 (快捷键 Z)">专注</button>
          <button type="button" class="master-btn${isDone ? ' is-done' : ''}" id="wb-master-btn">
            ${CHECK_SVG}<span>${isDone ? '已掌握' : '标记已掌握'}</span>
          </button>
        </div>
      `;
      article.prepend(studyBar);

      const rtEl = studyBar.querySelector('#wb-read-time');
      if (rtEl) {
        const plainText = (article.innerText || '').replace(/\s+/g, '');
        const mins = Math.max(3, Math.round(plainText.length / 420));
        rtEl.textContent = `约 ${mins} 分钟`;
      }
      const notesBtn = studyBar.querySelector('#wb-notes-btn');
      if (notesBtn) {
        const refreshNoteBadge = () => {
          const ns = loadNotesStore();
          const hasNote = Boolean((ns.notes[currentPath] || '').trim());
          const starred = Boolean(ns.stars[currentPath]);
          notesBtn.textContent = (starred ? '★ ' : '') + (hasNote ? '笔记·已记' : '笔记');
          notesBtn.classList.toggle('active', hasNote || starred);
        };
        refreshNoteBadge();
        notesBtn.addEventListener('click', () => openNotesDrawer(currentPath, match.item.title, refreshNoteBadge));
      }
      const focusBtn = studyBar.querySelector('#wb-focus-btn');
      if (focusBtn) {
        focusBtn.addEventListener('click', toggleFocusMode);
      }
      const btn = studyBar.querySelector('#wb-master-btn');
      btn.addEventListener('click', () => {
        const p = loadProgress();
        const nextState = !p.done[currentPath];
        if (nextState) p.done[currentPath] = Date.now();
        else delete p.done[currentPath];
        saveProgress(p);
        btn.classList.toggle('is-done', nextState);
        btn.querySelector('span').textContent = nextState ? '已掌握' : '标记已掌握';
        syncSidebarDoneBadges();
      });
    }

    // Build right-side On-This-Page TOC
    const headings = Array.from(article.querySelectorAll('h2'));
    const container = article.parentElement;
    if (headings.length >= 2 && container && !container.querySelector('.lesson-toc')) {
      const toc = document.createElement('aside');
      toc.className = 'lesson-toc';
      toc.setAttribute('aria-label', '本页大纲');
      let linksHtml = '<div class="lesson-toc-title">本页大纲</div>';
      headings.forEach((h, i) => {
        if (!h.id) h.id = `sec-${i + 1}`;
        linksHtml += `<a href="#${h.id}" data-toc-id="${h.id}">${escapeHtml(h.textContent.trim())}</a>`;
      });
      toc.innerHTML = linksHtml;
      container.appendChild(toc);

      // Scroll-spy via IntersectionObserver
      const tocLinks = Array.from(toc.querySelectorAll('a'));
      const setActive = (id) => {
        tocLinks.forEach(a => a.classList.toggle('active', a.dataset.tocId === id));
      };
      if (headings[0]) setActive(headings[0].id);

      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
            break;
          }
        }
      }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
      headings.forEach(h => observer.observe(h));
    }

    // Dynamically synchronize left chapter sidebar (.lesson-nav) and bottom prev/next (.lesson-footer) from catalog.js
    const sidebar = document.querySelector('.lesson-nav');
    if (sidebar && match && match.track.id !== 'foundations') {
      const items = match.track.items || [];
      const curIdx = items.findIndex(it => it.path === currentPath);
      const hubBack = match.track.domain === 'harness'
        ? `<a href="../../harness/index.html" class="back" style="margin-bottom:4px;opacity:.85;">↖ Agent Harness 大专题中枢</a>`
        : '';
      let navHtml = `${hubBack}<a href="../index.html" class="back">← ${escapeHtml(match.track.title)} 总览</a>`;
      let lastGroup = '';
      for (const it of items) {
        if (it.group && it.group !== lastGroup) {
          lastGroup = it.group;
          navHtml += `<div class="nav-group-label">${escapeHtml(lastGroup)}</div>`;
        }
        const fileName = it.path.split('/').pop();
        const cls = [];
        if (it.path === currentPath) cls.push('selected');
        if (prog.done[it.path]) cls.push('is-done');
        navHtml += `<a${cls.length ? ` class="${cls.join(' ')}"` : ''} href="${escapeHtml(fileName)}">${escapeHtml(it.no)} · ${escapeHtml(it.title)}</a>`;
      }
      sidebar.innerHTML = navHtml;

      const footer = article.querySelector('.lesson-footer');
      if (footer && curIdx >= 0) {
        const prev = curIdx > 0 ? items[curIdx - 1] : null;
        const next = curIdx < items.length - 1 ? items[curIdx + 1] : null;
        const prevHtml = prev
          ? `<a href="${escapeHtml(prev.path.split('/').pop())}">← ${escapeHtml(prev.no)} · ${escapeHtml(prev.title)}</a>`
          : `<a href="../index.html">← 返回专题总览</a>`;
        const nextHtml = next
          ? `<a class="next" href="${escapeHtml(next.path.split('/').pop())}">下一章：${escapeHtml(next.no)} · ${escapeHtml(next.title)} →</a>`
          : `<a class="next" href="../index.html">返回专题总览 ↑</a>`;
        footer.innerHTML = prevHtml + nextHtml;
      }
    }

    // Mobile collapsible sidebar toggle for lesson pages
    if (sidebar && !document.querySelector('.mobile-nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mobile-nav-toggle';
      toggle.innerHTML = '<span>章节目录</span><span>展开 / 收起 ▾</span>';
      sidebar.classList.add('is-collapsed');
      toggle.addEventListener('click', () => {
        sidebar.classList.toggle('is-collapsed');
      });
      sidebar.parentNode.insertBefore(toggle, sidebar);
    }

    syncSidebarDoneBadges();
  }

  function syncSidebarDoneBadges() {
    const prog = loadProgress();
    const curDir = normalizePath(window.location.pathname).split('/').slice(0, -1).join('/');
    document.querySelectorAll('.lesson-nav a[href], .chapter-list a.chapter[href], .onion-strip a.onion-node[href]').forEach(a => {
      const href = a.getAttribute('href') || '';
      if (!href || href.startsWith('http') || href.startsWith('#') || href === 'index.html' || href.endsWith('/index.html')) return;
      const resolved = resolveRelative(curDir, href);
      a.classList.toggle('is-done', Boolean(prog.done[resolved]));
    });
  }

  function resolveRelative(baseDir, relHref) {
    const stack = baseDir ? baseDir.split('/').filter(Boolean) : [];
    for (const part of relHref.split('#')[0].split('/')) {
      if (!part || part === '.') continue;
      if (part === '..') stack.pop();
      else stack.push(part);
    }
    return stack.join('/');
  }

  // 7. Render Progress on Homepage & Course Landing Pages
  function renderProgressWidgets() {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return;
    const prog = loadProgress();

    // Track progress bars (elements with [data-track-progress="dsh"])
    document.querySelectorAll('[data-track-progress]').forEach(el => {
      const trackId = el.getAttribute('data-track-progress');
      const track = cat.tracks.find(t => t.id === trackId);
      if (!track) return;
      const total = track.items.length;
      const completed = track.items.filter(i => prog.done[i.path]).length;
      const pct = total ? Math.round((completed / total) * 100) : 0;
      const countEl = el.querySelector('[data-progress-count]');
      const pctEl = el.querySelector('[data-progress-pct]');
      const fillEl = el.querySelector('[data-progress-fill]');
      if (countEl) countEl.textContent = `已掌握 ${completed} / ${total}`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (fillEl) fillEl.style.width = `${pct}%`;
    });

    // Domain-level aggregated progress bars (elements with [data-domain-progress="harness"])
    document.querySelectorAll('[data-domain-progress]').forEach(el => {
      const domain = el.getAttribute('data-domain-progress');
      const domainTracks = cat.tracks.filter(t => t.domain === domain);
      if (!domainTracks.length) return;
      const allItems = domainTracks.flatMap(t => t.items);
      const total = allItems.length;
      const completed = allItems.filter(i => prog.done[i.path]).length;
      const pct = total ? Math.round((completed / total) * 100) : 0;
      const countEl = el.querySelector('[data-progress-count]');
      const pctEl = el.querySelector('[data-progress-pct]');
      const fillEl = el.querySelector('[data-progress-fill]');
      if (countEl) countEl.textContent = `已掌握 ${completed} / ${total} 篇（覆盖 ${domainTracks.length} 个独立产品子专题）`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (fillEl) fillEl.style.width = `${pct}%`;
    });

    // Homepage "Continue last session" slot
    const resumeSlot = document.getElementById('wb-resume-slot');
    if (resumeSlot && prog.last && prog.last.path) {
      resumeSlot.innerHTML = `
        <a class="wb-resume" href="${toSiteUrl(prog.last.path)}">
          <div>
            <div class="wb-resume-meta">继续上次学习 · ${escapeHtml(prog.last.trackTitle)}</div>
            <div class="wb-resume-title">${escapeHtml(prog.last.no)} · ${escapeHtml(prog.last.title)}</div>
          </div>
          <span class="wb-resume-go">继续阅读 →</span>
        </a>
      `;
    }

    syncSidebarDoneBadges();
  }

  // 8. Intercept relative .md links so they open cleanly inside reader.html
  function interceptMarkdownLinks() {
    const curDir = normalizePath(window.location.pathname).split('/').slice(0, -1).join('/');
    document.querySelectorAll('a[href$=".md"]').forEach(a => {
      if (a.hasAttribute('data-raw-md')) return;
      const href = a.getAttribute('href') || '';
      if (href.startsWith('http://') || href.startsWith('https://') || href.includes('reader.html')) return;
      const targetDoc = resolveRelative(curDir, href);
      a.setAttribute('href', toSiteUrl(`reader.html?doc=${encodeURIComponent(targetDoc)}`));
    });
  }

  // 9. Smooth scroll for hash links
  function bindSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // === UI/UX POLISH ENHANCEMENTS ===
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById('wb-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'wb-toast';
      el.className = 'wb-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function wrapResponsiveTables() {
    document.querySelectorAll('article.lesson table, article.foundation-article table, article.reader-article table').forEach(tbl => {
      const p = tbl.parentElement;
      if (p && (p.classList.contains('table-scroll') || p.classList.contains('event-table-wrap'))) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-scroll';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  }

  function enhanceRangeSliders() {
    document.querySelectorAll('input[type="range"]').forEach(rng => {
      const lbl = rng.closest('label');
      if (!lbl || lbl.querySelector('.range-val')) return;
      const badge = document.createElement('span');
      badge.className = 'range-val';
      const sync = () => {
        const v = Number(rng.value);
        badge.textContent = Number.isFinite(v) ? v.toLocaleString('zh-CN') : rng.value;
      };
      sync();
      rng.addEventListener('input', sync);
      lbl.insertBefore(badge, rng);
    });
  }

  function mountBackToTop() {
    if (document.getElementById('wb-totop')) return;
    const btn = document.createElement('button');
    btn.id = 'wb-totop';
    btn.type = 'button';
    btn.className = 'wb-totop';
    btn.setAttribute('aria-label', '回到顶部');
    btn.title = '回到顶部';
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>';
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    document.body.appendChild(btn);
    const onScroll = () => btn.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function bindReadingHotkeys() {
    document.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (cmdDialog && cmdDialog.open) return;

      if (e.key === 'm' || e.key === 'M') {
        const masterBtn = document.getElementById('wb-master-btn');
        if (masterBtn) {
          e.preventDefault();
          masterBtn.click();
          showToast(masterBtn.classList.contains('is-done') ? '已标记为掌握 ✓' : '已取消掌握标记');
        }
      } else if (e.key === '[') {
        const prev = document.querySelector('.lesson-footer a:first-child, .foundation-next a:first-child');
        if (prev && prev.href) { e.preventDefault(); window.location.href = prev.href; }
      } else if (e.key === ']') {
        const next = document.querySelector('.lesson-footer a.next, .foundation-next a:last-child');
        if (next && next.href) { e.preventDefault(); window.location.href = next.href; }
      } else if (e.key === 'z' || e.key === 'Z') {
        if (document.getElementById('wb-focus-btn')) {
          e.preventDefault();
          toggleFocusMode();
        }
      } else if (e.key === 'n' || e.key === 'N') {
        const nb = document.getElementById('wb-notes-btn');
        if (nb) { e.preventDefault(); nb.click(); }
      } else if (e.key === '?') {
        e.preventDefault();
        openHelpDialog();
      } else if (e.key === 'Escape') {
        const bd = document.getElementById('wb-notes-backdrop');
        const dr = document.getElementById('wb-notes-drawer');
        if (bd && dr && dr.classList.contains('open')) {
          bd.classList.remove('open');
          dr.classList.remove('open');
        }
      }
    });
  }

  const FONT_KEY = 'ai_notebook_font_size';
  function applyFontSize(sz) {
    const val = ['sm', 'md', 'lg'].includes(sz) ? sz : 'md';
    document.documentElement.setAttribute('data-font-size', val);
    try { localStorage.setItem(FONT_KEY, val); } catch {}
  }

  let helpDialog = null;
  function openHelpDialog() {
    if (!helpDialog) {
      helpDialog = document.createElement('dialog');
      helpDialog.className = 'help-dialog';
      helpDialog.setAttribute('aria-label', '快捷键与阅读偏好');
      helpDialog.innerHTML = `
        <div class="help-head">
          <strong>工作台快捷键与阅读偏好</strong>
          <button type="button" class="wb-mini-btn" id="wb-help-close">ESC 关闭</button>
        </div>
        <div class="help-body">
          <div class="help-grid">
            <div class="help-row"><span>全局搜索（含 674 小节）</span><span><kbd>⌘K</kbd> / <kbd>/</kbd></span></div>
            <div class="help-row"><span>专注阅读模式（居中单栏）</span><kbd>Z</kbd></div>
            <div class="help-row"><span>打开本章个人笔记与收藏</span><kbd>N</kbd></div>
            <div class="help-row"><span>标记 / 取消本章已掌握</span><kbd>M</kbd></div>
            <div class="help-row"><span>上一章 / 下一章快速翻页</span><span><kbd>[</kbd> / <kbd>]</kbd></span></div>
            <div class="help-row"><span>打开本快捷键与字号面板</span><kbd>?</kbd></div>
          </div>
          <div class="help-font-bar">
            <span>正文字号舒适度</span>
            <div class="help-font-pills">
              <button type="button" class="wb-mini-btn" data-fs="sm">紧凑 15px</button>
              <button type="button" class="wb-mini-btn" data-fs="md">标准 16px</button>
              <button type="button" class="wb-mini-btn" data-fs="lg">舒适 17.5px</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(helpDialog);
      helpDialog.querySelector('#wb-help-close').addEventListener('click', () => helpDialog.close());
      helpDialog.addEventListener('click', (e) => { if (e.target === helpDialog) helpDialog.close(); });
      helpDialog.querySelectorAll('[data-fs]').forEach(btn => {
        btn.addEventListener('click', () => {
          applyFontSize(btn.dataset.fs);
          syncFontButtons();
          showToast('已更新阅读字号偏好 ✓');
        });
      });
    }
    function syncFontButtons() {
      const cur = document.documentElement.getAttribute('data-font-size') || 'md';
      helpDialog.querySelectorAll('[data-fs]').forEach(b => {
        b.style.borderColor = b.dataset.fs === cur ? 'var(--accent)' : '';
        b.style.color = b.dataset.fs === cur ? 'var(--accent-ink)' : '';
      });
    }
    syncFontButtons();
    if (!helpDialog.open) helpDialog.showModal();
  }

  function ensureFavicon() {
    if (document.querySelector('link[rel="icon"]')) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = toSiteUrl('assets/favicon.svg');
    document.head.appendChild(link);
    if (!document.querySelector('link[rel="manifest"]')) {
      const mf = document.createElement('link');
      mf.rel = 'manifest';
      mf.href = toSiteUrl('manifest.json');
      document.head.appendChild(mf);
    }
  }

  const NOTES_KEY = 'ai_notebook_notes_v1';
  function loadNotesStore() {
    try {
      const p = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
      return { notes: p.notes || {}, stars: p.stars || {} };
    } catch { return { notes: {}, stars: {} }; }
  }
  function saveNotesStore(d) {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(d)); } catch {}
  }

  function openNotesDrawer(pagePath, pageTitle, onChange) {
    let bd = document.getElementById('wb-notes-backdrop');
    let dr = document.getElementById('wb-notes-drawer');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'wb-notes-backdrop';
      bd.className = 'notes-drawer-backdrop';
      dr = document.createElement('aside');
      dr.id = 'wb-notes-drawer';
      dr.className = 'notes-drawer';
      dr.setAttribute('aria-label', '本章个人笔记与收藏');
      dr.innerHTML = `
        <div class="notes-drawer-head">
          <strong id="wb-nd-title">本章笔记</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" class="wb-mini-btn" id="wb-nd-star">☆ 收藏</button>
            <button type="button" class="wb-mini-btn" id="wb-nd-close">关闭</button>
          </div>
        </div>
        <textarea id="wb-nd-text" placeholder="记录你的源码洞察、团队落地思考或待验证问题（实时自动保存到本地浏览器）…"></textarea>
        <div class="notes-drawer-foot">
          <span id="wb-nd-status">实时自动保存</span>
          <a href="${toSiteUrl('study.html')}" style="color:var(--accent-ink);text-decoration:none;font-weight:600;">查看全部笔记与刷题台 →</a>
        </div>
      `;
      document.body.appendChild(bd);
      document.body.appendChild(dr);
      const close = () => { bd.classList.remove('open'); dr.classList.remove('open'); };
      bd.addEventListener('click', close);
      dr.querySelector('#wb-nd-close').addEventListener('click', close);
    }
    const store = loadNotesStore();
    const ta = dr.querySelector('#wb-nd-text');
    const starBtn = dr.querySelector('#wb-nd-star');
    const stEl = dr.querySelector('#wb-nd-status');
    dr.querySelector('#wb-nd-title').textContent = `笔记 · ${pageTitle}`;
    ta.value = store.notes[pagePath] || '';

    const syncStar = (s) => { starBtn.textContent = s ? '★ 已收藏' : '☆ 收藏'; };
    syncStar(Boolean(store.stars[pagePath]));

    starBtn.onclick = () => {
      const cur = loadNotesStore();
      cur.stars[pagePath] = !cur.stars[pagePath];
      if (!cur.stars[pagePath]) delete cur.stars[pagePath];
      saveNotesStore(cur);
      syncStar(Boolean(cur.stars[pagePath]));
      if (onChange) onChange();
      showToast(cur.stars[pagePath] ? '已收藏本章 ★' : '已取消收藏');
    };
    ta.oninput = () => {
      const cur = loadNotesStore();
      cur.notes[pagePath] = ta.value;
      saveNotesStore(cur);
      stEl.textContent = `已保存（${ta.value.length} 字）`;
      if (onChange) onChange();
    };
    bd.classList.add('open');
    dr.classList.add('open');
    setTimeout(() => ta.focus(), 120);
  }

  function toggleFocusMode() {
    const isFocus = document.documentElement.getAttribute('data-focus') === 'true';
    const next = !isFocus;
    document.documentElement.setAttribute('data-focus', next ? 'true' : 'false');
    const fb = document.getElementById('wb-focus-btn');
    if (fb) {
      fb.classList.toggle('active', next);
      fb.textContent = next ? '退出专注' : '专注';
    }
    showToast(next ? '已进入专注阅读模式（按 Z 退出）' : '已恢复三栏工作台视图');
  }

  function enhanceHeadingAnchors() {
    document.querySelectorAll('article.lesson h2, article.foundation-article h2').forEach((h, idx) => {
      if (h.querySelector('.h2-anchor')) return;
      if (!h.id) h.id = `sec-${idx + 1}`;
      const a = document.createElement('a');
      a.className = 'h2-anchor';
      a.href = `#${h.id}`;
      a.textContent = '#';
      a.title = '复制本节链接';
      a.setAttribute('aria-label', '复制本节锚点链接');
      a.addEventListener('click', async (e) => {
        e.preventDefault();
        const url = `${window.location.origin}${window.location.pathname}#${h.id}`;
        try {
          await navigator.clipboard.writeText(url);
          showToast('已复制本节锚点链接 ✓');
        } catch {
          window.location.hash = h.id;
        }
        history.replaceState(null, '', `#${h.id}`);
      });
      h.appendChild(a);
    });
  }

  function renderGlobalProgressDashboard() {
    const resumeSlot = document.getElementById('wb-resume-slot');
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!resumeSlot || !cat || document.getElementById('wb-global-bar')) return;

    const prog = loadProgress();
    const allItems = cat.tracks.flatMap(t => t.items);
    const total = allItems.length;
    const doneCount = allItems.filter(i => prog.done[i.path]).length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;

    const bar = document.createElement('div');
    bar.id = 'wb-global-bar';
    bar.className = 'wb-global-bar';
    bar.innerHTML = `
      <div class="wb-global-top">
        <span>全站学习总进度：<strong>${doneCount} / ${total}</strong> 篇（${pct}%）</span>
        <div class="wb-global-actions">
          <button type="button" class="wb-mini-btn" id="wb-export-prog">导出进度</button>
          <button type="button" class="wb-mini-btn" id="wb-import-prog">导入恢复</button>
        </div>
      </div>
      <div class="wb-progress-bar"><div class="wb-progress-fill" style="width:${pct}%"></div></div>
    `;
    resumeSlot.parentNode.insertBefore(bar, resumeSlot);

    bar.querySelector('#wb-export-prog').addEventListener('click', () => {
      const fullBackup = { ...loadProgress(), notesStore: loadNotesStore(), quiz: JSON.parse(localStorage.getItem('ai_notebook_quiz_v1') || '{}') };
      const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'ai-fieldnotes-progress.json';
      a.click();
      URL.revokeObjectURL(a.href);
      showToast('已导出本地学习进度 JSON ✓');
    });

    bar.querySelector('#wb-import-prog').addEventListener('click', () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'application/json';
      input.addEventListener('change', () => {
        const file = input.files && input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            if (parsed && typeof parsed.done === 'object') {
              saveProgress({ done: parsed.done, last: parsed.last || null });
              if (parsed.notesStore) saveNotesStore(parsed.notesStore);
              if (parsed.quiz) localStorage.setItem('ai_notebook_quiz_v1', JSON.stringify(parsed.quiz));
              showToast('学习进度导入成功，正在刷新…');
              setTimeout(() => window.location.reload(), 650);
            }
          } catch {
            showToast('导入失败：JSON 格式无效');
          }
        };
        reader.readAsText(file);
      });
      input.click();
    });
  }

  function init() {
    try { applyFontSize(localStorage.getItem(FONT_KEY) || 'md'); } catch {}
    ensureFavicon();
    enhanceTopbar();
    enhanceReadingPage();
    renderProgressWidgets();
    renderGlobalProgressDashboard();
    interceptMarkdownLinks();
    bindSmoothAnchors();
    wrapResponsiveTables();
    enhanceRangeSliders();
    enhanceHeadingAnchors();
    mountBackToTop();
    bindReadingHotkeys();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.AIWorkbench = { openCommandPalette, applyTheme };
})();
