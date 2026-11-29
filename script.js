const $=s=>$d.querySelector(s),$d=document,esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ph=c=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800"><rect width="600" height="800" fill="${c}"/><text x="300" y="410" font-size="44" text-anchor="middle" fill="#fff" font-family="serif" font-style="italic">Loomi</text></svg>`);
const CATS=['Jackets','Tops','Knitwear','Pants','Dresses'];
const SAMPLE=[['Velvet jacket','Jackets',189,'#1b1b1b','Black'],['Beaded halter top','Tops',129,'#4a2c2a','Brown'],['Satin pants','Pants',99,'#2a2a2a','Black'],['Button cardigan','Knitwear',109,'#111','Black'],['Navy v-neck','Knitwear',99,'#1c2540','Navy'],['Puff velvet jacket','Jackets',199,'#222','Black'],['Leather look jacket','Jackets',249,'#0d0d0d','Black'],['Half-zip sweatshirt','Tops',119,'#16213a','Navy'],['Soft knit jumper','Knitwear',99,'#c9bfa8','Cream'],['Teddy jacket','Jackets',179,'#d8cdb4','Cream'],['Cream cardigan','Knitwear',109,'#cfc4aa','Cream'],['Camel bomber','Jackets',219,'#a9703a','Camel']]
.map((p,i)=>({id:'s'+i,name:p[0],category:p[1],price:p[2],images:[ph(p[3])],sizes:['XS','S','M','L','XL'],colours:[p[4]],description:'Sample item. Add real pieces from the admin page.',is_new:i<4}));
let items=[],S={},cat='',onlyFav=false,fav=new Set((()=>{try{return JSON.parse(localStorage.getItem('loomi-fav'))||[]}catch{return[]}})());
const ig=()=>{const v=S.instagram||CFG.ig;return v.startsWith('http')?v:'https://instagram.com/'+v.replace('@','')};
const wa=t=>`https://wa.me/${(S.whatsapp||CFG.wa).replace(/\D/g,'')}?text=${encodeURIComponent(t)}`;
const fill=(id,l,v)=>$(id).innerHTML=`<option value="">${l}</option>`+v.map(x=>`<option>${esc(x)}</option>`).join('');
async function load(){
 if(CFG.url&&CFG.key){const db=supabase.createClient(CFG.url,CFG.key);
  const [p,s]=await Promise.all([db.from('products').select('*').eq('hidden',false).order('sort').order('created_at',{ascending:false}),db.from('settings').select('*')]);
  items=p.data||[];(s.data||[]).forEach(r=>S[r.key]=r.value)}else items=SAMPLE;
 const set=(id,k)=>{if(S[k])$(id).textContent=S[k]};set('#announce','announcement');set('#ht','hero_title');set('#hs','hero_sub');set('#ab','about');
 $('#fi').href=ig();$('#fw').href=wa('Hi Loomi!');
 $('#nav').innerHTML=['',...CATS].map(c=>`<a href="#shop" data-c="${c}" class="${c?'':'on'}">${c||'All'}</a>`).join('')+'<a href="#about">About</a><a href="#contact">Contact</a>';
 fill('#fs','Size',[...new Set(items.flatMap(p=>p.sizes||[]))]);fill('#fc','Colour',[...new Set(items.flatMap(p=>p.colours||[]))]);render()}
function render(){
 const q=$('#q').value.toLowerCase(),s=$('#fs').value,c=$('#fc').value,o=$('#so').value;
 const l=items.filter(p=>(!cat||p.category===cat)&&(!s||(p.sizes||[]).includes(s))&&(!c||(p.colours||[]).includes(c))&&(!q||p.name.toLowerCase().includes(q))&&(!onlyFav||fav.has(p.id)));
 if(o==='lo')l.sort((a,b)=>a.price-b.price);if(o==='hi')l.sort((a,b)=>b.price-a.price);
 $('#grid').innerHTML=l.map(p=>`<article class="card"><a href="#shop" data-id="${p.id}"><div class="im"><img loading="lazy" src="${esc(p.images?.[0]||ph('#bbb'))}" alt="${esc(p.name)}"></div>${p.sold_out?'<span class="tag">Sold out</span>':p.is_new?'<span class="tag">New</span>':''}<h3>${esc(p.name)}</h3><p>${CFG.cur} ${p.price}</p></a><button class="heart" data-f="${p.id}" aria-label="Save">${fav.has(p.id)?'&#9829;':'&#9825;'}</button></article>`).join('');
 $('#empty').hidden=!!l.length;$('#favb').innerHTML=onlyFav?'&#9829;':'&#9825;'}
function open(id){const p=items.find(x=>x.id===id),im=p.images?.length?p.images:[ph('#bbb')];let size='';
 $('#mbody').innerHTML=`<div><img id="big" src="${esc(im[0])}" alt="${esc(p.name)}"><div class="thumbs">${im.map(u=>`<img src="${esc(u)}" alt="">`).join('')}</div></div><div class="info"><h2>${esc(p.name)}</h2><p>${CFG.cur} ${p.price}</p><p style="margin:14px 0">${esc(p.description)}</p>${p.sizes?.length?`<b>Size</b><div class="chips" id="sz">${p.sizes.map(s=>`<button>${esc(s)}</button>`).join('')}</div>`:''}${p.colours?.length?`<b>Colour</b><p>${esc(p.colours.join(', '))}</p>`:''}<div class="order"><a class="btn" id="o1" target="_blank" rel="noopener">Order on Instagram</a><a class="btn alt" id="o2" target="_blank" rel="noopener">Order on WhatsApp</a></div></div>`;
 const links=()=>{$('#o1').href=ig();$('#o2').href=wa(`Hi Loomi, I'd like to order ${p.name}${size?' in size '+size:''}.`)};links();
 $('#mbody').onclick=e=>{const t=e.target;if(t.closest('.thumbs')&&t.tagName==='IMG')$('#big').src=t.src;if(t.closest('#sz')&&t.tagName==='BUTTON'){size=t.textContent;$d.querySelectorAll('#sz button').forEach(b=>b.classList.toggle('on',b===t));links()}};
 $('#modal').hidden=false}
$d.addEventListener('click',e=>{
 const a=e.target.closest('[data-c]');if(a){cat=a.dataset.c;$d.querySelectorAll('#nav a[data-c]').forEach(x=>x.classList.toggle('on',x===a));$('#nav').classList.remove('open');render()}
 const f=e.target.closest('[data-f]');if(f){const id=f.dataset.f;fav.has(id)?fav.delete(id):fav.add(id);try{localStorage.setItem('loomi-fav',JSON.stringify([...fav]))}catch{}render();return}
 const c=e.target.closest('[data-id]');if(c){e.preventDefault();open(c.dataset.id)}
 if(e.target.id==='modal'||e.target.id==='x')$('#modal').hidden=true});
$d.addEventListener('keydown',e=>{if(e.key==='Escape')$('#modal').hidden=true});
['#q','#fs','#fc','#so'].forEach(s=>$(s).addEventListener('input',render));
$('#favb').onclick=()=>{onlyFav=!onlyFav;render()};$('#menu').onclick=()=>$('#nav').classList.toggle('open');
load();
