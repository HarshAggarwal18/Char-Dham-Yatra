// Char Dham Taxi — page behaviour (menu, scroll journey, fare calculator, forms). No libraries.
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');

/* menu + toast */
const menu=$('#menu'),mb=$('#menuBtn');
const setMenu=o=>{menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':'';(o?$('#menuClose'):mb).focus()};
mb.onclick=()=>setMenu(true);$('#menuClose').onclick=()=>setMenu(false);
$$('#menu a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');mb.setAttribute('aria-expanded',false);document.body.style.overflow=''}));
menu.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
const toast=$('#toast');let tt;
$$('[data-toast]').forEach(b=>b.addEventListener('click',()=>{toast.textContent=b.dataset.toast;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('show'),2600)}));

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
$$('.rv,.pop').forEach(el=>io.observe(el));

/* map */
const box=$('#mapbox'),sizer=$('#sizer'),stage=$('#stage');let mapInit=false;
function fitMap(){const compact=innerWidth<900;box.classList.toggle('compact',compact);
  const x0=compact?0:150,w=compact?1440:1290,y0=compact?50:40,h=compact?820:840;
  const k=compact?0.6:box.clientWidth/w;
  sizer.style.width=(compact?1440*k:box.clientWidth)+'px';sizer.style.height=(h*k)+'px';
  stage.style.transform=`translate(${-x0*k}px,${-y0*k}px) scale(${k})`;
  if(compact&&!mapInit){box.scrollLeft=430*k;mapInit=true}}
addEventListener('resize',fitMap);fitMap();
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)box.classList.add('drawn')}),{threshold:.3}).observe(box);

/* film */
const dlg=$('#film'),fr=$('#filmFrame');
$$('[data-film]').forEach(b=>b.addEventListener('click',()=>{fr.src='../film.html';dlg.showModal?dlg.showModal():dlg.setAttribute('open','')}));
const closeFilm=()=>dlg.close?dlg.close():dlg.removeAttribute('open');
$('#filmClose').onclick=closeFilm;dlg.addEventListener('close',()=>{fr.src='about:blank'});
dlg.addEventListener('click',e=>{if(e.target===dlg)closeFilm()});

/* progress strip (desktop) + mobile mini timeline */
const prog=$('#prog'),pitems=$$('#prog li'),pol=$('#prog ol');
const NAMES=['Haridwar','Yamunotri','Gangotri','Kedarnath','Badrinath','Home'];
const mt=$('#mtrack');for(let i=0;i<6;i++){const b=document.createElement('b');b.style.left=(i*20)+'%';mt.appendChild(b)}
const mdots=$$('#mtrack b'),mfill=$('#mtrack i'),mstop=$('#mstop');
new IntersectionObserver(es=>es.forEach(e=>prog.classList.toggle('show',!e.isIntersecting&&e.boundingClientRect.top<0)),{threshold:0}).observe($('.band'));

