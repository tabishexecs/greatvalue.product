/* Turns products into page markup. Shared by the browser (js/app.js) and the server (lib/page.js),
   so the page arrives with products already in it and the browser draws exactly the same thing.
   No DOM here: it must also run in Node. */
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const rs=n=>'₹'+n.toLocaleString('en-IN');
/* Amazon's Associates terms: a price may be shown only if it comes from Amazon's own link or API, so prices typed in by hand
   are never shown for products that link to Amazon. The links also have to make clear that they lead to Amazon. */
export const isAmazon=url=>{try{return /(^|\.)(amazon\.(com|in|ca|de|fr|it|es|nl|se|pl|sg|ae|sa|eg|ie|co\.uk|co\.jp|co\.za|com\.(au|be|br|mx|tr))|amzn\.(to|in|eu|asia)|a\.co)$/.test(new URL(url).hostname)}catch(e){return false}};
export const DISCLOSURE='As an Amazon Associate I earn from qualifying purchases.';
export const ph=p=>`<div class="ph${p.inset?' inset':''}">${p.img?`<img src="${esc(p.img)}" alt="${esc(p.name)}">`:''}</div>`;
/* Shop links open in a new tab. "sponsored" tells search engines they may be affiliate links. */
export const link=p=>p.url?`href="${esc(p.url)}" target="_blank" rel="sponsored noopener"`:'';
/* The arrow is a link when the product has a shop url, otherwise a plain mark. */
export const ARROW='<svg viewBox="0 0 24 24"><path d="M7 17 17 7m0 0H7m10 0v10"/></svg>';
/* The price, or for Amazon products a link to see it there. */
export const price=p=>isAmazon(p.url)?`<a class="price" ${link(p)} aria-label="See the price of ${esc(p.name)} on Amazon (opens in a new tab)">on <img src="/images/amazon.svg" alt="Amazon" width="16" height="16"></a>`:`<span class="price">${rs(p.price)}</span>`;
/* Photographer, licence and changes, for photos under a Creative Commons licence, which require it. */
export const creditHTML=c=>{if(!c||!c.author)return '';const a=(u,t)=>u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`:esc(t);return `<p class="credit mute">Photo: ${a(c.source,c.author)}${c.license?', '+a(c.license_url,c.license):''}${c.changes?', '+esc(c.changes):''}</p>`};
export const go=p=>p.url?`<a class="go" ${link(p)} aria-label="View ${esc(p.name)} ${isAmazon(p.url)?'on Amazon':'at shop'} (opens in a new tab)">${ARROW}</a>`:`<span class="go" aria-hidden="true">${ARROW}</span>`;
/* A database row (see api/products.js) as the page uses it. A product can be under several tabs: its category lists them, separated by commas. */
export const fromApi=r=>({slug:r.slug,specs:r.specs,name:r.name,brand:r.brand,note:r.note,kind:r.kind,cats:r.category.split(',').map(c=>c.trim()).filter(Boolean),price:isAmazon(r.url)?null:r.price_inr,why:r.why,img:r.image,credit:r.image_credit,url:r.url,inset:r.image_inset,featured:r.featured});
/* The featured pick is the one marked featured, or the first product if none is. */
export const featuredOf=P=>P.find(p=>p.featured)||P[0]||null;
export const tabsOf=P=>['All',...new Set(P.flatMap(p=>p.cats))];
/* On the home page with nothing chosen, the featured pick is shown above the grid, so it's left out of it. */
export const visible=(P,f,{cat='All',q='',browsing=false}={})=>P.filter(p=>!(browsing&&p===f)&&(cat==='All'||p.cats.includes(cat))&&[p.name,p.kind,p.brand||''].join(' ').toLowerCase().includes(q));
/* Marks the featured pick: Untitled UI check-verified-02, with the badge in a fire gradient (a glow from yellow at the base out to red) and the tick in white. */
const SEAL='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="seal" cx=".5" cy="1" r="1.05"><stop stop-color="#ffc23a"/><stop offset=".25" stop-color="#ff8f1f"/><stop offset=".52" stop-color="#f9561a"/><stop offset="1" stop-color="#d3220f"/></radialGradient></defs><path fill="url(#seal)" stroke="none" d="M17.901 4.999a2.03 2.03 0 0 0 1.1 1.1l1.744.723a2.033 2.033 0 0 1 1.1 2.656l-.722 1.744a2.03 2.03 0 0 0 0 1.556l.722 1.744a2.033 2.033 0 0 1-1.1 2.656L19 17.901A2.033 2.033 0 0 0 17.9 19l-.723 1.745a2.032 2.032 0 0 1-2.656 1.1l-1.744-.722a2.032 2.032 0 0 0-1.555 0l-1.745.723a2.033 2.033 0 0 1-2.654-1.1L6.1 19.001A2.033 2.033 0 0 0 5 17.9l-1.744-.723a2.033 2.033 0 0 1-1.1-2.654l.721-1.744a2.033 2.033 0 0 0 0-1.556l-.722-1.746a2.033 2.033 0 0 1 1.1-2.657L5 6.098A2.03 2.03 0 0 0 6.1 5l.723-1.745a2.033 2.033 0 0 1 2.656-1.1l1.744.722a2.033 2.033 0 0 0 1.555-.001l1.746-.72a2.032 2.032 0 0 1 2.655 1.1l.723 1.746v-.003Z"/><path stroke="#fff" stroke-width="2.25" d="m9 12 2 2 4.5-4.5"/></svg>';
export const featureHTML=f=>f?`${ph(f)}<article><p class="small pick">${SEAL}Pick of the Month</p><div class="title"><h2><button type="button" class="open" aria-haspopup="dialog">${esc(f.name)}</button></h2>${go(f)}</div><p class="mute">${esc(f.why)}</p>
<dl><div><dt class="mute">Price</dt><dd>${price(f)}</dd></div><div><dt class="mute">Type</dt><dd>${esc(f.kind)}</dd></div></dl></article>`:'';
export const tabsHTML=(tabs,cat)=>tabs.map(t=>`<button aria-pressed="${t===cat}" data-cat="${esc(t)}">${esc(t)}</button>`).join('');
export const cardsHTML=(P,list)=>list.map(p=>`<article class="item">${ph(p)}${go(p)}${p.brand?`<p class="small">${esc(p.brand)}</p>`:''}<div class="line"><h3><button type="button" class="open" data-i="${P.indexOf(p)}" aria-haspopup="dialog">${esc(p.name)}</button></h3>${price(p)}</div></article>`).join('');
/* Marquee: eight tiles, all with a photo (an empty tile looks broken). With fewer than eight photos they repeat to fill
   the strip. The set is then repeated twice so the loop has no seam. */
export const thumbsHTML=P=>{const pics=P.filter(p=>p.img);if(!pics.length)return '';const set=Array.from({length:8},(_,i)=>`<i><img src="${esc(pics[i%pics.length].img)}" alt=""></i>`).join('');return `<div>${set+set}</div>`};
