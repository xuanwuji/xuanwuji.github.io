(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const bar = $('#masthead'), cover = $('.cover'), scenery = $('.landscape'), hero = $('.cover-copy');
  const lang = $('#language'), menu = $('#menu'), dialog = $('#citation'), preview = $('pre');
  const sections = all('nav a').map(link => ({ link, block: $(link.hash) }));
  const lessMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 740px)');
  const textPairs = all('[data-zh]').map(el => [el, el.textContent, el.dataset.zh]);
  const labels = all('[data-label]').map(el => [el, el.getAttribute('aria-label'), el.dataset.label]);
  const description = $('meta[name="description"]'), original = description.content;
  let chinese = false, active, ticking = false, toastTimeout, copyTimeout;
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
    schedule();
  }
  lang.addEventListener('click', () => {
    const current = sections.find(s => s.link === active);
    const y = current?.block.getBoundingClientRect().top;
    chinese = !chinese;
    translate();
    if (current && y < 110 && current.block !== cover) {
      const delta = current.block.getBoundingClientRect().top - y;
      if (Math.abs(delta) > 1) window.scrollBy({top:delta,behavior:'instant'});
    }
    try { localStorage.setItem('academic-language', chinese ? 'zh' : 'en'); } catch {}
  });
  $('#year').textContent = new Date().getFullYear();
  function expand(open) {
    menu.setAttribute('aria-expanded',String(open));
    bar.classList.toggle('open',open);
  }
  menu.addEventListener('click', event => {
    const open = !bar.classList.contains('open');
    expand(open);
    if (open && event.detail === 0) sections[0].link.focus({preventScroll:true});
  });
  document.addEventListener('click', e => {
    if (!bar.contains(e.target) || e.target.closest('a')) expand(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab' && !e.shiftKey && e.target === menu && bar.classList.contains('open')) {
      e.preventDefault();
      sections[0].link.focus({preventScroll:true});
    }
    if (e.key === 'Escape' && bar.classList.contains('open')) { expand(false); menu.focus(); }
  });
  bar.addEventListener('focusout', e => { if (!bar.contains(e.relatedTarget)) expand(false); });
  narrow.addEventListener('change', () => expand(false));
  all('[data-photo]').forEach(b => b.addEventListener('click', () => {
    const second = cover.classList.toggle('at-sea');
    $('.counter b').textContent = second ? '02' : '01';
  }));
  const progress = $('.progress');
  function update() {
    ticking = false;
    const y = Math.max(0,scrollY), h = cover.offsetHeight, full = Math.max(1,document.documentElement.scrollHeight - innerHeight);
    let next = sections[0].link;
    for (const {link,block} of sections) {
      if (block.getBoundingClientRect().top < Math.min(innerHeight * .36,310)) next = link;
    }
    if (y + 3 >= full) next = sections[sections.length-1].link;
    if (next !== active) {
      active?.removeAttribute('aria-current');
      next.setAttribute('aria-current','location');
      active = next;
    }
    bar.classList.toggle('scrolled', y > h - 92);
    progress.style.transform = 'scaleX(' + Math.min(1,y/full) + ')';
    if (lessMotion.matches) return;
    const t = Math.min(1, y/h);
    scenery.style.transform = 'translate3d(0,'+(t*h*.32)+'px,0) scale('+(1+t*.055)+')';
    hero.style.transform = 'translate3d(0,'+(t*h*.13)+'px,0)';
    hero.style.opacity = String(Math.max(0,1 - t*1.65));
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  addEventListener('pageshow',schedule);
  lessMotion.addEventListener('change',schedule);
  translate();
  if ('IntersectionObserver' in window && !lessMotion.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!entry.target.matches(':focus-within')) {
          entry.target.classList.add('arrived');
          entry.target.addEventListener('animationend', () => entry.target.classList.remove('arrived'), {once:true});
        }
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px 0px 0px'});
    all('.rise').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight || el.matches(':target')) return;
      observer.observe(el);
    });
  }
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
