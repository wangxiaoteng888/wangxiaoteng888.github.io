(() => {
  'use strict';
  document.title = '异步调度源码详解 · 张量实验室';
  const sidebar = document.querySelector('tensor-navigation')?.shadowRoot?.querySelector('nav');
  if (sidebar) sidebar.scrollTop = sidebar.scrollHeight;

  const toc = document.getElementById('contents');
  const headings = [...document.querySelectorAll('article h2')];
  toc.addEventListener('toggle', () => {
    if (!toc.open) return;
    const current = headings.filter(heading =>
      heading.getBoundingClientRect().top <= toc.getBoundingClientRect().bottom + 28
    ).at(-1);
    for (const a of toc.querySelectorAll('a')) {
      if (current && a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  });
  document.addEventListener('click', event => {
    if (!toc.contains(event.target) || event.target.closest('a')) toc.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toc.open) {
      toc.open = false;
      toc.querySelector('summary').focus();
    }
  });

  if (!navigator.clipboard) return;
  const icon = '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="6" y="6" width="10" height="10" rx="2"/><path d="M3 12a1.5 1.5 0 0 1-1-1.5v-7A1.5 1.5 0 0 1 3.5 2h7A1.5 1.5 0 0 1 12 3"/></svg>';
  for (const block of document.querySelectorAll('.block')) {
    const button = document.createElement('button');
    button.className = 'copy';
    button.type = 'button';
    button.title = block.classList.contains('python') ? '复制代码' : '复制文本';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = icon;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(block.querySelector('code').textContent);
        button.textContent = '已复制';
      } catch {
        button.textContent = '请手动复制';
      }
      button.dataset.done = '';
      setTimeout(() => {
        button.innerHTML = icon;
        delete button.dataset.done;
      }, 1500);
    });
    block.append(button);
  }
})();