/* ===== v3: the scroll is the yatra — odometer, taxi on the road, parallax ===== */
const ptrack=$('.ptrack'),odo=$('#odo');
const STOPKM=[0,210,410,730,920,1245];
const kmToF=km=>{for(let i=0;i<5;i++){if(km<=STOPKM[i+1])return i+(km-STOPKM[i])/(STOPKM[i+1]-STOPKM[i])}return 5};
const fmt=n=>n.toLocaleString('en-IN');
function setStop(f,day,km,label){
  const n=Math.min(5,Math.floor(f+1e-6));
  pitems.forEach((li,i)=>{li.classList.toggle('cur',i===n);li.classList.toggle('past',i<n);li.querySelector('a').setAttribute('aria-current',i===n?'step':'false')});
  if(pol.clientWidth){const c=i=>pitems[i].offsetLeft+pitems[i].offsetWidth/2;const x=n>=5?c(5):c(n)+(c(n+1)-c(n))*(f-n);
    ptrack.style.setProperty('--l',c(0)+'px');ptrack.style.setProperty('--r',(pol.clientWidth-c(5))+'px');ptrack.style.setProperty('--w',(x-c(0))+'px')}
  mdots.forEach((d,i)=>d.classList.toggle('on',i<=n));mfill.style.width=(f*20)+'%';
  mstop.textContent=day+(km?' · '+fmt(km)+' km':'');
  odo.firstElementChild.textContent=day;odo.lastElementChild.textContent=fmt(km)+' km · '+label;
}
const ODS=$$('[data-od]').map(el=>{const [d,a,b,l]=el.dataset.od.split('|');return {el,d,a:+a,b:+b,l}});
const LEGS=$$('.roadwrap').map(w=>({w,svg:w.querySelector('svg.rd'),car:w.querySelector('.car'),mt:$$('.mtn').filter(m=>w.contains(m)),seed:+w.dataset.seed||1}));
function buildRoad(L){
  const W=L.w.clientWidth,H=L.w.clientHeight,y0=H*.56,amp=Math.min(24,H*.12),n=W<700?3:5;
  const pts=[];for(let i=0;i<=n;i++)pts.push([-40+(W+80)*i/n,y0+amp*Math.sin(i*1.9+L.seed)]);
  let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let i=1;i<pts.length;i++){const [xa,ya]=pts[i-1],[xb,yb]=pts[i],dx=(xb-xa)*.45;d+=` C${(xa+dx).toFixed(1)} ${ya.toFixed(1)} ${(xb-dx).toFixed(1)} ${yb.toFixed(1)} ${xb.toFixed(1)} ${yb.toFixed(1)}`}
  L.svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  L.svg.innerHTML=`<path d="${d}" stroke="#D3C4A6" stroke-width="40" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#4B504C" stroke-width="29" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-opacity=".8" stroke-width="2.2" stroke-dasharray="13 15" fill="none"/><path class="done" d="${d}" stroke="#E9B65C" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
  L.path=L.svg.querySelector('.done');L.len=L.path.getTotalLength();L.path.style.strokeDasharray=L.len;
}
const PARS=$$('[data-par]');
function frame(){
  const vh=innerHeight,mid=vh*.45;
  let cur=ODS[0],r=cur.el.getBoundingClientRect();
  for(const o of ODS){const rr=o.el.getBoundingClientRect();if(rr.top<=mid){cur=o;r=rr}}
  const p=Math.min(1,Math.max(0,(mid-r.top)/Math.max(1,r.height)));
  const km=Math.round(cur.a+(cur.b-cur.a)*p);
  setStop(kmToF(km),cur.d,km,cur.l);
  for(const L of LEGS){
    if(!L.len)continue;const b=L.w.getBoundingClientRect();if(b.bottom<-50||b.top>vh+50)continue;
    const q=Math.min(1,Math.max(0,(vh*.95-b.top)/(vh*.65))),t=.03+.94*q;
    const pt=L.path.getPointAtLength(L.len*t),pt2=L.path.getPointAtLength(Math.min(L.len,L.len*t+3));
    const ang=Math.atan2(pt2.y-pt.y,pt2.x-pt.x)*180/Math.PI;
    L.car.style.transform=`translate(${pt.x.toFixed(1)}px,${pt.y.toFixed(1)}px) translate(-50%,-84%) rotate(${(ang*.7).toFixed(1)}deg)`;
    L.path.style.strokeDashoffset=(L.len*(1-t)).toFixed(1);
    L.mt.forEach((m,i)=>m.style.transform=`translateX(${(-q*(18+i*30)).toFixed(1)}px)`);
  }
  if(!RM.matches)for(const el of PARS){const b=el.parentElement.getBoundingClientRect();if(b.bottom<0||b.top>vh)continue;
    const q=(b.top+b.height/2-vh/2)/vh;el.style.transform=`translateY(${(q*(+el.dataset.par)).toFixed(1)}px)`}
}
let ticking=false;const req=()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;frame()})}};
addEventListener('scroll',req,{passive:true});
addEventListener('resize',()=>{LEGS.forEach(buildRoad);req()});
LEGS.forEach(buildRoad);frame();
document.fonts&&document.fonts.ready.then(()=>{LEGS.forEach(buildRoad);frame()});

const navs=$$('.nav a'),NAVMAP={prologue:'#journey',home:'#journey',plan:'',journey:'#journey',dhams:'#journey',yamunotri:'#journey',gangotri:'#journey',kedarnath:'#journey',badrinath:'#journey',senior:'#senior',families:'#families',fare:'#fare',hero:''};
const no=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=NAVMAP[e.target.id];navs.forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')===id))}}),{rootMargin:'-45% 0px -50% 0px'});
Object.keys(NAVMAP).forEach(id=>{const el=document.getElementById(id);if(el)no.observe(el)});

/* fares (sample per-day ranges) */
const VEH={"dzire": {"name": "Dzire", "lo": 3400, "hi": 4200, "cap": 4}, "ertiga": {"name": "Ertiga", "lo": 4200, "hi": 5200, "cap": 6}, "innova": {"name": "Innova Crysta", "lo": 5200, "hi": 6500, "cap": 6}, "tempo": {"name": "Tempo Traveller", "lo": 7000, "hi": 8800, "cap": 12}};
const st={veh:'ertiga',days:10,ppl:4,when:'May 2027'};
const range=(v,d)=>[VEH[v].lo*d,VEH[v].hi*d];
const fmtR=r=>inr(r[0])+' – '+inr(r[1]);
function render(){
  const V=VEH[st.veh],r=range(st.veh,st.days);
  $('#sheetMeta').textContent=`Haridwar · ${st.days} days · ${st.ppl} ${st.ppl===1?'traveller':'travellers'}`;
  $('#sheetRange').textContent=fmtR(r);
  $('#sheetPer').textContent=`Sample total for one ${V.name}. ${inr(V.lo)} – ${inr(V.hi)} per day. GST to confirm.`;
  $('#ppl').textContent=st.ppl+(st.ppl===1?' traveller':' travellers');
  const ce=$('#capErr');if(st.ppl>V.cap){ce.hidden=false;ce.textContent=`${V.name} seats up to ${V.cap}. Choose a bigger car for ${st.ppl} travellers.`}else ce.hidden=true;
  $$('[data-range]').forEach(e=>e.textContent=fmtR(range('ertiga',st.days)));
  $$('[data-days]').forEach(s=>s.value=String(st.days));
  $$('input[name=fdays]').forEach(i=>i.checked=+i.value===st.days);
  $$('input[name=pace]').forEach(i=>i.checked=+i.value===st.days);
  pace();waText();
}
$$('input[name=veh]').forEach(r=>r.addEventListener('change',()=>{st.veh=r.value;render()}));
$$('input[name=fdays],input[name=pace]').forEach(r=>r.addEventListener('change',()=>{st.days=+r.value;render()}));
$$('[data-days]').forEach(s=>s.addEventListener('change',()=>{st.days=+s.value;render()}));
$('#pMinus').onclick=()=>{st.ppl=Math.max(1,st.ppl-1);render()};
$('#pPlus').onclick=()=>{st.ppl=Math.min(12,st.ppl+1);const v=VEH[st.veh];if(st.ppl>v.cap){st.veh=st.ppl>6?'tempo':'ertiga';$('#v_'+st.veh).checked=true}render()};

/* senior pace */
const KED={"walk": ["On foot", "About 16 km up from Gaurikund. Most people take 6 to 9 hours; start early and rest often."], "pony": ["Pony", "A pony carries one person up the trail. Book at the official counter at the fixed rate, with a receipt."], "palki": ["Palki", "Four bearers carry a covered chair. The gentlest way up for parents who cannot walk far."], "pithoo": ["Pithoo", "A porter carries one person in a basket on his back. Suited to lighter, older pilgrims."], "heli": ["Helicopter", "Short flights from helipads near Phata, Sersi and Guptkashi. Book only on IRCTC HeliYatra — never through an agent."]};
function pace(){
  $('#paceRange').textContent=fmtR(range('ertiga',st.days));$('#paceNote').textContent=`Ertiga · ${st.days} days · GST to confirm`;
  $$('#changes li').forEach(li=>{const on=st.days>=+li.dataset.min;li.classList.toggle('on',on);li.classList.toggle('off',!on)});
}
const note=$('#optnote');const ked=()=>{const v=$('input[name=ked]:checked').value;note.innerHTML='<b>'+KED[v][0]+':</b> '+KED[v][1]};
$$('input[name=ked]').forEach(r=>r.addEventListener('change',ked));ked();

/* family updates */
const FAM={"d1": {"img": "../img/photos/family-d1.webp", "alt": "The road along the river on the way to Barkot", "k": "Sample family update · Day 1", "t": "“Barkot pahunch gaye. Kal Yamunotri jayenge.”", "p": "A short evening message tells the family where the day ended and what comes next. Agree on a contact time before departure."}, "d6": {"img": "../img/photos/family-d6.webp", "alt": "Kedarnath temple with the Himalaya behind", "k": "Sample family update · Days 5–7", "t": "“Darshan ho gaye. Kal subah neeche utrenge.”", "p": "The phone network is patchy on the Kedarnath trail. The driver waits below and sends the update as soon as your parents are back in signal."}, "d8": {"img": "../img/photos/family-d8.webp", "alt": "Kedarnath temple under the mountains", "k": "12-day route · Day 8", "t": "A day to rest in Guptkashi.", "p": "After the trek, a spare day gives knees and lungs time to recover — and the family some breathing room before Badrinath."}};
$$('input[name=fam]').forEach(r=>r.addEventListener('change',()=>{const f=FAM[r.value];const im=$('#famImg');
  const swap=()=>{im.src=f.img;im.alt=f.alt;$('#famK').textContent=f.k;$('#famT').textContent=f.t;$('#famP').textContent=f.p;im.style.opacity=1};
  if(RM.matches)swap();else{im.style.opacity=.2;setTimeout(swap,220)}}));

/* enquiry */
const enq=$('#enq'),eb=$('#enqBtn'),done=$('#done');
function waText(){const n=($('#fName').value||'').trim();
  $('#waText').textContent=`Namaste${n?', I am '+n:''}. Please send the written fare for a Char Dham yatra from Haridwar:\n• ${st.days} days, ${st.when}\n• ${st.ppl} ${st.ppl===1?'traveller':'travellers'}, ${VEH[st.veh].name}\n• Sample range seen: ${fmtR(range(st.veh,st.days))}`}
eb.onclick=()=>{const o=!enq.classList.contains('show');enq.classList.toggle('show',o);eb.setAttribute('aria-expanded',o);done.classList.remove('show');if(o){waText();$('#fName').focus()}};
['#fName','#fWhen'].forEach(s=>$(s).addEventListener('input',()=>{st.when=$('#fWhen').value;waText()}));
$('#fWhen').addEventListener('change',()=>{st.when=$('#fWhen').value;waText()});
enq.addEventListener('submit',e=>{e.preventDefault();const ph=$('#fPhone');const d=ph.value.replace(/\D/g,'').replace(/^(91|0)(?=\d{10}$)/,'');const ok=/^[6-9]\d{9}$/.test(d);
  ph.setAttribute('aria-invalid',!ok);$('#phoneErr').hidden=ok;if(!ok){ph.focus();return}
  const n=($('#fName').value||'').trim();$('#doneH').textContent='Thank you'+(n?', '+n:'')+'.';
  $('#doneP').textContent=`In the real service this message would open in WhatsApp, and the written total for ${st.ppl} ${st.ppl===1?'traveller':'travellers'}, ${st.days} days by ${VEH[st.veh].name} would come back within an hour.`;
  enq.classList.remove('show');eb.setAttribute('aria-expanded',false);done.classList.add('show')});
$('#again').onclick=()=>{done.classList.remove('show');enq.classList.add('show');eb.setAttribute('aria-expanded',true);$('#fName').focus()};

/* checklist */
const KEY='cdt-checklist';let saved={};try{saved=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const cbs=$$('#check input');const pr=()=>{const n=cbs.filter(c=>c.checked).length;$('#progTxt').textContent=n+' of 6 ready';$('#progBar').style.width=(n/6*100)+'%'};
cbs.forEach(c=>{c.checked=!!saved[c.id];c.addEventListener('change',()=>{saved[c.id]=c.checked;try{localStorage.setItem(KEY,JSON.stringify(saved))}catch(e){}pr()})});pr();
render();
})();
