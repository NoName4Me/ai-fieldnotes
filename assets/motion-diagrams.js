/* ==========================================================================
   AI Fieldnotes · Looping Motion Diagrams (Zero-Dependency SVG Animations)
   5 High-Impact Visuals Only — Designed for 80/20 Instant Intuition
   ========================================================================== */
(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, text = '') => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    if (text) node.textContent = text;
    return node;
  };

  function ensureStyles() {
    if (document.getElementById('wb-motion-styles')) return;
    const style = document.createElement('style');
    style.id = 'wb-motion-styles';
    style.textContent = `
      .motion-card {
        margin: 30px 0 34px;
        background: var(--surface, #fff);
        border: 1px solid var(--line-strong, rgba(13,19,33,.165));
        border-top: 3px solid var(--accent-2, #0e7c6b);
        border-radius: var(--radius-lg, 14px);
        overflow: hidden;
        box-shadow: var(--shadow-md, 0 10px 28px rgba(13,19,33,.065));
      }
      .motion-head {
        display: flex; align-items: center; justify-content: space-between;
        gap: 12px; flex-wrap: wrap; padding: 13px 20px;
        background: var(--bg-subtle, #ebeff5);
        border-bottom: 1px solid var(--line, rgba(13,19,33,.09));
      }
      .motion-title { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
      .motion-dot {
        width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0;
        background: var(--accent-2, #0e7c6b);
        box-shadow: 0 0 0 3px var(--info-soft, rgba(14,124,107,.12));
        animation: wb-motion-pulse 2s ease-in-out infinite;
      }
      .motion-card.is-paused .motion-dot { animation: none; background: var(--muted, #6c778b); box-shadow: none; }
      @keyframes wb-motion-pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.45;transform:scale(.85)} }
      .motion-title b { font-family: var(--display); font-size: 15px; font-weight: 700; color: var(--ink); line-height: 1.35; }
      .motion-title .motion-tag {
        font-family: var(--mono); font-size: 10.5px; font-weight: 600; color: var(--muted);
        background: var(--surface, #fff); border: 1px solid var(--line, rgba(13,19,33,.09));
        padding: 2px 8px; border-radius: 999px; text-transform: uppercase; letter-spacing: .04em; white-space: nowrap;
      }
      .motion-controls { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .motion-card .motion-controls button.motion-btn {
        cursor: pointer; padding: 4px 11px !important; font-family: var(--sans) !important;
        font-size: 12px !important; font-weight: 600 !important; line-height: 1.4 !important;
        border-radius: 999px !important; border: 1px solid var(--line-strong) !important;
        background: var(--surface) !important; color: var(--ink-secondary) !important;
        box-shadow: var(--shadow-sm); transition: all 140ms var(--ease);
      }
      .motion-card .motion-controls button.motion-btn:hover {
        border-color: var(--accent-border) !important; color: var(--ink) !important; background: var(--surface-hover) !important;
      }
      .motion-card .motion-controls button.motion-btn.active {
        background: var(--accent) !important; color: var(--accent-on) !important; border-color: transparent !important;
      }
      .motion-stage { padding: 18px 20px 14px; background: var(--surface, #fff); }
      .motion-stage svg { display: block; width: 100%; height: auto; overflow: visible; }
      .motion-caption {
        padding: 12px 20px 15px; font-size: 13.5px; line-height: 1.7; color: var(--ink-secondary);
        border-top: 1px solid var(--line, rgba(13,19,33,.09)); background: var(--bg, #f5f7fa);
      }
      .motion-caption strong, .motion-caption b { color: var(--ink); }
    `;
    document.head.appendChild(style);
  }

  function setupCard(container, { title, tag, modes, caption, build }) {
    ensureStyles();
    container.innerHTML = '';
    const head = document.createElement('div');
    head.className = 'motion-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'motion-title';
    titleWrap.innerHTML = `<span class="motion-dot"></span><b>${title}</b><span class="motion-tag">${tag}</span>`;

    const controls = document.createElement('div');
    controls.className = 'motion-controls';

    let activeMode = modes && modes.length ? modes[0].id : 'default';
    const modeBtns = [];
    if (modes && modes.length) {
      modes.forEach((m, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'motion-btn';
        b.textContent = m.label;
        if (i === 0) b.classList.add('active');
        b.addEventListener('click', () => {
          activeMode = m.id;
          modeBtns.forEach(x => x.classList.toggle('active', x === b));
          if (api.onMode) api.onMode(activeMode);
        });
        controls.appendChild(b);
        modeBtns.push(b);
      });
    }

    let paused = false;
    let inView = true;
    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'motion-btn';
    toggleBtn.textContent = '暂停';
    toggleBtn.addEventListener('click', () => {
      paused = !paused;
      container.classList.toggle('is-paused', paused);
      toggleBtn.textContent = paused ? '继续' : '暂停';
    });
    controls.appendChild(toggleBtn);

    head.appendChild(titleWrap);
    head.appendChild(controls);

    const stage = document.createElement('div');
    stage.className = 'motion-stage';

    const cap = document.createElement('div');
    cap.className = 'motion-caption';
    cap.innerHTML = caption;

    container.appendChild(head);
    container.appendChild(stage);
    container.appendChild(cap);

    const api = build(stage, cap);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        inView = entries[0].isIntersecting;
      }, { threshold: 0.1 });
      io.observe(container);
    }

    let last = performance.now();
    let elapsed = 0;
    function frame(now) {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      if (!paused && inView) {
        elapsed += dt;
        api.tick(elapsed, dt, activeMode);
      }
      requestAnimationFrame(frame);
    }
    api.tick(0, 0, activeMode);
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------------
     1. LLM: Prefill (Parallel Burst) vs Decode (Sequential + KV Cache Scan)
     ------------------------------------------------------------------------ */
  function mountPrefillDecode(container) {
    setupCard(container, {
      title: '动图演示：大模型回答一次问题的“两步走”',
      tag: 'PREFILL vs DECODE · KV CACHE',
      caption: '<strong>看懂关键对比：</strong>前半程 <b>Prefill</b> 一口气并行吞完整个提问（算力瞬间打满，写下初始笔记）；后半程 <b>Decode</b> 每吐 1 个字，都必须把前面全部 <b>KV 笔记</b> 从显存扫一遍（算力大部分在发呆，卡在翻笔记的显存带宽）。',
      build(stage) {
        const svg = el('svg', { viewBox: '0 0 760 250', role: 'img', 'aria-label': 'Prefill 并行预填充与 Decode 逐字解码动图' });

        // Top phase banner
        const phaseBg = el('rect', { x: 14, y: 10, width: 732, height: 34, rx: 8, fill: 'var(--bg-subtle)', stroke: 'var(--line)' });
        const phaseTxt = el('text', { x: 28, y: 32, fill: 'var(--ink)', 'font-size': 13.5, 'font-weight': 700 }, '');
        const phaseSub = el('text', { x: 732, y: 32, 'text-anchor': 'end', fill: 'var(--accent-ink)', 'font-size': 12, 'font-weight': 700 }, '');
        svg.append(phaseBg, phaseTxt, phaseSub);

        // Prompt & Output token row
        svg.append(el('text', { x: 18, y: 68, fill: 'var(--muted)', 'font-size': 11.5, 'font-weight': 700 }, '输入提问（Prompt）'));
        svg.append(el('text', { x: 356, y: 68, fill: 'var(--muted)', 'font-size': 11.5, 'font-weight': 700 }, '逐字生成的回答（Output）'));

        const promptTokens = ['解释', '什么是', 'KV', '缓存'];
        const outTokens = ['它', '像', '草稿', '笔记'];
        const pBoxes = [];
        promptTokens.forEach((t, i) => {
          const x = 18 + i * 78;
          const g = el('g');
          const r = el('rect', { x, y: 76, width: 70, height: 34, rx: 6, fill: 'var(--bg)', stroke: 'var(--line-strong)' });
          const tx = el('text', { x: x + 35, y: 98, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 13, 'font-weight': 600 }, t);
          g.append(r, tx);
          svg.append(g);
          pBoxes.push({ r, tx, cx: x + 35 });
        });

        const oBoxes = [];
        outTokens.forEach((t, i) => {
          const x = 356 + i * 96;
          const g = el('g');
          const r = el('rect', { x, y: 76, width: 84, height: 34, rx: 6, fill: 'var(--bg)', stroke: 'var(--line)', 'stroke-dasharray': '4 3', opacity: 0.35 });
          const tx = el('text', { x: x + 42, y: 98, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 13, 'font-weight': 700, opacity: 0 }, t);
          g.append(r, tx);
          svg.append(g);
          oBoxes.push({ r, tx, cx: x + 42 });
        });

        // KV Cache notebook bar
        svg.append(el('text', { x: 18, y: 138, fill: 'var(--muted)', 'font-size': 11.5, 'font-weight': 700 }, '显存里的 KV Cache 草稿本（越聊越长，每吐 1 个字都要重扫一遍）'));
        const kvSlots = [];
        for (let i = 0; i < 8; i++) {
          const x = 18 + i * 90;
          const r = el('rect', { x, y: 146, width: 82, height: 28, rx: 5, fill: 'var(--bg)', stroke: 'var(--line)', opacity: 0.28 });
          const tx = el('text', { x: x + 41, y: 164, 'text-anchor': 'middle', fill: 'var(--ink-secondary)', 'font-size': 11, 'font-family': 'var(--mono)' }, `KV #${i + 1}`);
          svg.append(r, tx);
          kvSlots.push({ r, tx, x });
        }
        // Scanning beam over KV cache
        const scanBeam = el('rect', { x: 18, y: 144, width: 22, height: 32, rx: 4, fill: 'var(--warn)', opacity: 0 });
        svg.append(scanBeam);

        // Two utilization meters at bottom
        svg.append(el('text', { x: 18, y: 204, fill: 'var(--ink-secondary)', 'font-size': 12, 'font-weight': 600 }, 'GPU 算力利用率（计算）'));
        svg.append(el('rect', { x: 168, y: 193, width: 185, height: 14, rx: 7, fill: 'var(--bg-subtle)', stroke: 'var(--line)' }));
        const compBar = el('rect', { x: 168, y: 193, width: 10, height: 14, rx: 7, fill: 'var(--accent)' });
        const compPct = el('text', { x: 362, y: 204, fill: 'var(--ink)', 'font-size': 12, 'font-family': 'var(--mono)', 'font-weight': 700 }, '0%');

        svg.append(el('text', { x: 422, y: 204, fill: 'var(--ink-secondary)', 'font-size': 12, 'font-weight': 600 }, '显存带宽占用（翻笔记）'));
        svg.append(el('rect', { x: 564, y: 193, width: 135, height: 14, rx: 7, fill: 'var(--bg-subtle)', stroke: 'var(--line)' }));
        const bwBar = el('rect', { x: 564, y: 193, width: 10, height: 14, rx: 7, fill: 'var(--warn)' });
        const bwPct = el('text', { x: 708, y: 204, fill: 'var(--ink)', 'font-size': 12, 'font-family': 'var(--mono)', 'font-weight': 700 }, '0%');
        svg.append(compBar, compPct, bwBar, bwPct);

        // Cycle progress dots
        const footTxt = el('text', { x: 18, y: 234, fill: 'var(--muted)', 'font-size': 11.5 }, '');
        svg.append(footTxt);

        stage.appendChild(svg);

        // 9.5s cycle: 0..2.5s Prefill, 2.5..8.5s Decode (4 steps x 1.5s), 8.5..9.5s Pause
        return {
          tick(t) {
            const c = t % 9.5;
            if (c < 2.5) {
              const p = c / 2.5;
              phaseTxt.textContent = '阶段 1 · Prefill（预填充）：4 个输入词同时并行算完，一次写入 4 格笔记';
              phaseSub.textContent = '算力密集 · 决定首字延迟 TTFT';
              pBoxes.forEach(b => {
                b.r.setAttribute('fill', 'var(--accent-soft)');
                b.r.setAttribute('stroke', 'var(--accent)');
                b.r.setAttribute('stroke-width', 1.8);
              });
              oBoxes.forEach(b => {
                b.r.setAttribute('fill', 'var(--bg)');
                b.r.setAttribute('stroke', 'var(--line)');
                b.r.setAttribute('stroke-dasharray', '4 3');
                b.r.setAttribute('opacity', 0.35);
                b.tx.setAttribute('opacity', 0);
              });
              kvSlots.forEach((s, i) => {
                const filled = i < 4 && p > 0.25;
                s.r.setAttribute('fill', filled ? 'var(--accent-soft)' : 'var(--bg)');
                s.r.setAttribute('stroke', filled ? 'var(--accent)' : 'var(--line)');
                s.r.setAttribute('opacity', filled ? 1 : 0.28);
              });
              scanBeam.setAttribute('opacity', 0);
              const cv = Math.round(88 + Math.sin(p * Math.PI) * 8);
              const bv = 35;
              compBar.setAttribute('width', (185 * cv) / 100);
              compPct.textContent = cv + '%';
              bwBar.setAttribute('width', (135 * bv) / 100);
              bwPct.textContent = bv + '%';
              footTxt.textContent = '当前状态：GPU 所有核心齐发力，一次性消化整段 Prompt 并生成初始 KV Cache。';
            } else {
              const dc = Math.min(5.99, c - 2.5);
              const step = Math.min(3, Math.floor(dc / 1.5)); // 0,1,2,3
              const sub = (dc - step * 1.5) / 1.5; // 0..1 within step
              const kvCount = 4 + step + (sub > 0.72 ? 1 : 0);

              phaseTxt.textContent = `阶段 2 · Decode（逐字解码）：正在吐第 ${step + 1} 个词「${outTokens[step]}」`;
              phaseSub.textContent = '显存带宽密集 · 决定吐字速度 TPOT';

              pBoxes.forEach(b => {
                b.r.setAttribute('fill', 'var(--bg)');
                b.r.setAttribute('stroke', 'var(--line-strong)');
                b.r.setAttribute('stroke-width', 1);
              });
              oBoxes.forEach((b, i) => {
                const visible = i < step || (i === step && sub > 0.65);
                const active = i === step;
                b.r.setAttribute('fill', active ? 'var(--warn-soft)' : (visible ? 'var(--success-soft)' : 'var(--bg)'));
                b.r.setAttribute('stroke', active ? 'var(--warn)' : (visible ? 'var(--success)' : 'var(--line)'));
                b.r.setAttribute('stroke-dasharray', visible || active ? 'none' : '4 3');
                b.r.setAttribute('opacity', visible || active ? 1 : 0.35);
                b.tx.setAttribute('opacity', visible ? 1 : 0);
              });

              kvSlots.forEach((s, i) => {
                const filled = i < kvCount;
                const isNew = i === 4 + step && sub > 0.72;
                s.r.setAttribute('fill', isNew ? 'var(--success-soft)' : (filled ? 'var(--info-soft)' : 'var(--bg)'));
                s.r.setAttribute('stroke', isNew ? 'var(--success)' : (filled ? 'var(--info)' : 'var(--line)'));
                s.r.setAttribute('opacity', filled ? 1 : 0.25);
              });

              // Sweep beam across existing KV slots during 0..0.7
              if (sub < 0.72 && c < 8.5) {
                const scanWidth = (4 + step) * 90 - 16;
                scanBeam.setAttribute('x', 18 + sub / 0.72 * Math.max(20, scanWidth - 22));
                scanBeam.setAttribute('opacity', 0.45);
              } else {
                scanBeam.setAttribute('opacity', 0);
              }

              const cv = 12;
              const bv = c < 8.5 ? 92 : 20;
              compBar.setAttribute('width', (185 * cv) / 100);
              compPct.textContent = cv + '%';
              bwBar.setAttribute('width', (135 * bv) / 100);
              bwPct.textContent = bv + '%';
              footTxt.textContent = `当前状态：每吐 1 个新字都要重扫前面 ${4 + step} 格 KV 笔记——显存总线拉满，算力核心却在等数据。`;
            }
          }
        };
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. LLM: FlashAttention (SRAM Tiling) vs Standard Attention (HBM Shuttle)
     ------------------------------------------------------------------------ */
  function mountFlashAttention(container) {
    setupCard(container, {
      title: '动图演示：FlashAttention 为什么“一分计算没少，速度却快几倍”？',
      tag: 'IO-AWARE · HBM vs ON-CHIP SRAM',
      caption: '<strong>看懂核心差别：</strong>左边传统做法反复把庞大的 <code>N×N</code> 中间分数表写回慢速 <b>HBM 主显存</b> 再读出来；右边 <b>FlashAttention</b> 切成小块塞进极快的片上 <b>SRAM</b> 一次算完，绝不落盘巨表，数学结果 100% 等价！',
      build(stage) {
        const svg = el('svg', { viewBox: '0 0 760 220', role: 'img', 'aria-label': '标准注意力与 FlashAttention 显存搬运动态对比' });

        // Left pane: Standard Attention
        svg.append(el('rect', { x: 10, y: 8, width: 358, height: 204, rx: 10, fill: 'var(--bg)', stroke: 'var(--line-strong)' }));
        svg.append(el('text', { x: 24, y: 30, fill: 'var(--danger)', 'font-size': 13, 'font-weight': 700 }, '传统标准注意力（反复搬运 N×N 巨表）'));

        // Left HBM & SRAM boxes
        svg.append(el('rect', { x: 24, y: 44, width: 112, height: 120, rx: 7, fill: 'var(--danger-soft)', stroke: 'var(--danger)' }));
        svg.append(el('text', { x: 80, y: 64, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12, 'font-weight': 700 }, '慢速 HBM 显存'));
        svg.append(el('text', { x: 80, y: 80, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '大但搬运慢'));
        // Huge N x N matrix inside HBM
        const stdMat = el('rect', { x: 40, y: 92, width: 80, height: 58, rx: 4, fill: 'var(--danger)', opacity: 0.22, stroke: 'var(--danger)', 'stroke-dasharray': '3 2' });
        const stdMatTxt = el('text', { x: 80, y: 125, 'text-anchor': 'middle', fill: 'var(--danger)', 'font-size': 11.5, 'font-weight': 700 }, 'N×N 巨表');
        svg.append(stdMat, stdMatTxt);

        svg.append(el('rect', { x: 244, y: 58, width: 108, height: 92, rx: 7, fill: 'var(--surface)', stroke: 'var(--line-strong)' }));
        svg.append(el('text', { x: 298, y: 82, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12, 'font-weight': 700 }, 'GPU 计算核心'));
        svg.append(el('text', { x: 298, y: 100, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '算完写回 HBM'));
        svg.append(el('text', { x: 298, y: 116, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '再读回来 Softmax'));

        // Highway arrows left
        svg.append(el('line', { x1: 140, y1: 104, x2: 240, y2: 104, stroke: 'var(--line-strong)', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
        const stdPacket = el('rect', { x: 148, y: 90, width: 46, height: 28, rx: 5, fill: 'var(--danger)' });
        const stdPktTxt = el('text', { x: 171, y: 108, 'text-anchor': 'middle', fill: '#fff', 'font-size': 10.5, 'font-weight': 700 }, 'N×N');
        svg.append(stdPacket, stdPktTxt);
        const stdFoot = el('text', { x: 24, y: 192, fill: 'var(--danger)', 'font-size': 11.5, 'font-weight': 600 }, '显存占用 O(N²) · 大量时间卡在来回搬运');
        svg.append(stdFoot);

        // Right pane: FlashAttention
        svg.append(el('rect', { x: 392, y: 8, width: 358, height: 204, rx: 10, fill: 'var(--bg)', stroke: 'var(--accent-border)' }));
        svg.append(el('text', { x: 406, y: 30, fill: 'var(--accent-ink)', 'font-size': 13, 'font-weight': 700 }, 'FlashAttention（切小块在片上一次算完）'));

        svg.append(el('rect', { x: 406, y: 44, width: 96, height: 120, rx: 7, fill: 'var(--surface)', stroke: 'var(--line-strong)' }));
        svg.append(el('text', { x: 454, y: 64, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 12, 'font-weight': 700 }, 'HBM 显存'));
        svg.append(el('text', { x: 454, y: 82, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '只存 Q/K/V'));
        svg.append(el('text', { x: 454, y: 98, 'text-anchor': 'middle', fill: 'var(--success)', 'font-size': 10.5, 'font-weight': 700 }, '绝不落盘 N×N'));

        // Fast SRAM box
        const sramBox = el('rect', { x: 586, y: 44, width: 148, height: 120, rx: 7, fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 1.8 });
        svg.append(sramBox);
        svg.append(el('text', { x: 660, y: 64, 'text-anchor': 'middle', fill: 'var(--accent-ink)', 'font-size': 12, 'font-weight': 700 }, '极速片上 SRAM'));
        svg.append(el('text', { x: 660, y: 80, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '比 HBM 快 10 倍'));
        const tileIn = el('rect', { x: 604, y: 94, width: 112, height: 52, rx: 5, fill: 'var(--surface)', stroke: 'var(--accent)' });
        const tileTxt = el('text', { x: 660, y: 116, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11.5, 'font-weight': 700 }, '小块 #1 融合算完');
        const tileSub = el('text', { x: 660, y: 134, 'text-anchor': 'middle', fill: 'var(--success)', 'font-size': 10.5 }, 'Online Softmax');
        svg.append(tileIn, tileTxt, tileSub);

        svg.append(el('line', { x1: 506, y1: 104, x2: 582, y2: 104, stroke: 'var(--accent)', 'stroke-width': 2 }));
        const flashPkt = el('rect', { x: 514, y: 93, width: 32, height: 22, rx: 4, fill: 'var(--accent)' });
        const flashPktTxt = el('text', { x: 530, y: 108, 'text-anchor': 'middle', fill: '#fff', 'font-size': 10, 'font-weight': 700 }, 'Tile');
        svg.append(flashPkt, flashPktTxt);

        svg.append(el('text', { x: 406, y: 192, fill: 'var(--success)', 'font-size': 11.5, 'font-weight': 600 }, '显存降为 O(N) · 数学 100% 等价 · 提速 2–4 倍'));
        stage.appendChild(svg);

        return {
          tick(t) {
            // Left: slow heavy ping-pong shuttle (every 3.2s)
            const lc = (t % 3.2) / 3.2;
            const lx = lc < 0.5 ? (142 + (lc / 0.5) * 52) : (194 - ((lc - 0.5) / 0.5) * 52);
            stdPacket.setAttribute('x', lx);
            stdPktTxt.setAttribute('x', lx + 23);
            stdMat.setAttribute('opacity', 0.18 + Math.abs(Math.sin(t * 2)) * 0.28);

            // Right: rapid tiny tile zips in every 1.1s
            const rc = (t % 1.1) / 1.1;
            const tileIdx = (Math.floor(t / 1.1) % 4) + 1;
            const rx = 508 + Math.min(1, rc / 0.45) * 44;
            flashPkt.setAttribute('x', rx);
            flashPktTxt.setAttribute('x', rx + 16);
            flashPkt.setAttribute('opacity', rc < 0.55 ? 1 : 0.25);
            flashPktTxt.setAttribute('opacity', rc < 0.55 ? 1 : 0.25);
            tileTxt.textContent = `小块 #${tileIdx} 片上融合计算`;
            tileIn.setAttribute('stroke-width', rc > 0.45 ? 2.2 : 1);
          }
        };
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Hardware: CPU (4 Chefs) vs GPU (32-Core Lockstep) + Bandwidth Starvation
     ------------------------------------------------------------------------ */
  function mountCpuVsGpu(container) {
    setupCard(container, {
      title: '动图演示：CPU vs GPU 并行本质，以及“显存搬运饿死算力”',
      tag: 'PARALLELISM & MEMORY WALL',
      modes: [
        { id: 'compute', label: '模式 1：读长文档（算力吃满）' },
        { id: 'memory', label: '模式 2：逐字回复（卡在搬运）' }
      ],
      caption: '<strong>试着切换上方两个模式：</strong>左边的 <b>CPU</b> 靠 4 位全能主厨快速处理复杂分支；右边的 <b>GPU</b> 靠 32 人方阵同时算矩阵乘法——但一旦切到“逐字回复”，窄窄的显存传送带每次只送来一点数据，大半 GPU 核心只能干等！',
      build(stage) {
        const svg = el('svg', { viewBox: '0 0 760 220', role: 'img', 'aria-label': 'CPU 与 GPU 并行执行及显存瓶颈动图' });

        // Left: CPU
        svg.append(el('rect', { x: 10, y: 10, width: 250, height: 200, rx: 10, fill: 'var(--bg)', stroke: 'var(--line-strong)' }));
        svg.append(el('text', { x: 24, y: 32, fill: 'var(--ink)', 'font-size': 13, 'font-weight': 700 }, 'CPU（4 位全能米其林主厨）'));
        svg.append(el('text', { x: 24, y: 49, fill: 'var(--muted)', 'font-size': 11 }, '擅长复杂 if/else · 单人极快'));

        const cpuCores = [];
        for (let i = 0; i < 4; i++) {
          const cx = 24 + (i % 2) * 114;
          const cy = 64 + Math.floor(i / 2) * 58;
          const r = el('rect', { x: cx, y: cy, width: 104, height: 46, rx: 7, fill: 'var(--surface)', stroke: 'var(--info)', 'stroke-width': 1.5 });
          const tx = el('text', { x: cx + 52, y: cy + 27, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11.5, 'font-weight': 700 }, `Core ${i + 1}`);
          svg.append(r, tx);
          cpuCores.push({ r, tx });
        }
        svg.append(el('text', { x: 24, y: 196, fill: 'var(--info-ink)', 'font-size': 11.5, 'font-weight': 600 }, '单步吞吐：4 次运算 / 拍'));

        // Right: GPU + HBM Conveyor
        svg.append(el('rect', { x: 278, y: 10, width: 472, height: 200, rx: 10, fill: 'var(--bg)', stroke: 'var(--accent-border)' }));
        const gpuTitle = el('text', { x: 294, y: 32, fill: 'var(--ink)', 'font-size': 13, 'font-weight': 700 }, 'GPU（32 人乘法方阵 + 显存传送带）');
        const gpuSub = el('text', { x: 736, y: 32, 'text-anchor': 'end', fill: 'var(--accent-ink)', 'font-size': 11.5, 'font-weight': 700 }, '');
        svg.append(gpuTitle, gpuSub);

        // HBM conveyor belt
        svg.append(el('rect', { x: 294, y: 58, width: 112, height: 116, rx: 7, fill: 'var(--surface)', stroke: 'var(--line-strong)' }));
        svg.append(el('text', { x: 350, y: 80, 'text-anchor': 'middle', fill: 'var(--ink)', 'font-size': 11.5, 'font-weight': 700 }, 'HBM 显存仓库'));
        svg.append(el('text', { x: 350, y: 98, 'text-anchor': 'middle', fill: 'var(--muted)', 'font-size': 10.5 }, '搬运模型权重'));

        // Conveyor pipe
        svg.append(el('line', { x1: 410, y1: 116, x2: 476, y2: 116, stroke: 'var(--line-strong)', 'stroke-width': 6, 'stroke-linecap': 'round' }));
        const beltDots = [];
        for (let i = 0; i < 3; i++) {
          const d = el('circle', { cx: 418 + i * 22, cy: 116, r: 5, fill: 'var(--warn)' });
          svg.append(d);
          beltDots.push(d);
        }

        // 4 x 8 GPU core grid
        const gpuCells = [];
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 8; col++) {
            const gx = 484 + col * 31;
            const gy = 58 + row * 29;
            const r = el('rect', { x: gx, y: gy, width: 25, height: 23, rx: 4, fill: 'var(--surface)', stroke: 'var(--line-strong)' });
            svg.append(r);
            gpuCells.push(r);
          }
        }
        const gpuFoot = el('text', { x: 294, y: 196, fill: 'var(--accent-ink)', 'font-size': 11.5, 'font-weight': 600 }, '');
        svg.append(gpuFoot);

        stage.appendChild(svg);

        return {
          tick(t, _dt, mode) {
            // CPU cores pulse independently
            cpuCores.forEach((c, i) => {
              const on = Math.sin(t * 4.5 + i * 1.4) > 0;
              c.r.setAttribute('fill', on ? 'var(--info-soft)' : 'var(--surface)');
            });

            // Belt dots move
            const speed = mode === 'compute' ? 68 : 22;
            beltDots.forEach((d, i) => {
              const p = ((t * speed + i * 22) % 66);
              d.setAttribute('cx', 410 + p);
              d.setAttribute('fill', mode === 'compute' ? 'var(--accent)' : 'var(--warn)');
            });

            if (mode === 'compute') {
              gpuSub.textContent = 'Compute-Bound · 算力全开';
              gpuSub.setAttribute('fill', 'var(--success)');
              const wave = Math.floor(t * 6) % 2;
              gpuCells.forEach((r, idx) => {
                const bright = (idx + wave) % 2 === 0;
                r.setAttribute('fill', bright ? 'var(--accent)' : 'var(--accent-soft)');
                r.setAttribute('stroke', 'var(--accent)');
              });
              gpuFoot.textContent = '状态：批量读入长文档时，搬一次权重可算几百下，32 个计算核心全部满载！';
              gpuFoot.setAttribute('fill', 'var(--success)');
            } else {
              gpuSub.textContent = 'Memory-Bound · 算力饿等数据';
              gpuSub.setAttribute('fill', 'var(--warn-ink)');
              const pulse = (t % 2.4) / 2.4;
              const activeBurst = pulse > 0.78;
              gpuCells.forEach((r, idx) => {
                const on = activeBurst && idx < 12;
                r.setAttribute('fill', on ? 'var(--warn)' : 'var(--bg-subtle)');
                r.setAttribute('stroke', on ? 'var(--warn)' : 'var(--line)');
              });
              gpuFoot.textContent = '状态：单人逐字回复时，80% 时间都在等显存把权重搬过来，绝大部分核心干坐发呆！';
              gpuFoot.setAttribute('fill', 'var(--warn-ink)');
            }
          }
        };
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Math & ML: Gradient Descent ("Blindfolded Downhill" + Learning Rate)
     ------------------------------------------------------------------------ */
  function mountGradientDescent(container) {
    setupCard(container, {
      title: '动图演示：模型怎么靠“蒙眼下山（梯度下降）”找到最优参数？',
      tag: 'GRADIENT DESCENT · LEARNING RATE',
      modes: [
        { id: 'good', label: '合适步长（稳步到谷底）' },
        { id: 'high', label: '步长太大（来回弹飞震荡）' },
        { id: 'low', label: '步长太小（慢如蜗牛）' }
      ],
      caption: '<strong>切换上方学习率（步长）观察区别：</strong>曲线高度代表“模型猜错多少（Loss）”。模型看不见整座山，只靠脚底斜率（梯度）决定往哪迈步——步子合适稳稳落谷底，步子太大直接跨过谷底越跳越高（训练崩掉）。',
      build(stage) {
        const svg = el('svg', { viewBox: '0 0 760 220', role: 'img', 'aria-label': '梯度下降与学习率步长动图' });

        // Axes
        svg.append(el('line', { x1: 60, y1: 185, x2: 710, y2: 185, stroke: 'var(--line-strong)', 'stroke-width': 1.5 }));
        svg.append(el('line', { x1: 60, y1: 22, x2: 60, y2: 185, stroke: 'var(--line-strong)', 'stroke-width': 1.5 }));
        svg.append(el('text', { x: 68, y: 34, fill: 'var(--muted)', 'font-size': 11.5 }, '错误率 Loss（越低越好）'));
        svg.append(el('text', { x: 690, y: 204, 'text-anchor': 'end', fill: 'var(--muted)', 'font-size': 11.5 }, '模型参数 w'));

        // Valley curve y = 170 - 125 * ((x - 385) / 260)^2
        const pts = [];
        const lossY = x => 170 - 132 * Math.pow((x - 385) / 260, 2);
        for (let x = 115; x <= 655; x += 6) {
          pts.push(`${x},${lossY(x).toFixed(1)}`);
        }
        svg.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: 'var(--info)', 'stroke-width': 2.5 }));

        // Minimum marker
        svg.append(el('line', { x1: 385, y1: 170, x2: 385, y2: 185, stroke: 'var(--success)', 'stroke-dasharray': '3 2' }));
        svg.append(el('text', { x: 385, y: 203, 'text-anchor': 'middle', fill: 'var(--success)', 'font-size': 11.5, 'font-weight': 700 }, '最低点（最优解）'));

        // Trail & Ball
        const trail = el('polyline', { points: '', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 1.8, 'stroke-dasharray': '4 3', opacity: 0.7 });
        const ball = el('circle', { cx: 150, cy: lossY(150), r: 9, fill: 'var(--accent)', stroke: 'var(--surface)', 'stroke-width': 2.5 });
        const statusTxt = el('text', { x: 700, y: 34, 'text-anchor': 'end', fill: 'var(--ink)', 'font-size': 12.5, 'font-weight': 700 }, '');
        svg.append(trail, ball, statusTxt);

        stage.appendChild(svg);

        // Precompute discrete trajectories in normalized u in [-1, 1], x = 385 + u*250
        function buildPath(lr) {
          const arr = [];
          let u = -0.92;
          for (let i = 0; i < 14; i++) {
            arr.push(u);
            const grad = 2 * u; // derivative of u^2
            u = u - lr * grad;
            if (Math.abs(u) > 1.05) u = Math.sign(u) * 1.05;
          }
          return arr;
        }
        const paths = {
          good: buildPath(0.24),
          high: buildPath(0.96),
          low: buildPath(0.055)
        };
        let localT = 0;

        return {
          onMode() { localT = 0; },
          tick(_t, dt, mode) {
            localT = (localT + dt) % 6.0;
            const path = paths[mode] || paths.good;
            const stepF = (localT / 5.2) * (path.length - 1);
            const idx = Math.min(path.length - 2, Math.floor(stepF));
            const frac = Math.min(1, stepF - idx);
            const u = path[idx] + (path[idx + 1] - path[idx]) * frac;
            const x = 385 + u * 250;
            const y = lossY(x);

            ball.setAttribute('cx', x.toFixed(1));
            ball.setAttribute('cy', y.toFixed(1));
            ball.setAttribute('fill', mode === 'high' ? 'var(--danger)' : 'var(--accent)');

            const tPts = [];
            for (let i = 0; i <= idx; i++) {
              const px = 385 + path[i] * 250;
              tPts.push(`${px.toFixed(1)},${lossY(px).toFixed(1)}`);
            }
            tPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            trail.setAttribute('points', tPts.join(' '));
            trail.setAttribute('stroke', mode === 'high' ? 'var(--danger)' : 'var(--accent)');

            const labels = {
              good: `第 ${idx + 1} 步 · 步长适中：沿着下坡稳步逼近谷底`,
              high: `第 ${idx + 1} 步 · 步长太大：直接跨过谷底左右剧烈震荡！`,
              low: `第 ${idx + 1} 步 · 步长太小：走了十几步还在半山腰`
            };
            statusTxt.textContent = labels[mode];
            statusTxt.setAttribute('fill', mode === 'high' ? 'var(--danger)' : 'var(--ink)');
          }
        };
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Data & Retrieval: HNSW Multi-Layer Express Highway Search
     ------------------------------------------------------------------------ */
  function mountHnswSearch(container) {
    setupCard(container, {
      title: '动图演示：HNSW 向量索引怎么在千万文档里“三级跳”秒找目标？',
      tag: 'HNSW GRAPH · EXPRESSWAY TO STREET',
      caption: '<strong>像查全国地图一样找向量：</strong>顶层（Layer 2）只有稀疏的“省会高速节点”，一步跨越大半个向量空间；定位大致区域后落到中层（Layer 1 地级市）；最后在底层（Layer 0 街道门牌）精准命中最近邻，省掉 99.9% 无效距离计算！',
      build(stage) {
        const svg = el('svg', { viewBox: '0 0 760 236', role: 'img', 'aria-label': 'HNSW 分层小世界图跳跃检索动图' });

        const layers = [
          { y: 44, label: 'Layer 2 · 顶层高速（省会）', nodes: [170, 410, 630] },
          { y: 118, label: 'Layer 1 · 中层干道（地市）', nodes: [170, 290, 410, 520, 630] },
          { y: 192, label: 'Layer 0 · 底层全量（门牌）', nodes: [170, 230, 290, 350, 410, 470, 520, 580, 630, 690] }
        ];

        // Layer bands & edges
        layers.forEach(L => {
          svg.append(el('rect', { x: 14, y: L.y - 24, width: 732, height: 48, rx: 8, fill: 'var(--bg)', stroke: 'var(--line)' }));
          svg.append(el('text', { x: 26, y: L.y + 4, fill: 'var(--muted)', 'font-size': 11.5, 'font-weight': 700 }, L.label));
          for (let i = 0; i < L.nodes.length - 1; i++) {
            svg.append(el('line', { x1: L.nodes[i], y1: L.y, x2: L.nodes[i + 1], y2: L.y, stroke: 'var(--line-strong)', 'stroke-width': 1.5 }));
          }
        });

        // Vertical drop dashed guides for key shared hubs
        [410, 520].forEach(x => {
          svg.append(el('line', { x1: x, y1: 44, x2: x, y2: 192, stroke: 'var(--line-strong)', 'stroke-dasharray': '3 3', opacity: 0.55 }));
        });

        // Nodes
        const nodeEls = [];
        layers.forEach((L, li) => {
          L.nodes.forEach(x => {
            const isTarget = li === 2 && x === 580;
            const c = el('circle', {
              cx: x, cy: L.y, r: isTarget ? 10 : 7,
              fill: isTarget ? 'var(--success-soft)' : 'var(--surface)',
              stroke: isTarget ? 'var(--success)' : 'var(--line-strong)',
              'stroke-width': isTarget ? 2.2 : 1.5
            });
            svg.append(c);
            nodeEls.push({ li, x, y: L.y, c, isTarget });
            if (isTarget) {
              svg.append(el('text', { x: x, y: L.y + 22, 'text-anchor': 'middle', fill: 'var(--success)', 'font-size': 11, 'font-weight': 700 }, '目标文档'));
            }
          });
        });

        // Entry label
        svg.append(el('text', { x: 170, y: 31, 'text-anchor': 'middle', fill: 'var(--accent-ink)', 'font-size': 10.5, 'font-weight': 700 }, '入口'));

        // Active path polyline + glowing pulse dot
        const hops = [
          { x: 170, y: 44, msg: '第 1 跳（顶层）：从入口大步跨到最近的高速枢纽' },
          { x: 410, y: 44, msg: '第 2 跳（顶层）：已逼近目标区，准备下沉到中层' },
          { x: 410, y: 118, msg: '第 3 跳（中层）：在更密的干道上继续向右收窄' },
          { x: 520, y: 118, msg: '第 4 跳（中层）：锁定目标所在街区，下沉到底层' },
          { x: 520, y: 192, msg: '第 5 跳（底层）：进入精细门牌层，邻近比对' },
          { x: 580, y: 192, msg: '命中目标！总共只访问了 6 个节点，跳过全库 99% 无关向量' }
        ];
        const activePath = el('polyline', { points: '', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        const pulse = el('circle', { cx: 170, cy: 44, r: 9, fill: 'var(--accent)', stroke: 'var(--surface)', 'stroke-width': 2.5 });
        const stepLabel = el('text', { x: 742, y: 16, 'text-anchor': 'end', fill: 'var(--accent-ink)', 'font-size': 11.5, 'font-weight': 700 }, '');
        svg.append(activePath, pulse, stepLabel);

        stage.appendChild(svg);

        return {
          tick(t) {
            const c = t % 7.2;
            const segF = Math.min(hops.length - 1, (c / 5.4) * (hops.length - 1));
            const idx = Math.min(hops.length - 2, Math.floor(segF));
            const frac = Math.min(1, segF - idx);
            const curX = hops[idx].x + (hops[idx + 1].x - hops[idx].x) * frac;
            const curY = hops[idx].y + (hops[idx + 1].y - hops[idx].y) * frac;

            pulse.setAttribute('cx', curX.toFixed(1));
            pulse.setAttribute('cy', curY.toFixed(1));
            pulse.setAttribute('fill', segF >= hops.length - 1.05 ? 'var(--success)' : 'var(--accent)');

            const pts = [];
            for (let i = 0; i <= idx; i++) pts.push(`${hops[i].x},${hops[i].y}`);
            pts.push(`${curX.toFixed(1)},${curY.toFixed(1)}`);
            activePath.setAttribute('points', pts.join(' '));

            const msgIdx = segF >= hops.length - 1.05 ? hops.length - 1 : idx;
            stepLabel.textContent = hops[msgIdx].msg;
          }
        };
      }
    });
  }

  const REGISTRY = {
    'prefill-decode': mountPrefillDecode,
    'flash-attention': mountFlashAttention,
    'cpu-vs-gpu': mountCpuVsGpu,
    'gradient-descent': mountGradientDescent,
    'hnsw-search': mountHnswSearch
  };

  function boot() {
    document.querySelectorAll('[data-motion]').forEach(node => {
      const fn = REGISTRY[node.getAttribute('data-motion')];
      if (fn) fn(node);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
