const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],B=document.body,H=document.documentElement,screen_=$('#screen'),page=$('#page'),main=$('main');
const ink=c=>['#8fd160','#f2f2ee','#949c00'].includes(c)?'#060a00':'#fff',picked=new Set(),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
let flat=false,typed='',px=[1000,570],role=0,hired='',inside=false;

/* ---------- the walk: one stop per section, each with a place for the camera to stand ---------- */
const PLACE={
 home:{on:null,pose:()=>R.home},
 work:{on:null,tag:'Case studies',dot:[6.55,1.4,3.72],pose:()=>R.look([6.62,1,1.85],[-.17,-.97,.17],4,3.9)},
 campaigns:{on:['camera','camscr'],tag:'Step into my campaigns',dot:[2.62,-.1,1.68],pose:()=>({p:[2.491-.1977*lens(),-.37-.9752*lens(),.711+.0998*lens()],t:[2.491,-.37,.711],u:[.0198,.0978,.995],sx:0,sy:0,k:0})},
 services:{on:['board'],tag:'What I can do for you',dot:[7.35,4.5,5.35],pose:()=>R.look([6.85,4.6,6.85],[0,-1,0],5.2,3.4)},
 products:{on:['pshelf',...PRODUCTS.flatMap(k=>k.g)],tag:'Take something home',dot:[2.62,3.72,6.46],pose:()=>R.look([0,4.1,7.28],[0,-.995,.1],R.small()?5.9:5.5,2.7)},
 roles:{on:['plate','platescr'],tag:'Pick my title',dot:[-1.55,-.35,.62],pose:()=>R.look([-2.62,-.3,.33],[.1125,-.9327,.3429],2.5,1.1)},
 about:{on:['frame','photo'],tag:'Meet Joan',dot:[-5.05,.2,2.95],pose:()=>R.look([-5.35,.46,1.52],[.31,-.9355,.169],2.35,2.95)},
 life:{on:['kshelf',...KEEP.flatMap(k=>k.g)],pose:()=>R.look([0,4.1,R.small()?10.95:11.05],[0,-.995,.1],R.small()?6.3:5.9,4.4)},
 numbers:{on:['phone','phonescr'],tag:'See the numbers',dot:[4.5,-1.7,1.55],pose:()=>R.look([4.35,-2.35,.72],[-.0927,-.5743,.8134],1.16,2.35,[.1296,.803,.5817])},
 words:{on:['notes'],tag:'Kind words',dot:[-4.93,4.5,6.05],pose:()=>R.look([-4.87,4.6,7.15],[0,-1,0],3.8,2.7)},
 contact:{on:['letter'],tag:'Write to me',dot:[7.75,-1.75,.15],pose:()=>R.look([6.75,-2.2,.1],[0,-.5,.866],2.9,1.8)}};
/* two shelves, one way of picking things up */
const ITEMS=[...KEEP.map(k=>({...k,at:'life'})),...PRODUCTS.map(k=>({...k,at:'products',t:k.name,shop:k.at}))];
const lens=()=>Math.min(1.26/(2*R.th),.746/(2*R.tv))*.97, IDS=Object.keys(PLACE), BOOKS=CASES.map(c=>'book_'+c.k);
PLACE.work.on=[...BOOKS,'shelfend'];
const owner=n=>n?.startsWith('book_')?n:n=='shelfend'?'work':['monitor','strip'].includes(n)?'computer':n=='lampbulb'||n=='lamp'?'lamp':n=='keyboard'?'keyboard':n=='mug'?'mug':n=='mouse'?'mouse':IDS.find(k=>PLACE[k].on?.includes(n));

