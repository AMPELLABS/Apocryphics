/* The atlas. One renderer draws the same relations three ways, as a wheel, a cloud and a tesseract.
   It runs in three places: the front page behind the title (#hcv), every conjecture page (canvas[data-node]),
   and the atlas page itself (#acv). The data is in atlas-data.js. */
{
const $=i=>document.getElementById(i),PROBS=window.ATLAS.P,HTML=document.documentElement,pad=n=>String(+n).padStart(3,'0');
const plate=n=>HTML.dataset.root+'plates/'+pad(n)+'/'+(HTML.dataset.index||'');

const AT=window.ATLAS,TC=['#4fe3a3','#5bbcff','#a9b8ff','#7f9c92','#ff9f40','#d58bff','#ff4f6d'],TN=['Derives','Limit of','Shares','Assumes','Bends','Rhymes','Contradicts'],
 TS={derives:['gives','comes from'],limit:['reduces to','is the limit of'],home:['lives at','is home to'],shares:['shares with','shares with'],assumes:['assumes','is assumed by'],bends:['bends into','is bent from'],rhymes:['rhymes with','rhymes with'],dual:['mirrors','mirrors'],contradicts:['contradicts','contradicts']},
 ND=AT.N.map((n,i)=>({i,label:n[0].replace(' (working title)','').trim(),kind:n[1],st:n[2],f:n[3],plain:n[4],g:n[5],page:n[6],th:n[7],X:[n[8],n[9],n[10]],own:n[11],prob:n[12]?PROBS.indexOf(n[12]):-1,adj:[]})),
 ED=AT.E.map((e,i)=>({i,a:e[0],b:e[1],t:e[2],ty:e[3],note:e[4],rec:e[5],st:e[6]}));
ED.forEach(e=>{ND[e.a].adj.push(e);ND[e.b].adj.push(e)});
const CORNER=Array.from({length:16},(_,b)=>ND.findIndex(n=>n.kind==='theory'&&n.own===b));
const TAU=Math.PI*2,turn=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a},mix=(a,b,t)=>a+(b-a)*t,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
ND.forEach(n=>{let v;do v=[rnd()*2-1,rnd()*2-1,rnd()*2-1];while(Math.hypot(...v)>1);n.D=n.kind==='theory'?[0,0,0]:v.map(x=>x*.46)});
const glow=c=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.16,c);r.addColorStop(.3,c+'66');r.addColorStop(1,c+'00');g.fillStyle=r;g.fillRect(0,0,64,64);return k};
const SP={gold:glow('#ffd23f'),ice:glow('#bff5dc'),dim:glow('#4a8f76'),blue:glow('#5bbcff')};
class Atlas{
 constructor(cv,o){Object.assign(this,{cv,c:cv.getContext('2d'),view:'wheel',m:[1,0,0],ry:.4,rx:-.25,rw:.35,spin:0,vel:0,held:false,zoom:1,sel:-1,type:-1,path:null,live:false,drift:!calm,mx:.5,my:.5,sc:1,...o});this.m=['wheel','space','tess'].map(v=>+(v===this.view));
  new ResizeObserver(()=>this.size()).observe(cv);document.fonts?.addEventListener('loadingdone',()=>this.size());if(o.touch)this.bind();this.loop=this.loop.bind(this)}
 size(){const r=this.cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1);this.W=r.width;this.H=r.height;this.cv.width=r.width*d;this.cv.height=r.height*d;this.d=d;this.dirty=true;
  /* on the front page the cloud keeps to the right of the words beside it */
  if(this.hero){const g=document.createRange(),words=e=>{g.selectNodeContents(e);return Math.max(g.getBoundingClientRect().right,e.matches('.btn')?e.getBoundingClientRect().right:0)};
   this.tx=matchMedia('(min-width:820px)').matches?Math.max(...[...this.cv.parentNode.querySelectorAll('h1,p,.btn')].map(words))-r.left+12:0;if(this.W-this.tx<100)this.W=0}
  /* a new size wipes the canvas, so it is drawn again before anyone can see it empty */
  if(this.live)this.draw()}
 start(){if(!this.live){this.live=true;this.size();this.last=performance.now();requestAnimationFrame(this.loop)}}
 stop(){this.live=false}
 loop(t){if(!this.live)return;const dt=Math.min(.05,(t-this.last)/1000);this.last=t;const g=['wheel','space','tess'].map(v=>+(v===this.view));let mv=false;this.m=this.m.map((x,i)=>{const d=g[i]-x;if(Math.abs(d)<.002)return g[i];mv=true;return x+d*(calm?1:Math.min(1,dt*4.2))});
  if(this.drift){this.ry+=dt*.09;this.rw+=dt*.16;this.spin+=dt*(this.hero?.02:this.touch&&this.view==='wheel'&&!this.held&&!this.vel&&this.aim==null&&this.sel<0?-.07:0);if(this.view!=='wheel'||this.hero)mv=true;else if(this.touch&&this.sel<0&&(this.wait=(this.wait||0)+dt)>.03){this.wait=0;mv=true}}
  if(this.vel&&!this.held){this.spin+=this.vel*dt;this.vel*=Math.exp(-dt*1.5);if(Math.abs(this.vel)<.06)this.vel=0;mv=true}
  if(this.aim!=null&&this.view==='wheel'){const q=turn(this.aim-this.spin);if(Math.abs(q)<.004)this.aim=null;this.spin+=q*(calm?1:Math.min(1,dt*4));mv=true}if(mv||this.dirty){this.dirty=false;this.draw()}requestAnimationFrame(this.loop)}
 lay(){if(this.hero){const w=this.W>700;this.mx=w?.73:.5;this.my=w?.54:.53;this.sc=this.tx?.98:.94}else if(this.W<600){const g=this.sel>=0&&this.view==='wheel'?.37:.5;this.mx+=(g-this.mx)*(calm?1:.14);if(Math.abs(g-this.mx)>.002)this.dirty=true}const {W,H,m}=this;let S=Math.min(W*(this.wide||.5),H*.5),cx=W*this.mx;if(this.tx&&cx-S<this.tx){S=Math.min(S,(W-this.tx)/2);cx=this.tx+S}const cy=H*this.my,Rw=S*(this.hero?.95:W<600?.62:.72)*this.zoom,Rs=S*.86*this.zoom*this.sc,Rt=S*.9*this.zoom*this.sc;
  const cy1=Math.cos(this.ry),sy1=Math.sin(this.ry),cx1=Math.cos(this.rx),sx1=Math.sin(this.rx),cw=Math.cos(this.rw),sw=Math.sin(this.rw);
  const sp=(x,y,z)=>{const X=x*cy1+z*sy1,Z=-x*sy1+z*cy1,Y=y*cx1-Z*sx1,Z2=y*sx1+Z*cx1,k=2.6/(2.6-Z2);return[X*k,Y*k,Z2]};
  this.geo={cx,cy,Rw,S};this.V=[];for(let b=0;b<16;b++)this.V.push(this.four(b,[0,0,0],cw,sw,sp));
  this.P=ND.map(n=>{const a=n.th-Math.PI/2+this.spin,w=[cx+Math.cos(a)*Rw,cy+Math.sin(a)*Rw,0];let x=w[0]*m[0],y=w[1]*m[0],z=0,al=m[0];
   if(m[1]>0){const s=sp(...n.X);x+=(cx+s[0]*Rs)*m[1];y+=(cy+s[1]*Rs)*m[1];z+=s[2]*m[1];al+=m[1]*(.45+.55*(s[2]+1)/2)}
   if(m[2]>0){const s=n.own<0?[0,0,-1,0]:this.four(n.own,n.D,cw,sw,sp);x+=(cx+s[0]*Rt)*m[2];y+=(cy+s[1]*Rt)*m[2];z+=s[2]*m[2];al+=m[2]*(n.own<0?0:.8)}
   const q=m[0]+m[1]+m[2]||1;return{x:x/q,y:y/q,z:z/q,al:Math.min(1,al/q),a}});
  this.Rt=Rt}
 four(b,o,cw,sw,sp){let x=(b&1?1:-1)+o[0],y=(b&2?-1:1)+o[1],z=(b&4?1:-1)+o[2],w=b&8?1:-1;const X=x*cw-w*sw,W4=x*sw+w*cw,k=1.45/(2.9-W4);const s=sp(X*k*.62,y*k*.62,z*k*.62);return[s[0],s[1],s[2],W4]}
 ctl(e){const a=this.P[e.a],b=this.P[e.b],m=this.m[0],{cx,cy,Rw}=this.geo,g=AT.R,ga=ND[e.a].g,gb=ND[e.b].g,k=ga===gb?.80:.30,ta=(ga===gb?a.a:g[ga][2]-Math.PI/2+this.spin),tb=(ga===gb?b.a:g[gb][2]-Math.PI/2+this.spin);
  const l=[mix(a.x,b.x,1/3),mix(a.y,b.y,1/3),mix(a.x,b.x,2/3),mix(a.y,b.y,2/3)];return[mix(l[0],cx+Math.cos(ta)*Rw*k,m),mix(l[1],cy+Math.sin(ta)*Rw*k,m),mix(l[2],cx+Math.cos(tb)*Rw*k,m),mix(l[3],cy+Math.sin(tb)*Rw*k,m)]}
 lit(){const s=new Set(),es=new Set();if(this.path){this.path.n.forEach(i=>s.add(i));this.path.e.forEach(i=>es.add(i))}else if(this.sel>=0){s.add(this.sel);ND[this.sel].adj.forEach(e=>{if(this.type<0||e.t===this.type){es.add(e.i);s.add(e.a);s.add(e.b)}})}return[s,es]}
 draw(){if(!this.W)return;this.lay();const c=this.c,{W,H,P,m}=this,[ls,le]=this.lit(),on=ls.size>0;c.setTransform(this.d,0,0,this.d,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';c.lineCap='round';
  const small=W<600,base=(on?.05:this.type>=0?.02:small?.2:.24)*(this.hero?.8:1);
  for(let t=0;t<7;t++){c.beginPath();ED.forEach(e=>{if(e.t!==t||le.has(e.i))return;if(m[2]>.5&&(ND[e.a].own<0||ND[e.b].own<0))return;const a=P[e.a],b=P[e.b],k=this.ctl(e);c.moveTo(a.x,a.y);c.bezierCurveTo(...k,b.x,b.y)});
   c.strokeStyle=TC[t];c.setLineDash(t===5?[2,5]:[]);c.lineWidth=t===6?1.5:1;c.globalAlpha=!on&&this.type===t?.75:base*(t===3?.7:t===6||t===4?1.6:1)*(m[2]>.5?.45:1);c.stroke()}
  if(m[2]>.02){for(let b=0;b<16;b++)for(let q=0;q<4;q++){const o=b^(1<<q);if(o<b)continue;const u=this.V[b],v=this.V[o],{cx,cy}=this.geo,R=this.Rt;c.beginPath();c.moveTo(cx+u[0]*R,cy+u[1]*R);c.lineTo(cx+v[0]*R,cy+v[1]*R);const h=this.sel>=0&&ND[this.sel].kind==='theory'&&(CORNER[b]===this.sel||CORNER[o]===this.sel);
   for(const [w,a] of [[7,.10],[1.6,.8]]){c.lineWidth=w;c.strokeStyle=['#5bbcff','#4fe3a3','#ffd23f','#ff6b57'][q];c.setLineDash([]);c.globalAlpha=a*m[2]*(on&&!h?.6:1);c.stroke()}}}
  c.globalCompositeOperation='source-over';for(const i of le){const e=ED[i],a=P[e.a],b=P[e.b],k=this.ctl(e);c.setLineDash(e.t===5?[2,6]:[]);for(const [w,al] of [[8,.13],[2.2,.95]]){c.beginPath();c.moveTo(a.x,a.y);c.bezierCurveTo(...k,b.x,b.y);c.lineWidth=w;c.globalAlpha=al;c.strokeStyle=TC[e.t];c.stroke()}}c.setLineDash([]);c.globalCompositeOperation='lighter';
  ND.forEach((n,i)=>{const p=P[i],L=ls.has(i),pb=n.prob>=0,deg=n.adj.length,r=(pb?17:n.kind==='theory'?15:7+Math.min(9,deg*.5))*(small?.8:1)*(1-.34*m[0]*(pb?.2:1))*(m[2]>.5&&n.kind!=='theory'?.7:1)*(1+p.z*.28)*(L?1.35:1)*(i===this.sel?1.35:1);if(n.own<0&&m[2]>.5)return;c.globalAlpha=(on&&!L?.28:1)*p.al;c.drawImage(pb?SP.gold:n.kind==='theory'?SP.blue:L||!on?SP.ice:SP.dim,p.x-r,p.y-r,r*2,r*2)});
  c.globalCompositeOperation='source-over';c.globalAlpha=1;
  if(!this.hero)this.text(ls,on,small);else if(this.nums)this.probs(ls)}
 say(x,y,t,al,col,font){const c=this.c;c.font=font;c.textAlign=al;c.textBaseline='middle';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#04130d';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 text(ls,on,small){const {P,m,W,H}=this,{cx,cy,Rw}=this.geo,F="'Schibsted Grotesk',sans-serif",c=this.c;this.box=[];
  if(m[0]>.6){AT.R.forEach((r,i)=>{const a0=r[3]-Math.PI/2+this.spin-.008,a1=r[4]-Math.PI/2+this.spin+.008,here=on&&[...ls].some(j=>ND[j].g===i);c.beginPath();c.arc(cx,cy,Rw+(small?9:13),a0,a1);c.lineWidth=2;c.globalAlpha=m[0]*(on&&!here?.3:.8);c.strokeStyle='#d9fff0';c.stroke();
    if(!on){const a=r[2]-Math.PI/2+this.spin,R=Rw+(small?17:26),x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R,co=Math.cos(a);const t=small?r[0]:r[1],fo=`600 ${small?12:15}px ${F}`;c.font=fo;const tw=c.measureText(t).width;let x0=Math.abs(co)<.16?x-tw/2:co>0?x:x-tw;x0=Math.max(4,Math.min(W-tw-4,x0));this.say(x0,y,t,'left','#e9fff6',fo)}});c.globalAlpha=1;
   if(on){const used=[];[...ls].sort((a,b)=>(b===this.sel)-(a===this.sel)||(ND[b].prob>=0)-(ND[a].prob>=0)||ND[b].adj.length-ND[a].adj.length).forEach(i=>{const p=P[i],R=Rw+(small?17:24),gap=(small?15:19)/R;if(used.some(u=>Math.abs(((u-p.a+Math.PI*3)%TAU)-Math.PI)<gap))return;used.push(p.a);let a=p.a%TAU;const co=Math.cos(a),fl=co<0;c.save();c.translate(cx+Math.cos(a)*R,cy+Math.sin(a)*R);c.rotate(a+(fl?Math.PI:0));const av=Math.min((co>0?W-cx:cx)/Math.max(.05,Math.abs(co)),(Math.sin(a)>0?H-cy:cy)/Math.max(.05,Math.abs(Math.sin(a))))-R-8;c.font=`${i===this.sel?700:500} ${small?12:15}px ${F}`;let t=ND[i].label;if(c.measureText(t).width>av){while(t.length&&c.measureText(t+'…').width>av)t=t.slice(0,-1);t=t.trim()+'…'}if(t.length<5){c.restore();return}this.say(0,0,t,fl?'right':'left',i===this.sel?'#ffd23f':'#f4fffa',`${i===this.sel?700:500} ${small?12:15}px ${F}`);c.restore()})}}
  else{const put=(x,y,t,col,w,sz)=>{c.font=`${w} ${sz}px ${F}`;const tw=c.measureText(t).width;x=Math.max(6,Math.min(W-tw-6,x));const b=[x-3,y-sz*.75,x+tw+3,y+sz*.75];if(b[1]<0||b[3]>H||this.box.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))return;this.box.push(b);this.say(x,y,t,'left',col,c.font)};
   const s=small?12:15;if(on)[...ls].sort((a,b)=>(b===this.sel)-(a===this.sel)||ND[b].adj.length-ND[a].adj.length).forEach(i=>put(P[i].x+11,P[i].y,ND[i].label,i===this.sel?'#ffd23f':'#f4fffa',i===this.sel?700:500,s));
   if(m[2]>.6)CORNER.map((i,b)=>[i,b]).sort((a,b)=>this.V[b[1]][2]-this.V[a[1]][2]).forEach(([i])=>put(P[i].x+11,P[i].y,ND[i].label.replace('Thermodynamics and statistical mechanics','Thermodynamics'),'#cfeaff',600,s));
   else if(!on){ND.forEach(n=>{if(n.prob>=0)this.box.push([P[n.i].x+2,P[n.i].y-19,P[n.i].x+24,P[n.i].y+3])});this.probs(ls);AT.R.forEach((r,g)=>{const q=ND.filter(n=>n.g===g),x=q.reduce((a,n)=>a+P[n.i].x,0)/q.length,y=q.reduce((a,n)=>a+P[n.i].y,0)/q.length,z=q.reduce((a,n)=>a+P[n.i].z,0)/q.length;c.globalAlpha=.45+.55*Math.max(0,Math.min(1,(z+.5)));put(x,y,r[1],'#e9fff6',600,s)});c.globalAlpha=1}}
  if(m[0]>.6&&!on)this.probs(ls)}
 probs(){const {P,m}=this,{cx,cy}=this.geo,put=[];ND.forEach(n=>{if(n.prob<0)return;const p=P[n.i],a=p.a,w=m[0]>.6;let k=w?-15:0,x,y;do{x=p.x+(w?Math.cos(a)*k:12);y=p.y+(w?Math.sin(a)*k:-9-2*k);k-=7}while(k>-60&&put.some(q=>Math.abs(q[0]-x)<18&&Math.abs(q[1]-y)<15));put.push([x,y]);this.say(x,y,n.prob+1,'center','#ffd23f',"700 14px 'Schibsted Grotesk',sans-serif")})}
 hit(x,y){let b=-1,d=26;this.P?.forEach((p,i)=>{if(ND[i].own<0&&this.m[2]>.5)return;const q=Math.hypot(p.x-x,p.y-y)-(ND[i].prob>=0||(this.m[2]>.5&&ND[i].kind==='theory')?7:0);if(q<d){d=q;b=i}});return b}
 bind(){const cv=this.cv;let s=null;const at=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  /* a finger that lands on the left or right side of the rim turns the wheel, whichever way it goes.
     Anywhere else a sideways finger turns the wheel, and a finger that moves up or down scrolls the page (touch-action in the style sheet). */
  let rim=false;
  cv.addEventListener('touchstart',e=>{const g=this.geo;rim=false;if(this.view!=='wheel'||!g||e.touches.length!==1||window.visualViewport?.scale>1.01)return;const[x,y]=at(e.touches[0]),px=x-g.cx,r=Math.hypot(px,y-g.cy);if(r>g.Rw+34)return;const a=document.activeElement;if(a?.tagName==='INPUT')a.blur();
   if(r>g.Rw*.78&&r<g.Rw+24&&Math.abs(px)>.6*r&&e.cancelable){rim=true;e.preventDefault()}},{passive:false});
  cv.addEventListener('touchmove',e=>{if(s?.on&&this.view==='wheel'&&e.cancelable)e.preventDefault()},{passive:false});
  cv.addEventListener('pointerdown',e=>{if(e.button||e.isPrimary===false)return;s={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:e.timeStamp,on:false,stop:Math.abs(this.vel)>.3};this.held=true;this.vel=0;cv.setPointerCapture(e.pointerId)});
  const up=e=>{if(!s||e.pointerId!==s.id)return;const w=s;s=null;this.held=false;if(calm||!w.on||e.type!=='pointerup'||e.timeStamp-w.t>90)this.vel=0;
   /* a tap that only stops a spinning wheel chooses nothing, and neither does a finger that moved */
   if(!w.on&&!w.moved&&!w.stop&&e.type==='pointerup')this.pick(this.hit(...at(e)))};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('pointermove',e=>{const[x,y]=at(e);if(!s){cv.style.cursor=this.P&&this.hit(x,y)>=0?'pointer':'grab';return}if(e.pointerId!==s.id||!this.geo)return;if(e.pointerType==='mouse'&&!e.buttons)return up(e);
   const dx=e.clientX-s.x,dy=e.clientY-s.y,g=this.geo,px=x-dx-g.cx,py=y-dy-g.cy,lo=g.Rw*.45;
   if(!s.on){if(Math.hypot(e.clientX-s.x0,e.clientY-s.y0)<(e.pointerType==='touch'?10:6))return;
    /* a finger on its way to a scroll never nudges the wheel */
    if(e.pointerType==='touch'&&this.view==='wheel'&&!rim&&Math.abs(e.clientX-s.x0)<=Math.abs(e.clientY-s.y0)){s.moved=true;return}s.on=true;const r=Math.hypot(px,py);
    /* a pull that starts in the middle, or heads straight across it, rolls the wheel along one direction, chosen once */
    s.mid=r<lo||-(px*dx+py*dy)>.9*r*Math.hypot(dx,dy);s.flat=Math.abs(dx)>Math.abs(dy)}
   /* once the finger follows the rim, so does the wheel */
   if(s.mid&&Math.hypot(px,py)>lo&&Math.abs(px*dy-py*dx)>.7*Math.hypot(px,py)*Math.hypot(dx,dy))s.mid=false;
   this.aim=null;if(this.view==='wheel'){const d=s.mid?(s.flat?dx:dy)/g.Rw:(px*dy-py*dx)/Math.max(px*px+py*py,lo*lo);this.spin+=d;
    const dt=Math.max(.004,(e.timeStamp-s.t)/1000);this.vel=mix(this.vel,Math.max(-9,Math.min(9,d/dt)),.4);s.t=e.timeStamp}
   else{this.drift=false;if(this.view==='tess')this.rw+=dx*.004;this.ry+=dx*.007;this.rx=Math.max(-1.4,Math.min(1.4,this.rx-dy*.006))}s.x=e.clientX;s.y=e.clientY;this.dirty=true;this.moved&&this.moved()});
  cv.addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(!k||this.view!=='wheel'||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();this.aim=null;if(calm)this.spin+=k*.12;else this.vel=k*Math.min(3,Math.abs(this.vel)+.7);this.dirty=true})}
}

