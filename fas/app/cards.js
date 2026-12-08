/* FAS supporters' app: Home as redesigned 8 December. Draws the cards (FAS's newest posts: the dashboard's and those held in home-data.js),
   the story circles (one for each slide app.js draws for the reel; a tap opens the reel full screen) and the partners. See cards.css. */
(function(){var P=TOP.partners,A='../assets/partners/',home=document.getElementById('home'),reel=document.getElementById('reel');
function li(p){return '<li><img src="'+A+p[1]+'" alt="'+p[0]+'" loading="lazy"></li>';}
function esc(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function src(x){return /^(https?:|\.\.\/)/.test(x)?x:'../assets/'+x;}
var BG='<svg viewBox="0 0 390 700" preserveAspectRatio="none" aria-hidden="true"><rect width="390" height="700" fill="#0A0C4A"/><path d="M-20 0h430v150C300 130 220 190 150 290 90 370 30 400-20 400z" fill="#161A78"/><path d="M410 170v250c-60 60-130 90-210 80 100-50 170-170 210-330z" fill="#B8D8E8"/><path d="M410 330v170c-50 30-100 40-150 30 70-40 120-110 150-200z" fill="#fff"/></svg>';
function shut(){reel.classList.remove('open');document.body.style.overflow='';}
document.addEventListener('click',function(e){var c=e.target.closest('[data-circle]');if(!c)return;reel.classList.add('open');document.body.style.overflow='hidden';FASReel.go(+c.dataset.circle);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')shut();});
function add(){
  var f=home.querySelector('.inv');
  if(f&&!home.querySelector('.pt'))f.insertAdjacentHTML('beforebegin','<section class="pt" aria-label="Partners"><ul class="p1">'+P.slice(0,2).map(li).join('')+'</ul><ul class="p2">'+P.slice(2).map(li).join('')+'</ul></section>');
  var rl=reel.querySelector('.rl');
  if(rl&&!reel.querySelector('.hc')){
    var saved=[];try{saved=JSON.parse(localStorage.getItem('fas-posts'))||[];}catch(e){}
    saved=Array.isArray(saved)?saved.filter(function(p){return p&&p.id&&p.dest&&p.dest.app&&typeof p.at==='string'&&typeof p.img==='string';}):[];
    var N=saved.concat(TOP.posts||[]).sort(function(x,y){return x.at<y.at?1:x.at>y.at?-1:0;}).slice(0,5),MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    if(!N.length){reel.classList.add('open');return;}
    reel.insertAdjacentHTML('beforeend','<section class="hc" aria-label="From FAS">'+BG+'<div class="hc-row">'+N.map(function(n){return '<button type="button" class="hc-c" data-post="'+esc(n.id||n.at)+'"><img src="'+(/^data:/.test(n.img)?n.img:'../assets/'+esc(n.img))+'" alt=""><span class="hc-t"><b>'+esc(n.t)+'</b><span>'+esc(TOP.cats[n.cat]||'FAS')+'<i>•</i>'+(+n.at.slice(8,10))+' '+MO[+n.at.slice(5,7)-1]+'</span></span></button>';}).join('')+'</div><div class="hc-d" aria-hidden="true">'+N.map(function(_,i){return '<i'+(i?'':' class="on"')+'></i>';}).join('')+'</div></section>');
    rl.insertAdjacentHTML('beforeend','<button type="button" class="rl-x" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
    rl.addEventListener('click',function(e){if(e.target.closest('.rl-x,a,button'))shut();});
    var row=reel.querySelector('.hc-row'),d=reel.querySelectorAll('.hc-d i');
    row.addEventListener('scroll',function(){var k=Math.round(row.scrollLeft/(row.firstChild.offsetWidth+32));for(var j=0;j<d.length;j++)d[j].classList.toggle('on',j===k);},{passive:true});
    var k=+(new URLSearchParams(location.search).get('card')||0);if(k)row.scrollLeft=k*(row.firstChild.offsetWidth+32);
  }
  if(rl&&!home.querySelector('.sc')&&home.firstChild){
    var S=[].slice.call(rl.querySelectorAll('.rl-s'));
    home.insertAdjacentHTML('afterbegin','<nav class="sc" aria-label="Stories">'+S.map(function(s,i){var im=s.querySelector('.rl-ph');return '<button type="button" data-circle="'+i+'"><span><img src="'+im.getAttribute('src')+'" style="object-position:'+im.style.objectPosition+'" alt=""></span>'+esc((s.getAttribute('aria-label')||'').replace(/^.*?: /,''))+'</button>';}).join('')+'</nav>');
  }
}
add();new MutationObserver(add).observe(document.getElementById('app'),{childList:true,subtree:true});})();