/* ---------- what each section says ---------- */
const TEXT={
 home:()=>`<h1 class="sr">Joan Asako, Brand and Content Marketing Strategist. I turn brands into conversations people actually want to have.</h1><button id="wake" aria-label="Use the computer"></button><div id="spots"></div><p id="tip" role="status"></p>`,
 work:()=>`<h2>Every case study here started with a real problem.</h2><div class="shelf">${CASES.map(c=>`<a href="#case/${c.k}" data-book="book_${c.k}" style="--c:${c.c}"><b>${c.n}</b><span>${c.big} ${c.cap}</span></a>`).join('')}</div>`,
 services:()=>`<h2>What do you need?</h2><form id="need">${SERVICES.map(([a,b])=>`<label class="pick"><input type="checkbox" value="${a}"><b>${a}</b><span>${b}</span></label>`).join('')}<button class="btn">Write to me about it</button></form>`,
 products:()=>`<div class="menu"><h2>Take some of my brain home.</h2><p>Three things I made that you can use today. Pick one up.</p><div class="goods">${PRODUCTS.map((k,i)=>`<button data-keep="${KEEP.length+i}"><b>${k.name}</b><em>${k.price}</em><span>${k.line}</span></button>`).join('')}</div></div><div class="tale" hidden><h2 tabindex="-1"></h2><p></p><ul></ul><div class="row2"><a class="btn" target="_blank" rel="noopener"></a><button class="text nextkeep">Show me another</button><button class="text putback">Put it back</button></div></div>`,
 roles:()=>`<h2>Pick a title. I already have the coffee.</h2><form id="hire">${ROLES.map((r,i)=>`<label class="role"><input type="radio" name="role" value="${i}" ${i?'':'checked'}><b>${r[0]}</b><span>${r[1]} <em>${r[2]}</em></span></label>`).join('')}<button class="btn">Hire me as your ${ROLES[0][0]}</button></form>`,
 about:()=>`<h2>The person behind the work</h2><p>Six years ago I took a brand no one had heard of and helped grow it into something people genuinely talked about. That moment made me understand what good marketing actually does: it closes the gap between what a brand is and what people feel when they encounter it.</p><p>That is still what I show up to do, whether I am writing a single caption or building a full content system from scratch.</p><p>That's the bio. The better version is on my shelf.</p><a class="btn" href="#life">Show me the shelf</a>`,
 life:()=>`<div class="menu"><h2>Go on, take something.</h2><p id="found">Six things that explain me. Pick one up and turn it around.</p>${[...new Set(KEEP.map(k=>k.k))].map(c=>`<h3>${c}</h3><ul>${KEEP.map((k,i)=>k.k==c?`<li><button data-keep="${i}">${k.name}</button></li>`:'').join('')}</ul>`).join('')}<a class="btn" id="met" href="#contact" hidden>Your turn, tell me about you</a></div><div class="tale" hidden><h2 tabindex="-1"></h2><p></p><div class="row2"><button class="btn nextkeep">Show me another</button><button class="text putback">Put it back</button></div></div>`,
 numbers:()=>`<h2>The numbers so far</h2><div class="nums">${[['6+','years of experience'],['24M+','accounts reached'],['200%','sign-up boost'],['200%','platform growth']].map(n=>`<div><b>${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div><button class="btn" id="swipe">Swipe my phone</button>`,
 words:()=>`<h2>Kind words</h2>${QUOTES.map(q=>`<figure><blockquote>“${q[0]}”</blockquote><figcaption>${q[1]}</figcaption></figure>`).join('')}`,
 contact:()=>`<h2>Let's work together</h2><p>I am open to full-time roles, freelance projects, and agency retainers.</p><form id="mail"><label>Your name<input name="who" autocomplete="name"></label><label>What are you building?<textarea name="msg" rows="3"></textarea></label><button class="btn">Open it in my email</button></form><div class="ways"><a href="mailto:joanasako@gmail.com">joanasako@gmail.com</a><a href="https://www.instagram.com/thejoanasako" target="_blank" rel="noopener">Instagram</a><a href="https://www.linkedin.com/in/joan-asako-62000322a" target="_blank" rel="noopener">LinkedIn</a></div>`,
 campaigns:()=>`<div class="stick"><div class="film"><h2>Now playing, my campaigns</h2>${CAMPAIGNS.map(([k,L])=>`<h3>${k}</h3>${L.map(([id,n,d])=>`<figure data-id="${id}"><button aria-label="Play ${n} with sound"><video muted loop playsinline preload="none" poster="campaigns/${id}.webp"></video></button><figcaption><b>${n}</b>${d}</figcaption></figure>`).join('')}`).join('')}</div><div class="scrub" aria-hidden="true">${CAMPAIGNS.map(([k,L])=>`<div>${L.map(([id])=>`<i data-id="${id}" style="background-image:url(campaigns/${id}.webp)"></i>`).join('')}</div>`).join('')}<u></u></div></div>`};
main.innerHTML=IDS.map(k=>`<section id="${k}" class="${k=='home'||k=='campaigns'?k:'stop'}" tabindex="-1">${k=='home'||k=='campaigns'?TEXT[k]():`<div>${TEXT[k]()}</div>`}</section>`).join('');
const SEC=IDS.map(k=>$('#'+k)),tip=$('#tip'),wake=$('#wake');

/* ---------- scroll drives the camera ---------- */
let tops=[],vh=innerHeight,sy=scrollY,now='home',held=null,film=$('.film'),stick=$('.stick'),run_=0,skew=0;
function measure(){vh=innerHeight;const c=SEC[2];run_=Math.max(0,film.scrollWidth-innerWidth);c.style.height=run_+vh*2.05+'px';tops=SEC.map(s=>s.offsetTop)}
function poseAt(y){let i=0;while(i<tops.length-1&&y>=tops[i+1])i++;const n=i+1,t=n<tops.length?clamp((y+vh-tops[n])/vh):0;
 if(t<=0||n>=tops.length)return[PLACE[IDS[i]].pose(),i,0];return[R.blend(PLACE[IDS[i]].pose(),PLACE[IDS[n]].pose(),R.ease(R.calm?(t>.5?1:0):t)),i,t]}
R.before=dt=>{if(flat)return;keepTick(dt);const was=sy;sy+=(scrollY-sy)*(R.calm||held?1:1-Math.exp(-dt*9));if(Math.abs(scrollY-sy)<.4)sy=scrollY;
 const[p,i,t]=poseAt(sy),near=IDS[t>.5?i+1:i];if(!inside&&!held)R.snap(p);
 const away=inside?0:clamp(near=='home'?t*2:i==0?t:1);B.style.setProperty('--away',away);B.style.setProperty('--side',R.small()||inside?0:near=='campaigns'?(i==2&&sy>tops[3]-vh?1:0):away);
 if(near!=now)arrive(near);
 if(!R.small())SEC.forEach((s,j)=>{if(s.className=='stop')s.firstElementChild.style.setProperty('--o',j==i?clamp(1.25-t*1.9):j==i+1?clamp(t*2.4-1.3):0)});
 const c=sy-tops[2],enter=held=='campaigns'||c<0?0:clamp(c/(vh*.45));stick.style.setProperty('--in',enter);stick.classList.toggle('on',enter>.5);R.idle=enter==1&&sy<tops[3]-vh-2&&!held;
 const x=clamp((c-vh*.55)/run_)*run_;skew+=(clamp((sy-was)*.16,-7,7)-skew)*.14;film.style.transform=`translate3d(${-x}px,0,0)`;film.style.setProperty('--lean',(R.calm?0:skew).toFixed(2)+'deg');if(enter>0)reel(x)};
function arrive(k){if(kept>=0&&k!=ITEMS[kept].at)putBack(false);now=k;hover(null);R.gain=k=='life'?1.06:k=='products'?.96:1.28;B.dataset.view=inside?'screen':k=='home'?'desk':k;R.focus=PLACE[k].on;mark();if(k!='home')R.pan=0;if(k=='roles')engrave(ROLES[role][0])}
function mark(){$$('nav a').forEach(a=>{const on=a.hash=='#'+(inside?'work':['life','numbers','words'].includes(now)?'about':now);a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})}

/* ---------- the campaigns film ---------- */
let loud=null,center=null;const CL=$$('.film figure'),TI=$$('.scrub i'),head=$('.scrub u');
function reel(x){const mid=innerWidth/2;let best=null,bd=1e9;for(const f of CL){const l=f.offsetLeft-x,w=f.offsetWidth,d=Math.abs(l+w/2-mid),v=$('video',f),seen=l<innerWidth+80&&l+w>-80;f.style.setProperty('--n',clamp(1-d/(innerWidth*.42)).toFixed(3));if(d<bd){bd=d;best=f}
  if(seen){if(!v.src)v.src=`campaigns/${f.dataset.id}.mp4`;if(v.paused&&!R.calm&&!f.stopped)v.play().catch(()=>{})}else if(!v.paused)v.pause()}
 if(best!=center){center=best;CL.forEach((f,i)=>{f.classList.toggle('mid',f==best);TI[i].classList.toggle('now',f==best)});if(loud&&loud!=best)quiet()}
 const a=TI[CL.indexOf(best)],off=clamp((x+mid-best.offsetLeft)/best.offsetWidth);head.style.transform=`translateX(${a.offsetLeft+a.offsetWidth*off}px)`}
function quiet(){if(loud){$('video',loud).muted=true;loud.classList.remove('loud');loud=null}}
const toClip=(f,smooth=true)=>scrollTo({top:tops[2]+vh*.55+clamp(f.offsetLeft+f.offsetWidth/2-innerWidth/2,0,run_),behavior:smooth&&!R.calm?'smooth':'instant'});
CL.forEach(f=>{const b=$('button',f),v=$('video',f);b.onclick=()=>{if(!v.src)v.src=`campaigns/${f.dataset.id}.mp4`;if(loud==f){quiet();return}quiet();toClip(f);v.muted=false;v.currentTime=0;f.classList.add('loud');v.play().catch(()=>{});setTimeout(()=>loud=f,900);loud=null;center=f};b.onfocus=()=>{if(b.matches(':focus-visible'))toClip(f)}});
let dragging=false;const scrub=$('.scrub'),seek=e=>{const f=TI.map((t,i)=>[Math.abs(t.getBoundingClientRect().left+t.offsetWidth/2-e.clientX),i]).sort((a,b)=>a[0]-b[0])[0][1];toClip(CL[f],true)};
scrub.onpointerdown=e=>{dragging=true;scrub.setPointerCapture(e.pointerId);seek(e)};scrub.onpointermove=e=>dragging&&seek(e);scrub.onpointerup=scrub.onpointercancel=()=>dragging=false;

/* ---------- the keepsake shelf: take one down, turn it around, put it back ---------- */
const allMet=()=>KEEP.every((_,i)=>seen.has(i)),shelved=()=>now=='life'||now=='products';let kept=-1,spin=null,grip=null;const seen=new Set(),pieces=i=>(ITEMS[i]?.g||[]).map(n=>R.G[n]).filter(Boolean),hint=document.createElement('p');hint.id='turn';hint.textContent='Drag to turn it around';B.append(hint);
/* where you hold it: halfway between your eyes and the shelf */
const hand=()=>{const at=ITEMS[kept].at,p=PLACE[at].pose(),k=at=='products'?.4:R.small()?.5:.52;return p.p.map((v,i)=>v+(p.t[i]-v)*k)};
function aim(){const L=pieces(kept);if(!L.length)return;const h=hand(),m=L[0].mid;L.forEach((g,j)=>g.to=h.map((v,i)=>v-m[i]+(j&&i==2?.62:0)))}
function drop(i){pieces(i).forEach(g=>{g.to=[0,0,0];g.out=false;g.home=true})}
function take(i,focus=true){if(kept==i)return;if(kept>=0)drop(kept);kept=i;seen.add(i);const k=ITEMS[i],box=$(`#${k.at}>div`);lift(null);if(R.small()){box.style.minHeight=box.offsetHeight+'px';scrollTo({top:tops[IDS.indexOf(k.at)],behavior:R.calm?'instant':'smooth'})}
 $('.menu',box).hidden=true;$('.tale',box).hidden=false;$('.tale h2',box).textContent=k.t;$('.tale p',box).textContent=k.p;
 if(k.link){$('.tale ul',box).innerHTML=k.l.map(x=>`<li>${x}</li>`).join('');const a=$('.tale .btn',box);a.href=k.link;a.textContent=`Get it on ${k.shop}, ${k.price}`}else $('.nextkeep',box).textContent=allMet()?'Back to the shelf':'Show me another';
 $$('[data-keep]').forEach(b=>b.classList.toggle('seen',seen.has(+b.dataset.keep)));
 if(!flat){aim();const L=pieces(i);L.forEach(g=>{g.out=true;g.home=false;g.mid=L[0].mid});spin={y:R.calm?0:-Math.PI*2,p:.12,vy:0,vp:0,free:false};R.focus=k.g;hint.classList.add('on')}
 if(focus)$('.tale h2',box).focus({preventScroll:true})}
function putBack(focus=true){const i=kept;if(i<0)return;const at=ITEMS[i].at,box=$(`#${at}>div`);drop(i);kept=-1;spin=null;grip=null;R.focus=PLACE[at].on;hint.classList.remove('on');$('.menu',box).hidden=false;$('.tale',box).hidden=true;
 if(at=='life'){const n=KEEP.filter((_,i)=>seen.has(i)).length;if(allMet()){$('.menu h2',box).textContent='Okay, now you know me.';$('#found').textContent='All six. I think we\'ll get along.';$('#met').hidden=false;box.style.minHeight='';measure()}else $('#found').textContent=`${n} down, ${KEEP.length-n} to go.`}
 if(focus)$(`[data-keep="${i}"]`).focus({preventScroll:true})}
/* every frame: the held one follows your drag, the ones going home unwind the short way */
function keepTick(dt){for(const k of ITEMS)for(const n of k.g){const g=R.G[n];if(g?.home){const w=Math.round(g.turn[0]/(2*Math.PI))*2*Math.PI,q=1-Math.exp(-dt*(R.calm?99:7));g.turn[0]+=(w-g.turn[0])*q;g.turn[1]*=1-q;if(Math.abs(g.turn[0]-w)+Math.abs(g.turn[1])<.002){g.turn=[0,0];g.home=false}}}
 if(!spin)return;const s=spin;if(!grip){if(s.free){s.y+=s.vy;s.p+=s.vp;s.vy*=Math.exp(-dt*4);s.vp*=Math.exp(-dt*4)}else{const e=1-Math.exp(-dt*(R.calm?99:3));s.y+=((R.calm?0:Math.sin(performance.now()/1500)*.22)-s.y)*e}}
 s.p=clamp(s.p,-.7,.9);pieces(kept).forEach(g=>g.turn=[s.y,s.p])}
let lifted=null;function lift(i){if(i==null)i=-1;if(i===lifted)return;if(lifted>=0&&lifted!=kept)pieces(lifted).forEach(g=>{if(!g.out)g.to=[0,0,0]});lifted=i;const on=i>=0&&i!=kept;R.hover=on?ITEMS[i].g:null;if(on)pieces(i).forEach(g=>g.to=[0,-.22,.05]);label.style.opacity=on&&kept<0?1:0;if(on)label.textContent=ITEMS[i].name;R.cv.classList.toggle('point',on)}
const which=n=>ITEMS.findIndex(k=>k.at==now&&k.g.includes(n)),another=()=>{const a=ITEMS[kept].at=='life'?0:KEEP.length,m=a?PRODUCTS.length:KEEP.length;let i=kept-a;do i=(i+1)%m;while(!a&&seen.has(i)&&!allMet());take(a+i)};

/* ---------- jumping straight to a place: the camera flies, the page is already there ---------- */
let trip=0;
async function visit(k,push=true){const me=++trip;if(inside)await leave(false);const i=IDS.indexOf(k),y=k=='campaigns'?tops[2]+vh*.56:tops[i];if(push&&location.hash!='#'+k)history.pushState(null,'','#'+k);
 if(flat||R.calm){scrollTo({top:y,behavior:'instant'});return}held=k;B.classList.add('flying');scrollTo({top:y,behavior:'instant'});sy=y;arrive(k);R.idle=false;await R.go(PLACE[k].pose(),1500);if(me!=trip)return;held=null;B.classList.remove('flying');if(k!='home')SEC[i].focus({preventScroll:true})}

/* ---------- the computer ---------- */
const HOME=`<div class="hero"><div><em>Hi, I'm</em><p class="name">Joan <span>Asako</span></p><h2>Your Brand &amp; Content Marketing Strategist</h2><p>I turn brands into conversations people actually want to have.</p><div class="type"><s>Type where you want to go:</s><u></u><s class="g">work</s></div></div><img src="images/hero.webp" alt="Joan Asako"></div>`;
const list=()=>`<div class="list in"><h1>Every case study here started with a real problem.</h1><div>${CASES.map(c=>`<a class="row" href="#case/${c.k}" style="--c:${c.c};--ink:${ink(c.c)}"><b>${c.n}</b><span>${c.t}</span><strong>${c.big} <small>${c.cap}</small></strong></a>`).join('')}</div></div>`;
const study=c=>{const n=CASES[(CASES.indexOf(c)+1)%CASES.length];return`<article class="case in" style="--c:${c.c};--ink:${ink(c.c)}"><div class="top"><div><p>${c.n}, ${c.t}</p><h1>${c.h}</h1></div><div><p class="fig ${c.big.length>5?'w':''}">${c.big}</p><p>${c.cap}</p></div></div><div class="story"><div><h2>Where it started</h2><p>${c.p}</p></div><div><h2>What I did</h2><p>${c.d}</p></div><div><h2>What happened</h2><p>${c.r}</p></div></div>${c.shot?`<a class="site" href="${c.link}" target="_blank" rel="noopener" aria-label="Visit the ${c.n} website"><i style="background-image:url(${c.shot})"></i><span>Visit ${c.link.slice(8)}</span></a>`:''}<div class="next"><a href="#cases">All case studies</a><a href="#case/${n.k}">Next, ${n.n}</a></div></article>`};
function show(html,tab){page.innerHTML=html;page.scrollTop=0;$$('.tabs a').forEach((a,i)=>a.classList.toggle('on',i==tab));type('')}
let camefrom=null;
async function enter(h){const c=CASES.find(x=>'case/'+x.k==h),me=++trip;if(!inside){camefrom=document.activeElement;
  if(c&&!flat&&!R.calm){const g=R.G['book_'+c.k];g.to=[0,-1.5,.05];await new Promise(r=>setTimeout(r,380));g.to=[0,0,0];if(me!=trip)return}
  inside=true;held='screen';quiet();R.idle=false;H.style.overflow='hidden';main.inert=true;screen_.inert=false;B.dataset.view='screen';R.focus=null;hover(null);mark()}
 show(c?study(c):h=='cases'?list():HOME,h=='computer'?0:1);
 if(!flat&&!B.classList.contains('there'))await R.go(R.glass(R.small()?innerWidth*.98:px[0]),1500);if(me!=trip)return;B.classList.add('there');if(R.small()||flat)B.classList.add('full');page.focus({preventScroll:true})}
async function leave(fly=true){inside=false;B.classList.remove('full','there');H.style.overflow='';main.inert=false;screen_.inert=true;arrive(now);if(!$('.hero',page))show(HOME,0);
 if(fly){const me=++trip;sy=scrollY;if(!flat)await R.go(poseAt(sy)[0],1300);if(me!=trip)return;held=null;camefrom?.focus?.({preventScroll:true})}else held=null}
function route(){const h=location.hash.slice(1);if(h=='computer'||h=='cases'||h.startsWith('case/'))enter(h);else if(inside)leave();else if(PLACE[h])visit(h,false);else if(!h)visit('home',false)}
addEventListener('popstate',route);if('scrollRestoration'in history)history.scrollRestoration='manual';
const goTo=h=>{if(PLACE[h])visit(h);else{if(location.hash!='#'+h)history.pushState(null,'','#'+h);enter(h)}},out=()=>{history.pushState(null,'','#'+now);leave()};
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();goTo(a.hash.slice(1))}else if(e.target.closest('.out'))out()});

