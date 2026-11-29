(function(){
  /* ===== MOTION CONTROLS: edit values here ===== */
  var CONFIG={
    panDown:0.4,        // how far the diagram pans down after drawing (0.56 = 56% of screen height)
    dimMax:0.9,          // how dark the hero gets as you scroll away (0 to 1)
    textRise:70,         // px the title drifts up while scrolling
    logoSwapStart:0.55,  // scroll point where logo changes to MATSci 4.0 (0 to 1)
    logoSwapLen:0.35     // how long the logo change takes (0 to 1)
  };
  var stage=document.getElementById("stage");
  var lines=document.querySelectorAll("h1 .ln span");

  // MATSci 4.0 wordmark: outline draw, hatch fill, rolling digit
  var LH=320,LEN=1700,wm=document.getElementById("wm");
  var ol=["tMat","tSci","d1","tDot"].map(function(i){return document.getElementById(i)});
  function layout(){
    var gap=80,pad=34,x=pad,g=function(i){return document.getElementById(i)};
    var tm=g("tMat"),ts=g("tSci"),dt=g("tDot"),ds=["d1","d2","d3","d4"].map(g);
    tm.setAttribute("x",x);x+=tm.getComputedTextLength()+4;
    ts.setAttribute("x",x);x+=ts.getComputedTextLength()+gap;
    var dw=Math.max.apply(null,ds.map(function(d){return d.getComputedTextLength()}));
    ds.forEach(function(d){d.setAttribute("x",x+(dw-d.getComputedTextLength())/2)});
    g("ncr").setAttribute("x",x-10);g("ncr").setAttribute("width",dw+20);
    x+=dw;dt.setAttribute("x",x);x+=dt.getComputedTextLength()+pad;
    wm.setAttribute("viewBox","0 0 "+x+" "+LH);
  }
  layout();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layout);
  gsap.set("#diagram",{xPercent:-50,yPercent:-50,y:0});
  gsap.set(ol,{strokeDasharray:LEN,strokeDashoffset:LEN});gsap.set("#tSci",{fillOpacity:0});
  gsap.set(lines,{yPercent:110});
  gsap.set([".sub",".cta"],{opacity:0,y:24});
  gsap.set(".replay",{opacity:0});

  var tl=gsap.timeline({paused:true,defaults:{ease:"power2.inOut"},onComplete:function(){document.documentElement.style.overflow=""}});
  tl.to(ol,{strokeDashoffset:0,duration:2.2,stagger:.25,ease:"power1.inOut"},0.2)
    .to("#tSci",{fillOpacity:1,duration:1.2,ease:"power1.in"},1.6)
    .to("#roll",{keyframes:[{y:-LH,duration:.45,ease:"power2.inOut"},{y:-2*LH,duration:.45,ease:"power2.inOut"},{y:-3*LH,duration:.45,ease:"power2.inOut"}]},2.4)
    .set(ol,{strokeDasharray:"none"},3.3)
    .set(".replay",{opacity:0},0)
    .set("#diagram",{y:0},0)
    .to("#diagram",{y:function(){return stage.clientHeight*CONFIG.panDown},duration:1.9,ease:"power3.inOut"},"+=.35")
    .to(lines,{yPercent:0,duration:1.1,stagger:.12,ease:"power4.out"},"-=1.0")
    .to(".sub",{opacity:1,y:0,duration:.9,ease:"power3.out"},"-=.6")
    .to(".cta",{opacity:1,y:0,duration:.9,ease:"power3.out"},"-=.65")
    .to(".replay",{opacity:1,duration:.6},"-=.3");

  if(window.matchMedia("(prefers-reduced-motion:reduce)").matches){tl.progress(1)}else{document.documentElement.style.overflow="hidden";tl.play(0)}
  document.getElementById("replay").onclick=function(){
    window.scrollTo({top:0,behavior:"instant"});
    document.documentElement.style.overflow="hidden";
    gsap.set(ol,{strokeDasharray:LEN,strokeDashoffset:LEN});gsap.set("#roll",{y:0});
    gsap.set(".replay",{opacity:0});gsap.set("#tSci",{fillOpacity:0});
    gsap.set("#diagram",{y:0});
    gsap.set(lines,{yPercent:110});
    gsap.set([".sub",".cta"],{opacity:0,y:24});
    tl.invalidate().restart();
  };
  window.addEventListener("resize",function(){if(tl.progress()===1)gsap.set("#diagram",{y:stage.clientHeight*CONFIG.panDown})});

  // scroll-driven hero dim, header bar and logo swap
  var hdr=document.querySelector("header"),dim=document.getElementById("dim"),la=document.querySelector(".logo .a"),lb=document.querySelector(".logo .b"),ht=document.getElementById("hero"),trk=document.querySelector(".track");
  trk.innerHTML+=trk.innerHTML;
  var rib=document.getElementById("ribbon"),tabs=[].slice.call(rib.querySelectorAll("a")),secs=tabs.map(function(a){return document.querySelector(a.getAttribute("href"))});
  function cl(v){return Math.min(1,Math.max(0,v))}
  function onScroll(){
    var PG=document.documentElement.classList.contains("pg"),p=PG?1:cl(window.scrollY/stage.offsetHeight);
    dim.style.opacity=(p*CONFIG.dimMax).toFixed(3);
    ht.style.transform="translateY("+(-p*CONFIG.textRise).toFixed(1)+"px)";
    hdr.style.setProperty("--hb",cl((p-CONFIG.logoSwapStart)/.25).toFixed(3));
    var t=cl((p-CONFIG.logoSwapStart)/CONFIG.logoSwapLen),e=t*t*(3-2*t);
    la.style.transform="translateY("+(-e*110).toFixed(1)+"%)";la.style.opacity=(1-e).toFixed(3);
    lb.style.transform="translateY("+((1-e)*110).toFixed(1)+"%)";lb.style.opacity=e.toFixed(3);
    var rt=PG?999:rib.getBoundingClientRect().top;
    hdr.style.setProperty("--push",Math.min(78,Math.max(0,78-rt))+"px");
    hdr.classList.toggle("dk",rt<=44);
    var lim=rib.offsetHeight+80,k=0;
    secs.forEach(function(s,i){if(s.getBoundingClientRect().top<=lim)k=i});
    if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4)k=secs.length-1;
    tabs.forEach(function(a,i){a.classList.toggle("on",i===k)});
  }
  window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",onScroll);onScroll();

  // menu overlay
  var menu=document.getElementById("menu"),btn=document.getElementById("menuBtn"),items=menu.querySelectorAll("a span");
  function open(){menu.style.visibility="visible";btn.setAttribute("aria-expanded","true");
    gsap.to(menu,{clipPath:"inset(0 0 0% 0)",duration:.8,ease:"power4.inOut"});
    gsap.fromTo(items,{yPercent:105},{yPercent:0,duration:.9,stagger:.07,delay:.35,ease:"power4.out"})}
  function close(){btn.setAttribute("aria-expanded","false");
    gsap.to(menu,{clipPath:"inset(0 0 100% 0)",duration:.7,ease:"power4.inOut",onComplete:function(){menu.style.visibility="hidden"}})}
  btn.onclick=open;document.getElementById("menuClose").onclick=close;
  menu.querySelectorAll("a").forEach(function(a){a.addEventListener("click",close)});
  // gallery: drag with mouse, arrows
  var g=document.getElementById("gal"),dn=false,sx=0,sl=0;
  g.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse")return;dn=true;sx=e.clientX;sl=g.scrollLeft;g.classList.add("drag")});
  g.addEventListener("pointermove",function(e){if(dn)g.scrollLeft=sl-(e.clientX-sx)});
  window.addEventListener("pointerup",function(){dn=false;g.classList.remove("drag")});
  document.getElementById("gprev").onclick=function(){g.scrollBy({left:-g.clientWidth*.6,behavior:"smooth"})};
  document.getElementById("gnext").onclick=function(){g.scrollBy({left:g.clientWidth*.6,behavior:"smooth"})};

  // ===== PEOPLE: edit names and roles here =====
  var PEOPLE=[["Faculty Coordinators",[["Name","Role"],["Name","Role"],["Name","Role"]]],["Student Organisers",[["Name","Role"],["Name","Role"],["Name","Role"],["Name","Role"],["Name","Role"],["Name","Role"]]]];
  document.getElementById("team-grid").innerHTML=PEOPLE.map(function(gp){return '<div class="grp"><h3>'+gp[0]+'</h3><div class="spk">'+gp[1].map(function(m){return '<div><div class="av"></div>'+m[0]+'<small>'+m[1]+'</small></div>'}).join("")+'</div></div>'}).join("");

  // ===== page router: sections scroll, Organising Team / Submissions open as pages =====
  var root=document.documentElement,views=[].slice.call(document.querySelectorAll(".pagev"));
  function isPage(n){return views.some(function(v){return v.id===n})}
  function show(n){
    var pg=isPage(n);
    root.style.overflow="";
    root.classList.toggle("pg",pg);
    views.forEach(function(v){v.classList.toggle("on",v.id===n)});
    if(pg){window.scrollTo({top:0,behavior:"instant"});onScroll()}
    else requestAnimationFrame(function(){requestAnimationFrame(function(){var s=document.getElementById(n);if(s)s.scrollIntoView({behavior:"smooth"})})});
  }
  document.addEventListener("click",function(e){
    var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;
    var n=a.getAttribute("href").slice(1);
    if(!n){e.preventDefault();return}
    if(!document.getElementById(n))return;
    e.preventDefault();try{history.replaceState(null,"","#"+n)}catch(x){}
    show(n);
  });
  window.addEventListener("hashchange",function(){var n=location.hash.slice(1);if(n&&document.getElementById(n))show(n)});
  if(isPage(location.hash.slice(1)))show(location.hash.slice(1));
  document.addEventListener("keydown",function(e){if(e.key==="Escape")close()});
})();
