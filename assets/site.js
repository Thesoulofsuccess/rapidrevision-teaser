/* Rapid Revision site script (v8). No analytics, no tracking, no forms. */
(function(){
  var FOLLOW_URL = 'https://www.instagram.com/rapidrevision.app/';
  var FB_URL = 'https://www.facebook.com/profile.php?id=61597584243762';
  var SITE_URL = 'https://rapidrevision.app/';
  var QUIZ_SECONDS = 15;
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return [].slice.call((c || document).querySelectorAll(s)); };

  $$('[data-follow]').forEach(function(a){ a.href = FOLLOW_URL; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-follow-fb]').forEach(function(a){ a.href = FB_URL; a.target = '_blank'; a.rel = 'noopener'; });

  /* phone menu */
  var mb = $('.menu-btn'), nav = $('#site-nav');
  if (mb && nav) {
    mb.addEventListener('click', function(){
      var open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* toast + share */
  var toast = $('#toast'), tt;
  function say(m){ if(!toast) return; toast.textContent = m; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(function(){ toast.classList.remove('show'); }, 2600); }
  function share(text){
    if (navigator.share) { navigator.share({ title: 'Rapid Revision', text: text, url: SITE_URL }).catch(function(){}); return; }
    if (navigator.clipboard) { navigator.clipboard.writeText(text + ' ' + SITE_URL).then(function(){ say('Link copied. Paste it into a message.'); }, function(){ say('Share this link: ' + SITE_URL); }); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + SITE_URL), '_blank', 'noopener');
  }
  $$('[data-share]').forEach(function(b){ b.addEventListener('click', function(){ share(b.getAttribute('data-share')); }); });
  $$('[data-copy-handle]').forEach(function(b){
    b.addEventListener('click', function(){
      var h = '@rapidrevision.app';
      if (navigator.clipboard) navigator.clipboard.writeText(h).then(function(){ say('Copied ' + h + '. Search it on Instagram.'); }, function(){ say('Search ' + h + ' on Instagram.'); });
      else say('Search ' + h + ' on Instagram.');
    });
  });

  /* 15-second question: the clock runs only while the question is on screen */
  var quiz = $('#quiz');
  if (quiz) {
    var opts = $$('.opt', quiz), timer = $('#timer'), tleft = $('#tleft'), qa = $('#qa');
    var iv = null, phase = 'idle', remaining = QUIZ_SECONDS * 1000, resumedAt = 0, inView = false;
    var run = function(){
      if (phase === 'done' || phase === 'running') return;
      if (phase === 'idle') { timer.classList.remove('run', 'low'); void timer.offsetWidth; timer.classList.add('run'); }
      phase = 'running'; resumedAt = Date.now(); timer.style.animationPlayState = 'running'; clearInterval(iv);
      iv = setInterval(function(){
        var left = remaining - (Date.now() - resumedAt), s = Math.max(0, Math.ceil(left / 1000));
        tleft.textContent = s + 's'; if (s <= 5) timer.classList.add('low'); if (left <= 0) finish(null);
      }, 200);
    };
    var pause = function(){ if (phase !== 'running') return; remaining -= Date.now() - resumedAt; phase = 'paused'; clearInterval(iv); timer.style.animationPlayState = 'paused'; };
    var finish = function(btn){
      if (phase === 'running') remaining -= Date.now() - resumedAt;
      phase = 'done'; clearInterval(iv); timer.style.animationPlayState = 'paused';
      var took = ((QUIZ_SECONDS * 1000 - Math.max(0, remaining)) / 1000).toFixed(1), ok = !!(btn && btn.dataset.ok === '1');
      opts.forEach(function(o){ o.disabled = true; if (o.dataset.ok === '1') o.classList.add('ok'); else if (o !== btn) o.classList.add('dim'); });
      if (btn && !ok) btn.classList.add('bad');
      $('#verdict').textContent = ok ? 'Correct, well done.' : (btn ? 'Not quite. Here’s the reason.' : 'Time’s up. Here’s the answer.');
      $('#took').textContent = btn ? ('Answered in ' + took + ' seconds.') : 'No answer this time, and that’s fine. It shows what to look at.';
      var st = $('#iSt'); st.className = 'st ' + (ok ? 'ok' : 'bad'); st.textContent = ok ? 'Got it' : 'To revisit';
      $('#iRes').textContent = ok ? 'Counted as known, so your time goes to the concepts you’re still learning.' : 'Added to your revision list, in the order that adds the most marks.';
      qa.hidden = false;
    };
    opts.forEach(function(o){ o.addEventListener('click', function(){ if (phase === 'done') return; if (phase !== 'running') run(); finish(o); }); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(es){ inView = es[0].isIntersecting; if (inView) run(); else pause(); }, { threshold: .6 }).observe(quiz);
    }
    document.addEventListener('visibilitychange', function(){ if (document.hidden) pause(); else if (inView) run(); });
    $('#again').addEventListener('click', function(){
      opts.forEach(function(o){ o.disabled = false; o.classList.remove('ok', 'bad', 'dim'); });
      qa.hidden = true; tleft.textContent = QUIZ_SECONDS + 's'; phase = 'idle'; remaining = QUIZ_SECONDS * 1000; run(); opts[0].focus();
    });
  }

  /* memory curve: the line draws, labels appear in turn, the 1-2-3 steps follow,
     then a dot travels the curve while it is on screen */
  var fig = $('#curveFig');
  if (fig && 'IntersectionObserver' in window) {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var main = $('.main', fig), fade = $('.fade', fig), runner = $('.runner', fig), marks = $$('.cm', fig);
    var chips = $('#curveSteps'), steps = chips ? $$('li', chips) : [];
    var L = main.getTotalLength(), started = false, visible = false, raf = 0, t0 = 0, DUR = 7000, cur = 0, timers = [];
    var X1 = 272, X2 = 330; /* where "memory fades" ends and "recall holds" begins */
    function step(n){ if (n === cur) return; cur = n; steps.forEach(function(li){ var s = +li.dataset.s; li.classList.toggle('on', s === n); li.classList.toggle('done', s < n); }); }
    function finalState(){
      main.style.strokeDashoffset = 0; fade.style.clipPath = 'none'; fig.classList.add('go');
      marks.forEach(function(m){ m.classList.add('in'); }); steps.forEach(function(li){ li.classList.remove('on'); li.classList.add('done'); }); runner.style.opacity = 0;
    }
    function loop(t){
      var p = ((t - t0) % DUR) / DUR, e = p < .86 ? p / .86 : 1, pt = main.getPointAtLength(e * L);
      runner.setAttribute('cx', pt.x); runner.setAttribute('cy', pt.y);
      runner.style.opacity = p > .93 ? (1 - (p - .93) / .07) : 1;
      step(pt.x < X1 ? 1 : pt.x < X2 ? 2 : 3);
      raf = visible && !reduce.matches ? requestAnimationFrame(loop) : 0;
    }
    function play(){
      if (reduce.matches) { finalState(); return; }
      fig.classList.add('go');
      main.style.strokeDashoffset = 0; fade.style.clipPath = 'inset(0 0 0 0)';
      marks.forEach(function(m){ timers.push(setTimeout(function(){ m.classList.add('in'); }, +m.dataset.at)); });
      step(1); timers.push(setTimeout(function(){ step(2); }, 1350)); timers.push(setTimeout(function(){ step(3); }, 2150));
      timers.push(setTimeout(function(){ started = true; t0 = performance.now(); if (visible && !raf) raf = requestAnimationFrame(loop); }, 3200));
    }
    if (!reduce.matches) {
      fig.classList.add('anim'); if (chips) chips.classList.add('anim');
      main.style.strokeDasharray = L; main.style.strokeDashoffset = L; main.style.transition = 'stroke-dashoffset 2.6s cubic-bezier(.45,0,.2,1)';
      fade.style.clipPath = 'inset(0 100% 0 0)'; fade.style.transition = 'clip-path 1.8s ease 1.1s';
    } else { finalState(); }
    var once = new IntersectionObserver(function(es){ if (es[0].isIntersecting) { once.disconnect(); play(); } }, { threshold: .35 });
    once.observe(fig);
    new IntersectionObserver(function(es){ visible = es[0].isIntersecting; if (visible && started && !raf && !reduce.matches) raf = requestAnimationFrame(loop); }).observe(fig);
    reduce.addEventListener && reduce.addEventListener('change', function(){
      if (reduce.matches) { timers.forEach(clearTimeout); cancelAnimationFrame(raf); raf = 0; fig.classList.remove('anim'); if (chips) chips.classList.remove('anim'); main.style.transition = fade.style.transition = 'none'; finalState(); }
      else if (started && visible && !raf) { if (chips) chips.classList.add('anim'); raf = requestAnimationFrame(loop); }
    });
  }

  /* FAQ search */
  var search = $('#faq-search');
  if (search) {
    var items = $$('details.qa-item'), groups = $$('.faq-group'), none = $('#no-hits');
    search.addEventListener('input', function(){
      var q = search.value.trim().toLowerCase(), hits = 0;
      items.forEach(function(d){
        var m = !q || d.textContent.toLowerCase().indexOf(q) > -1;
        d.hidden = !m; if (m) hits++; if (q && m) d.open = true;
      });
      groups.forEach(function(g){ g.hidden = !$$('details.qa-item', g).some(function(d){ return !d.hidden; }); });
      none.hidden = hits > 0;
    });
  }
  /* open an FAQ answer named in the address, e.g. /faq#privacy */
  if (location.hash) {
    var t = document.getElementById(location.hash.slice(1));
    if (t && t.tagName === 'DETAILS') t.open = true;
  }
})();
