import {esc,link,isAmazon,DISCLOSURE,creditHTML,ARROW,fromApi,featuredOf,tabsOf,visible,featureHTML,tabsHTML,cardsHTML,thumbsHTML} from './render.js';
import {drawDissolve} from './dissolve.js';
const $=id=>document.getElementById(id);
/* Products arrive inside the page (see lib/page.js), or else from /api/products (see api/products.js). */
let P=[],f=null,tabs=['All'],loaded=false;
/* Writes markup only when it differs from what the element already shows.
   While priming, it only notes what the server already put there, so nothing is redrawn. */
let priming=false;
const put=(el,html)=>{if(!priming&&el._html!==html)el.innerHTML=html;el._html=html};
function showProducts(list){
  P=list;loaded=true;
  f=featuredOf(P);
  tabs=tabsOf(P);
  dissolve();
  const thumbs=thumbsHTML(P);
  document.querySelectorAll('.thumbs').forEach(t=>put(t,thumbs));
  put($('feature'),featureHTML(f));
  /* The page just grew, so recheck which menu item is current and which card shows. */
  draw();mark();nudge();
}
let cat='All',page='home';
/* Browse is its own page inside this one file: #browse in the address. */
const pageFromHash=()=>location.hash==='#browse'?'browse':'home';
function setPage(name){
  page=name;
  document.body.classList.toggle('browse',name==='browse');
  draw();mark();nudge();
}
function openPage(name){
  if(header.classList.contains('searching'))closeSearch();
  document.querySelector('#products .bar').getAnimations().forEach(a=>a.finish());
  cat='All';
  setPage(name);scrollTo(0,0);
  document.querySelector('main').animate([{opacity:0},{opacity:1}],{duration:250,easing:'ease'});
  try{history.pushState(null,'',name==='browse'?'#browse':'#top')}catch(e){}
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href="#browse"],a[href="#top"]');
  if(a){e.preventDefault();openPage(a.getAttribute('href')==='#browse'?'browse':'home')}
});
addEventListener('popstate',()=>setPage(pageFromHash()));
/* Newsletter in the menu glides down to the sign-up form instead of jumping. */
document.querySelector('header nav a[href="#subscribe"]').addEventListener('click',e=>{
  e.preventDefault();
  $('subscribe').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
});
function draw(){
  put($('tabs'),tabsHTML(tabs,cat));
  const q=$('q').value.trim().toLowerCase();
  const searching=!!document.querySelector('header.searching');
  const browsing=cat==='All'&&!q&&!searching&&page==='home';
  const l=visible(P,f,{cat,q,browsing});
  put($('grid'),cardsHTML(P,l));
  $('empty').hidden=!loaded||!!l.length;
}
/* A click anywhere on a card opens its details. The arrow still goes straight to the shop. */
$('grid').onclick=e=>{const b=e.target.closest('.open');if(b)openProduct(P[b.dataset.i])};
/* So does a click on the featured pick's photo or text, except on a link, or when the click ends a text selection. */
$('feature').onclick=e=>{if(e.target.closest('.ph,article')&&!e.target.closest('a')&&getSelection().isCollapsed)openProduct(f)};
/* Specifications aren't in the database yet. Until they are, these rows show where they will go.
   When they arrive, the API can send specs as [["Weight","1.2 kg"],...] and they replace the placeholders. */
