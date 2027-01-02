(()=>{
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
  return x.toLocaleString('en-US',{maximumFractionDigits:d}).replace(/^-0$/,'0').replace('-','−')}
/* n + g, with enough digits that the gap g from the whole number n is never rounded away */
function near(n,g){const a=Math.abs(g);if(a<1e-9)return f(n)+(g<0?' − ':' + ')+sci(a);if(a>=1e9)return sci(g)+(n<0?' − ':' + ')+Math.abs(n);
  const x=n+g,e=.005*Math.min(a,Math.abs(x));let d=3;while(d<15&&Math.abs(+x.toFixed(d)-x)>e)d++;
  return x.toLocaleString('en-US',{maximumFractionDigits:d}).replace('-','−')}
/* an answer that is not a whole number is never shown as one: 0.0001 stays 0.0001 and 2.0000001 stays 2.0000001 */
function full(x){const n=Math.round(x);if(x===n||Math.abs(x)>=1e9||Math.abs(x-n)>=(Math.abs(x)>=1000?.05:5e-4))return f(x);return n===0&&Math.abs(x)<1e-9?sci(x):near(n,x-n)}
/* the same care for a number worked out from the answer, where the last few digits are only rounding in the machine */
function calc(x){const n=Math.round(x);return Math.abs(x-n)<=4e-15*Math.max(1,Math.abs(n))&&(n!==0||x===0)?f(n):full(x)}
/* the turn that gives the answer t, never rounded to the turn of another answer (0° gives 2, 120° gives 1, 180° gives 0) */
function turn(d){const a=2*Math.acos(t/2)*180/Math.PI,at=[2,1,0].includes(t),hit=()=>[0,120,180].includes(+a.toFixed(d));
  if(at)return f(Math.round(a));while(d<12&&hit())d++;return(hit()?'almost ':'')+f(a,d)}
const b=x=>'<b>'+x+'</b>';
function niceCeil(x){const p=10**Math.floor(Math.log10(x));for(const m of[1,2,5,10])if(m*p>=x)return m*p;return 10*p}
function snap(v){const ppu=PX/Math.hypot(1,v-2);
  if(ppu>=12){const m=Math.round(v);if(Math.abs(v-m)*ppu<6)return m;
    for(const s of SPECIAL)if(Math.abs(v-s)*ppu<6)return s;return Math.round(v*1000)/1000}
  const s=niceCeil(4/ppu);return Math.round(v/s)*s}
function setU(nu){u=Math.max(-700,Math.min(700,nu));t=snap(2+Math.sinh(u));render()}
function setT(nt){t=nt;u=Math.asinh(t-2);render()}

/* ---------- the price ---------- */
function lead(){
  const h=(t-1)/LN2;
  if(t===2)return 'No law is given up. This is the schoolroom answer, where the ones are pebbles with nothing inside them and one pebble beside another makes two pebbles.';
  if(t===1)return 'Subtraction is given up. One raindrop poured into another is one raindrop, and nobody can take the first raindrop back out.';
  if(t===3)return 'The single answer is given up. Two electrons settle into an arrangement with three states or an arrangement with one, so this 3 always arrives with a 1 beside it.';
  if(t===0)return 'Counting onward is given up. Two ripples that meet exactly out of step leave the water flat, and a clock with two hours comes back round to nothing.';
  if(t>0&&t<2)return 'The single answer is given up. Two ripples of height one leave the water at height '+full(t)+' when their timing differs by '+turn(1)+'°, and a different timing gives a different answer.';
  if(t>2)return 'No law of arithmetic is given up, and the price is paid in the ruler. On a slide rule whose marks sit '+calc(h)+' apart, one length laid after another reads '+full(t)+', and the answer now depends on the unit.';
  return 'The pull toward the larger number is given up. On a ruler whose spacing is '+calc(h)+', which is below zero, the sum comes out lower than both of the numbers added, and one plus one reads '+full(t)+'.';
}

/* ---------- the roads ---------- */
const INK='var(--ink)',RED='var(--red)',BLUE='var(--blue)',YEL='var(--yellowfill)';
const ROADS=[
 {name:'The ruler',plate:'Conjectures 017 and 005',
  glyph(){const h=(t-1)/LN2,g=Math.max(3,Math.min(14,4+Math.abs(h)*2.2));let s='<rect x="2" y="16" width="72" height="24" fill="'+BLUE+'"/>';
    for(let x=8;x<72;x+=g)s+='<line x1="'+x+'" y1="16" x2="'+x+'" y2="28" stroke="var(--paper)" stroke-width="1.5"/>';return s},
  say(){const h=(t-1)/LN2;
    if(t===1)return{open:1,p:'At a spacing of exactly zero, one plus one is 1.',c:'The price is subtraction, which is lost at this setting.'};
    if(t>1)return{open:1,p:'A ruler whose marks sit '+b(calc(h))+' apart reads one plus one as '+b(full(t))+'.',c:'This costs no law, because every setting above zero is ordinary arithmetic on another ruler.'};
    return{open:1,p:'A ruler whose spacing is '+b(calc(h))+' reads one plus one as '+b(full(t))+'.',c:'Below zero the sum comes out lower than both of the numbers added. Grouping still holds.'}}},
 {name:'A turn in space',plate:'Conjectures 041 and 005',
  glyph(){const a=(t>=0&&t<=2)?2*Math.acos(t/2):(t>2?0:Math.PI);const x2=38+26*Math.cos(a),y2=42-26*Math.sin(a);
    return '<line x1="12" y1="42" x2="'+x2+'" y2="'+y2+'" stroke="'+INK+'" stroke-width="1" stroke-dasharray="3 3"/><polyline points="12,42 38,42 '+x2+','+y2+'" fill="none" stroke="'+RED+'" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>'},
  say(){if(t<0||t>2)return{open:0,p:'This road does not reach '+full(t)+'.',c:'A turn in space can only take away from 2, and it stops at 0.'};
    if(t===2)return{open:1,p:'A walker who goes one mile and then one more mile without turning ends 2 miles from the start.',c:'No turn, no price.'};
    return{open:1,p:'A walker who goes one mile, turns '+b(turn(1)+'°')+' and goes one more mile ends '+b(full(t))+(t===1?' mile':' miles')+' from the start. Two ripples whose timing differs by that angle leave the water at the same height.',c:'The price is the single answer, because the sum now depends on the turn.'}}},
 {name:'A turn in time',plate:'Conjecture 041',
  glyph(){let be=0;if(t>2){const x=4/(t*t);be=Math.sqrt(1-x)}const kx=20+44*be;
    return '<line x1="20" y1="52" x2="20" y2="4" stroke="'+INK+'" stroke-width="1.5"/><polyline points="20,52 '+kx+',28 20,4" fill="none" stroke="'+YEL+'" stroke-width="3.5" stroke-linejoin="round"/>'},
  say(){if(t<2)return{open:0,p:'This road does not reach '+full(t)+'.',c:'A turn in time can only add to 2.'};
    if(t===2)return{open:1,p:'A traveller whose ship never moves finds 2 years gone at home after 2 years on board.',c:'No turn, no price.'};
    const x=4/(t*t),om=x/(1+Math.sqrt(1-x));let sp;
    if(om===0)sp='a speed so close to the speed of light that this page cannot print the gap';
    else if(om<1e-9)sp='a speed within one part in '+b('10'+sup(Math.floor(-Math.log10(om))))+' of the speed of light';
    else{const d=Math.max(2,Math.min(12,Math.ceil(-Math.log10(om))+1));sp=b(1-om<.01?(1-om).toLocaleString('en-US',{maximumSignificantDigits:2}):String(Number((1-om).toFixed(d))))+' of the speed of light'}
    return{open:1,p:'A traveller who flies out for one year and back for one year at '+sp+' finds '+b(full(t))+' years gone at home.',c:'No law of arithmetic is lost. The turn happens in time, and a turn in time has no largest size.'}}},
 {name:'The dimension',plate:'Conjecture 040',
  glyph(){return '<rect x="8" y="14" width="18" height="18" fill="'+INK+'"/><rect x="34" y="6" width="34" height="34" fill="none" stroke="'+INK+'" stroke-width="2"/><rect x="34" y="6" width="17" height="17" fill="'+INK+'"/>'},
  say(){if(t<=0)return{open:0,p:'This road does not reach '+full(t)+'.',c:'Two copies of a shape add to 2 to the power of their dimension, which is always above zero.'};
    const d=Math.log2(t);
    return{open:1,p:'Two copies of one shape add to 2 to the power of their dimension, and that is '+b(full(t))+' in dimension '+b(calc(d))+'.',c:t===2?'This is the line, where two stretches of length 1 have nothing to disagree about.':'The price is the idea that the ones have no shape. Shapes that are not copies of each other add to more.'}}},
 {name:'The speed rule',plate:'Conjecture 005',
  glyph(){return '<circle cx="24" cy="28" r="14" fill="none" stroke="'+BLUE+'" stroke-width="3"/><circle cx="50" cy="28" r="14" fill="none" stroke="'+BLUE+'" stroke-width="3"/>'},
  say(){if(t===0)return{open:0,p:'This road does not reach 0.',c:'The rule (x + y)/(1 + κxy) gives every answer except zero.'};
    const k=2/t-1,kap=Math.abs(k-1)<5e-4?near(1,2*(1-t)/t):near(-1,2/t);
    if(t===2)return{open:1,p:'With κ = 0 the rule (x + y)/(1 + κxy) is plain addition.',c:'No price at this setting.'};
    if(t===1)return{open:1,p:'With '+b('κ = 1')+' the rule (x + y)/(1 + κxy) is Einstein\'s rule for adding speeds, with the speed of light as the unit. One plus one is 1, so merging is how light adds.',c:'The price is that sums can no longer grow past 1. Order and grouping still hold.'};
    if(k>0)return{open:1,p:'With '+b('κ = '+kap)+' the rule (x + y)/(1 + κxy) gives one plus one as '+b(full(t))+'.',c:'The price is that sums can no longer grow past '+calc(1/Math.sqrt(k))+'. Order and grouping still hold.'};
    return{open:1,p:'With '+b('κ = '+kap)+' the rule (x + y)/(1 + κxy) gives one plus one as '+b(full(t))+'.',c:'Order and grouping still hold. At this setting two numbers whose product is '+near(1,2/(t-2))+' add to infinity.'}}},
 {name:'The ladder toward 3',plate:'Conjecture 005',
  glyph(){let s='';[0,1,PHI,2,2.247,2.414,2.532,2.618,2.732,2.802,2.85,2.9,2.95].forEach(r=>{const y=50-r*15;s+='<line x1="18" y1="'+y+'" x2="58" y2="'+y+'" stroke="'+RED+'" stroke-width="2"/>'});return s+'<line x1="18" y1="5" x2="58" y2="5" stroke="'+INK+'" stroke-width="1" stroke-dasharray="2 3"/>'},
  say(){if(t<0)return{open:0,p:'This road does not reach '+full(t)+'.',c:'The ladder of fusion rules starts at 0 and climbs toward 3.'};
    if(t>=3)return{open:1,p:'The ladder climbs toward 3 without arriving, and '+b(full(t))+' lies past its top, where Jones\'s theorem forbids nothing and every size occurs.',c:'The price is that sizes stop being whole numbers.'};
    const n=Math.PI/Math.acos(Math.sqrt((t+1)/4)),k=Math.round(n)-2;
    if(Math.abs(t-rung(k))<([1,2,4].includes(k)?1e-13:1e-6)){const nm={1:', where the pair simply cancels',2:', which is the Ising rule',3:', which is the Fibonacci anyon, whose size is the golden ratio'}[k]||'';
      return{open:1,p:'This is rung '+b(k)+' of the ladder'+nm+'. Two weakened electrons fuse to nothing or to a second answer of size '+b(full(t))+'.',c:'The price is that sizes stop being whole numbers.'}}
    const k0=Math.floor(n)-2;
    return{open:0,p:'The answer '+full(t)+' falls between rung '+k0+' at '+f(rung(k0))+' and rung '+(k0+1)+' at '+f(rung(k0+1))+'.',c:'Jones proved in 1983 that the sizes between the rungs cannot be built. This is the one rule the project has found that forbids answers.'}}},
 {name:'Ones with an inside',plate:'Conjecture 005',
  glyph(){return '<circle cx="22" cy="28" r="15" fill="'+YEL+'"/><circle cx="17" cy="28" r="3" fill="'+INK+'"/><circle cx="27" cy="28" r="3" fill="'+INK+'"/><circle cx="54" cy="28" r="15" fill="'+YEL+'"/><circle cx="49" cy="28" r="3" fill="'+INK+'"/><circle cx="59" cy="28" r="3" fill="'+INK+'"/>'},
  say(){if(t<-0.125)return{open:0,p:'This road does not reach '+full(t)+'.',c:'Its answers start at −0.125.'};
    const s=4*t/(1+Math.sqrt(1+8*t)),whole=Math.abs(s-Math.round(s))<=4e-15*Math.max(1,Math.abs(s))&&(Math.round(s)!==0||t===0);
    return{open:1,p:'Two things with '+b(calc(s))+' inner states each combine in a symmetric arrangement of size '+b(full(t))+' and an antisymmetric one of size '+b(t<1e9?calc(t-s):full(t)+' − '+f(s))+'. The two sizes add back to '+calc(s)+' × '+calc(s)+'.',c:'The price is that the answer becomes a list. '+(whole?'This is established for whole numbers of inner states.':'Deligne built the mathematics in which the number of inner states can be any number.')}}},
 {name:'Crossings',plate:'Conjectures 005, 040 and 041',
  glyph(){return '<line x1="10" y1="10" x2="66" y2="46" stroke="'+INK+'" stroke-width="2"/><line x1="10" y1="46" x2="66" y2="10" stroke="'+INK+'" stroke-width="2"/><circle cx="38" cy="28" r="5" fill="'+RED+'"/>'},
  say(){const m={
    0:'A clock with two hours reads one plus one as 0, because counting comes back round to nothing. Two identical fermions placed in the same state cancel completely. Whether these zeros are one zero is an open question on conjecture 005.',
    0.5:'On the ruler of the prime 2, the size of one plus one is one half. The sizes of one plus one on all the rulers of the fractions multiply to exactly 1.',
    1:'On the ruler of every prime except 2, the size of one plus one is 1. Ones of infinite size also give 1, because the same infinity comes back. Merging is the usual answer across the rulers that arithmetic allows.',
    2:'Every dial on this page returns 2 at its home setting, and a clock with more than two hours reads 2 as well.',
    3:'The 3 is the second triangular number, and the answers after it on the same curve are 6, 10, 15 and onward without end.',
    4:'A square stamp of one square inch pressed all over a square patch of one square inch inks four square inches. Four is where the waves of conjecture 041 end and the shapes of conjecture 040 begin.'}[t];
    if(m)return{open:1,p:m,c:''};
    return{open:0,p:'Some roads cross only at special answers.',c:'The answers 0, ½, 1, 2, 3 and 4 each have something extra here.',quiet:1}}}
];
const roadsEl=document.getElementById('roads');
roadsEl.innerHTML=ROADS.map((r,i)=>'<article class="road" id="road'+i+'"><svg viewBox="0 0 76 56" aria-hidden="true"></svg><div><h3>'+r.name+' <span>'+r.plate+'</span></h3><p class="say"></p><p class="cost"></p></div></article>').join('');


/* ---------- where each answer is true, with a picture ---------- */
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C={ink:'#10201a',ac:'#0d5c45',gold:'#ffd23f',blue:'#2a63c9',mute:'#9dbbaf'};
const line=(x1,y1,x2,y2,c,w=5,x='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${x}/>`;
const label=(x,y,s,size=21)=>`<text x="${x}" y="${y}" fill="${C.ink}" text-anchor="middle" font-size="${size}">${s}</text>`;
const mix=(a,b,p)=>a+(b-a)*p;
const SCENE={
pebbles:{once:1700,h:()=>'Yes, with two pebbles.',
  p:()=>'Put one pebble beside another and you have two pebbles. Nothing happens to either of them, so this is the answer everybody learns at school.',
  c:'You give up nothing.',
  d:p=>{const x=mix(60,192,p);return line(70,200,410,200,C.mute,4)+`<ellipse cx="${x}" cy="164" rx="46" ry="34" fill="${C.ink}"/><ellipse cx="${480-x}" cy="164" rx="46" ry="34" fill="${C.ac}"/>`}},
drops:{once:2000,h:()=>'Yes, with two raindrops.',
  p:()=>'Let one raindrop run into another on a window and you have one raindrop. It is a bigger drop, and it is still one.',
  c:'You give up taking away. Nobody can pull the first raindrop back out.',
  d:p=>{const x=mix(120,240,Math.min(1,p*1.4)),r=mix(44,44*Math.SQRT2,Math.max(0,Math.min(1,(p*1.4-.6)/.4)));const one=cx=>`<path d="M${cx} ${130-r*1.7}C${cx+r*.35} ${130-r*.9} ${cx+r} ${130-r*.45} ${cx+r} ${130+r*.15}A${r} ${r} 0 0 1 ${cx-r} ${130+r*.15}C${cx-r} ${130-r*.45} ${cx-r*.35} ${130-r*.9} ${cx} ${130-r*1.7}Z" fill="${C.blue}"/>`;return one(x)+one(480-x)}},
ripples:{once:2400,h:()=>'Yes, with two ripples.',
  p:()=>'Send two equal ripples across a pond so that the top of one meets the bottom of the other. The water goes flat.',
  c:'You give up counting by size alone, because it now matters when the ripples meet.',
  d:p=>{const w=(y,g,c,s=5)=>{let d='';for(let x=30;x<=450;x+=6)d+=(d?'L':'M')+x+' '+(y-g(x)).toFixed(1);return`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-linejoin="round"/>`},a=x=>26*Math.sin((x-30)/33.4),b=x=>26*Math.sin((x-30)/33.4+Math.PI*p);return w(48,a,C.blue)+w(114,b,C.ac)+w(190,x=>a(x)+b(x),C.ink,7)}},
square:{once:2600,h:()=>'Yes, if a square grows both ways.',
  p:()=>'Take a square one inch wide and one inch tall. Add one more inch to its width and one more inch to its height. The new square is as big as four of the one you started with.',
  c:'You give up the idea that the ones have no shape. A line grown this way still makes 2, and a cube makes 8.',
  d:p=>{const s=92,x0=148,y0=212,w=s*(1+Math.min(1,p*2)),h=s*(1+Math.max(0,p*2-1)),R=(x,y,a,b,c)=>a<1||b<1?'':`<rect x="${x}" y="${y}" width="${a}" height="${b}" fill="${c}" stroke="${C.ink}" stroke-width="4"/>`;
    return R(x0,y0-s,s,s,'#ff9a82')+R(x0+s,y0-s,w-s,s,C.gold)+R(x0,y0-h,s,h-s,C.gold)+R(x0+s,y0-h,w-s,h-s,C.gold)}},
walk:{h:()=>'Yes, if you turn a corner.',
  p:()=>`Walk one mile, turn ${turn(0)}° and walk one more mile. You are now ${full(t)} miles from where you started. Every answer between 0 and 2 is a walk with its own turn.`,
  c:'You give up having a single answer, because it now depends on the turn.',
  d:()=>{const a=2*Math.acos(t/2),L=160,mx=240-L*(1+Math.cos(a))/2+0,x0=Math.max(40,mx),y0=204,x1=x0+L,x2=x1+L*Math.cos(a),y2=y0-L*Math.sin(a);return line(x0,y0,x2,y2,C.ink,4,'stroke-dasharray="2 11"')+line(x0,y0,x1,y0,C.ac,9)+line(x1,y0,x2,y2,C.blue,9)+`<circle cx="${x0}" cy="${y0}" r="10" fill="${C.ink}"/><circle cx="${x2}" cy="${y2}" r="13" fill="${C.gold}" stroke="${C.ink}" stroke-width="4"/>`}},
rocket:{loop:5200,h:()=>'Yes, on a fast enough rocket.',
  p:()=>`Fly away from Earth for one year by your own clock, turn round, and fly home for one more year. At ${speed()}, ${full(t)} years have gone by at home. Go faster and the answer grows, and it has no largest value.`,
  c:'You give up the idea that every clock agrees. This is Einstein’s relativity, and it has been measured with real clocks.',
  d:p=>{const be=Math.sqrt(1-Math.min(1,4/(t*t))),out=p<.5,q=out?p*2:2-p*2,x=112+290*q*Math.max(.15,be),y=out?70:104;return`<path d="M96 70H${112+290*Math.max(.15,be)}a17 17 0 0 1 0 34H96" fill="none" stroke="${C.mute}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="66" cy="87" r="36" fill="${C.blue}"/><path d="M40 74q15-14 30-4t22-6M36 98q18 12 30 2t26 6" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="translate(${x} ${y}) scale(${out?.85:-.85} .85)"><path d="M-24-13H8Q30-10 38 0 30 10 8 13H-24Z" fill="${C.ink}"/><path d="M-24-13L-36-24V24L-24 13Z" fill="${C.ac}"/><circle cx="8" cy="0" r="5" fill="${C.gold}"/></g>`+label(120,184,full(t),Math.min(34,370/full(t).length))+label(120,214,'years at home')+label(370,184,'2',34)+label(370,214,'years on board')}},
lean:{h:()=>'Yes, if adding leans the other way.',
  p:()=>'Adding can be bent so that the answer comes out lower than both of the numbers you add. The further it is bent, the lower one plus one falls, and it has no lowest value.',
  c:'You give up the pull toward the larger number, so adding something can leave you with less.',
  d:()=>{const k=Math.min(1,Math.asinh(-t)/6),y=78+112*k;return line(40,78,440,78,C.mute,3,'stroke-dasharray="2 10"')+`<path d="M40 78Q240 ${2*y-78} 440 78" fill="none" stroke="${C.ac}" stroke-width="9" stroke-linecap="round"/>`+[150,330].map(x=>{const q=(x-40)/400,by=78+4*q*(1-q)*(y-78);return`<circle cx="${x}" cy="${by-32}" r="27" fill="${C.ink}"/><text x="${x}" y="${by-23}" fill="#fff" text-anchor="middle" font-size="27">1</text>`}).join('')+label(240,Math.min(232,y+32),full(t),26)}}
};
function speed(){const x=4/(t*t),om=x/(1+Math.sqrt(1-x));if(om===0)return'a hair under the speed of light';if(om<1e-9)return'a speed within one part in 10'+sup(Math.floor(-Math.log10(om)))+' of the speed of light';const pc=(1-om)*100;if(pc===0)return'a speed too small to print';if(pc<1)return Number(pc.toPrecision(2)).toLocaleString('en-US',{maximumFractionDigits:12})+'% of the speed of light';return Number((pc).toFixed(Math.max(0,Math.min(10,Math.ceil(-Math.log10(om))-1))))+'% of the speed of light'}
const which=()=>t===2?'pebbles':t===1?'drops':t===0?'ripples':t===4?'square':t<0?'lean':t<2?'walk':'rocket';

/* ---------- the ruler ---------- */
const cv=$('ruler'),cx=cv.getContext('2d');let W=0,H=0;
const tick=v=>Math.abs(v)>=1e6?sci(v):f(v,1);
function size(){const d=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);draw()}
function draw(){if(!W)return;const mid=W/2,half=mid/PX,top=66,bot=H-18,X=v=>mid+(Math.asinh(v-2)-u)*PX;
  cx.clearRect(0,0,W,H);
  const vmin=2+Math.sinh(u-half),vmax=2+Math.sinh(u+half);
  /* the body, with one colour for each stretch of answers */
  const g=cx.createLinearGradient(0,top,0,bot);g.addColorStop(0,'#0d4635');g.addColorStop(1,'#062a1f');cx.fillStyle=g;cx.fillRect(0,top,W,bot-top);
  for(const [a,b,c,n] of[[-Infinity,0,'#ff9db0','adding that leans low'],[0,2,'#7fb4ff','walks with a turn'],[2,Infinity,'#ffd23f','fast rocket trips']]){
    const x0=Math.max(0,a===-Infinity?0:X(a)),x1=Math.min(W,b===Infinity?W:X(b));if(x1-x0<2)continue;
    cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=16;cx.fillRect(x0,top-3,x1-x0,4);cx.shadowBlur=0;
    cx.font="600 15px 'Schibsted Grotesk',system-ui,sans-serif";cx.textAlign='center';const w=cx.measureText(n).width;if(x1-x0>w+28)cx.fillText(n,(x0+x1)/2,bot-12)}
  /* the marks */
  const T=new Map(),big=Math.max(Math.abs(vmin),Math.abs(vmax),10),kmax=Math.ceil(Math.log10(big))+1;
  for(let k=-1;k<=kmax;k++)for(const m of[1,5]){const s=m*10**k,R=PX*s/6;if(R<=1)continue;const reach=Math.sqrt(R*R-1),lo=Math.max(vmin,2-reach),hi=Math.min(vmax,2+reach);if(lo>hi)continue;
    const i0=Math.ceil(lo/s),i1=Math.floor(hi/s);if(i1-i0>400)continue;
    for(let i=i0;i<=i1;i++){const v=i*s,sp=PX*s/Math.hypot(1,v-2),key=v.toPrecision(12),l=sp>=52?3:sp>=20?2:1,o=T.get(key);if(!o||o.l<l)T.set(key,{v,l})}}
  cx.font="600 18px 'Schibsted Grotesk',system-ui,sans-serif";cx.textAlign='center';
  for(const {v,l} of T.values()){const x=X(v),near=Math.max(0,1-Math.abs(x-mid)/(W*.55));cx.globalAlpha=.35+.65*near;cx.fillStyle='#eafff6';cx.fillRect(x-(l===3?1.25:.75),top+1,l===3?2.5:1.5,l===3?30:l===2?19:11);if(l===3&&Math.abs(x-mid)>cx.measureText(tick(v)).width/2+9)cx.fillText(tick(v),x,top+54)}
  cx.globalAlpha=1;
  /* the four everyday places, drawn over their numbers */
  const glow=(c,b)=>{cx.shadowColor=c;cx.shadowBlur=b;cx.fillStyle=c;cx.strokeStyle=c};
  for(const [v,k] of[[0,'w'],[1,'d'],[2,'p'],[4,'s']]){const x=X(v);if(x<-40||x>W+40||Math.abs(x-mid)<24)continue;cx.save();cx.translate(x,36);
    if(k==='p'){glow('#eafff6',12);cx.beginPath();cx.ellipse(-10,2,9.5,7,0,0,7);cx.ellipse(10,2,9.5,7,0,0,7);cx.fill()}
    if(k==='d'){glow('#7fb4ff',14);cx.beginPath();cx.moveTo(0,-15);cx.bezierCurveTo(4,-6,10,-2,10,5);cx.arc(0,5,10,0,Math.PI);cx.bezierCurveTo(-10,-2,-4,-6,0,-15);cx.fill()}
    if(k==='w'){glow('#7fe0b8',14);cx.lineWidth=3.5;cx.lineCap='round';cx.beginPath();for(let i=-18;i<=18;i++)cx[i>-18?'lineTo':'moveTo'](i,6*Math.sin(i/5.7));cx.stroke()}
    if(k==='s'){glow('#ffd23f',14);cx.fillRect(-14,-14,28,28);cx.shadowBlur=0;for(const [x,y] of[[-14,-14],[1,-14],[1,1],[-14,1]]){cx.fillStyle=x<0&&y>0?'#ff9a82':'#eafff6';cx.fillRect(x,y,13,13)}}
    cx.restore()}
  /* the needle */
  glow('#ffd23f',26);cx.fillRect(mid-2,34,4,bot-66);cx.beginPath();cx.arc(mid,32,10,0,7);cx.fill();cx.shadowBlur=0}

/* ---------- putting it together ---------- */
const num=$('num'),pic=$('pic');let key='',t0=0,run=0,shown='';
/* The story under the ruler gets longer and shorter with the answer. Once the ruler has been moved, the longest wording of every story
   lies unseen behind the one being told, so the browser keeps room for the tallest and nothing below it hops. */
const told=$('sh').parentNode,hold=document.createElement('div');hold.className='hold';told.replaceWith(hold);hold.append(told);
for(const v of [-5,0,1,1.000000556937931,2,4,313354.0004551947]){const now=t;t=v;const S=SCENE[which()],g=document.createElement('div');g.className='room';g.setAttribute('aria-hidden','true');
  for(const [tag,words,c] of [['h2',S.h(),''],['p',S.p(),''],['p',S.c,'cost']]){const e=document.createElement(tag);e.textContent=words;e.className=c;g.append(e)}hold.append(g);t=now}
function render(){const s=full(t);if(s!==shown){shown=s;$('ms').textContent=''}num.textContent=s;num.className=s.length>9?'xl':s.length>5?'l':'';num.style.fontSize=s.length>9?'min('+(180/(s.length+4)).toFixed(2)+'vw,.8em)':'';num.setAttribute('aria-valuenow',t);num.setAttribute('aria-valuetext',s);
  if(hint&&!started){draw();return}   /* the opening nudge moves the ruler and its number, and the story waits */
  hold.classList.toggle('on',started||t!==2);
  const k=which(),S=SCENE[k];$('sh').textContent=S.h();$('sp').textContent=S.p();$('sc').textContent=S.c;
  if(k!==key){key=k;t0=performance.now();if(!still&&!glide&&started)$('yes').animate([{transform:'scale(1)'},{transform:'scale(1.09)'},{transform:'scale(1)'}],{duration:340,easing:'ease-out'})}
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===t));
  $('lead').textContent=lead();let open=0;ROADS.forEach((r,i)=>{const o=r.say(),el=$('road'+i);el.classList.toggle('shut',!o.open);if(o.open)open++;el.querySelector('svg').innerHTML=r.glyph();el.querySelector('.say').innerHTML=o.p;el.querySelector('.cost').textContent=o.c;el.querySelector('.cost').hidden=!o.c});
  $('count').textContent=open+' of the '+ROADS.length+' roads below reach '+s+'.';
  draw();paint();keep()}
