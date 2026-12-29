// Website pages: phone menu, share button, 15-second question, FAQ search. Nothing is collected or sent.
(function(){
  var d=document,$=function(s,c){return (c||d).querySelector(s)},$$=function(s,c){return [].slice.call((c||d).querySelectorAll(s))};
  d.documentElement.classList.remove('nojs');

  var top=$('.top'),menu=$('.menu');
  function setMenu(open){ top.classList.toggle('open',open); menu.setAttribute('aria-expanded',open); menu.textContent=open?'Close':'Menu'; }
  menu.addEventListener('click',function(){ setMenu(!top.classList.contains('open')); });
  d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&top.classList.contains('open')){ setMenu(false); menu.focus(); } });

  $$('[data-share]').forEach(function(a){
    a.addEventListener('click',function(e){
      if(!navigator.share) return; // the link itself opens WhatsApp
      e.preventDefault();
      navigator.share({title:'Rapid Revision',text:a.dataset.share,url:location.origin+'/'}).catch(function(){});
    });
  });

  // Home opening: count the example score up and the days down, once. With reduced motion, nothing moves.
  var still=!window.matchMedia||matchMedia('(prefers-reduced-motion:reduce)').matches;
  var roll=function(el,from,to,ms,wait){
    if(still){ el.textContent=to; return; }
    el.textContent=from;
    setTimeout(function(){
      var t0=performance.now();
      var step=function(t){ var k=Math.min(1,Math.max(0,(t-t0)/ms)); k=1-Math.pow(1-k,3); el.textContent=Math.round(from+(to-from)*k); if(k<1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      setTimeout(function(){ el.textContent=to; },ms+400); // always ends on the real number
    },wait);
  };
  var count=$('#count');
  if(count){
    var day=864e5,today=Math.floor((Date.now()+198e5)/day); // calendar days in India (UTC+5:30)
    var next=count.dataset.dates.split(';').map(function(x){ x=x.split('|'); return {n:Date.parse(x[0]+'T00:00:00Z')/day-today,on:x[2],text:x[3]}; }).filter(function(x){ return x.n>0; })[0];
    if(!next) count.hidden=true;
    else{
      var num=d.createElement('b'),txt=d.createElement('span'),on=d.createElement('small');
      txt.textContent=(next.n===1?'day ':'days ')+next.text; on.textContent=next.on; txt.appendChild(on);
      count.textContent=''; count.appendChild(num); count.appendChild(txt);
      roll(num,next.n+12,next.n,1100,500);
    }
  }
  var deck=$('#deck');
  if(deck){
    var play=function(){ deck.classList.remove('wait'); deck.classList.add('play'); var n=$('.n',deck); roll(n,0,+n.dataset.to,1300,350); };
    if(still||!('IntersectionObserver' in window)){ /* finished state is already in the page */ }
    else{ deck.classList.add('wait'); $('.n',deck).textContent='0'; var seen=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ seen.disconnect(); play(); } },{threshold:.25}); seen.observe(deck); }
  }

  var quiz=$('#quiz');
  if(quiz){
    var opts=$$('.opt',quiz),why=$('.why',quiz),verdict=$('.verdict',quiz),clock=$('.clock',quiz),left=15,timer=null,done=false;
    var show=function(){ clock.textContent=left>0?left+'s left':'Take your time'; };
    var stop=function(){ clearInterval(timer); timer=null; };
    var start=function(){ if(timer||done||left<=0) return; timer=setInterval(function(){ left--; show(); if(left<=0) stop(); },1000); };
    var mark=function(o,t){ var s=d.createElement('span'); s.className='s'; s.textContent=t; o.lastElementChild.appendChild(s); };
    opts.forEach(function(o){
      o.addEventListener('click',function(){
        done=true; stop(); clock.textContent='Answered';
        var ok=o.hasAttribute('data-ok');
        opts.forEach(function(x){ x.disabled=true; if(x.hasAttribute('data-ok')){ x.classList.add('good'); mark(x,x===o?'Correct · your answer':'Correct answer'); } });
        if(!ok){ o.classList.add('miss'); mark(o,'Your answer'); }
        verdict.textContent=ok?'Correct':'Not quite. Here’s the reason';
        why.hidden=false;
      });
    });
    $('.again',quiz).addEventListener('click',function(){
      opts.forEach(function(x){ x.disabled=false; x.classList.remove('good','miss'); var s=$('.s',x); if(s) s.remove(); });
      why.hidden=true; done=false; left=15; show(); start(); opts[0].focus();
    });
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ if(es[0].isIntersecting) start(); else stop(); },{threshold:.6}).observe(quiz);
  }

  var find=$('#faq-search');
  if(find){
    find.closest('.search').hidden=false;
    find.addEventListener('input',function(){
      var words=find.value.toLowerCase().split(/\s+/).filter(Boolean),hits=0;
      $$('.faq-page section').forEach(function(s){
        var any=0;
        $$('details',s).forEach(function(x){ var t=x.textContent.toLowerCase(),m=words.every(function(w){ return t.indexOf(w)>-1; }); x.hidden=!m; if(m) any++; });
        s.hidden=!any; hits+=any;
      });
      $('#faq-count').textContent=!words.length?'':hits?hits+(hits===1?' question':' questions')+' found':'No question matches. Send us a message instead.';
    });
  }
  // open a question linked from another page
  if(location.hash){ var t=d.getElementById(decodeURIComponent(location.hash.slice(1))); if(t&&t.tagName==='DETAILS') t.open=true; }
})();
