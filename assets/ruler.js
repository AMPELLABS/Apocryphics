/* The front page's ruler: one plus one, with an answer you can slide anywhere. */
{
const BX=.78,$=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches,FONT="'Schibsted Grotesk',system-ui,sans-serif";
/* on a phone the ruler is drawn as wide as on a small tablet and runs off both sides */
const wide=w=>Math.max(w,640);
/* room above the ruler for the rocket, shared with the number */
const UP=240;
/* what an opening may hold back: the ruler's depth and length, the things on it, the needle, the rain */
const O={grow:1,len:1,pop:1,need:1,rain:-1};
const part=(s,a,b)=>Math.max(0,Math.min(1,(s-a)/(b-a))),smooth=p=>p*p*(3-2*p),back=p=>p<=0?0:1+2.7*(p-1)**3+1.7*(p-1)**2;
const PHI=(1+Math.sqrt(5))/2, LN2=Math.LN2, PX=140;
const rung=k=>4*Math.cos(Math.PI/(k+2))**2-1;
const SPECIAL=[0.5,PHI,rung(5),rung(6),rung(8)];
let u=0, t=2;
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};
const sup=n=>String(n).split('').map(c=>SUP[c]).join('');
function sci(x){const e=Math.floor(Math.log10(Math.abs(x)));let m=Math.round(x/10**e*100)/100;
  const s=m<0?'−':'';m=Math.abs(m);if(m===10)return s+'10'+sup(e+1);return s+(m===1?'':m+' × ')+'10'+sup(e)}
function f(x,d=3){ if(!isFinite(x))return '∞'; if(Math.abs(x)<5e-10)return '0'; if(Math.abs(x)>=1e9)return sci(x);
  if(Math.abs(x)>=1000)d=Math.min(d,1);
  return x.toLocaleString('en-US',{maximumFractionDigits:d}).replace('-','−')}
function niceCeil(x){const p=10**Math.floor(Math.log10(x));for(const m of[1,2,5,10])if(m*p>=x)return m*p;return 10*p}
function snap(v){const ppu=PX/Math.hypot(1,v-2);
  if(ppu>=12){const m=Math.round(v);if(Math.abs(v-m)*ppu<6)return m;
    for(const s of SPECIAL)if(Math.abs(v-s)*ppu<6)return s;return Math.round(v*1000)/1000}
  const s=niceCeil(4/ppu);return Math.round(v/s)*s}