/* ---------- forms ---------- */
main.addEventListener('submit',e=>{e.preventDefault();const box=$('#mail textarea'),ask=()=>{box.value=[hired&&`We're looking for a ${hired}.`,picked.size&&`I'd love your help with ${[...picked].join(', ').toLowerCase()}.`].filter(Boolean).join(' ')+' ';visit('contact')};
 if(e.target.id=='need')return ask();if(e.target.id=='hire'){hired=ROLES[role][0];return ask()}
 const f=new FormData(e.target),w=f.get('who').trim();location.href='mailto:joanasako@gmail.com?subject='+encodeURIComponent('Hello from '+(w||'your website'))+'&body='+encodeURIComponent('Hi Joan,\n\n'+f.get('msg').trim()+'\n\n'+w)});
main.addEventListener('change',e=>{const t=e.target;if(t.type=='checkbox')picked[t.checked?'add':'delete'](t.value);if(t.name=='role')setRole(+t.value,true)});
let shot=1;const swipe=async()=>{shot=shot%3+1;if(!flat)R.phone(await R.image(`images/insight${shot}.webp`))};$('#swipe').onclick=swipe;$$('[data-keep]').forEach(b=>{const i=+b.dataset.keep;b.onclick=()=>take(i);b.onpointerenter=b.onfocus=()=>{lift(i);label.style.opacity=0};b.onpointerleave=b.onblur=()=>lift(null)});$$('.putback').forEach(b=>b.onclick=()=>putBack());$$('.nextkeep').forEach(b=>b.onclick=()=>ITEMS[kept].at=='life'&&allMet()?putBack():another());
$$('.shelf a').forEach(a=>{const g=()=>R.G[a.dataset.book];a.onpointerenter=a.onfocus=()=>{if(g()){g().to=[0,-.8,0];R.hover=[a.dataset.book]}};a.onpointerleave=a.onblur=()=>{if(g()){g().to=[0,0,0];R.hover=null}}});