/* front page: the slow cloud behind the title. It rests when it is off the screen. */
const seen=(a,el)=>new IntersectionObserver(e=>e.at(-1).isIntersecting?a.start():a.stop()).observe(el);
if($('hcv'))seen(new Atlas($('hcv'),{hero:true,nums:true,view:'space',rx:-.3}),$('hcv'));

/* conjecture pages: a wheel turned to the page's own idea */
document.querySelectorAll('canvas[data-node]').forEach(cv=>{const a=new Atlas(cv,{sel:+cv.dataset.node});a.spin=Math.PI/2-ND[a.sel].th;seen(a,cv)});

/* the atlas page */
if($('acv')){
const big=new Atlas($('acv'),{touch:true,pick:i=>choose(i),moved:()=>drawMotion()});
let from1=-1;
/* the group that stands at the top when the page opens. Change the name to change the first thing seen. */
const FIRST='Black holes';big.spin=-(AT.R.find(r=>r[0]===FIRST)||AT.R[0])[2];
const cap=s=>s[0].toUpperCase()+s.slice(1),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const route=(a,b)=>{const pv={[a]:null},q=[a];while(q.length){const u=q.shift();if(u===b)break;ND[u].adj.forEach(e=>{const v=e.a===u?e.b:e.a;if(!(v in pv)){pv[v]=[u,e];q.push(v)}})}if(!(b in pv))return null;const n=[b],es=[];let v=b;while(pv[v]){es.unshift(pv[v][1]);v=pv[v][0];n.unshift(v)}return{n,e:es.map(e=>e.i),es}};
const rel=(e,i)=>{const o=e.a===i?e.b:e.a,s=TS[e.ty][e.a===i?0:1];return`<li><button data-n="${o}"><i style="background:${TC[e.t]}"></i><span>${cap(s)} <b>${esc(ND[o].label)}</b></span></button><details><summary>How it is known</summary><p>${esc(e.note)}</p><p>${cap(e.st)}. Source is ${esc(e.rec||'not given')}.</p></details></li>`};
const home=()=>`<h2>Tap any light</h2><p>Each point is an equation, a theory, an assumption or a conjecture. Each line is one relation, and its colour says which kind.</p><p>The ${PROBS.length} gold lights are the open problems. Tap a number to see what that problem touches.</p><div class="gold">${PROBS.map((q,i)=>`<button data-pn="${i}" aria-label="Problem ${i+1}">${i+1}</button>`).join('')}</div>`;
const drawPanel=()=>{const i=big.sel,p=$('apn');p.scrollTop=0;if(big.path){const r=big.path;p.innerHTML=`<button class="bk" data-n="-1">Clear</button><h2>A path of ${r.es.length} ${r.es.length===1?'link':'links'}</h2><p>From ${esc(ND[r.n[0]].label)} to ${esc(ND[r.n.at(-1)].label)}. This is a shortest path through the atlas, and a chain of links is not a proof.</p><ul>${r.es.map((e,k)=>rel(e,r.n[k])).join('')}</ul>`;return}
 if(i<0){p.innerHTML=home();return}const n=ND[i],A=n.adj.filter(e=>big.type<0||e.t===big.type),sh=A.slice(0,8);
 p.innerHTML=`<button class="bk" data-n="-1">Clear</button><h2>${esc(n.label)}</h2><p class="kd">${n.prob>=0?`Problem ${n.prob+1}. `:''}${cap(n.kind)}${n.st===n.kind?'':', '+n.st}.</p>${n.f?`<div class="fm">${esc(n.f)}</div>`:''}<p>${esc(n.plain)}</p><div class="ac">${n.prob>=0?`<a class="g" href="${plate(n.page||PROBS[n.prob])}">Open problem ${n.prob+1}</a>`:n.page?`<a href="${plate(n.page)}">Read conjecture ${pad(n.page)}</a>`:''}<button data-from="${i}">Find a path from here</button></div><h3>${A.length} ${A.length===1?'relation':'relations'}</h3><ul>${sh.map(e=>rel(e,i)).join('')}</ul>${A.length>8?`<button data-more="${i}">Show all ${A.length}</button>`:''}`};
const choose=i=>{big.vel=0;if(from1>=0&&i>=0&&i!==from1){big.path=route(from1,i);big.sel=i;if(!big.path)$('hint').textContent='No path joins those two.';from1=-1;$('hint').textContent=big.path?'':'No path joins those two.'}else{big.path=null;big.sel=i;from1=-1;$('hint').textContent=''}if(big.sel>=0)big.aim=(Math.PI/2-ND[big.sel].th+TAU*3)%TAU;const ch=$('chip');ch.hidden=big.sel<0;if(big.sel>=0)ch.textContent='Read about '+ND[big.sel].label;big.dirty=true;drawPanel();drawMotion();if(!big.path)try{history.replaceState(null,'','#'+(i>=0?slug(i):big.view))}catch{}};
const slug=i=>ND[i].label.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const drawMotion=()=>{const b=$('mot');b.hidden=big.view==='wheel'&&big.sel>=0;b.textContent=big.drift?'Pause':'Let it turn'};
const drawBar=()=>{document.querySelectorAll('[data-av]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.av===big.view));$('leg').innerHTML=TN.map((t,i)=>`<button data-ty="${i}" aria-pressed="${big.type===i}"><i style="background:${TC[i]}"></i>${t}</button>`).join('');$('vh').textContent={wheel:'The rim holds every idea, grouped by subject, and the strands are the relations. '+(calm?'':'It turns by itself. ')+'Drag or flick it, or use the arrow keys.',space:'Ideas with many relations in common sit close together. Drag to turn it.',tess:'The sixteen corners are the theories you get by switching c, G, ħ and k_B on or off. Every other idea floats by the theory it is fewest links from. Drag to turn it.'}[big.view];drawMotion()};
$('afind').innerHTML=ND.map(n=>`<option value="${esc(n.label).replace(/"/g,'&quot;')}">`).join('');
$('aq').onchange=e=>{const v=e.target.value.toLowerCase().trim();if(!v)return;const n=ND.find(n=>n.label.toLowerCase()===v)||ND.find(n=>n.label.toLowerCase().includes(v));if(n){choose(n.i);e.target.value=''}else $('hint').textContent='No idea has that name.'};
$('aq').oninput=()=>{if(from1<0)$('hint').textContent=''};
$('acount').textContent=`${ND.length} ideas and ${ED.length} relations between them. Open any relation to see how it is known.`;
drawPanel();drawBar();
const atlasClick=(b,d)=>{if(d.av){big.view=d.av;big.vel=0;big.zoom=1;if(!calm)big.drift=true;drawBar();if(big.sel<0)try{history.replaceState(null,'','#'+d.av)}catch{}}else if(d.ty){big.type=big.type===+d.ty?-1:+d.ty;drawBar();drawPanel()}else if(d.n)choose(+d.n);else if(d.pn)choose(ND.findIndex(n=>n.prob===+d.pn));else if(d.from){from1=+d.from;$('hint').textContent='Now tap the idea you want to reach.';const t=document.querySelector('.tl');if(t.getBoundingClientRect().top<0||$('acv').getBoundingClientRect().bottom>innerHeight)t.scrollIntoView()}else if(d.more){const i=+d.more;b.previousElementSibling.innerHTML=ND[i].adj.filter(e=>big.type<0||e.t===big.type).map(e=>rel(e,i)).join('');b.remove()}else if(d.zm)big.zoom=Math.max(.7,Math.min(3,big.zoom*+d.zm));else if('read'in d)$('apn').scrollIntoView();else if('mot'in d){big.drift=!big.drift;if(!big.drift){big.vel=0;if(big.sel<0)big.aim=null}drawMotion()}else return false;big.dirty=true;return true};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(from1<0&&(b||e.target===$('hint')))$('hint').textContent='';if(b)atlasClick(b,b.dataset)});
const fromHash=()=>{const h=location.hash.slice(1).replace('tesseract','tess').replace('walls-without-places','the-shuffles-that-sort-themselves');if(['wheel','space','tess'].includes(h)){big.view=h;drawBar();big.dirty=true}else if(h){const n=ND.find(n=>slug(n.i)===h);if(n&&n.i!==big.sel)choose(n.i)}};
fromHash();addEventListener('hashchange',fromHash);seen(big,$('acv'));
}
}