function paint(now=performance.now()){const S=SCENE[key];cancelAnimationFrame(run);let p=1,more=false;
  if(still)p=S.loop?.3:1;else if(S.once){p=Math.min(1,(now-t0)/S.once);more=p<1;p=p<.5?2*p*p:1-(2-2*p)**2/2}else if(S.loop){p=((now-t0)%S.loop)/S.loop;more=seen}
  pic.innerHTML=S.d(p);if(more)run=requestAnimationFrame(paint)}
let seen=true;new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen&&key)paint()}).observe(pic);

/* ---------- the address, your own number and the copy button ---------- */
const LINK=/^#(-?\d+(?:\.\d+)?(?:e[+-]?\d{1,3})?)$/,page=()=>location.href.split('#')[0]+'#'+(t||0);let kt=0;
/* the address follows the ruler once it comes to rest, so the address is always a link to this answer */
function keep(){clearTimeout(kt);if(started)kt=setTimeout(()=>{if(!glide&&(location.hash||t!==2))try{history.replaceState(null,'','#'+(t||0))}catch{}},300)}
function read(s){const n='(?:\\d+\\.?\\d*|\\.\\d+)';let m;
  s=s.replace(/\s+/g,' ').replace(/[−–]/g,'-').replace(/½/g,' 1/2').replace(/¼/g,' 1/4').replace(/¾/g,' 3/4').replace(/\s*\/\s*/g,'/').trim().replace(/^\+\s*/,'').replace(/^-\s+/,'-');
  if(/^-?\d{1,3}([, ])\d{3}(\1\d{3})*(\.\d+)?$/.test(s))s=s.replace(/[, ]/g,'');   /* 1,000,000 but never 1,5 */
  if(m=s.match(/^(-?)(\d+) +(\d+)\/(\d+)$/))return +m[4]?(m[1]?-1:1)*(+m[2]+m[3]/m[4]):NaN;   /* 1 1/2 is one and a half */
  if(m=s.match(RegExp('^(-?'+n+')/('+n+')$')))return +m[2]?m[1]/m[2]:NaN;
  return RegExp('^-?'+n+'(?:e[+-]?\\d{1,3})?$','i').test(s)?+s:NaN}
