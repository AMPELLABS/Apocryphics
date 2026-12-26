/* Two claims from the project, run live. The first is conjecture 001 and the second is conjecture 016. */
{
const $=i=>document.getElementById(i);
function traces(L, f, T) {           // half-length L of one loop, twist fraction f, cut-off T
  const c = 1 / Math.tanh(L), s = -f * L;
  const x = 2 * Math.cosh(L), y = 2 * c * Math.cosh(s), z = 2 * c * Math.cosh(s + L);
  const t = [x, y, z], todo = [[x, y, x * y - z], [x, z, x * z - y], [y, z, y * z - x]];
  while (todo.length) {              // walk the Markov tree x² + y² + z² = xyz
    const [a, b, n] = todo.pop();
    if (n > T) continue;
    t.push(n);
    todo.push([a, n, a * n - b], [b, n, b * n - a]);
  }
  return t;
}
function entropy(t, a) {             // Rényi entropy of McShane's shares at order a
  let sum = 0;
  for (const u of t) {
    const q = 4 / (u * u), p = q / (1 + Math.sqrt(1 - q));
    sum += Math.abs(a - 1) < 1e-9 ? -p * Math.log(p) : p ** a;
  }
  return Math.abs(a - 1) < 1e-9 ? sum : Math.log(sum) / (1 - a);
}
$('code').textContent=traces.toString()+'\n'+entropy.toString();
const L0=.12,L1=2,LM=Math.acosh(1.5),TT=1e5,nx=64,ny=40,cv=$('cv'),cx=cv.getContext('2d');let grid=null,mk=traces(LM,.5,TT),sel=[LM,.5],ord=.5;
const rowL=v=>L0+(L1-L0)*v;
let sc=.25;const col=d=>{const k=Math.min(1,Math.abs(d)/sc)**.6,m=d>1e-3?[255,150,60]:[70,160,235],b=[27,33,42];return `rgb(${b.map((q,i)=>Math.round(q+(m[i]-q)*(d>1e-3?.35+.65*k:k)))})`};
const drawR=()=>{if(!grid){grid=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)grid.push(traces(rowL((j+.5)/ny),(i+.5)/nx,3e4))}
 const hm=entropy(traces(LM,.5,3e4),ord),w=cv.width/nx,h=cv.height/ny;const ds=grid.map(t=>entropy(t,ord)-hm);sc=Math.max(.01,...ds.map(Math.abs));ds.forEach((d,k)=>{cx.fillStyle=col(d);cx.fillRect((k%nx)*w,Math.floor(k/nx)*h,w+1,h+1)});
 const pt=(l,f)=>[f*cv.width,(l-L0)/(L1-L0)*cv.height];let [a,b]=pt(LM,.5);cx.strokeStyle='#fff';cx.lineWidth=5;cx.beginPath();cx.arc(a,b,17,0,7);cx.stroke();[a,b]=pt(...sel);cx.fillStyle='#fff';cx.beginPath();cx.arc(a,b,8,0,7);cx.fill();read()};
const fx=(v,n=4)=>(v<0?'\u2212':'')+Math.abs(v).toFixed(n);
const read=()=>{const t=traces(...sel,TT),h=entropy(t,ord),m=entropy(mk,ord),d=h-m,s=[...t].sort((a,b)=>a-b),bad=d>1e-3;
 $('dH').textContent=(d>0?'+':'')+fx(d);$('dH').className='big '+(bad?'bad':'ok');$('vd').textContent=Math.abs(d)<=1e-3?'This shape ties with the Markov torus within cut-off error.':bad?(ord<.5?'This shape beats the Markov torus. The claim stops at one half, so this is allowed.':'This shape beats the Markov torus, which would refute the claim.'):'This shape scores below the Markov torus.';
 $('nums').innerHTML=[['Shortest traces',s.slice(0,3).map(x=>x.toFixed(3)).join(', ')],['Loops summed',t.length],['Sum of shares',t.reduce((q,u)=>{const v=4/(u*u);return q+v/(1+Math.sqrt(1-v))},0).toFixed(7)],['Entropy here',h.toFixed(5)],['Entropy at Markov',m.toFixed(5)]].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');$('al').textContent='Order a = '+ord.toFixed(2)};
const pick=e=>{const r=cv.getBoundingClientRect(),u=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),v=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));sel=[rowL(v),u];drawR()};
/* a mouse picks at once. A finger picks when it taps or moves sideways, and one that scrolls the page changes nothing. */
let at=null;
cv.addEventListener('pointerdown',e=>{at=e.pointerType==='mouse'?null:{x:e.clientX,y:e.clientY,sel,on:false};if(!at)pick(e)});
cv.addEventListener('pointermove',e=>{if(!e.buttons)return;if(at&&!at.on){if(Math.abs(e.clientX-at.x)<=Math.abs(e.clientY-at.y))return;at.on=true}pick(e)});
cv.addEventListener('pointerup',e=>{if(at&&!at.on&&Math.hypot(e.clientX-at.x,e.clientY-at.y)<10)pick(e);at=null});
cv.addEventListener('pointercancel',()=>{if(at&&at.on){sel=at.sel;drawR()}at=null});
$('ord').oninput=e=>{ord=+e.target.value;$('hunt').textContent='';drawR()};
const hunt=()=>{const m=entropy(mk,ord);let best=-9,at;for(let i=0;i<2000;i++){const s=[rowL(Math.random()),Math.random()],d=entropy(traces(...s,TT),ord)-m;if(d>best){best=d;at=s}}sel=at;drawR();$('hunt').textContent=best>1e-3?`The best shape found beats the Markov torus by ${best.toFixed(4)}.`:`None of 2,000 shapes beat the Markov torus. The closest differs from it by ${Math.abs(best).toFixed(5)}, which is inside the cut-off error.`};