function setU(nu){u=Math.max(-700,Math.min(700,nu));t=snap(2+Math.sinh(u));render()}
const tick=v=>Math.abs(v)>=1e6?sci(v):f(v,1);
function fit(c){const d=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d');if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]}
/* each thing is drawn standing on the point 0,0 */
const shade=(g,x0,x1,a,b)=>{const q=g.createLinearGradient(x0,0,x1,0);q.addColorStop(0,a);q.addColorStop(1,b);return q};
const stone=(g,x,y,rx,ry,a,b)=>{const q=g.createRadialGradient(x-rx*.35,y-ry*.5,2,x,y,rx*1.15);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
const under=(g,w)=>{g.fillStyle='#06281e88';g.beginPath();g.ellipse(0,1,w,4,0,0,7);g.fill()};
const tile=(g,x,y,s,c,d)=>{g.fillStyle=d;g.fillRect(x,y,s,s);g.fillStyle=c;g.fillRect(x+1.5,y+1.5,s-3,s-5)};
const THING={
0(g){g.lineCap='round';g.shadowColor='#7fe0b8';g.shadowBlur=14;for(const [y,c,m] of[[-34,'#7fe0b8',1],[-14,'#7fb4ff',-1]]){g.strokeStyle=c;g.lineWidth=6;g.beginPath();for(let i=-34;i<=34;i++)g[i>-34?'lineTo':'moveTo'](i,y+8*m*Math.sin(i/10.8));g.stroke()}g.shadowBlur=0},
1(g){under(g,22);g.beginPath();g.moveTo(0,-76);g.bezierCurveTo(7,-54,25,-44,25,-24);g.arc(0,-24,25,0,Math.PI);g.bezierCurveTo(-25,-44,-7,-54,0,-76);const q=g.createRadialGradient(-7,-32,2,0,-26,46);q.addColorStop(0,'#cfe2ff');q.addColorStop(.5,'#7fb4ff');q.addColorStop(1,'#1f56b8');g.fillStyle=q;g.fill();g.strokeStyle='#ffffffd0';g.lineWidth=4;g.lineCap='round';g.beginPath();g.arc(0,-24,16,2.3,3.3);g.stroke()},
2(g){under(g,78);stone(g,-36,-25,41,27,'#fbfdf9','#7c938a');stone(g,38,-22,36,23,'#e3efe9','#4d6f62')},
3(g){g.scale(.74,.74);under(g,30);g.save();g.translate(0,-6);g.rotate(.21);g.fillStyle='#17956a';g.beginPath();g.moveTo(-19,-42);g.quadraticCurveTo(-42,-22,-44,2);g.lineTo(-17,-8);g.moveTo(19,-42);g.quadraticCurveTo(42,-22,44,2);g.lineTo(17,-8);g.fill();
  g.fillStyle=shade(g,-24,26,'#ffffff','#9fb9ae');g.beginPath();g.moveTo(-17,-4);g.quadraticCurveTo(-32,-58,-15,-96);g.quadraticCurveTo(-8,-114,0,-122);g.quadraticCurveTo(8,-114,15,-96);g.quadraticCurveTo(32,-58,17,-4);g.fill();
  g.fillStyle=shade(g,-18,18,'#22b384','#0c6a4b');g.beginPath();g.moveTo(-19,-88);g.quadraticCurveTo(-11,-110,0,-122);g.quadraticCurveTo(11,-110,19,-88);g.quadraticCurveTo(0,-82,-19,-88);g.fill();
  g.fillStyle='#ffd23f';g.beginPath();g.arc(0,-62,12,0,7);g.fill();g.fillStyle='#06281e';g.beginPath();g.arc(0,-62,7,0,7);g.fill();g.restore()},
/* a square that grows by one each way is four squares; the red one is the first */
4(g){under(g,40);for(const [x,y] of[[-34,-68],[0,-68],[0,-34]])tile(g,x,y,34,'#e8f1ed','#7c938a');tile(g,-34,-34,34,'#ff9a82','#a8321f')}
};
/* every mark whose neighbours are far enough apart to see; sp is that distance at the middle of the ruler */
function marks(px,span,least){const T=new Map(),a=2+Math.sinh(u-span),b=2+Math.sinh(u+span),big=Math.max(Math.abs(a),Math.abs(b),10),km=Math.min(300,Math.ceil(Math.log10(big))+1);
  for(let k=-1;k<=km;k++)for(const m of[1,5]){const s=m*10**k,R=px*s/least;if(R<=1)continue;const r=Math.sqrt(R*R-1),i0=Math.ceil(Math.max(a,2-r)/s),i1=Math.floor(Math.min(b,2+r)/s);if(i1-i0>400)continue;
    for(let i=i0;i<=i1;i++){const v=i*s,sp=px*s/Math.hypot(1,v-2),key=v.toPrecision(12),o=T.get(key);if(!o||o.sp<sp)T.set(key,{v,sp})}}
  return T.values()}
function drawC(){const [g,w,h]=fit($('rc')),mid=w/2;if(!w)return;const sw=wide(w),hh=h-UP,K=Math.min(hh*.76,sw*.40),y0=UP+hh*.14,top=.12,bot=.92;
  const P=(x,y)=>{const q=x*BX,r=Math.sqrt(1+q*q);return[mid+sw*.5*Math.atan(q)/(Math.PI/2),y0+K*y/r]};
  const band=(a,b,fill)=>{g.beginPath();for(let i=0;i<=160;i++){const x=Math.tan(-1.5702+3.1404*i/160)/BX;g[i?'lineTo':'moveTo'](...P(x,a))}for(let i=160;i>=0;i--){const x=Math.tan(-1.5702+3.1404*i/160)/BX;g.lineTo(...P(x,b))}g.closePath();g.fillStyle=fill;g.fill()};
  const B=top+Math.max(.03,(bot-top)*O.grow),ink=smooth(part(O.grow,.5,1));g.save();if(O.len<1){g.beginPath();g.rect(mid-mid*O.len,0,w*O.len,h);g.clip()}
  g.shadowColor=O.grow<.3?'#ffffffb0':'#0008';g.shadowBlur=hh*.08;g.shadowOffsetY=hh*.05*part(O.grow,.3,1);band(top,B+.07*O.grow,'#8a5a00');g.shadowBlur=0;g.shadowOffsetY=0;
  const gr=g.createLinearGradient(0,y0+K*top,0,y0+K*bot);gr.addColorStop(0,'#ffdf6b');gr.addColorStop(.12,'#ffd23f');gr.addColorStop(1,'#f0a90a');band(top,B,gr);if(O.grow<.6)band(top,B,'rgba(255,255,255,'+(1-O.grow/.6)+')');
  const px=sw*.5*BX/(Math.PI/2),fz=K*.235;g.fillStyle='#06281e';g.textAlign='center';g.globalAlpha=smooth(part(O.grow,.1,.5));
  const used=[];for(const {v,sp} of[...marks(px,5.5,7)].sort((a,b)=>Math.abs(Math.asinh(a.v-2)-u)-Math.abs(Math.asinh(b.v-2)-u))){const x=Math.asinh(v-2)-u,q=x*BX,s=1/(1+q*q),r=Math.sqrt(1+q*q);if(sp*s<2.2)continue;g.font='800 '+fz+'px '+FONT;const tx=tick(v),tw=g.measureText(tx).width,big=sp>tw+fz*.55,l=big?3:sp>=26?2:1,len=(l===3?.22:l===2?.15:.085)*O.grow,e=(l===3?3.2:1.8)/px;
    g.beginPath();g.moveTo(...P(x-e,top));g.lineTo(...P(x+e,top));g.lineTo(...P(x+e,top+len));g.lineTo(...P(x-e,top+len));g.fill();
    if(big&&fz/r>9&&ink>0){const [cx0,cy0]=P(x,.66),hw=tw*s/2+5;if(used.some(o=>Math.abs(o[0]-cx0)<o[1]+hw))continue;used.push([cx0,hw]);const [ax,ay]=P(x-.01,.66),[bx,by]=P(x+.01,.66);g.save();g.globalAlpha=ink;g.transform(s,(by-ay)/(bx-ax)*s,0,1/r,cx0,cy0);g.fillText(tx,0,0);g.restore()}}
  g.restore();g.globalAlpha=1;g.globalCompositeOperation='source-atop';const sh=g.createLinearGradient(0,0,w,0);for(const [o,a] of[[0,.92],[.12,.62],[.32,0],[.68,0],[.88,.62],[1,.92]])sh.addColorStop(o,'rgba(4,19,13,'+a+')');g.fillStyle=sh;g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over';
  /* the things that stand on their numbers; one that meets the needle steps to its side */
  const Z=Math.min(1,K/235);for(const v of[0,4,1,2,3]){if(O.pop<=0||v===1&&O.rain>=0)continue;const x=Math.asinh(v-2)-u,q=x*BX;if(Math.abs(q)>5)continue;const k=Z/Math.sqrt(1+q*q),gap=(v===2?68:v===3?33:v===4?38:32)*Z+6;let [a]=P(x,top);
    if(Math.abs(a-mid)<gap)a=mid+(a<mid||v===3&&a<mid+1?-gap:gap);if(k<.2||a<-90||a>w+90)continue;const xx=Math.tan((a-mid)/(sw*.5)*(Math.PI/2))/BX,[,b]=P(xx,top),[a2,b2]=P(xx+.02,top);g.save();g.translate(a,b);g.rotate(Math.atan2(b2-b,a2-a));const z=k*back(part(O.pop*1.6,v*.15,v*.15+1));g.scale(z,z);THING[v](g);g.restore()}
  if(O.rain>=0)drops(g,mid,P(0,top)[1],Z,w);if(O.need<=0)return;g.globalAlpha=O.need;g.translate(0,-70*(1-O.need));const [,ny]=P(0,top+.3);g.fillStyle='#fff';g.shadowColor='#ffd23f';g.shadowBlur=22;g.fillRect(mid-3,UP+30,6,ny-UP-30);g.lineWidth=7;g.strokeStyle='#fff';g.beginPath();g.arc(mid,UP+24,10,0,7);g.stroke();g.shadowBlur=0;g.globalAlpha=1}
/* one drop of water, standing on 0,0; q runs from a round bead to a falling drop */
function drop(g,q){const h=49+30*q;g.beginPath();g.moveTo(0,-h);g.bezierCurveTo(14-8*q,-h+22*q,25,-38-6*q,25,-24);g.arc(0,-24,25,0,Math.PI);g.bezierCurveTo(-25,-38-6*q,-14+8*q,-h+22*q,0,-h);const c=g.createRadialGradient(-7,-32,2,0,-26,46);c.addColorStop(0,'#cfe2ff');c.addColorStop(.5,'#7fb4ff');c.addColorStop(1,'#1f56b8');g.fillStyle=c;g.fill();g.strokeStyle='#ffffffd0';g.lineWidth=4;g.lineCap='round';g.beginPath();g.arc(0,-24,16,2.3,3.3);g.stroke()}
/* two drops fall, run together and become one, which then stands beside the needle */
/* on a phone or a small tablet the falling drops appear just below the line How to use this site, never over it */
let clear=0;
function drops(g,mid,y,Z,w){const s=O.rain,S=1.32*Z,far=Math.min(150*Z,w*.3),near=18*S,meet=1.65;
  const at=(x,y0,sx,sy,q)=>{g.save();if(w<820&&q===1)g.globalAlpha=part(y0-79*sy,clear,clear+40);g.translate(x,y0);g.scale(sx,sy);drop(g,q);g.restore()};
  if(s<meet){const run=part(s,1.15,meet)**2,x=far+(near-far)*run;
    if(x<46*S){const n=1-(x-near)/(46*S-near);g.fillStyle='#5b97ee';g.beginPath();g.moveTo(mid-x,y-40*S*n-4);g.quadraticCurveTo(mid,y-26*S*n,mid+x,y-40*S*n-4);g.lineTo(mid+x,y-2);g.quadraticCurveTo(mid,y-2-10*S*(1-n),mid-x,y-2);g.fill()}
    [[-1,.15],[1,.4]].forEach(([d,t0])=>{const f=part(s,t0,t0+.5),l=s-t0-.5;if(f<=0)return;if(f<1){at(mid+d*x,y-(y+60)*(1-f*f),S*.94,S*1.08,1);return}
      const j=Math.exp(-7*l)*Math.cos(l*26)*.3;at(mid+d*x,y,S*(1+j),S*(1-j),0);rings(g,mid+d*far,y,l/.6,60*S)});return}
  const l=s-meet,j=Math.exp(-4.5*l)*Math.cos(l*19)*.3,m=smooth(part(s,2.5,3.05)),M=S*1.14,z=M+(Z-M)*m;
  rings(g,mid,y,l/1,170*S);g.fillStyle='#a9cbff';if(l<.8)for(let i=0;i<14;i++){const a=(i/13-.5)*2.5,v=300+90*((i*7)%5),px=mid+Math.sin(a)*v*l*S*.7,py=y-30*S-(Math.cos(a)*v*l-620*l*l)*S*.8;if(py<y){g.globalAlpha=1-l/.8;g.beginPath();g.arc(px,py,(2+i%3)*S,0,7);g.fill()}}g.globalAlpha=1;
  at(mid+(32*Z+6)*m,y,z*(1+j),z*(1-j),m)}
function rings(g,x,y,p,R){if(p<0||p>=1)return;g.save();g.strokeStyle='#dcebff';for(const o of[0,.25]){const q=part(p,o,1);if(q<=0||q>=1)continue;g.globalAlpha=(1-q)*.9;g.lineWidth=3;g.beginPath();g.ellipse(x,y+3,R*q,R*q*.13,0,0,7);g.stroke()}g.restore()}
const YES=()=>t===2?'with two pebbles.':t===1?'with two raindrops.':t===0?'with two ripples.':t===4?'if a square grows both ways.':t<0?'if adding leans the other way.':t<2?'if you turn a corner.':'on a fast enough rocket.';
const num=$('num');
$('jump').innerHTML=[[-5,'−5'],[0,'0'],[.5,'½'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[10,'10'],[1e6,'1,000,000']].map(([v,s])=>'<button type="button" data-t="'+v+'">'+s+'</button>').join('');
function render(){const s=f(t);num.textContent=s;num.className=s.length>9?'xl':s.length>4?'l':'';num.setAttribute('aria-valuenow',t);num.setAttribute('aria-valuetext',s);$('yes1').textContent='Yes, '+YES();$('see').href='one-plus-one/#'+t;
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',shown&&+b.dataset.t===t));drawC()}
let glide=0,aim=null;const stop=()=>{cancelAnimationFrame(glide);glide=0;aim=null},settle=()=>{glide=0;u=Math.asinh(t-2);render()},setT=v=>{t=v;u=Math.asinh(v-2);render()};
const scale=()=>wide($('rc').clientWidth)*.5*BX/(Math.PI/2);
function go(target,ms=750){stop();if(still){setT(target);return}aim=target;const a=u,b=Math.asinh(target-2),s=performance.now(),step=n=>{const p=Math.min(1,(n-s)/ms),e=1-(1-p)**3;if(p<1){setU(a+(b-a)*e);glide=requestAnimationFrame(step)}else{glide=0;aim=null;setT(target)}};glide=requestAnimationFrame(step)}
function drag(el,dir){let x0=null,y0=0,on=false,was=2,u0=0,lx=0,lt=0,vel=0;
  el.addEventListener('pointerdown',e=>{was=aim??t;stop();x0=lx=e.clientX;y0=e.clientY;on=e.pointerType==='mouse';u0=u;lt=e.timeStamp;vel=0;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(x0===null)return;if(!on){if(Math.abs(e.clientX-x0)<=Math.abs(e.clientY-y0))return;on=true}const k=scale(),dt=Math.max(1,e.timeStamp-lt);vel=.7*vel+.3*dir*(e.clientX-lx)/k/dt;lx=e.clientX;lt=e.timeStamp;setU(u0+dir*(e.clientX-x0)/k)});
  el.addEventListener('pointerup',e=>{if(x0===null)return;x0=null;if(e.timeStamp-lt>80)vel=0;if(still||Math.abs(vel)<.0004){settle();return}let last=performance.now();const slide=n=>{const dt=Math.min(40,n-last);last=n;setU(u+vel*dt);vel*=Math.exp(-dt/260);if(Math.abs(vel)>.00015)glide=requestAnimationFrame(slide);else settle()};glide=requestAnimationFrame(slide)});
  el.addEventListener('pointercancel',()=>{if(x0===null)return;x0=null;t===was?settle():go(was)})}
drag($('rc'),-1);drag(num,1);
num.addEventListener('keydown',e=>{const s=e.shiftKey?.25:.05,d={ArrowRight:s,ArrowUp:s,ArrowLeft:-s,ArrowDown:-s}[e.key];if(!d)return;e.preventDefault();stop();let m=u;const was=t;do{m+=d;setU(m)}while(t===was&&Math.abs(m)<700);u=m});
$('jump').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(b)go(+b.dataset.t)});
addEventListener('resize',render);document.fonts?.addEventListener('loadingdone',render);
/* the openings: each is a function of seconds and hands the ruler over when it ends */
const yes=$('yes1');let shown=true,run=0;
const show=v=>{if(v===shown)return;shown=v;num.style.opacity=yes.style.opacity=v?1:0;if(v&&run){num.animate([{transform:'scale(.35)'},{transform:'scale(1.13)',offset:.6},{transform:'none'}],{duration:480,easing:'ease-out'});yes.animate([{opacity:0},{opacity:1}],{duration:350})}};
const all=()=>{Object.assign(O,{grow:1,len:1,pop:1,need:1,rain:-1});show(true)};
/* stops are [leave, arrive, answer] in seconds */
const along=(s,from,stops)=>{let a=from;for(const [t0,t1,b] of stops){if(s<t0)break;if(s<t1){const x=Math.asinh(a-2),y=Math.asinh(b-2);setU(x+(y-x)*smooth(part(s,t0,t1)));return}a=b}if(t!==a||u!==Math.asinh(a-2))setT(a);else render()};
/* two drops become one, then the ruler visits 2, 3, 4 and 0 and comes home to 1 */
const OPEN={drops:{end:1,secs:15.2,at(s){O.rain=s<3.2?s:-1;O.need=smooth(part(s,2.5,3));show(s>1.65);along(s,1,[[4.4,5.2,2],[6.6,7.4,3],[8.8,9.6,4],[11.6,12.5,0],[14.1,14.9,1]])}}};
function finish(){if(!run)return;cancelAnimationFrame(run);run=0;all();render()}
function play(k){stop();finish();const o=OPEN[k];if(!o)return;if(still){all();setT(o.end);return}let last=performance.now(),s=0;/* the clock only runs while frames are drawn, so a tab opened in the background waits for its visitor */const step=n=>{s+=Math.max(0,Math.min(.05,(n-last)/1000));last=n;if(s>=o.secs){run=0;all();setT(o.end);return}o.at(s);run=requestAnimationFrame(step)};const gd=document.querySelector('.guide');if(gd)clear=gd.getBoundingClientRect().bottom-$('rc').getBoundingClientRect().top;run=1;o.at(0);run=requestAnimationFrame(step)}
/* a visitor who touches the ruler, the number or a button takes over at once */
for(const k of['pointerdown','keydown','click'])$('one').addEventListener(k,finish,{capture:true});
setT(1);play('drops')
}