/* ---------- typing on the desk keyboard ---------- */
addEventListener('keydown',e=>{if(e.key=='Escape'&&kept>=0&&!inside)return putBack();if(e.key=='Escape'&&(inside||now!='home')){inside?out():visit('home');return}
 if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||!(now=='home'&&!inside||inside&&$('.hero',page)))return;
 const ch=e.key.toLowerCase(),i=['1234567890','qwertyuiop','asdfghjkl','zxcvbnm'].map(r=>r.indexOf(ch)),r=i.findIndex(x=>x>=0);
 if(ch.length==1&&r>=0){R.press(-2.56+.34*(i[r]+1.5)+[0,.08,.16,.26][r],-1.66-r*.31,.16);type(typed+ch)}
 else if(ch=='backspace'){R.press(1.84,-1.66,.16);type(typed.slice(0,-1))}
 else if(ch=='enter'&&typed){e.preventDefault();R.press(1.51,-2.28,.16);const g=guess();if(g)goTo(g[1]);else tip.textContent=`I don't have "${typed}" here yet. Try work, campaigns or roles.`;type('')}});
const GO=[['work','work'],['services','services'],['products','products'],['shop','products'],['about','about'],['contact','contact'],['campaigns','campaigns'],['roles','roles'],['numbers','numbers'],['words','words'],['shelf','life'],['life','life'],['videos','campaigns'],...CASES.map(c=>[c.n.toLowerCase(),'case/'+c.k])],guess=()=>GO.find(g=>g[0].startsWith(typed));
function type(s){typed=s.slice(0,16);const u=$('.type u');if(!u)return;u.textContent=typed;const g=guess();$('.type .g').textContent=!typed?'work':g?g[0].slice(typed.length)+', press Enter':''}

