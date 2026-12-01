// Wrapped in IIFE so chapter inline scripts can safely define their own local helpers (e.g. $)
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

  const byId = id => document.getElementById(id);
  const setText = (id, v) => { const e = byId(id); if (e) e.textContent = v; };

  // Chapter 00: Responsibility classifier lab
  const qAnswers = [
    ['Harness', '模型适配属于 Harness 的模型接入能力。'],
    ['Harness', '审批属于 Harness 的能力与策略层，不是模型或循环本身。'],
    ['Application', 'UI 渲染属于 Web 应用表层。'],
    ['Agent Loop', '是否继续下一次模型请求是循环的推进逻辑。']
  ];
  ['q1', 'q2', 'q3', 'q4'].forEach((id, i) => byId(id)?.addEventListener('change', () => {
    const v = byId(id).value;
    setText('f' + (i + 1), v ? (v === qAnswers[i][0] ? '✓ 判断正确。' : '提示：' + qAnswers[i][1] + ' 请选择 ' + qAnswers[i][0] + '。') : '');
    const answered = ['q1', 'q2', 'q3', 'q4'].filter(k => byId(k).value).length;
    const score = ['q1', 'q2', 'q3', 'q4'].filter((k, j) => byId(k).value === qAnswers[j][0]).length;
    setText('score', '已完成 ' + answered + '/4 · 当前匹配 ' + score + '/4。');
  }));

  // Chapter 01: Effect lifecycle lab
  let mounted = false;
  function effectRender(msg) {
    if (!byId('effect-state')) return;
    setText('effect-state', mounted ? 'MOUNTED' : 'UNMOUNTED');
    byId('effect-state').className = mounted ? 'state-on' : 'state-off';
    setText('r-tool', mounted ? 'search_files 已注册' : '—');
    setText('r-listener', mounted ? 'fs/changed listener 已注册' : '—');
    setText('r-cleanup', mounted ? '等待卸载' : 'disposers 已执行');
    setText('effect-log', msg);
  }
  byId('mount')?.addEventListener('click', () => {
    if (mounted) return effectRender('插件已经挂载，不应重复安装同一组副作用。');
    mounted = true;
    effectRender('apply() 完成：effect 注册 Tool 与 Listener，当前作用域拥有两个 disposer。');
  });
  byId('unmount')?.addEventListener('click', () => {
    if (!mounted) return effectRender('插件尚未挂载，无需清理。');
    mounted = false;
    effectRender('插件退出：两个 disposer 均执行，工具和监听器从注册表移除。');
  });
  byId('reset')?.addEventListener('click', () => {
    mounted = false;
    effectRender('状态已重置。');
  });

  // Chapter 01: Dispatch mode lab
  const dispatchExplain = {
    waterfall: '监听器按顺序包装下游；每一层都必须调用 next() 才会继续。可以改写参数或短路。',
    emit: '通知监听器观察事件，不等待其异步工作，也没有聚合返回值。',
    parallel: '所有监听器并发执行，分发方等待全部完成。',
    serial: '按注册顺序逐个等待，前一个完成后才进入下一个。',
    bail: '按顺序尝试，直到某个监听器返回可接受的 bail 值。'
  };
  function dispatchDraw() {
    const flow = byId('dispatch-flow');
    if (!flow) return;
    const mode = byId('dispatch-mode')?.value || 'waterfall';
    const labels = mode === 'parallel' ? ['A ↘', 'B ↙', 'C ↗'] : ['A', 'B', 'C'];
    flow.innerHTML = labels.map(x => '<span>' + x + '</span>').join('');
    setText('dispatch-explain', dispatchExplain[mode]);
  }
  byId('dispatch-mode')?.addEventListener('change', dispatchDraw);
  byId('run-dispatch')?.addEventListener('click', () => {
    dispatchDraw();
    document.querySelectorAll('#dispatch-flow span').forEach((s, i) => setTimeout(() => s.classList.add('done'), i * 180));
  });
  dispatchDraw();

  // Chapter 02: Patch layers lab
  const patchLayers = [
    ['基础 Bundle', '基础配置注册 bash 工具，采用 sandbox。', 'tool: bash\ntimeoutMs: 30000\nmode: sandbox\nenabled: true'],
    ['Bundle Patch', '组合包默认把超时时间提升为 60000。', 'tool: bash\ntimeoutMs: 60000\nmode: sandbox\nenabled: true'],
    ['Profile Patch', '此 Profile 将工具切换为本地执行（仅用于演示）。', 'tool: bash\ntimeoutMs: 60000\nmode: local\nenabled: true'],
    ['Home Patch', '用户级设置关闭该工具。', 'tool: bash\ntimeoutMs: 60000\nmode: local\nenabled: false'],
    ['CLI Overlay', '本次启动覆盖超时为 120000。', 'tool: bash\ntimeoutMs: 120000\nmode: local\nenabled: false']
  ];
  let patchStep = 0;
  let patchConfig = patchLayers[0][2];
  function patchRender() {
    if (!byId('patch-config')) return;
    document.querySelectorAll('.patch-step').forEach(b => b.classList.toggle('active', +b.dataset.step === patchStep));
    setText('patch-desc', patchLayers[patchStep][1]);
    setText('patch-config', patchConfig);
    setText('patch-feedback', '当前查看：' + patchLayers[patchStep][0] + '；下一层可能替换整个配置条目。');
  }
  document.querySelectorAll('.patch-step').forEach(b => b.addEventListener('click', () => {
    patchStep = +b.dataset.step;
    patchConfig = patchLayers[patchStep][2];
    patchRender();
  }));
  byId('apply-patch')?.addEventListener('click', () => {
    const field = byId('patch-field').value;
    const value = byId('patch-value').value;
    const parts = patchConfig.split('\n');
    const i = parts.findIndex(x => x.startsWith(field + ':'));
    if (i < 0) parts.push(field + ': ' + value);
    else parts[i] = field + ': ' + value;
    patchConfig = parts.join('\n');
    setText('patch-config', patchConfig);
    setText('patch-feedback', '在 ' + patchLayers[patchStep][0] + ' 中演示更新 ' + field + '。');
  });
  byId('reset-patch')?.addEventListener('click', () => {
    patchStep = 0;
    patchConfig = patchLayers[0][2];
    patchRender();
  });
  patchRender();

  // Chapter 03: Agent loop state machine lab
  const loopStates = [
    ['RUNNING', 'STEP 1', '领取用户输入', 'turn/start；inbox 领取一条消息，打开 Turn。', 0],
    ['RUNNING', 'STEP 1', '组装 Prompt', '捕获 ToolStep，组装 system prompt，执行 agent/pre-step。', 1],
    ['RUNNING', 'STEP 1', '请求模型', '记录 step/start 与消息，prepareCall 后进入 llm/stream。', 2],
    ['RUNNING', 'STEP 1', '工具调用', 'assistant/message 记录工具调用；tools/pre-execute 开始。', 3],
    ['RUNNING', 'STEP 2', '第二次请求', 'tool/result 已记录；工具欠下下一次模型请求，进入下一个 Step。', 4],
    ['IDLE', '—', '完成 Turn', '模型给出最终回答；没有待处理工作，记录 step/end 与 turn/end。', 5]
  ];
  let loopIndex = 0;
  function loopRender() {
    if (!byId('loop-turn')) return;
    const s = loopStates[loopIndex];
    setText('loop-turn', 'TURN: ' + s[0]);
    setText('loop-step', '' + s[1]);
    setText('loop-log', s[3]);
    setText('loop-desc', s[2] + '：' + s[3]);
    document.querySelectorAll('.loop-pill').forEach((p, i) => p.classList.toggle('active', i <= s[4]));
  }
  byId('loop-next')?.addEventListener('click', () => { loopIndex = Math.min(loopIndex + 1, loopStates.length - 1); loopRender(); });
  byId('loop-auto')?.addEventListener('click', () => { loopIndex = loopStates.length - 1; loopRender(); });
  byId('loop-reset')?.addEventListener('click', () => { loopIndex = 0; loopRender(); });
  loopRender();

  // Chapter 05: Session event sourcing lab
  const ev = {
    turn: ['turn/start', '边界事件'],
    user: ['user/message', '用户事实'],
    assistant: ['assistant/message', '成功结算的模型输出'],
    toolcall: ['tool/call', '工具调用事实'],
    toolresult: ['tool/result', '工具结果事实'],
    status: ['agent/status', '进程内状态'],
    attempt: ['assistant/attempt', '失败或取消尝试的结算记录'],
    end: ['turn/end', '结束边界']
  };
  let eventLog = [];
  let history = [];
  function eventDraw() {
    if (!byId('event-log')) return;
    byId('event-log').innerHTML = eventLog.map(x => '<li class="' + (x.transient ? 'transient' : '') + '">' + x.name + ' — ' + x.desc + '</li>').join('');
    byId('model-history').innerHTML = history.map(x => '<li>' + x + '</li>').join('');
  }
  document.querySelectorAll('[data-event]').forEach(b => b.addEventListener('click', () => {
    const e = ev[b.dataset.event];
    if (!e) return;
    eventLog.push({ name: e[0], desc: e[1], transient: b.dataset.event === 'status' });
    if (['user', 'assistant', 'toolcall', 'toolresult'].includes(b.dataset.event)) history.push(e[0]);
    eventDraw();
  }));
  byId('event-reset')?.addEventListener('click', () => { eventLog = []; history = []; eventDraw(); });

  // Chapter 04: Tool execution pipeline lab
  byId('run-tool')?.addEventListener('click', () => {
    const t = byId('tool-type').value;
    const p = byId('tool-policy').value;
    const a = byId('tool-answer').value;
    let allowed = false;
    let reason = '';
    if (t === 'read') { allowed = true; reason = '只读操作通过策略。'; }
    else if (p === 'deny') { reason = '策略明确拒绝写操作。'; }
    else if (p === 'allow') { allowed = true; reason = '工作区写入策略允许此操作。'; }
    else if (a === 'approve') { allowed = true; reason = '用户批准一次；调用继续执行。'; }
    else if (a === 'reject') { reason = '用户拒绝；工具不会执行。'; }
    else { reason = '审批服务不可用，安全策略拒绝执行。'; }
    byId('tool-result').textContent =
      'CALL: ' + t + '\nPOLICY: ' + p + '\nDECISION: ' + (allowed ? 'ALLOW' : 'DENY') +
      '\nREASON: ' + reason + '\nRESULT: ' + (allowed
        ? '执行主体完成，结果经 schema 校验并由 render() 投影。'
        : '规范化为 isError 工具结果；Agent Loop 可以继续处理。');
  });

  // Chapter 06: Capability seam provider switcher
  const providers = {
    local: ['fs-local', '读取当前机器文件系统。', '/workspace/README.md', '由本地文件系统返回内容。'],
    sandbox: ['fs-sandbox', '在统一沙箱策略约束内访问工作区。', '/workspace/README.md', '路径被限制在允许的工作区根目录。'],
    ssh: ['fs-ssh', '通过已认证 SSH 执行远端文件访问。', 'remote:/workspace/README.md', '远端 provider 返回相同抽象接口的结果。']
  };
  document.querySelectorAll('[data-provider]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-provider]').forEach(x => x.classList.toggle('active', x === b));
    const p = providers[b.dataset.provider];
    if (!p) return;
    setText('provider-name', p[0]);
    setText('provider-desc', p[1]);
    setText('provider-result', p[2]);
    setText('provider-detail', p[3]);
    setText('provider-feedback', 'Provider 已切换；tool-fs 的调用仍然是 ctx.fs.readFile(path)。');
  }));

  byId('design-check')?.addEventListener('click', () => {
    const v = document.querySelector('input[name="design"]:checked')?.value;
    setText('design-feedback', v === 'b'
      ? '✓ 正确。应围绕 fs 与 subprocess/sandbox 能力契约设计配套提供方，让消费方不感知后端。'
      : v ? '不推荐。这个方案把基础设施细节泄漏到消费方或 Agent Loop。' : '请先选择一个方案。');
  });

  // Syntax highlighting loaded lazily only on pages containing code blocks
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
