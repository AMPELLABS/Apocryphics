/* Shared by every page: the plain language switch, the field filter and the list of conjectures. */
{
const root=document.documentElement,all=(s,f)=>document.querySelectorAll(s).forEach(f),save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
/* plain language is on until a visitor turns it off */
all('[data-plain]',b=>b.addEventListener('click',()=>save('apocryphics-plain',root.classList.toggle('plain')?'1':'0')));
/* a link to a part of a conjecture page opens the version that part is in */
const old=()=>{let e;try{e=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{}const v=e&&e.closest('.technical,.plainly');if(!v)return;const on=v.classList.contains('plainly');if(root.classList.contains('plain')!==on){root.classList.toggle('plain',on);e.scrollIntoView({behavior:'instant'})}};
old();addEventListener('hashchange',old);
/* a page brought back by the back button takes up a choice made since */
let was;const got=()=>{try{return localStorage.getItem('apocryphics-plain')}catch{}};
addEventListener('pagehide',()=>{was=got()});addEventListener('pageshow',e=>{const p=got();if(e.persisted&&p&&p!==was)root.classList.toggle('plain',p!=='0')});

/* the contents of a long page start open where there is room beside the text */
if(innerWidth>=1000)all('.toc',d=>d.open=true);

/* front page: show one field */
all('[data-field]',b=>b.addEventListener('click',()=>{const f=b.dataset.field;all('[data-field]',x=>x.setAttribute('aria-pressed',x===b));all('.pr',p=>p.hidden=!!f&&p.dataset.f!==f)}));

/* the list of all 51 */
const rows=document.getElementById('rows');
if(rows){let st='';const q=document.getElementById('fq'),fs=document.getElementById('fs'),n=document.getElementById('ct'),R=[...rows.children];
  const draw=()=>{const w=q.value.toLowerCase().trim();let c=0;R.forEach(r=>{const ok=(!st||r.dataset.s===st)&&(!fs.value||r.dataset.f===fs.value)&&r.textContent.toLowerCase().includes(w);r.hidden=!ok;c+=ok});n.textContent=c===R.length?`All ${c} conjectures`:`${c} of ${R.length} conjectures`};
  all('[data-st]',b=>b.addEventListener('click',()=>{st=b.dataset.st;all('[data-st]',x=>x.setAttribute('aria-pressed',x===b));draw()}));
  q.addEventListener('input',draw);fs.addEventListener('change',draw);draw()}
}