/* ---------- the nameplate: brass, engraved with whatever they need ---------- */
function engrave(text,at=1){if(flat)return;const make=lit=>{const c=document.createElement('canvas');c.width=1024;c.height=206;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1024,206);(lit?['#c9a565','#8d6c37','#b8934f','#6f5429']:['#7f6a42','#4d3d22','#6d5935','#3a2d18']).forEach((k,i)=>g.addColorStop(i/3,k));x.fillStyle=g;x.fillRect(0,0,1024,206);x.textAlign='center';x.textBaseline='middle';x.letterSpacing='-3px';
  const w=(t,s,y,a)=>{x.font=s;x.globalAlpha=a;x.fillStyle='rgba(255,240,200,.45)';x.fillText(t,513,y+2);x.fillStyle='#171003';x.fillText(t,512,y)};w('Joan Asako','500 46px Inter',50,1);w(text,'600 88px Inter',131,at);return c};R.paint('platescr',make(false),make(true))}
let turning=0,plate=0;function turnTo(i){const was=plate;plate=i;const id=++turning,t0=performance.now();if(R.calm||was==i)return engrave(ROLES[i][0]);
 (function f(){if(id!=turning)return;const t=(performance.now()-t0)/260;engrave(ROLES[t<1?was:i][0],t<1?1-t:Math.min(1,t-1));if(t<2)requestAnimationFrame(f)})()}
