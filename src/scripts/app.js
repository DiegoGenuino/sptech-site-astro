// Alto contraste, tamanho da letra, menu, abas e perguntas. Nada é enviado a lugar nenhum.
(function () {
  var root = document.documentElement;
  var menu = document.getElementById('menu');
  var opener = document.querySelector('.menu-open');
  var row = document.querySelector('.top .top-row');
  var SIZES = [0.9, 1, 1.125, 1.25, 1.4];

  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  // cabeçalho: se os itens não cabem (também com letra grande), a navegação desce uma linha;
  // em telas estreitas vira menu, e só em último caso A− e A+ ficam dentro dele.
  // A largura vem da media query: no celular, innerWidth cresce quando algo transborda.
  var big = window.matchMedia('(min-width: 1000px)');
  function over() { return row.scrollWidth > row.clientWidth + 1; }
  function fit() {
    root.classList.remove('stacked', 'compact', 'tight');
    if (!big.matches) root.classList.add('compact');
    else if (over()) root.classList.add('stacked');
    if (over()) { root.classList.remove('stacked'); root.classList.add('compact'); }
    if (over()) root.classList.add('tight');
  }

  function setContrast(on) {
    root.classList.toggle('hc', on);
    all('.contrast').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  var stored = load('contraste');
  setContrast(stored ? stored === '1' : window.matchMedia('(prefers-contrast: more)').matches);
  all('.contrast').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = !root.classList.contains('hc');
      setContrast(on); save('contraste', on ? '1' : '0'); fit();
    });
  });

  var size = SIZES.indexOf(parseFloat(load('tamanho-letra')));
  if (size < 0) size = 1;
  function setSize() {
    root.style.setProperty('--scale', SIZES[size]);
    all('[data-size]').forEach(function (b) {
      var dir = Number(b.getAttribute('data-size'));
      b.setAttribute('aria-disabled', (dir < 0 ? size === 0 : size === SIZES.length - 1) ? 'true' : 'false');
    });
    if (window.anim) window.anim.settle();
    fit();
  }
  all('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () {
      size = Math.max(0, Math.min(SIZES.length - 1, size + Number(b.getAttribute('data-size'))));
      save('tamanho-letra', SIZES[size]); setSize();
    });
  });

  function openMenu(open) {
    menu.hidden = !open;
    opener.setAttribute('aria-expanded', open ? 'true' : 'false');
    root.classList.toggle('locked', open);
    all('.top, main, .foot').forEach(function (el) { el.inert = open; });
    if (open) { menu.scrollTop = 0; menu.querySelector('.menu-close').focus(); }
  }
  opener.addEventListener('click', function () { openMenu(true); });
  menu.querySelector('.menu-close').addEventListener('click', function () { openMenu(false); opener.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { openMenu(false); opener.focus(); } });

  // voltar pelo navegador não pode trazer a página com o menu ainda aberto
  window.addEventListener('pageshow', function (e) { if (e.persisted && !menu.hidden) openMenu(false); });

  all('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function pick(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).toggleAttribute('data-off', !on);
      });
      if (window.anim) window.anim.play(document.getElementById(tab.getAttribute('aria-controls')));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        var next = tabs[(i + step + tabs.length) % tabs.length];
        pick(next); next.focus();
      });
    });
  });

  // perguntas: sanfona no celular, todas abertas em telas largas
  var wide = window.matchMedia('(min-width: 860px)');
  var faqs = all('.faq');
  function syncFaq() {
    faqs.forEach(function (li) {
      var b = li.querySelector('button');
      b.disabled = wide.matches;
      b.setAttribute('aria-expanded', wide.matches || li.classList.contains('open') ? 'true' : 'false');
      li.querySelector('.chev').style.display = wide.matches ? 'none' : '';
    });
  }
  faqs.forEach(function (li) {
    li.querySelector('button').addEventListener('click', function () {
      var open = !li.classList.contains('open');
      faqs.forEach(function (other) { other.classList.remove('open'); });
      li.classList.toggle('open', open);
      syncFaq();
      // se a resposta que fechou acima empurrou a pergunta para fora da tela, traz de volta
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(function () {
        if (open && li.getBoundingClientRect().top < 0) li.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
      }, still ? 0 : 380);
    });
  });
  if (wide.addEventListener) wide.addEventListener('change', syncFaq);
  syncFaq();

  // corpo docente: a biografia abre em uma janela; fecha no X, fora dela ou com Esc
  function fade(t) { t.classList.toggle('mais', t.scrollHeight - t.scrollTop - t.clientHeight > 4); }
  all('[data-bio]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = document.getElementById(b.getAttribute('data-bio'));
      root.classList.add('locked');
      d.showModal();
      var card = d.querySelector('.bio-card'), t = d.querySelector('.bio-texto');
      card.scrollTop = 0; t.scrollTop = 0; fade(t);
    });
  });
  all('dialog.bio').forEach(function (d) {
    var t = d.querySelector('.bio-texto');
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.bio-x')) d.close(); });
    d.addEventListener('close', function () { root.classList.remove('locked'); });
    t.addEventListener('scroll', function () { fade(t); });
  });

  window.addEventListener('resize', fit);
  setSize();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  // tudo pronto: arma as animações e libera o que estava escondido
  if (window.anim) window.anim.play(document.body);
  root.classList.remove('pre');
})();
