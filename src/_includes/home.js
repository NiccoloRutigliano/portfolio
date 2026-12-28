
{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement,body=document.body;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// wireframe -> mockup -> final
const st=document.getElementById('stage');
if(!reduce){
  root.classList.add('js');body.classList.add('wf');st.textContent='Wireframe';
  requestAnimationFrame(()=>body.classList.add('stage'));
  const t1=setTimeout(()=>{body.classList.remove('wf');body.classList.add('mk');st.textContent='Mockup';},1150);
  const t2=setTimeout(()=>{body.classList.remove('mk');st.textContent='Final';},1650);
  const fin=()=>{clearTimeout(t1);clearTimeout(t2);body.classList.remove('wf','mk');st.textContent='Final';};
  ['pointerdown','keydown','wheel','touchstart'].forEach(e=>addEventListener(e,fin,{passive:true,once:true}));
}
// collaborator cursor: one long eased glide per point, like a real collaborator
const cur=document.getElementById('cur'),hero=document.getElementById('hero');
const pts=[[.62,.22],[.38,.5],[.7,.42],[.22,.3],[.55,.7]];let k=0,iv=0;
cur.style.transition='transform 2.4s cubic-bezier(.45,0,.2,1), opacity .6s';
const move=()=>{const r=hero.getBoundingClientRect();const [x,y]=pts[k++%pts.length];cur.style.transform=`translate(${Math.round(x*r.width)}px,${Math.round(y*r.height)}px)`;};
const startCur=()=>{if(iv)return;move();iv=setInterval(move,2600);};const stopCur=()=>{clearInterval(iv);iv=0;};
const mq=matchMedia('(prefers-reduced-motion: reduce)');
if(mq.matches)cur.style.display='none';else setTimeout(startCur,1700);
mq.addEventListener('change',e=>{if(e.matches){stopCur();cur.style.display='none';}else{cur.style.display='';startCur();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopCur();else if(!mq.matches)startCur();});
// layers
const groups=JSON.parse(document.getElementById('projects-data').textContent);
const g=document.getElementById('groups');
g.innerHTML=groups.map(([n,rows])=>`<div class="grp" data-open="true"><button type="button" aria-expanded="true"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>${esc(n)}</button><ul>${rows.map(([t,y,d,img,href,fit])=>`<li><a href="${esc(href)}" data-fit="${fit?'contain':''}" data-t="${esc(t)}" data-y="${esc(y)}" data-d="${esc(d)}" data-g="${esc(n)}" data-img="${esc(img||'')}"><b>${esc(t)}</b><small>${esc(y)}</small></a></li>`).join('')}</ul></div>`).join('');
for(const b of g.querySelectorAll('.grp>button'))b.addEventListener('click',()=>{const p=b.parentElement,o=p.dataset.open!=='true';p.dataset.open=o;b.setAttribute('aria-expanded',o);});
const pimg=document.getElementById('pimg');
const show=a=>{
  for(const x of g.querySelectorAll('[aria-current]'))x.removeAttribute('aria-current');
  a.setAttribute('aria-current','true');
  const d=a.dataset;
  pimg.innerHTML=d.img?`<img src="${esc(d.img)}" alt="${esc(d.t)} project screen"${d.fit?' class="fit"':''}>`:`<div class="slot m">${esc(d.t)} · image to add</div>`;
  const im=pimg.querySelector('img');if(im&&!reduce){im.style.opacity=0;im.style.transform='scale(1.04)';requestAnimationFrame(()=>requestAnimationFrame(()=>{im.style.opacity=1;im.style.transform='none';}));}
  document.getElementById('pmeta').innerHTML=`<span class="n">${esc(d.g.split(' · ')[0])}</span><span>${esc(d.y)}</span>`;
  document.getElementById('ptitle').textContent=d.t;
  document.getElementById('pdesc').textContent=d.d;
};
for(const a of g.querySelectorAll('li a')){a.addEventListener('mouseenter',()=>show(a));a.addEventListener('focus',()=>show(a));}
show(g.querySelector('li a'));
// live frame size and H1 size in the annotations
const hs=document.getElementById('hsize'),hp=document.getElementById('hpx'),h1=document.querySelector('.hero h1');
const sizes=()=>{const r=hero.getBoundingClientRect();hs.textContent=Math.round(r.width)+' × '+Math.round(r.height);hp.textContent=Math.round(parseFloat(getComputedStyle(h1).fontSize))+' px';};
sizes();addEventListener('resize',sizes,{passive:true});
// reveals
const io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}},{threshold:.2});
for(const el of document.querySelectorAll('[data-reveal]'))io.observe(el);

// play videos only while on screen
{const vs=document.querySelectorAll('video');if(vs.length&&'IntersectionObserver' in window){const vo=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting&&!matchMedia('(prefers-reduced-motion: reduce)').matches)e.target.play().catch(()=>{});else e.target.pause();}},{threshold:.15});vs.forEach(v=>{v.pause();vo.observe(v);});}}
}