function setRole(i){role=i;$('#hire .btn').textContent=`Hire me as your ${ROLES[i][0]}`;turnTo(i)}
setInterval(()=>{if(now=='home'&&!inside&&!document.hidden&&!R.calm&&!hired&&!flat&&B.classList.contains('lit'))turnTo((plate+1)%ROLES.length)},3600);

/* ---------- lamp, hover, labels ---------- */
function lamp(on){R.lampTo=on?1:0;const l=$('#light');l.setAttribute('aria-pressed',on);$('span',l).textContent=on?'Lamp on':'Lamp off'}
$('#light').onclick=()=>lamp(!R.lampTo);
/* the first hello: the studio is dark until someone turns the lamp on. The switch then flies up to its place in the menu. */
const hello=$('#hello');let ready=null;
function dark(){if(!B.classList.contains('dark')){hello.hidden=true;return}R.dim=R.dimTo=.14;H.style.overflow='hidden';scrollTo(0,0);main.inert=$('header').inert=true;hello.focus({preventScroll:true});if(hello.classList.contains('on'))wakeUp();else hello.onclick=wakeUp}
async function wakeUp(){if(hello.busy)return;hello.busy=true;hello.classList.add('on');const wait=ms=>new Promise(r=>setTimeout(r,R.calm?0:ms)),slow=setTimeout(()=>hello.classList.add('wait'),500);await ready;clearTimeout(slow);hello.classList.remove('wait');
 await wait(260);R.lampTo=1;R.dimTo=.75;if(!R.calm){await wait(110);R.lampTo=.15;R.dimTo=.3;await wait(150)}
 lamp(true);R.dimTo=1;B.classList.remove('dark');const a=$('i',hello).getBoundingClientRect(),b=$('#light i').getBoundingClientRect();
 await wait(420);if(!R.calm)await $('i',hello).animate([{transform:'none'},{transform:`translate(${b.x+b.width/2-a.x-a.width/2}px,${b.y+b.height/2-a.y-a.height/2}px) scale(${b.width/a.width})`}],{duration:850,easing:'cubic-bezier(.65,0,.2,1)',fill:'forwards'}).finished.catch(()=>{});
 B.classList.add('awake');hello.hidden=true;H.style.overflow='';main.inert=$('header').inert=false;measure()}
