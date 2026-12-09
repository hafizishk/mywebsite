/* FAS supporters' app: Home as redesigned 8 December. Draws the cards (FAS's newest posts: the dashboard's and those held in home-data.js),
   the story circles (one for each slide app.js draws for the reel; a tap opens the reel full screen) and the partners. See cards.css. */
(function(){var P=TOP.partners,A='../assets/partners/',home=document.getElementById('home'),reel=document.getElementById('reel');
function top(p){return p[0]==='adidas'||p[0]==='MSIG';}
function li(p){return '<li class="'+p[1].split('.')[0]+'"><img src="'+A+p[1]+'" alt="'+p[0]+'" loading="lazy"></li>';}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function src(x){return /^(https?:|\.\.\/)/.test(x)?x:'../assets/'+x;}
var BG='<svg viewBox="0 0 390 700" preserveAspectRatio="none" aria-hidden="true"><rect width="390" height="700" fill="#161A78"/><path d="M-20 0h200c10 70-20 130-80 170C60 200 10 250-20 330z" fill="#0A0C4A"/><path d="M170 0h110c-30 60-24 120 20 180-80-10-130-80-130-180z" fill="#fff"/><path d="M270 0h140v300c-60-20-100-60-116-120C278 120 262 60 270 0z" fill="#B8D8E8"/><path d="M410 280v230c-40 10-70-10-80-50 40-40 66-100 80-180z" fill="#06072E"/><path d="M-20 430c40 60 60 130 50 200 60 30 130 30 200-10-70 0-120-30-150-80-30-50-60-90-100-110z" fill="#B8D8E8"/><path d="M-20 560c50 20 80 60 90 140H-20z" fill="#fff"/><path d="M410 520v180H150c120-20 200-80 260-180z" fill="#0A0C4A"/><path d="M410 600v100H300c50-20 86-54 110-100z" fill="#B8D8E8"/></svg>';
function shut(){reel.classList.remove('open');document.body.style.overflow='';}
document.addEventListener('click',function(e){var c=e.target.closest('[data-circle]');if(!c)return;reel.classList.add('open');document.body.style.overflow='hidden';FASReel.go(+c.dataset.circle);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')shut();});
function add(){
  var f=home.querySelector('.inv');
  if(f&&!home.querySelector('.pt'))f.insertAdjacentHTML('beforebegin','<section class="pt" aria-label="Sponsors and partners"><h2>Sponsors and partners</h2><ul class="p1">'+P.filter(top).sort(function(a){return a[0]==='adidas'?-1:1;}).map(li).join('')+'</ul><ul class="p2">'+P.filter(function(p){return !top(p);}).map(li).join('')+'</ul></section>');
  var rl=reel.querySelector('.rl');
  if(rl&&!reel.querySelector('.hc')){
    var L=rl.querySelector('.rl-s [data-read]'),L0=L?TOP.news[+L.dataset.read]:null,HM={};try{HM=JSON.parse(localStorage.getItem('fas-home'))||{};}catch(e){}var PK=HM.appLead?TOP.news.filter(function(n){return n.img&&n.h===HM.appLead;})[0]:null;if(PK)L0=PK;var N=TOP.news.filter(function(n){return n.img&&n!==L0;});if(L0)N.unshift(L0);N=N.slice(0,5);var OW=[];try{OW=JSON.parse(localStorage.getItem('fas-posts'))||[];}catch(e){}var AP=Array.isArray(HM.app)?HM.app.map(function(u){var m=/^story\.html\?id=(.+)$/.exec(u),p=m&&Array.isArray(OW)?OW.filter(function(x){return x&&x.id===decodeURIComponent(m[1])&&x.dest&&x.dest.app&&/^data:image\//.test(x.img||'')&&typeof x.t==='string';})[0]:null;return p?{own:p.id,img:p.img,t:p.t,cat:p.cat}:TOP.news.filter(function(n){return n.img&&n.h===u;})[0];}).filter(Boolean).slice(0,5):[];if(AP.length)N=AP;
    if(!N.length){reel.classList.add('open');return;}
    reel.insertAdjacentHTML('beforeend','<section class="hc" aria-label="Top stories">'+BG+'<div class="hc-row">'+N.map(function(n){return '<button type="button" class="hc-c" '+(n.own?'data-post="'+esc(n.own)+'"':'data-read="'+TOP.news.indexOf(n)+'"')+'><img src="'+(n.own?n.img:'../assets/'+esc(n.img))+'" alt=""><span class="hc-t"><b>'+esc(n.t)+'</b><span>'+esc(TOP.cats[n.cat]||'FAS')+(n.min?'<i>•</i>'+esc(n.min)+' min read':'')+'</span></span></button>';}).join('')+'</div><div class="hc-d" aria-hidden="true">'+N.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>';}).join('')+'</div></section>');
    rl.insertAdjacentHTML('beforeend','<button type="button" class="rl-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
    rl.addEventListener('click',function(e){if(e.target.closest('.rl-x,a,button'))shut();});
    var row=reel.querySelector('.hc-row'),d=reel.querySelectorAll('.hc-d i');
    row.addEventListener('scroll',function(){var k=Math.round(row.scrollLeft/(row.firstChild.offsetWidth+40));for(var j=0;j<d.length;j++)d[j].classList.toggle('on',j===k);},{passive:true});
    var k=+(new URLSearchParams(location.search).get('card')||0);if(k)row.scrollLeft=k*(row.firstChild.offsetWidth+40);
  }
  if(!home.querySelector('.sc')&&home.firstChild){
    var saved=[];try{saved=JSON.parse(localStorage.getItem('fas-posts'))||[];}catch(e){}
    saved=Array.isArray(saved)?saved.filter(function(p){return p&&p.id&&p.dest&&p.dest.app&&typeof p.at==='string'&&typeof p.img==='string';}):[];
    var PO=saved.concat((TOP.posts||[]).filter(function(p){return p.img!=='social/training.jpg';})).sort(function(x,y){return x.at<y.at?1:x.at>y.at?-1:0;}).slice(0,8);
    if(PO.length)home.insertAdjacentHTML('afterbegin','<div class="ig-h"><h2>From Instagram</h2><a href="'+esc(TOP.social[2][1])+'" target="_blank" rel="noopener">@fasingapore</a></div><div class="sc">'+PO.map(function(p){return '<button type="button" data-post="'+esc(p.id||p.at)+'" aria-label="'+esc(p.t)+'"><img src="'+(/^data:/.test(p.img)?p.img:'../assets/'+esc(p.img))+'" alt="" loading="lazy"></button>';}).join('')+'</div>');
  }
}
add();new MutationObserver(add).observe(document.getElementById('app'),{childList:true,subtree:true});})();