/* instrument 2 */
const cs=$('cs'),c2=cs.getContext('2d');let A=[2,0,90,45,-45],seen=[];
const Ep=(d,p)=>{const c=Math.abs(Math.cos(d/2))**p,s=Math.abs(Math.sin(d/2))**p;return(c-s)/(c+s)},S4=(a,b,c,d,p)=>Ep(a-c,p)+Ep(a-d,p)+Ep(b-c,p)-Ep(b-d,p),Sc=p=>4*Math.tanh(p*Math.log(1+Math.SQRT2)/2),rad=Math.PI/180;
$('ang').innerHTML=[['Exponent p',1,5,.01],['First player, setting 1',-180,180,1],['First player, setting 2',-180,180,1],['Second player, setting 1',-180,180,1],['Second player, setting 2',-180,180,1]].map((r,i)=>`<label><span id="a${i}"></span><input type="range" data-a="${i}" data-n="${r[0]}" min="${r[1]}" max="${r[2]}" step="${r[3]}" value="${A[i]}"></label>`).join('');
const drawS=()=>{const W=960,H=600,X=p=>60+(p-1)/4*(W-90),Y=s=>H-40-(s-1)/3*(H-80);c2.fillStyle='#1b212a';c2.fillRect(0,0,W,H);c2.font='24px "IBM Plex Sans",sans-serif';
 [[4,'4, no signalling'],[2*Math.SQRT2,'2√2, quantum'],[2,'2, classical']].forEach(([v,n])=>{c2.strokeStyle='#4a5563';c2.lineWidth=2;c2.beginPath();c2.moveTo(60,Y(v));c2.lineTo(W-30,Y(v));c2.stroke();c2.fillStyle='#b6c0cb';c2.textAlign='left';c2.fillText(n,62,Y(v)+(v===4?30:-10))});
 c2.strokeStyle='#7cc7ff';c2.lineWidth=6;c2.beginPath();for(let p=1.3482;p<=5;p+=.02)c2[p===1.3482?'moveTo':'lineTo'](X(p),Y(Sc(p)));c2.stroke();c2.fillStyle='#ffab5e99';seen.forEach(q=>q[1]>1&&c2.fillRect(X(q[0])-2,Y(q[1])-2,4,4));
 const s=Math.abs(S4(A[1]*rad,A[2]*rad,A[3]*rad,A[4]*rad,A[0])),k=Sc(A[0]);c2.fillStyle='#fff';c2.beginPath();c2.arc(X(A[0]),Y(Math.max(1,s)),11,0,7);c2.fill();
 $('sS').textContent='S = '+s.toFixed(5);const bad=s>k+1e-9;$('sS').className='big '+(bad?'bad':'ok');$('sv').textContent='The curve gives '+k.toFixed(5)+(bad?A[0]<1.3482?', and you are above it. The claim starts at 1.3482.':', and you are above it, which would refute the claim.':s>k-1e-9?', and these settings reach it.':', and these settings fall short.');
 document.querySelectorAll('[data-a]').forEach((e,i)=>$('a'+i).textContent=e.dataset.n+' = '+(i?fx(A[i],0)+'°':A[0].toFixed(2)))};
$('ang').oninput=e=>{const i=+e.target.dataset.a;A[i]=+e.target.value;if(!i){seen=[];$('hs').textContent=''}drawS()};
const tryA=()=>{const p=A[0];let b=0,B;seen=[];for(let i=0;i<2e5;i++){const q=[0,0,0,0].map(()=>Math.random()*2*Math.PI-Math.PI),s=Math.abs(S4(...q,p));if(s>b){b=s;B=q}}for(let i=0;i<3000;i++){const r=1+Math.random()*4,q=[0,0,0,0].map(()=>Math.random()*2*Math.PI);seen.push([r,Math.abs(S4(...q,r))])}drawS();$('hs').textContent=`The best of 200,000 settings scored ${b.toFixed(5)} against ${Sc(p).toFixed(5)} on the curve.`+(p<1.3482?' The claim does not cover this exponent.':b>Sc(p)?' That would refute the claim.':'')+' The dots show 3,000 more settings at random exponents.'};

const rig=i=>{$('r0').hidden=!!i;$('r1').hidden=!i;document.querySelectorAll('[data-rig]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.rig===i));i?drawS():drawR()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.rig){rig(+d.rig);try{history.replaceState(null,'',+d.rig?'#chsh':'#mcshane')}catch{}}else if('hunt'in d)hunt();else if('angles'in d)tryA()});
const fromHash=()=>rig(location.hash==='#chsh'?1:0);
fromHash();addEventListener('hashchange',fromHash);
}
