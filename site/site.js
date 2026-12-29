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