const label=document.createElement('div');label.id='label';label.setAttribute('aria-hidden','true');B.append(label);
const spots=IDS.filter(k=>PLACE[k].tag).map(k=>{const p=PLACE[k],b=document.createElement('a');b.href='#'+k;b.className='spot';b.innerHTML=`<i></i><span>${p.tag}</span>`;b.setAttribute('aria-label',p.tag);b.onpointerenter=b.onfocus=()=>hover(k);b.onpointerleave=b.onblur=()=>hover(null);$('#spots').append(b);return p.el=b,p.k=k,p});
let hot=null,mugs=0;const MUG=['Coffee first. Then strategy.','Currently accepting applications for a refill.','Still warm. Somehow.'];
function hover(o){if(o==hot)return;const lift=(n,v)=>R.G[n]&&(R.G[n].to=v);if(hot)(hot.startsWith('book_')?[hot]:PLACE[hot]?.on||[hot]).forEach(n=>lift(n,[0,0,0]));
 hot=o;spots.forEach(p=>p.el.classList.toggle('on',p.k==o));R.hover=null;label.style.opacity=0;R.cv.classList.toggle('point',!!o);if(!o||inside||now!='home'&&!(now=='work'&&o.startsWith('book_')))return;
 const on=o.startsWith('book_')?[o]:o=='lamp'?['lamp','lampbulb']:o=='computer'?['monitor']:PLACE[o]?.on||[o];R.hover=on;
 if(o.startsWith('book_')){lift(o,[0,-.75,0]);const c=CASES.find(c=>'book_'+c.k==o);label.innerHTML=`${c.n}<small>${c.big} ${c.cap}</small>`}
 else if(['about','contact','numbers','roles','campaigns','products'].includes(o))on.forEach(n=>n!='pshelf'&&lift(n,[0,-.12,.1]));
 const T={lamp:R.lampTo?'Turn the lamp off':'Turn the lamp on',keyboard:'Type where you want to go',mug:MUG[mugs%3],mouse:'It follows yours'}[o];if(T)label.textContent=T;if(T||o.startsWith('book_'))label.style.opacity=1}
