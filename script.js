(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const bar = $('.mast'), menu = $('#menu'), lang = $('#language');
  const dialog = $('#citation'), preview = $('pre');
  const narrow = matchMedia('(max-width: 800px)');
  const textPairs = all('[data-zh]').map(el => [el, el.textContent, el.dataset.zh]);
  const labels = all('[data-label]').map(el => [el, el.getAttribute('aria-label'), el.dataset.label]);
  const description = $('meta[name="description"]'), original = description.content;
  let chinese = false, toastTimeout, copyTimeout;
  try { chinese = localStorage.getItem('academic-language') === 'zh'; } catch {}
  function translate() {
    document.documentElement.lang = chinese ? 'zh-CN' : 'en';
    document.title = chinese ? '宣尧 Xuan Yao — 计算生物学' : 'Xuan Yao — Computational Biology';
    description.content = chinese ? '宣尧，筑波大学计算机科学博士生，研究 RNA 设计与免疫信息学。' : original;
    textPairs.forEach(([el,en,zh]) => { el.textContent = chinese ? zh : en; });
    labels.forEach(([el,en,zh]) => el.setAttribute('aria-label',chinese ? zh : en));
    lang.lang = chinese ? 'en' : 'zh-CN';
    lang.querySelector('span').textContent = chinese ? 'EN' : '中文';
    lang.setAttribute('aria-label',chinese ? 'Switch to English' : '切换为中文');
  }
  lang.addEventListener('click', () => {
    chinese = !chinese;
    translate();
    try { localStorage.setItem('academic-language', chinese ? 'zh' : 'en'); } catch {}
  });
  $('#year').textContent = new Date().getFullYear();
  function expand(open) {
    menu.setAttribute('aria-expanded',String(open));
    bar.classList.toggle('open',open);
  }
  menu.addEventListener('click', () => expand(!bar.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!bar.contains(event.target) || event.target.closest('a')) expand(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && bar.classList.contains('open')) {
      expand(false);
      menu.focus();
    }
  });
  bar.addEventListener('focusout', event => {
    if (event.relatedTarget && !bar.contains(event.relatedTarget)) expand(false);
  });
  narrow.addEventListener('change', () => expand(false));
  translate();

  all('.cite').forEach(b => b.addEventListener('click',() => {
    preview.textContent = document.getElementById(b.dataset.entry).content.textContent;
    dialog.showModal();
    preview.scrollTop = 0;
  }));
  $('.close').onclick = () => dialog.close();
  dialog.addEventListener('click',e => {
    const rect = dialog.getBoundingClientRect();
    if (e.target === dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) dialog.close();
  });
  function notice(message) {
    const toast = $('.toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove('show'),2200);
  }
  async function copy(node,button) {
    let ok = true;
    try { await navigator.clipboard.writeText(node.textContent); }
    catch {
      const selection = getSelection(), range = document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      if (ok) selection.removeAllRanges();
    }
    const msg = ok ? (chinese ? '已复制' : 'Copied') : (chinese ? '已选中，请手动复制' : 'Selected. Copy manually.');
    const copyIcon = button.querySelector('use');
    if (ok) copyIcon.setAttribute('href','#i-check');
    if (button.matches('.copy-bib')) {
      const label = button.querySelector('span'), old = chinese ? '复制 BibTeX' : 'Copy BibTeX';
      label.textContent = msg;
      clearTimeout(copyTimeout);
      copyTimeout = setTimeout(() => { label.textContent = old; },1900);
    } else notice(msg);
    setTimeout(() => copyIcon.setAttribute('href','#i-copy'),1900);
  }
  $('.copy-bib').onclick = e => copy(preview,e.currentTarget);
  $('.copy-mail').onclick = e => copy($('.address span'),e.currentTarget);
})();