const tell=s=>{$('ms').textContent=s};
const halt=()=>{if(glide){const a=aim;stop();a===null?settle():setT(a)}started=true};   /* the ruler goes straight to where it was running to */
$('own').addEventListener('submit',e=>{e.preventDefault();const v=read($('ty').value);
  if(Number.isNaN(v)){halt();tell('Type a number, such as 42, −5 or 1/2.');return}
  if(Math.abs(v)>1e300){halt();tell('That one is true too, but this page can only draw up to 10³⁰⁰.');return}
  tell('');started=true;$('ty').value='';$('ty').blur();go(v||0)});
$('cp').addEventListener('click',async()=>{halt();keep();
  const s='1 + 1 = '+full(t)+'? '+SCENE[key].h()+' '+page();let ok=false;
  try{await navigator.clipboard.writeText(s);ok=true}catch{const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;top:0;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch{}a.remove();$('cp').focus()}
  tell(ok?'Copied. Paste it anywhere.':s)});

/* ---------- moving it ---------- */
let glide=0,started=false,hint=false,aim=null;   /* aim is the answer the ruler is running to by itself */
const stop=()=>{cancelAnimationFrame(glide);glide=0;aim=null};
const settle=()=>{glide=0;u=Math.asinh(t-2);render()};
function go(target,ms=750){stop();if(still){setT(target);return}aim=target;const a=u,b=Math.asinh(target-2),s=performance.now(),step=n=>{const p=Math.min(1,(n-s)/ms),e=1-(1-p)**3;if(p<1){setU(a+(b-a)*e);glide=requestAnimationFrame(step)}else{glide=0;aim=null;setT(target)}};glide=requestAnimationFrame(step)}
/* A finger that moves up or down is scrolling the page. It leaves the answer alone until it moves sideways,
   and when the browser takes the finger for a scroll the ruler goes back to where it was. */