const act=o=>{if(!o)return;if(o=='lamp'){lamp(!R.lampTo);hot=null;hover('lamp')}else if(o=='mug'){mugs++;hot=null;hover('mug');R.G.mug.off=[0,0,.35]}else if(o.startsWith('book_'))goTo('case/'+o.slice(5));else if(o=='computer')goTo('computer');else if(o=='keyboard')tip.textContent='Go on, type "campaigns" and press Enter.';else if(PLACE[o])goTo(o)};
let drag=null;const cv=R.cv;
addEventListener('pointermove',e=>{R.mx=e.clientX/innerWidth*2-1;R.my=1-e.clientY/innerHeight*2;if(now=='home'&&R.G.mouse&&e.pointerType=='mouse')R.G.mouse.to=[R.mx*.35,R.my*.3,0];label.style.translate=`${Math.min(e.clientX+16,innerWidth-label.offsetWidth-12)}px ${Math.max(76,e.clientY-label.offsetHeight-12)}px`});
cv.addEventListener('pointerdown',e=>{drag=[e.clientX,R.pan,false];if(shelved()&&spin&&!inside){grip=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(grip&&spin){const dx=e.clientX-grip[0],dy=e.clientY-grip[1];if(!drag?.[2]&&Math.hypot(dx,dy)<6)return;if(drag)drag[2]=true;spin.free=true;hint.classList.remove('on');spin.y+=spin.vy=dx*.012;spin.p+=spin.vp=dy*.007;grip=[e.clientX,e.clientY];return}if(shelved()&&!inside){lift(which(R.pick(e.clientX,e.clientY)));return}if(drag&&now=='home'&&!inside&&(drag[2]||Math.abs(e.clientX-drag[0])>8)){if(!drag[2])cv.setPointerCapture(e.pointerId);drag[2]=true;const m=R.small()?6.4:2.2;R.pan=clamp(drag[1]-(e.clientX-drag[0])*17*2*R.th/innerWidth,-m,m);return}if((now=='home'||now=='work')&&!inside)hover(owner(R.pick(e.clientX,e.clientY)))});
cv.addEventListener('pointerleave',()=>{hover(null);if(!grip)lift(null)});cv.addEventListener('pointercancel',()=>drag=grip=null);
cv.addEventListener('pointerup',e=>{const d=drag;drag=grip=null;if(!d||d[2])return;const n=R.pick(e.clientX,e.clientY),o=owner(n);if(inside)return;if(shelved()){const i=which(n);if(i>=0)take(i,false);return}if(now=='home'||now=='work'&&o?.startsWith('book_')||o=='lamp')act(o);else if(now=='numbers'&&o=='numbers')swipe();else if(now=='roles'&&o=='roles'){const i=(role+1)%ROLES.length;$$('#hire input')[i].checked=true;setRole(i)}});
wake.onclick=()=>goTo('computer');
R.onframe=()=>{if(!B.classList.contains('full')){screen_.style.transform=R.pin(...px);if(now=='home')wake.style.transform=screen_.style.transform}if(now=='home')spots.forEach(p=>{const[x,y]=R.project(p.dot);p.el.style.transform=`translate(${x}px,${y}px)`})};
function resize(){R.size();if(kept>=0&&!flat)aim();const w=Math.round(Math.min(innerWidth*.95,(innerHeight-96)*1.753));px=R.small()?[900,513]:[w,Math.round(w/1.753)];for(const el of[screen_,wake]){el.style.width=px[0]+'px';el.style.height=px[1]+'px'}const k=IDS.indexOf(now),rel=tops.length?(scrollY-tops[k])/vh:0;measure();if(tops[k]!=null&&k>0&&now!='campaigns'&&!inside)scrollTo({top:tops[k]+rel*vh,behavior:'instant'});if(inside){if(!flat)R.snap(R.glass(R.small()?innerWidth*.98:px[0]));B.classList.toggle('full',R.small()||flat)}}
let lastW=innerWidth;addEventListener('resize',()=>{if(R.small()&&innerWidth==lastW&&Math.abs(innerHeight-vh)<130)return R.size();lastW=innerWidth;resize()});
const setup=async()=>{screen_.inert=true;show(HOME,0);try{await Promise.all([R.load(p=>H.style.setProperty('--p',p)),document.fonts.ready])}catch(e){console.warn('3D room unavailable, using the still',e);flat=true;B.classList.add('flat')}
 resize();addEventListener('load',measure);new ResizeObserver(()=>{if(!held)measure()}).observe(SEC[1]);tip.textContent=R.small()?SAY.homeS:SAY.home;
 if(!flat){engrave(ROLES[0][0]);if(B.classList.contains('dark'))B.classList.add('lit');await Promise.all([R.full,R.image('campaigns/loop.webp').then(i=>R.paint('camscr',i))]).catch(()=>{});if(!R.calm){const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.src='campaigns/loop.mp4';v.play().catch(()=>{});R.video=v}}
 if(flat){addEventListener('scroll',()=>{let i=0;while(i<IDS.length-1&&scrollY+vh/2>=tops[i+1])i++;if(IDS[i]!=now)arrive(IDS[i]);const y=scrollY-tops[2],x=clamp((y-vh*.55)/run_)*run_;stick.style.setProperty('--in',1);film.style.transform=`translateX(${-x}px)`;if(y>-vh)reel(x)})}
 B.classList.add('lit');if(!B.classList.contains('dark')){setTimeout(()=>lamp(true),R.calm?0:900);if(location.hash)route()}};
arrive('home');ready=setup();dark();
