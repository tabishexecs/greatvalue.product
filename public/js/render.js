/* Turns products into page markup. Shared by the browser (js/app.js) and the server (lib/page.js),
   so the page arrives with products already in it and the browser draws exactly the same thing.
   No DOM here: it must also run in Node. */
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const rs=n=>'₹'+n.toLocaleString('en-IN');
export const ph=p=>`<div class="ph${p.inset?' inset':''}">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.name)}">`:''}</div>`;
/* Shop links open in a new tab. "sponsored" tells search engines they may be affiliate links. */
export const link=p=>p.url?`href="${esc(p.url)}" target="_blank" rel="sponsored noopener"`:'';
/* The arrow is a link when the product has a shop url, otherwise a plain mark. */
export const ARROW='<svg viewBox="0 0 24 24"><path d="M7 17 17 7m0 0H7m10 0v10"/></svg>';
export const go=p=>p.url?`<a class="go" ${link(p)} aria-label="View ${esc(p.name)} at shop (opens in a new tab)">${ARROW}</a>`:`<span class="go" aria-hidden="true">${ARROW}</span>`;
/* A database row (see api/products.js) as the page uses it. */
export const fromApi=r=>({slug:r.slug,specs:r.specs,name:r.name,brand:r.brand,note:r.note,kind:r.kind,cat:r.category,price:r.price_inr,why:r.why,img:r.image,url:r.url,inset:r.image_inset,featured:r.featured});
/* The featured pick is the one marked featured, or the first product if none is. */
export const featuredOf=P=>P.find(p=>p.featured)||P[0]||null;
export const tabsOf=P=>['All',...new Set(P.map(p=>p.cat))];
/* On the home page with nothing chosen, the featured pick is shown above the grid, so it's left out of it. */
export const visible=(P,f,{cat='All',q='',browsing=false}={})=>P.filter(p=>!(browsing&&p===f)&&(cat==='All'||p.cat===cat)&&(p.name+' '+p.kind).toLowerCase().includes(q));
export const featureHTML=f=>f?`${ph(f)}<article><p class="small mute">Featured pick (Not Sponsored)</p><div class="title"><h2>${esc(f.name)}</h2>${go(f)}</div><p class="mute">${esc(f.why)}</p>
<dl><div><dt class="mute">Price</dt><dd class="price">${rs(f.price)}</dd></div><div><dt class="mute">Type</dt><dd>${esc(f.kind)}</dd></div></dl></article>`:'';
export const tabsHTML=(tabs,cat)=>tabs.map(t=>`<button aria-pressed="${t===cat}" data-cat="${esc(t)}">${esc(t)}</button>`).join('');
export const cardsHTML=(P,list)=>list.map(p=>`<article class="item">${ph(p)}${go(p)}${p.brand?`<p class="small">${esc(p.brand)}</p>`:''}<div class="line"><h3><button type="button" class="open" data-i="${P.indexOf(p)}" aria-haspopup="dialog">${esc(p.name)}</button></h3><span class="price">${rs(p.price)}</span></div></article>`).join('');
/* The footer lists the same categories as the tabs. */
export const catsHTML=tabs=>'<p class="mute">Categories</p>'+tabs.slice(1).map(c=>`<a href="#products" data-cat="${esc(c)}">${esc(c)}</a>`).join('');
/* Marquee: eight tiles, all with a photo (an empty tile looks broken). With fewer than eight photos they repeat to fill
   the strip. The set is then repeated twice so the loop has no seam. */
export const thumbsHTML=P=>{const pics=P.filter(p=>p.img);if(!pics.length)return '';const set=Array.from({length:8},(_,i)=>`<i><img src="${esc(pics[i%pics.length].img)}" alt=""></i>`).join('');return `<div>${set+set}</div>`};