function drag(el,dir){let x0=null,y0=0,on=false,was=2,u0=0,lx=0,lt=0,vel=0;
  el.addEventListener('pointerdown',e=>{was=aim??t;stop();started=true;x0=lx=e.clientX;y0=e.clientY;on=e.pointerType==='mouse';u0=u;lt=e.timeStamp;vel=0;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(x0===null)return;if(!on){if(Math.abs(e.clientX-x0)<=Math.abs(e.clientY-y0))return;on=true}const dt=Math.max(1,e.timeStamp-lt);vel=.7*vel+.3*dir*(e.clientX-lx)/PX/dt;lx=e.clientX;lt=e.timeStamp;setU(u0+dir*(e.clientX-x0)/PX)});
  const end=e=>{if(x0===null)return;x0=null;if(e.timeStamp-lt>80)vel=0;if(still||Math.abs(vel)<.0004){settle();return}
    let last=performance.now();const slide=n=>{const dt=Math.min(40,n-last);last=n;setU(u+vel*dt);vel*=Math.exp(-dt/260);if(Math.abs(vel)>.00015)glide=requestAnimationFrame(slide);else settle()};glide=requestAnimationFrame(slide)};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',()=>{if(x0===null)return;x0=null;t===was?settle():go(was)})}
drag(cv,-1);drag(num,1);
num.addEventListener('keydown',e=>{const s=e.shiftKey?.25:.05,d={ArrowRight:s,ArrowUp:s,ArrowLeft:-s,ArrowDown:-s}[e.key];if(e.key==='Home'){stop();started=true;setT(2);e.preventDefault()}if(!d)return;e.preventDefault();stop();started=true;let n=u;const was=t;do{n+=d;setU(n)}while(t===was&&Math.abs(n)<700);u=n});
document.querySelectorAll('[data-t]').forEach(b=>b.addEventListener('click',()=>{started=true;tell('');go(+b.dataset.t)}));
addEventListener('resize',size);document.fonts?.addEventListener('loadingdone',draw);
const h=location.hash.match(LINK);if(h&&Math.abs(+h[1])<=1e300)t=+h[1]||0,u=Math.asinh(t-2);
addEventListener('hashchange',()=>{const m=location.hash.match(LINK);if(m&&Math.abs(+m[1])<=1e300&&+m[1]!==t){started=true;go(+m[1]||0)}});
size();render();
/* one small nudge shows that the ruler moves */
if(!still&&!h)setTimeout(()=>{if(started||cv.getBoundingClientRect().bottom<0)return;aim=2;hint=true;const s=performance.now(),n=q=>{if(started)return;const p=(q-s)/1500;if(p<1){setU(.42*Math.sin(Math.PI*p)**2);glide=requestAnimationFrame(n)}else{glide=0;aim=null;hint=false;setT(2)}};glide=requestAnimationFrame(n)},900);
})();
