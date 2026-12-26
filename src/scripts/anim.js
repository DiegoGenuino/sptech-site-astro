// Animações: destaque das palavras, marcadores do processo seletivo, roleta nos números e entradas dos cartões.
// Nada disto roda para quem pede menos movimento no computador ou no navegador.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var REVEAL = '.atalhos>li,.courses>li,.steps>li,.stages>li,.teach-grid>li,.phases>li,.grads>li,.years>li,.contacts>li,.profs>li';
  var TARGETS = '.hl,.meter,[data-roll],' + REVEAL;
  var observer = null;
  var free = { hl: 0, meter: 0 }; // quando a fila de cada tipo fica livre (ms)

  function list(scope, sel) { return Array.prototype.slice.call(scope.querySelectorAll(sel)); }
  function enabled() { return !reduce.matches && 'IntersectionObserver' in window; }

  function reset(el) {
    clearTimeout(el._timer);
    el.classList.remove('wait', 'go', 'reveal', 'rolling');
    el.style.removeProperty('--d');
    if (el._text !== undefined) { el.textContent = el._text; el._text = undefined; }
    var cur = el.querySelector('.cur');
    if (cur) cur.remove();
  }

  // põe na fila: se dois aparecem juntos, um começa quando o outro termina
  function queue(kind, length) {
    var now = Date.now();
    var start = Math.max(now, free[kind]);
    free[kind] = start + length;
    return start - now;
  }

  // roleta: cada algarismo é uma coluna que gira até o valor certo.
  // O texto original continua no lugar (invisível) e as colunas são desenhadas exatamente
  // sobre cada caractere, para o número não mudar de posição quando a animação termina.
  function make(tag, parent) { return parent.appendChild(document.createElement(tag)); }

  function roll(el, delay) {
    var text = el.textContent;
    el._text = text;
    el.textContent = '';
    el.classList.add('rolling');
    var base = make('roll-text', el);
    base.textContent = text;
    var layer = make('roll-layer', el);
    layer.setAttribute('aria-hidden', 'true');
    var zero = layer.getBoundingClientRect();
    var range = document.createRange();
    var seen = 0, longest = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (/\s/.test(c)) continue;
      range.setStart(base.firstChild, i);
      range.setEnd(base.firstChild, i + 1);
      var r = range.getClientRects()[0];
      if (!r) continue;
      var cell = make('roll-cell', layer);
      cell.style.cssText = 'left:' + (r.left - zero.left) + 'px;top:' + (r.top - zero.top) + 'px;width:' + r.width + 'px;height:' + r.height + 'px;line-height:' + r.height + 'px';
      if (!/[0-9]/.test(c)) { cell.textContent = c; continue; }
      var steps = 10 + Number(c);
      var time = 900 + Math.min(seen, 6) * 160;
      var strip = make('roll-strip', cell);
      strip.style.cssText = 'top:' + (-steps * r.height) + 'px;--y:' + (steps * r.height) + 'px;--t:' + time + 'ms';
      for (var k = 0; k <= steps; k++) {
        var digit = make('roll-digit', strip);
        digit.style.height = r.height + 'px';
        digit.textContent = k % 10;
      }
      seen++;
      longest = Math.max(longest, time);
    }
    el.style.setProperty('--d', delay + 'ms');
    el._timer = setTimeout(function () { reset(el); }, delay + longest + 80);
  }

  // se o tamanho do texto mudar no meio do giro, mostra o número pronto
  function settle() { list(document, '.rolling').forEach(reset); }
  var width = root.clientWidth;
  window.addEventListener('resize', function () {
    if (root.clientWidth !== width) { width = root.clientWidth; settle(); }
  });

  function start(el, order) {
    el.classList.remove('wait');
    if (el.hasAttribute('data-roll')) { roll(el, 150 + order * 90); return; }
    if (el.classList.contains('hl')) {
      var wait = queue('hl', 650) + 200;
      el.style.setProperty('--d', wait + 'ms');
      var cursor = document.createElement('span');
      cursor.className = 'cur';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 3l7 17 2.5-7.5L21 10z"/></svg>';
      el.appendChild(cursor);
      el.classList.add('go');
      el._timer = setTimeout(function () { reset(el); }, wait + 1500);
      return;
    }
    if (el.classList.contains('meter')) {
      var pins = list(el, '.on');
      var begin = queue('meter', pins.length * 70) + 250;
      pins.forEach(function (p, i) { p.style.setProperty('--d', (begin + i * 70) + 'ms'); });
      el.classList.add('go');
      el._timer = setTimeout(function () { reset(el); }, begin + pins.length * 70 + 600);
      return;
    }
    el.style.setProperty('--d', (order * 90) + 'ms');
    el.classList.add('go');
    el._timer = setTimeout(function () { reset(el); }, order * 90 + 800);
  }

  function seen(entries) {
    var order = 0;
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      observer.unobserve(e.target);
      start(e.target, order++);
    });
  }

  // grade da abertura: quadrados ganham cor ao acaso, só enquanto ela está na tela
  var COLORS = ['m-teal', 'm-yellow', 'm-red'];
  var beat = null, lit = {};
  function light() {
    var svg = document.querySelector('.pixels');
    var box = svg.getBoundingClientRect();
    var wait = 500;
    if (!document.hidden && box.width && box.bottom > 0 && box.top < window.innerHeight) {
      // só sorteia o que está visível: a faixa é cortada nas laterais (celular) ou em cima (telas largas)
      var scale = Math.max(box.width / 1440, box.height / 192);
      var wide = box.width / scale;
      var cols = Math.floor(wide / 24);
      var col = Math.ceil((1440 - wide) / 48) + Math.floor(Math.random() * cols);
      var top = Math.max(1, Math.ceil((192 - box.height / scale) / 24));
      var row = top + Math.floor(Math.random() * (7 - top));
      var key = col + ':' + row;
      if (!lit[key]) {
        var cell = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        cell.setAttribute('class', 'px-lit ' + COLORS[Math.floor(Math.random() * COLORS.length)]);
        cell.setAttribute('x', col * 24);
        cell.setAttribute('y', row * 24);
        cell.setAttribute('width', 24.5);
        cell.setAttribute('height', 24.5);
        cell.addEventListener('animationend', function () { cell.remove(); delete lit[key]; });
        lit[key] = true;
        svg.appendChild(cell);
      }
      wait = Math.max(160, 7000 / cols);
    }
    beat = setTimeout(light, wait);
  }

  // arma as animações de um trecho da página; cada uma roda quando aparece na tela
  function play(scope) {
    if (!enabled()) return;
    root.classList.add('anim');
    if (!beat && document.querySelector('.pixels')) beat = setTimeout(light, 600);
    if (!observer) observer = new IntersectionObserver(seen, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 });
    free.hl = free.meter = 0;
    var targets = list(scope, TARGETS);
    targets.forEach(function (el) {
      observer.unobserve(el);
      reset(el);
      if (el.matches(REVEAL)) el.classList.add('reveal');
      el.classList.add('wait');
    });
    // só começa com as fontes prontas, senão a posição de cada algarismo seria medida errada
    var go = function () { if (observer) targets.forEach(function (el) { observer.observe(el); }); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    else go();
  }

  function stop() {
    if (observer) observer.disconnect();
    observer = null;
    root.classList.remove('anim');
    clearTimeout(beat);
    beat = null;
    lit = {};
    list(document, '.px-lit').forEach(function (c) { c.remove(); });
    list(document, TARGETS).forEach(reset);
  }
  if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) stop(); });

  window.anim = { play: play, stop: stop, settle: settle };
})();