const SPEC_ROWS=['Dimensions','Weight','Material','Warranty'];
function openProduct(p){
  if(!p)return;
  const specs=Array.isArray(p.specs)&&p.specs.length?p.specs:SPEC_ROWS.map(k=>[k,'—']);
  $('detailBody').innerHTML=`<div class="sum">
<div class="ph${p.inset?' inset':''}">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.name)}">`:''}</div>
<div class="what"><div class="name"><h2 id="detailTitle">${esc(p.name)}</h2><p class="mute" id="detailWhy">${esc(p.why||p.note||'')}</p></div>
<div class="buy">${p.url?`<a class="shop" ${link(p)}>${isAmazon(p.url)?'Buy on Amazon':'Buy'} ${ARROW}</a>${isAmazon(p.url)?`<p class="small mute">${DISCLOSURE}</p>`:''}`:`<span class="shop" aria-disabled="true">Buy ${ARROW}</span>`}</div></div></div>
<dl class="specs">${specs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${creditHTML(p.credit)}`;
  swipeSpecs();
  $('detailBody').parentElement.scrollTop=0;
  $('detail').showModal();
  clipWhy();
  /* Focus goes to the window, not its close button: some phone browsers would draw the keyboard ring around the button. */
  $('detailBody').parentElement.focus();
}
/* On phones the specs are a row of cards to swipe. A tap on a card that is partly out of view brings it in. */
function swipeSpecs(){
  const row=$('detailBody').querySelector('.specs'),cards=[...row.children];
  row.onclick=e=>{
    const c=e.target.closest('.specs>div');
    if(c&&row.scrollWidth>row.clientWidth)row.scrollTo({left:c.offsetLeft-cards[0].offsetLeft,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  };
}
/* On phones a long description is cut to two lines (site.css). Only then does it act as a button that shows the rest and folds it again. */
function clipWhy(){
  const d=$('detailWhy');
  if(!d||d.classList.contains('full'))return;
  if(d.scrollHeight>d.clientHeight+1){d.setAttribute('role','button');d.tabIndex=0;d.setAttribute('aria-expanded','false')}
  else ['role','tabindex','aria-expanded'].forEach(a=>d.removeAttribute(a));
}
function toggleWhy(e){
  const d=e.target.closest('#detailWhy[role=button]');
  if(d)d.setAttribute('aria-expanded',d.classList.toggle('full'));
  return !!d;
}
$('detailBody').onclick=toggleWhy;
$('detailBody').onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&toggleWhy(e))e.preventDefault()};
addEventListener('resize',clipWhy);
$('detailX').onclick=()=>$('detail').close();
/* A click on the dimmed area outside the window closes it too. */
$('detail').onclick=e=>{if(e.target===$('detail'))$('detail').close()};
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.cat;draw()}};
$('q').oninput=draw;
$('searchX').onclick=()=>{closeSearch();$('openSearch').focus()};
const NOPE="Sign-up isn't connected yet, so your email wasn't saved.";
$('form').onsubmit=e=>{e.preventDefault();$('msg').textContent=NOPE};
$('nform').onsubmit=e=>{e.preventDefault();$('nmsg').textContent=NOPE};
/* Newsletter nudge: appears after the first screen, hides over the footer, stays closed once dismissed. */
let closed=false;try{closed=localStorage.getItem('nudgeClosed')==='1'}catch(e){}
/* Closing this one only lasts until the reader scrolls away; it returns at the top. */
let met=false;
/* One card at a time: the hand-picked note on the first screen, the newsletter after it. */
/* The two cards share one spot, so a swap is animated as a single card changing shape. */
let shown=null,greeted=false,moves=[];
function nudge(){
  const past=scrollY>=innerHeight*.5;
  if(past)met=false;
  const el=past
    ?(closed||$('subscribe').getBoundingClientRect().top<innerHeight?null:$('nudge'))
    :(met||document.querySelector('header.searching')?null:$('human'));
  if(el===shown)return;
  const prev=shown,from=prev?prev.offsetHeight:0;
  shown=el;
  moves.forEach(a=>a.cancel());moves=[];
  [$('human'),$('nudge')].forEach(c=>{c.hidden=c!==el;c.style.overflow=''});
  if(!el||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const ease={duration:450,easing:'cubic-bezier(.2,.8,.2,1)'};
  if(!prev){
    /* On phones it is a bottom sheet, so it slides all the way up from the edge. */
    const from=matchMedia('(max-width:520px)').matches?{transform:'translateY(100%)'}:{opacity:0,transform:'translateY(12px)'};
    moves.push(el.animate([from,{opacity:1,transform:'none'}],{...ease,delay:greeted?0:1000,fill:'backwards'}));
  }else{
    const size=el.animate([{height:from+'px'},{height:el.offsetHeight+'px'}],ease);
    el.style.overflow='hidden';
    size.onfinish=()=>{el.style.overflow=''};
    moves.push(size);
    [...el.children].forEach(c=>moves.push(c.animate([{opacity:0},{opacity:1}],{duration:250,delay:c.classList.contains('x')?450:150,fill:'backwards'})));
  }
  greeted=true;
}
$('humanX').onclick=()=>{met=true;nudge()};
$('nudgeX').onclick=()=>{closed=true;try{localStorage.setItem('nudgeClosed','1')}catch(e){}nudge()};
addEventListener('scroll',nudge,{passive:true});
/* The strip above the footer, spelled out with the products. Redrawn only when the width changes. */
let stripWidth=0;
function dissolve(){const c=$('dissolve');stripWidth=c.clientWidth;drawDissolve(c,P.flatMap(p=>[p.name,p.kind]))}
addEventListener('resize',()=>{if($('dissolve').clientWidth!==stripWidth)dissolve()});
const navLinks=[...document.querySelectorAll('header nav a')];
function mark(){
  const sub=$('subscribe').getBoundingClientRect().top<innerHeight*.75;
  const i=sub?2:page==='browse'?1:0;
  navLinks.forEach((a,n)=>n===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
}
addEventListener('scroll',mark,{passive:true});
const header=document.querySelector('header');
/* Hides the header on the way down and shows it on the way up. A turn counts only after 8px, so a shaky finger doesn't
   make it flicker. The position is kept within the page, so the bounce at either end on iOS isn't read as a turn. */
let turn=scrollY;
addEventListener('scroll',()=>{
  const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight)),away=header.classList.contains('away');
  if(y<=header.offsetHeight){header.classList.remove('away');turn=y}
  else if(away?y>turn:y<turn)turn=y;
  else if(Math.abs(y-turn)>=8){header.classList.toggle('away',!away);turn=y}
},{passive:true});
/* The featured pick folds away while search is open. */
function showFeature(on){
  const s=$('feature');
  s.getAnimations().forEach(a=>a.cancel());
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){s.hidden=!on;return}
  s.hidden=false;
  const full={height:s.offsetHeight+'px',paddingTop:'32px',paddingBottom:'80px',opacity:1},none={height:'0px',paddingTop:'0px',paddingBottom:'0px',opacity:0};
  s.style.overflow='hidden';
  s.animate(on?[none,full]:[full,none],{duration:300,easing:'ease'}).onfinish=()=>{s.hidden=!on;s.style.overflow=''};
}
/* The page title and tabs fold at the same pace, so the grid glides instead of jumping. */
function fold(el,on,display){
  el.getAnimations().forEach(a=>a.cancel());
  el.style.display=el.style.overflow='';
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  el.style.display=display;
  const c=getComputedStyle(el);
  const full={height:el.offsetHeight+'px',paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,borderBottomWidth:c.borderBottomWidth,opacity:1};
  const none={height:'0px',paddingTop:'0px',paddingBottom:'0px',borderBottomWidth:'0px',opacity:0};
  el.style.overflow='hidden';
  el.animate(on?[none,full]:[full,none],{duration:300,easing:'ease'}).onfinish=()=>{el.style.display=el.style.overflow=''};
}
/* While search is open and empty, its hint runs through real product names, so every suggestion finds something.
   Each time search opens it carries on to the next name. With reduced motion on, it stays on that one. */
let hintTimer=0,hintAt=0;
function hint(on){
  const w=$('hintWord');
  clearInterval(hintTimer);
  w.getAnimations().forEach(a=>a.cancel());
  if(!on)return;
  const name=()=>`“${P[hintAt++%P.length].name}”`;
  if(P.length)w.textContent=name();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  hintTimer=setInterval(()=>{
    if($('q').value||!P.length||document.hidden)return;
    const next=name();
    w.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-10px)'}],{duration:200,easing:'ease-in',fill:'forwards'}).onfinish=e=>{
      w.textContent=next;
      e.target.cancel();
      w.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});
    };
  },2500);
}
function setSearch(on){
  const changed=header.classList.contains('searching')!==on;
  header.classList.toggle('searching',on);$('openSearch').setAttribute('aria-expanded',on);
  if(changed){
    hint(on);
    showFeature(!on);
    fold(document.querySelector('#products .bar'),!on,'flex');
    nudge();
  }
}
document.querySelectorAll('a[href="#top"]').forEach(a=>a.addEventListener('click',()=>{if(header.classList.contains('searching'))closeSearch()}));
function closeSearch(){setSearch(false);$('q').value='';draw()}
$('openSearch').onclick=()=>{if(header.classList.contains('searching'))return closeSearch();cat='All';setSearch(true);draw();scrollTo({top:0,behavior:'smooth'});$('q').focus({preventScroll:true})};
$('q').onkeydown=e=>{if(e.key==='Escape'){closeSearch();$('openSearch').focus()}};
/* Welcome window: shown once, on a first visit, after the products have loaded.
   If the browser can't remember that it was seen, it isn't shown, so it never repeats. */
function welcome(){
  /* Adding ?welcome to the address always shows it, for checking how it looks. */
  const preview=new URLSearchParams(location.search).has('welcome');
  if(!preview){
    let seen=true;try{seen=localStorage.getItem('welcomed')==='1'}catch(e){}
    if(seen)return;
    try{localStorage.setItem('welcomed','1')}catch(e){return}
  }
  /* The "Picked by a person" card says the same thing, so it stays away for now. */
  met=true;nudge();
  $('welcome').showModal();
  $('welcomeGo').focus({focusVisible:false});
}
$('welcomeX').onclick=$('welcomeGo').onclick=()=>$('welcome').close();
/* A click on the dimmed area outside the window closes it too. */
$('welcome').onclick=e=>{
  const r=$('welcome').getBoundingClientRect();
  if(e.target===$('welcome')&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))$('welcome').close();
};
async function start(){
  /* Usually the server has already drawn the products into the page. The browser takes them from
     there, notes what is on screen, and redraws only what differs (for example on #browse). */
  const inPage=$('products-data');
  if(inPage){
    priming=true;
    try{showProducts(JSON.parse(inPage.textContent).map(fromApi))}finally{priming=false}
    setPage(pageFromHash());
    welcome();
    return;
  }
  setPage(pageFromHash());
  try{
    const res=await fetch('/api/products');
    if(!res.ok)throw new Error(res.status);
    showProducts((await res.json()).map(fromApi));
    welcome();
  }catch(e){
    loaded=true;draw();
    $('empty').textContent="Products couldn't load. Please refresh the page.";
  }
}
start();
