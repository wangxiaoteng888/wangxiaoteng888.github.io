(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const events = [...document.querySelectorAll('.lanes button')];
  const eos = get('eos');
  const normal = [
    ['提交 Step 1', '[F1]', '[]', '1', '100',
      'Prefill 安排了 100 个输入，预留 1 个输出位置。队列里只有 F1，EngineCore 直接返回，下一轮可以先排 Step 2。',
      'Step 2 待算输入数　100 + 1 − 100 = 1'],
    ['提交 Step 2', '[F2, F1]', '[]', '2', '101',
      'Scheduler 还没确认 A，已经为 B 增加了第二个占位。设备准备 Step 2 的输入时会读取真实的 A。队列已满，下一项操作是从右侧取 F1。',
      '队列占用　2 / 2　·　下一次回收 Step 1'],
    ['回收 Step 1', '[F2]', '[A]', '1', '101',
      '提交 Step 2 后，EngineCore 取出 F1，用 Step 1 的计划和真实结果更新请求。A 已确认，只剩 B 的占位。下一次调度将读到这个状态。',
      'Step 3 待算输入数　101 + 1 − 101 = 1'],
    ['提交 Step 3', '[F3, F2]', '[A]', '2', '102',
      'Scheduler 依据已确认的 A 和 B 的占位安排 1 个输入位置。NPU 直接把 B 放进这个位置，继续计算 C。队列里最早的任务是 F2。',
      '队列占用　2 / 2　·　下一次回收 Step 2'],
    ['回收 Step 2', '[F3]', '[A, B]', '1', '102',
      '回收 F2，B 写入请求，C 仍待确认。若请求继续生成，下一次调用会先提交 Step 4，再回收 Step 3。',
      'Step 4 待算输入数　102 + 1 − 102 = 1']
  ];
  const stop = [
    ...normal.slice(0,2),
    ['回收 Step 1', '[F2]', '[EOS]', '已结束', '101',
      'A 命中结束符。check_stop() 将请求标为 FINISHED_STOPPED。此时 F2 已经提交，即使设备算出了 B，也不会把它交给用户。',
      '请求结束　·　Step 3 不再为它安排输入'],
    ['跳过 Step 3', '[F2]', '[EOS]', '已结束', '—',
      '该请求已结束，第 3 轮不再为它提交新的计算。队列仅展示这条请求涉及的批次，其他请求或清理工作仍可能被调度。',
      '这条请求只剩 F2 的结果需要处理'],
    ['丢弃 Step 2', '[]', '[EOS]', '已结束', '—',
      '处理 F2 时，Scheduler 发现请求已结束或已被移除，跳过对应的输出行。B 不会追加到已经结束的序列。',
      '队列已清空　·　没有额外输出']
  ];
  let index = 2;
  function show(i) {
    index = i;
    const stopped = eos.checked;
    const state = (stopped ? stop : normal)[i];
    events.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.i === i)));
    events[2].textContent = stopped ? '跳过 Step 3' : '提交 Step 3';
    events[4].textContent = stopped ? '丢弃 B' : '回收 B';
    get('last-compute').textContent = stopped ? '无计算' : 'B → C';
    get('event').textContent = (i+1) + ' / 5　' + state[0];
    ['futures','known','pending','computed','explain','math'].forEach((key,n) => {
      get(key).textContent = state[n+1];
    });
    get('prev').disabled = i === 0;
    get('next').textContent = i === 4 ? '重新开始' : '下一步 →';
  }
  events.forEach(button => button.addEventListener('click', () => show(+button.dataset.i)));
  get('prev').addEventListener('click', () => show(Math.max(0,index-1)));
  get('next').addEventListener('click', () => show((index+1)%5));
  eos.addEventListener('change', () => show(Math.max(2,index)));
  get('try-eos').addEventListener('click', () => { eos.checked = true; show(2); });
  // 本章位于目录末尾，让选中的章节在较矮的屏幕上也可见。
  const nav = document.querySelector('tensor-navigation')?.shadowRoot?.querySelector('nav');
  if (nav) nav.scrollTop = nav.scrollHeight;
  show(index);
})();
