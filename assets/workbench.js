// AI Fieldnotes — Kyoto Blueprint & Porcelain Shell (v5.0)
// 3 Curated Themes (青瓷黛蓝 Porcelain / 深海蓝图 Midnight / 宣纸墨韵 Ink),
// 10-Domain Mega-Menu, SVG Mastery Ring, Pointer Sheen, Floating Reading Dock,
// Cmd+K with Quick Actions & 868 Deep Anchors, Notes Drawer, Focus Mode, Track Filters.
(() => {
  const THEME_KEY = 'ai_notebook_theme_v5';
  const LEGACY_THEME_KEYS = ['ai_notebook_theme_v4', 'ai_notebook_theme'];
  const PROGRESS_KEY = 'ai_notebook_progress_v1';
  const NOTES_KEY = 'ai_notebook_notes_v1';
  const FONT_KEY = 'ai_notebook_font_size';
  const THEMES = ['porcelain', 'midnight', 'ink'];
  const ICON_SUN = '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>';
  const ICON_MOON = '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  const ICON_BOOK = '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
  const ICON_CHEVRON = '<svg class="ui-icon ui-icon-sm" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';
  const THEME_META = {
    porcelain: { label: '青瓷', icon: ICON_SUN, color: '#f5f7fa' },
    midnight: { label: '蓝图', icon: ICON_MOON, color: '#0b111b' },
    ink: { label: '墨韵', icon: ICON_BOOK, color: '#fafaf8' }
  };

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
    const clean = pathname.replace(/\\/g, '/');
    const markers = ['courses/', 'foundations/', 'docs/', 'reader.html', 'playground.html', 'study.html', 'graph.html', 'builder.html', 'index.html'];
    for (const m of markers) {
      const i = clean.lastIndexOf(m);
      if (i >= 0) return clean.slice(i);
    }
    return 'index.html';
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // 1. 3-Theme Management (Porcelain Default / Midnight Blueprint / Ink Paper)
  function mapThemeName(name) {
    if (THEMES.includes(name)) return name;
    if (name === 'nocturne' || name === 'obsidian' || name === 'dark') return 'midnight';
    if (name === 'swiss' || name === 'light') return 'porcelain';
    if (name === 'atelier' || name === 'paper') return 'ink';
    return 'porcelain';
  }

  function getSavedTheme() {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return mapThemeName(saved);
    } catch {}
    return 'porcelain';
  }

  function applyTheme(theme) {
    const t = mapThemeName(theme);
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[t].color);
    try {
      localStorage.setItem(THEME_KEY, t);
      LEGACY_THEME_KEYS.forEach(k => localStorage.removeItem(k));
    } catch {}
    updateThemeBtn(t);
  }

  function cycleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'porcelain';
    const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
    applyTheme(next);
    showToast(`已切换主题：${THEME_META[next].label}`);
  }

  function updateThemeBtn(theme) {
    const btn = document.getElementById('wb-theme-toggle');
    if (!btn) return;
    const m = THEME_META[theme] || THEME_META.porcelain;
    btn.innerHTML = `${m.icon}<span>${m.label}</span>`;
    btn.title = '切换主题：青瓷黛蓝 / 深海蓝图 / 宣纸墨韵 (快捷键 T)';
    btn.setAttribute('aria-label', `当前主题：${m.label}，点击切换`);
  }

  applyTheme(getSavedTheme());

  const SEARCH_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
  const CHECK_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  // 2. Progress & Notes Storage
  function loadProgress() {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { done: parsed.done || {}, last: parsed.last || null };
      }
    } catch {}
    return { done: {}, last: null };
  }

  function saveProgress(data) {
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(data)); } catch {}
  }

  function loadNotesStore() {
    try {
      const p = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}');
      return { notes: p.notes || {}, stars: p.stars || {} };
    } catch { return { notes: {}, stars: {} }; }
  }

  function saveNotesStore(d) {
    try { localStorage.setItem(NOTES_KEY, JSON.stringify(d)); } catch {}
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

  function getGlobalProgressStats() {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return { done: 0, total: 0, pct: 0 };
    const prog = loadProgress();
    const allItems = cat.tracks.flatMap(t => t.items);
    const total = allItems.length;
    const done = allItems.filter(i => prog.done[i.path]).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  // 3. Unified Architectural Topbar + 10-Domain Mega-Menu + SVG Mastery Ring
  function enhanceTopbar() {
    const topbar = document.querySelector('.topbar');
    if (!topbar) return;

    const brand = topbar.querySelector('.brand');
    if (brand && !brand.querySelector('.brand-mark')) {
      brand.innerHTML = '<span class="brand-mark">AI</span><span>AI Fieldnotes<small>AI 工程研究工作台</small></span>';
    }

    const curPath = normalizePath(window.location.pathname);
    const nav = topbar.querySelector('nav');
    if (nav && curPath !== 'index.html') {
      const ghLink = nav.querySelector('a.github');
      const existingTools = nav.querySelector('.topbar-tools');
      const navItems = [
        { label: '工作台', href: 'index.html', active: false, mobileHide: false },
        { label: '演练场', href: 'playground.html', active: curPath === 'playground.html', mobileHide: false },
        { label: '自测台', href: 'study.html', active: curPath === 'study.html', mobileHide: false },
        { label: '生成器', href: 'builder.html', active: curPath === 'builder.html', mobileHide: true },
        { label: '图谱', href: 'graph.html', active: curPath === 'graph.html', mobileHide: true }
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

    if (nav && !document.getElementById('wb-mega-btn')) {
      const megaBtn = document.createElement('button');
      megaBtn.id = 'wb-mega-btn';
      megaBtn.type = 'button';
      megaBtn.className = 'mega-trigger';
      megaBtn.innerHTML = `<span>全部专题</span>${ICON_CHEVRON}`;
      megaBtn.setAttribute('aria-expanded', 'false');
      const insertRef = nav.querySelector('a[href*="playground.html"]') || nav.querySelector('a.github') || nav.querySelector('.topbar-tools');
      if (insertRef) nav.insertBefore(megaBtn, insertRef);
      else nav.appendChild(megaBtn);

      const panel = document.createElement('div');
      panel.id = 'wb-mega-panel';
      panel.className = 'wb-mega-panel';
      panel.innerHTML = `
        <div class="wb-mega-grid">
          <a class="wb-mega-item" href="${toSiteUrl('courses/harness/index.html')}"><span>TRACK 01 · 7 门子课</span><strong>Agent Harness 工程体系</strong><small>Pi · OpenCode · Cline · Codex · Goose · OpenHands · DSH</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/knowledge-base/index.html')}"><span>TRACK 02 · 30 章</span><strong>Knowledge Systems &amp; RAG</strong><small>解析切分、混合检索、ACL 治理与 WeKnora 源码</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/agent-platforms/index.html')}"><span>TRACK 03 · 10 章</span><strong>智能体平台架构与生态</strong><small>编排引擎、MCP/Skills/A2A、沙箱与 Coze/Dify</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/model-deployment/index.html')}"><span>TRACK 04 · 8 章</span><strong>DeepSeek Flash 原理与部署</strong><small>CED/CSA2/Engram 与 vLLM/SGLang 集群调优</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/eval-observability/index.html')}"><span>TRACK 05 · 8 章</span><strong>AI 评测、可观测与红队安全</strong><small>OTel 追踪、Kappa 校准、金丝雀红队与 nano-eval</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/context-memory/index.html')}"><span>TRACK 06 · 8 章</span><strong>Context 与长期记忆工程</strong><small>Mem0 冲突消解、Graphiti 双时态图谱与 Letta</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/post-training/index.html')}"><span>TRACK 07 · 8 章</span><strong>后训练与 Agent RL 数据飞轮</strong><small>RFT、QLoRA 显存、DPO/GRPO/RLVR 与 verl</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/computer-use/index.html')}"><span>TRACK 08 · 8 章</span><strong>多模态与 GUI Computer-Use</strong><small>AXTree+SoM、0–1000 坐标与防误点人工接管</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/voice-edge-ai/index.html')}"><span>TRACK 09 · 8 章</span><strong>实时语音与端侧多模态</strong><small>WebRTC、语义轮次、Barge-In 与 Apple MLX</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/durable-multi-agent/index.html')}"><span>TRACK 10 · 8 章</span><strong>长周期多智能体与持久执行</strong><small>Temporal 重放、Checkpointer、A2A、Saga 与 FinOps</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/hardware-kernels/index.html')}"><span>TRACK 11 · 8 章</span><strong>AI 硬件架构与推理内核</strong><small>Roofline、FlashAttention、PagedAttention、Triton 与 NVLink</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('courses/pretraining-multimodal/index.html')}"><span>TRACK 12 · 8 章</span><strong>大模型预训练与多模态生成</strong><small>Scaling Laws、3D 并行、Ring Attention、异步快照与 DiT</small></a>
          <a class="wb-mega-item" href="${toSiteUrl('foundations/index.html')}"><span>TRACK 00 · 5 篇底座</span><strong>AI Foundations 计算机底座</strong><small>GPU 硬件、系统软件、数学 ML、推理与存储检索</small></a>
        </div>
      `;
      document.body.appendChild(panel);

      const closeMega = () => {
        panel.classList.remove('open');
        megaBtn.classList.remove('open');
        megaBtn.setAttribute('aria-expanded', 'false');
      };
      megaBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = panel.classList.toggle('open');
        megaBtn.classList.toggle('open', isOpen);
        megaBtn.setAttribute('aria-expanded', String(isOpen));
      });
      document.addEventListener('click', (e) => {
        if (!panel.contains(e.target) && e.target !== megaBtn) closeMega();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMega(); });
    }

    let tools = topbar.querySelector('.topbar-tools');
    if (!tools) {
      tools = document.createElement('div');
      tools.className = 'topbar-tools';
      if (nav) nav.appendChild(tools);
      else topbar.appendChild(tools);
    }

    if (!document.getElementById('wb-ring-pill')) {
      const stats = getGlobalProgressStats();
      const circ = 2 * Math.PI * 8;
      const offset = circ * (1 - stats.pct / 100);
      const pill = document.createElement('a');
      pill.id = 'wb-ring-pill';
      pill.className = 'wb-ring-pill';
      pill.href = toSiteUrl('study.html');
      pill.title = `全站掌握进度：${stats.done} / ${stats.total} 篇（点击前往 190 题自测台）`;
      pill.innerHTML = `
        <svg class="wb-ring-svg" viewBox="0 0 20 20">
          <circle class="wb-ring-track" cx="10" cy="10" r="8"></circle>
          <circle class="wb-ring-fill" id="wb-ring-fill" cx="10" cy="10" r="8" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>
        </svg>
        <span id="wb-ring-pct">${stats.pct}%</span>
      `;
      tools.appendChild(pill);
    }

    if (!document.getElementById('wb-cmd-btn')) {
      const cmdBtn = document.createElement('button');
      cmdBtn.id = 'wb-cmd-btn';
      cmdBtn.type = 'button';
      cmdBtn.className = 'cmd-trigger';
      cmdBtn.innerHTML = `${SEARCH_SVG}<span>速查</span><kbd>⌘K</kbd>`;
      cmdBtn.addEventListener('click', openCommandPalette);
      tools.appendChild(cmdBtn);
    }

    if (!document.getElementById('wb-theme-toggle')) {
      const themeBtn = document.createElement('button');
      themeBtn.id = 'wb-theme-toggle';
      themeBtn.type = 'button';
      themeBtn.className = 'theme-toggle';
      themeBtn.addEventListener('click', cycleTheme);
      tools.appendChild(themeBtn);
      updateThemeBtn(document.documentElement.getAttribute('data-theme') || 'porcelain');
    }

    if (!document.getElementById('wb-help-btn')) {
      const helpBtn = document.createElement('button');
      helpBtn.id = 'wb-help-btn';
      helpBtn.type = 'button';
      helpBtn.className = 'theme-toggle';
      helpBtn.textContent = '?';
      helpBtn.title = '快捷键与阅读偏好 (?)';
      helpBtn.setAttribute('aria-label', '快捷键与阅读偏好');
      helpBtn.addEventListener('click', openHelpDialog);
      tools.appendChild(helpBtn);
    }
  }

  function refreshMasteryRing() {
    const fill = document.getElementById('wb-ring-fill');
    const pctEl = document.getElementById('wb-ring-pct');
    if (!fill || !pctEl) return;
    const stats = getGlobalProgressStats();
    const circ = 2 * Math.PI * 8;
    fill.setAttribute('stroke-dashoffset', (circ * (1 - stats.pct / 100)).toFixed(2));
    pctEl.textContent = `${stats.pct}%`;
  }

  // 4. Command Palette (with Quick Actions + 868 Deep Anchors)
  let cmdDialog = null;
  let cmdActiveIndex = 0;
  let cmdFlatItems = [];

  function buildSearchCorpus() {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return [];
    const prog = loadProgress();
    const entries = [
      { kind: 'actions', group: '快捷命令 · QUICK ACTIONS', no: 'ACT', title: '切换界面主题（青瓷黛蓝 / 深海蓝图 / 宣纸墨韵）', meta: '快捷键 T', action: cycleTheme, search: 'theme 主题 青瓷 蓝图 墨韵 porcelain midnight ink' },
      { kind: 'actions', group: '快捷命令 · QUICK ACTIONS', no: 'ACT', title: '切换专注阅读模式（隐藏双侧边栏）', meta: '快捷键 Z', action: toggleFocusMode, search: 'focus 专注 阅读 zen mode' },
      { kind: 'harness', group: '交互演练工作台', no: 'LAB', title: 'Agent Harness 实时单步沙箱演练场 · 6 大架构与 A/B 对抗', meta: '演练场', url: toSiteUrl('playground.html'), search: 'playground 演练场 沙箱 单步调试 a/b 对抗 pi opencode cline codex goose openhands' },
      { kind: 'chapters', group: '交互演练工作台', no: 'QUIZ', title: '工程自测刷题与笔记台 · 全站 19 门课 190 道检查点', meta: '自测台', url: toSiteUrl('study.html'), search: 'study quiz 自测 刷题 面试 检查点 笔记 收藏 复习 190' },
      { kind: 'chapters', group: '交互演练工作台', no: 'MAP', title: '全栈 AI 系统知识图谱与按角色定制学习路线规划器', meta: '知识图谱', url: toSiteUrl('graph.html'), search: 'graph map 图谱 路线 规划 角色 kv cache 沙箱 aci mcp' },
      { kind: 'harness', group: '交互演练工作台', no: 'BUILD', title: '融合版 Harness 架构生成器 · 六层混搭与 Python 骨架导出', meta: '架构生成器', url: toSiteUrl('builder.html'), search: 'builder fusion 架构 生成器 adr starter 配方 混搭 python' },
      { kind: 'harness', group: '专题总览', no: '01', title: 'Agent Harness 工程体系大专题 · 7 门开源子课总览', meta: '大专题中枢', url: toSiteUrl('courses/harness/index.html'), search: 'agent harness 工程体系 dsh pi opencode cline codex goose openhands s01 s06 大专题' }
    ];

    for (const track of cat.tracks) {
      entries.push({
        kind: track.domain === 'harness' ? 'harness' : 'chapters',
        group: '专题总览',
        no: track.code,
        title: `${track.title} · ${track.shortTitle}`,
        meta: `${track.items.length} 篇`,
        url: toSiteUrl(track.url),
        search: `${track.code} ${track.title} ${track.shortTitle} ${track.tagline}`.toLowerCase(),
        done: false
      });
    }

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
    cmdDialog.setAttribute('aria-label', '全站速查与快捷命令');
    cmdDialog.innerHTML = `
      <div class="cmd-header">
        ${SEARCH_SVG}
        <input class="cmd-input" type="text" placeholder="搜索 19 门课程、950+ 个小节、源码或命令（如 FlashAttention、3D 并行、DiT、GRPO）…" autocomplete="off" />
        <span class="cmd-esc">ESC</span>
      </div>
      <div class="cmd-filters" role="tablist">
        <button type="button" class="cmd-filter-btn active" data-filter="all">全部</button>
        <button type="button" class="cmd-filter-btn" data-filter="harness">Agent Harness</button>
        <button type="button" class="cmd-filter-btn" data-filter="chapters">全部讲义</button>
        <button type="button" class="cmd-filter-btn" data-filter="docs">源码与文档</button>
      </div>
      <div class="cmd-results" role="listbox"></div>
      <div class="cmd-footer">
        <span><kbd>↑</kbd> <kbd>↓</kbd> 选择 · <kbd>Enter</kbd> 执行 · <kbd>T</kbd> 换主题 · <kbd>Z</kbd> 专注</span>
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

    function executeItem(item) {
      cmdDialog.close();
      if (item.action) item.action();
      else if (item.url) window.location.href = item.url;
    }

    function render(query) {
      let corpus = buildSearchCorpus();
      if (activeFilter === 'harness') corpus = corpus.filter(e => e.kind === 'harness');
      else if (activeFilter === 'chapters') corpus = corpus.filter(e => e.kind === 'chapters' || e.kind === 'harness');
      else if (activeFilter === 'docs') corpus = corpus.filter(e => e.kind === 'docs');

      const q = (query || '').trim().toLowerCase();
      const terms = q ? q.split(/\s+/) : [];
      const filtered = terms.length ? corpus.filter(e => terms.every(t => e.search.includes(t))) : corpus.slice(0, 32);

      cmdFlatItems = filtered;
      cmdActiveIndex = 0;

      if (!filtered.length) {
        resultsEl.innerHTML = '<div class="cmd-empty">没有找到匹配内容，试试换个关键词（如 GRPO、Mem0、Barge-In、MLX）。</div>';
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
          <a class="cmd-item${idx === 0 ? ' active' : ''}" data-idx="${idx}" href="${item.url || '#'}">
            <span class="cmd-item-left">
              <span class="cmd-item-no">${escapeHtml(item.no)}</span>
              <span class="cmd-item-title">${highlightTitle(item.title, terms)}</span>
            </span>
            <span class="cmd-item-meta">${item.done ? '<span class="cmd-done-dot">✓</span>' : ''}${escapeHtml(item.meta)}</span>
          </a>
        `;
      });
      resultsEl.innerHTML = html;
      resultsEl.querySelectorAll('.cmd-item').forEach(el => {
        el.addEventListener('click', (e) => {
          const item = cmdFlatItems[Number(el.dataset.idx)];
          if (item && item.action) {
            e.preventDefault();
            executeItem(item);
          }
        });
      });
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
      } else if (e.key === 'Enter' && cmdFlatItems[cmdActiveIndex]) {
        e.preventDefault();
        executeItem(cmdFlatItems[cmdActiveIndex]);
      }
    });

    function syncActiveItem() {
      const nodes = resultsEl.querySelectorAll('.cmd-item');
      nodes.forEach((n, i) => {
        n.classList.toggle('active', i === cmdActiveIndex);
        if (i === cmdActiveIndex) n.scrollIntoView({ block: 'nearest' });
      });
    }

    cmdDialog.addEventListener('click', (e) => { if (e.target === cmdDialog) cmdDialog.close(); });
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

  // 5. Reading Page Enhancement + Floating Frosted Reading Dock
  function enhanceReadingPage() {
    const article = document.querySelector('article.lesson, article.foundation-article');
    if (!article) return;

    const currentPath = normalizePath(window.location.pathname);
    const match = findCatalogItem(currentPath);
    const prog = loadProgress();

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

    const bar = document.createElement('div');
    bar.className = 'read-progress';
    document.body.appendChild(bar);

    const dock = document.createElement('div');
    dock.className = 'wb-reading-dock';
    dock.setAttribute('aria-label', '浮动阅读控制条');
    dock.innerHTML = `
      <span class="wb-dock-pct" id="wb-dock-pct">0%</span>
      <button type="button" class="wb-dock-btn" id="wb-dock-focus" title="专注模式 (Z)">专注</button>
      <button type="button" class="wb-dock-btn" id="wb-dock-notes" title="本章笔记 (N)">笔记</button>
      <button type="button" class="wb-dock-btn" id="wb-dock-master" title="标记掌握 (M)">✓ 掌握</button>
      <button type="button" class="wb-dock-btn" id="wb-dock-cmd" title="全局搜索 (⌘K)">⌘K</button>
    `;
    document.body.appendChild(dock);

    const updateScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 0 ? Math.min(100, Math.max(0, (window.scrollY / h) * 100)) : 0;
      bar.style.width = pct.toFixed(1) + '%';
      const pctLabel = document.getElementById('wb-dock-pct');
      if (pctLabel) pctLabel.textContent = `${Math.round(pct)}%`;
      dock.classList.toggle('visible', window.scrollY > 280);
    };
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();

    dock.querySelector('#wb-dock-focus').addEventListener('click', toggleFocusMode);
    dock.querySelector('#wb-dock-cmd').addEventListener('click', openCommandPalette);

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
          <button type="button" class="focus-btn" id="wb-notes-btn" title="打开本章个人笔记与收藏 (N)">笔记</button>
          <button type="button" class="focus-btn" id="wb-focus-btn" title="切换专注阅读模式 (Z)">专注</button>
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
      const refreshNoteBadge = () => {
        const ns = loadNotesStore();
        const hasNote = Boolean((ns.notes[currentPath] || '').trim());
        const starred = Boolean(ns.stars[currentPath]);
        notesBtn.textContent = (starred ? '★ ' : '') + (hasNote ? '笔记·已记' : '笔记');
        notesBtn.classList.toggle('active', hasNote || starred);
      };
      refreshNoteBadge();
      const openNotes = () => openNotesDrawer(currentPath, match.item.title, refreshNoteBadge);
      notesBtn.addEventListener('click', openNotes);
      dock.querySelector('#wb-dock-notes').addEventListener('click', openNotes);

      studyBar.querySelector('#wb-focus-btn').addEventListener('click', toggleFocusMode);

      const btn = studyBar.querySelector('#wb-master-btn');
      const toggleMaster = () => {
        const p = loadProgress();
        const nextState = !p.done[currentPath];
        if (nextState) p.done[currentPath] = Date.now();
        else delete p.done[currentPath];
        saveProgress(p);
        btn.classList.toggle('is-done', nextState);
        btn.querySelector('span').textContent = nextState ? '已掌握' : '标记已掌握';
        syncSidebarDoneBadges();
        refreshMasteryRing();
      };
      btn.addEventListener('click', toggleMaster);
      dock.querySelector('#wb-dock-master').addEventListener('click', () => {
        toggleMaster();
        showToast(btn.classList.contains('is-done') ? '已标记为掌握 ✓' : '已取消掌握标记');
      });
    } else {
      dock.querySelector('#wb-dock-notes').style.display = 'none';
      dock.querySelector('#wb-dock-master').style.display = 'none';
    }

    const headings = Array.from(article.querySelectorAll('h2'));
    const container = article.parentElement;
    if (headings.length >= 2 && container && !container.querySelector('.lesson-toc')) {
      const toc = document.createElement('aside');
      toc.className = 'lesson-toc';
      toc.setAttribute('aria-label', '本页大纲');
      let linksHtml = '<div class="lesson-toc-title">ON THIS PAGE</div>';
      headings.forEach((h, i) => {
        if (!h.id) h.id = `sec-${i + 1}`;
        linksHtml += `<a href="#${h.id}" data-toc-id="${h.id}">${escapeHtml(h.textContent.trim())}</a>`;
      });
      toc.innerHTML = linksHtml;
      container.appendChild(toc);

      const tocLinks = Array.from(toc.querySelectorAll('a'));
      const setActive = (id) => tocLinks.forEach(a => a.classList.toggle('active', a.dataset.tocId === id));
      if (headings[0]) setActive(headings[0].id);

      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) { setActive(entry.target.id); break; }
        }
      }, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
      headings.forEach(h => observer.observe(h));
    }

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

    if (sidebar && !document.querySelector('.mobile-nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'mobile-nav-toggle';
      toggle.innerHTML = '<span>章节目录</span><span>展开 / 收起 ▾</span>';
      sidebar.classList.add('is-collapsed');
      toggle.addEventListener('click', () => sidebar.classList.toggle('is-collapsed'));
      sidebar.parentNode.insertBefore(toggle, sidebar);
    }

    syncSidebarDoneBadges();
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

  function renderProgressWidgets() {
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!cat) return;
    const prog = loadProgress();

    document.querySelectorAll('[data-track-progress]').forEach(el => {
      const track = cat.tracks.find(t => t.id === el.getAttribute('data-track-progress'));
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

    document.querySelectorAll('[data-domain-progress]').forEach(el => {
      const domainTracks = cat.tracks.filter(t => t.domain === el.getAttribute('data-domain-progress'));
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

    const resumeSlot = document.getElementById('wb-resume-slot');
    if (resumeSlot && prog.last && prog.last.path) {
      resumeSlot.innerHTML = `
        <a class="wb-resume" href="${toSiteUrl(prog.last.path)}">
          <div>
            <div class="wb-resume-meta">CONTINUE READING · ${escapeHtml(prog.last.trackTitle)}</div>
            <div class="wb-resume-title">${escapeHtml(prog.last.no)} · ${escapeHtml(prog.last.title)}</div>
          </div>
          <span class="wb-resume-go">继续阅读 →</span>
        </a>
      `;
    }
    syncSidebarDoneBadges();
  }

  function bindCardSpotlights() {
    document.querySelectorAll('.wb-track-card, .wb-studio-card, .foundation-card').forEach(card => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  function bindHomepageTrackFilters() {
    const bar = document.getElementById('wb-track-filters');
    if (!bar) return;
    const pills = bar.querySelectorAll('.wb-filter-pill');
    const cards = document.querySelectorAll('.wb-tracks-grid .wb-track-card');
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        const cat = pill.dataset.cat || 'all';
        pills.forEach(p => p.classList.toggle('active', p === pill));
        cards.forEach(card => {
          const match = cat === 'all' || (card.dataset.cat || '').split(',').includes(cat);
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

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

  function bindSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const id = a.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
      });
    });
  }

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
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        cycleTheme();
      } else if (e.key === '[') {
        const prev = document.querySelector('.lesson-footer a:first-child, .foundation-next a:first-child');
        if (prev && prev.href) { e.preventDefault(); window.location.href = prev.href; }
      } else if (e.key === ']') {
        const next = document.querySelector('.lesson-footer a.next, .foundation-next a:last-child');
        if (next && next.href) { e.preventDefault(); window.location.href = next.href; }
      } else if (e.key === 'z' || e.key === 'Z') {
        if (document.getElementById('wb-focus-btn')) { e.preventDefault(); toggleFocusMode(); }
      } else if (e.key === 'n' || e.key === 'N') {
        const nb = document.getElementById('wb-notes-btn');
        if (nb) { e.preventDefault(); nb.click(); }
      } else if (e.key === '?') {
        e.preventDefault();
        openHelpDialog();
      } else if (e.key === 'Escape') {
        const bd = document.getElementById('wb-notes-backdrop');
        const dr = document.getElementById('wb-notes-drawer');
        if (bd && dr && dr.classList.contains('open')) { bd.classList.remove('open'); dr.classList.remove('open'); }
      }
    });
  }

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
          <strong>AI Fieldnotes 快捷键与阅读偏好</strong>
          <button type="button" class="wb-mini-btn" id="wb-help-close">ESC 关闭</button>
        </div>
        <div class="help-body">
          <div class="help-grid">
            <div class="help-row"><span>全局速查（含 868 小节）</span><span><kbd>⌘K</kbd> / <kbd>/</kbd></span></div>
            <div class="help-row"><span>切换三套主题（青瓷/蓝图/墨韵）</span><kbd>T</kbd></div>
            <div class="help-row"><span>专注阅读模式（居中单栏）</span><kbd>Z</kbd></div>
            <div class="help-row"><span>打开本章个人笔记与收藏</span><kbd>N</kbd></div>
            <div class="help-row"><span>标记 / 取消本章已掌握</span><kbd>M</kbd></div>
            <div class="help-row"><span>上一章 / 下一章快速翻页</span><span><kbd>[</kbd> / <kbd>]</kbd></span></div>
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
          <a href="${toSiteUrl('study.html')}" style="color:var(--accent-ink);text-decoration:none;font-weight:600;">查看全部笔记与 190 题刷题台 →</a>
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
        try { await navigator.clipboard.writeText(url); showToast('已复制本节锚点链接 ✓'); }
        catch { window.location.hash = h.id; }
        history.replaceState(null, '', `#${h.id}`);
      });
      h.appendChild(a);
    });
  }

  function renderGlobalProgressDashboard() {
    const resumeSlot = document.getElementById('wb-resume-slot');
    const cat = window.AI_NOTEBOOK_CATALOG;
    if (!resumeSlot || !cat || document.getElementById('wb-global-bar')) return;

    const stats = getGlobalProgressStats();
    const bar = document.createElement('div');
    bar.id = 'wb-global-bar';
    bar.className = 'wb-global-bar';
    bar.innerHTML = `
      <div class="wb-global-top">
        <span>全站学习总进度：<strong>${stats.done} / ${stats.total}</strong> 篇（${stats.pct}%）</span>
        <div class="wb-global-actions">
          <button type="button" class="wb-mini-btn" id="wb-export-prog">导出进度</button>
          <button type="button" class="wb-mini-btn" id="wb-import-prog">导入恢复</button>
        </div>
      </div>
      <div class="wb-progress-bar"><div class="wb-progress-fill" style="width:${stats.pct}%"></div></div>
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
          } catch { showToast('导入失败：JSON 格式无效'); }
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
    bindCardSpotlights();
    bindHomepageTrackFilters();
    interceptMarkdownLinks();
    bindSmoothAnchors();
    wrapResponsiveTables();
    enhanceRangeSliders();
    enhanceHeadingAnchors();
    mountBackToTop();
    bindReadingHotkeys();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.AIWorkbench = { openCommandPalette, applyTheme, cycleTheme };
})();
