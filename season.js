/* Сезонное сопровождение визитки: листья, снежинки, музыка.
   Файлы музыки лежат рядом с index.html, имена указаны ниже. */
(function(){
  var CFG={
    tracks:{autumn:'music.mp3',winter:'winter-music.mp3',off:'music.mp3'}, // музыка для каждого сезона
    volume:0.5,   // громкость 0..1
    fade:3000     // плавное появление звука, мс
  };

  // ---- какой сейчас сезон ----
  // до 30 ноября: листопад и основная музыка
  // 1 декабря – 10 января: снежинки, Новый год и новогодняя музыка
  // после 10 января: без картинок, играет основная музыка
  var d=new Date(),mo=d.getMonth()+1,day=d.getDate(),season='off';
  if(mo>=9&&mo<=11)season='autumn';
  else if(mo===12||(mo===1&&day<=10))season='winter';
  var q=/[?&]season=(autumn|winter|off)/.exec(location.search); // проверка: ?season=winter
  if(q)season=q[1];
  if(window.FORCE_SEASON)season=window.FORCE_SEASON;                // для файла-примера
  var newYear=(mo===1);                                          // с 1 января: «С Новым годом!»
  if(/[?&]ny=1/.test(location.search))newYear=true;
  if(window.FORCE_NY)newYear=true;              // проверка: ?season=winter&ny=1
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- стили ----
  var st=document.createElement('style');
  st.textContent='#season-cv{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}'+
  '.greet{margin:0 0 30px;text-align:center;font-family:var(--serif);font-weight:600;font-size:14px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold-lo)}'+
  '#snd{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));width:44px;height:44px;border-radius:50%;z-index:40;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;color:var(--gold-lo);border:1px solid rgba(255,238,200,.9);background:rgba(255,244,222,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'+
  '#snd svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}'+
  '#snd .off{display:none}#snd.mute .on{display:none}#snd.mute .off{display:inline}';
  document.head.appendChild(st);

  // ---- новогодняя надпись над фото ----
  if(season==='winter'){
    var arch=document.querySelector('.arch');
    if(arch){
      var g=document.createElement('p');g.className='greet';g.textContent=newYear?'С Новым годом!':'С наступающим Новым годом!';
      arch.insertAdjacentElement('beforebegin',g);
    }
  }

  // ---- падающие кленовые листья и снежинки ----
  if((season==='autumn'||season==='winter')&&!reduce){
    var cv=document.createElement('canvas');cv.id='season-cv';cv.setAttribute('aria-hidden','true');document.body.appendChild(cv);
    var cx=cv.getContext('2d'),W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),P=[],run=true,autumn=season==='autumn';
    var COL=['#C98A2B','#B5651D','#9C4A1A','#D9A441','#A8321E'];
    // контур кленового листа (правая половина), остальное зеркально
    var M=[[0,-1],[.15,-.62],[.4,-.8],[.34,-.3],[.82,-.48],[.62,-.1],[1,.06],[.52,.26],[.6,.58],[.15,.44],[.06,.66]];
    function size(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)}
    function mk(init){
      return{x:Math.random()*W,y:init?Math.random()*H:-40,
        r:autumn?(10+Math.random()*9):(3.5+Math.random()*6),
        v:autumn?(0.35+Math.random()*0.5):(0.3+Math.random()*0.55),
        sw:Math.random()*6.28,sws:0.006+Math.random()*0.012,amp:autumn?(0.35+Math.random()*0.5):(0.2+Math.random()*0.35),
        a:Math.random()*6.28,as:(Math.random()-.5)*(autumn?0.018:0.012),
        c:COL[Math.floor(Math.random()*COL.length)],o:autumn?(0.75+Math.random()*0.25):(0.6+Math.random()*0.4),
        dot:!autumn&&Math.random()<0.3};
    }
    function maple(p){
      var r=p.r,i;
      cx.save();cx.translate(p.x,p.y);cx.rotate(p.a);cx.globalAlpha=p.o;cx.fillStyle=p.c;
      cx.beginPath();cx.moveTo(M[0][0]*r,M[0][1]*r);
      for(i=1;i<M.length;i++)cx.lineTo(M[i][0]*r,M[i][1]*r);
      cx.lineTo(0,.62*r);
      for(i=M.length-1;i>=1;i--)cx.lineTo(-M[i][0]*r,M[i][1]*r);
      cx.closePath();cx.lineJoin='round';cx.fill();
      cx.strokeStyle='rgba(70,28,6,.45)';cx.lineWidth=.8;cx.lineCap='round';
      cx.beginPath();cx.moveTo(0,-.85*r);cx.lineTo(0,1.05*r);
      cx.moveTo(0,.1*r);cx.lineTo(.62*r,-.3*r);cx.moveTo(0,.1*r);cx.lineTo(-.62*r,-.3*r);
      cx.moveTo(0,.3*r);cx.lineTo(.5*r,.22*r);cx.moveTo(0,.3*r);cx.lineTo(-.5*r,.22*r);
      cx.stroke();cx.restore();
    }
    function flake(p){
      cx.save();cx.translate(p.x,p.y);cx.globalAlpha=p.o;
      cx.shadowColor='rgba(255,255,255,.95)';cx.shadowBlur=6;
      if(p.dot){cx.fillStyle='#FFFDF6';cx.beginPath();cx.arc(0,0,p.r*.32,0,6.283);cx.fill();cx.restore();return}
      var r=p.r;cx.rotate(p.a);cx.strokeStyle='#FFFFFF';cx.lineWidth=Math.max(.9,r*.14);cx.lineCap='round';
      for(var k=0;k<6;k++){
        cx.save();cx.rotate(k*Math.PI/3);
        cx.beginPath();cx.moveTo(0,0);cx.lineTo(0,-r);
        cx.moveTo(0,-r*.55);cx.lineTo(r*.3,-r*.8);cx.moveTo(0,-r*.55);cx.lineTo(-r*.3,-r*.8);
        cx.moveTo(0,-r*.25);cx.lineTo(r*.2,-r*.42);cx.moveTo(0,-r*.25);cx.lineTo(-r*.2,-r*.42);
        cx.stroke();cx.restore();
      }
      cx.restore();
    }
    function step(){
      if(!run)return;
      cx.clearRect(0,0,W,H);
      for(var i=0;i<P.length;i++){
        var p=P[i];p.y+=p.v;p.sw+=p.sws;p.x+=Math.sin(p.sw)*p.amp;p.a+=p.as;
        if(p.y>H+40||p.x<-50||p.x>W+50){P[i]=mk(false);}
        (autumn?maple:flake)(P[i]);
      }
      requestAnimationFrame(step);
    }
    size();
    var n=autumn?22:55;for(var i=0;i<n;i++)P.push(mk(true));
    addEventListener('resize',size);
    document.addEventListener('visibilitychange',function(){if(document.hidden){run=false}else if(!run){run=true;requestAnimationFrame(step)}});
    requestAnimationFrame(step);
  }

  // ---- музыка ----
  var src=CFG.tracks[season]||CFG.tracks.off;
  if(!src)return;
  var a=new Audio(src);a.loop=true;a.preload='auto';a.volume=0;
  var btn=document.createElement('button');btn.id='snd';btn.type='button';btn.hidden=true;
  btn.setAttribute('aria-label','Включить или выключить музыку');
  btn.innerHTML='<svg class="on" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><svg class="off" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
  document.body.appendChild(btn);
  var wantOn=true,playing=false,fadeT=null;
  try{if(localStorage.getItem('av-music')==='off')wantOn=false}catch(e){}
  function fadeTo(v,ms,done){
    clearInterval(fadeT);var s=a.volume,t0=Date.now();
    fadeT=setInterval(function(){var k=Math.min(1,(Date.now()-t0)/ms);a.volume=s+(v-s)*k;if(k>=1){clearInterval(fadeT);done&&done()}},50);
  }
  function show(){btn.classList.toggle('mute',!(wantOn&&playing))}
  function start(e){
    if(e&&e.target&&e.target.closest&&e.target.closest('#snd'))return;
    if(!wantOn||playing)return;
    var pr=a.play();
    if(pr&&pr.then){pr.then(function(){playing=true;fadeTo(CFG.volume,CFG.fade);show();off()},function(){})}
    else{playing=true;fadeTo(CFG.volume,CFG.fade);show();off()}
  }
  var evs=['touchstart','touchend','pointerdown','pointerup','mousedown','mouseup','click','keydown'];
  function off(){evs.forEach(function(e){document.removeEventListener(e,start,true)})}
  evs.forEach(function(e){document.addEventListener(e,start,true)});
  btn.hidden=false;show();                       // кнопка видна сразу
  a.addEventListener('error',function(){btn.remove()});
  a.load();
  if(wantOn)start();                             // пробуем включить сразу; если браузер не даёт, включится от первого касания
  btn.addEventListener('click',function(e){
    e.stopPropagation();
    if(playing&&wantOn){wantOn=false;fadeTo(0,500,function(){a.pause();playing=false;show()});}
    else{wantOn=true;start()}
    try{localStorage.setItem('av-music',wantOn?'on':'off')}catch(x){}
    show();
  });
  document.addEventListener('visibilitychange',function(){if(document.hidden&&playing)a.pause();else if(!document.hidden&&playing&&wantOn)a.play().catch(function(){})});
})();
