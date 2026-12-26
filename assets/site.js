/* Shared by every page: the plain language switch, the field filter and the list of conjectures. */
{
const root=document.documentElement,all=(s,f)=>document.querySelectorAll(s).forEach(f),save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const plain=on=>{root.classList.toggle('plain',on);save('apocryphics-plain',on?'1':'0');all('[data-plain]',b=>b.setAttribute('aria-pressed',on))};
all('[data-plain]',b=>{b.setAttribute('aria-pressed',root.classList.contains('plain'));b.addEventListener('click',()=>plain(!root.classList.contains('plain')))});
/* old links to a conjecture page end in #plain or #technical */
const old=()=>{if(location.hash==='#plain')plain(true);if(location.hash==='#technical')plain(false)};
old();addEventListener('hashchange',old);

/* the contents of a long page start open where there is room beside the text */
if(innerWidth>=1000)all('.toc',d=>d.open=true);

/* front page: show one field */
all('[data-field]',b=>b.addEventListener('click',()=>{const f=b.dataset.field;all('[data-field]',x=>x.setAttribute('aria-pressed',x===b));all('.pr',p=>p.hidden=!!f&&p.dataset.f!==f)}));

/* the list of all 43 */
const rows=document.getElementById('rows');
if(rows){let st='';const q=document.getElementById('fq'),fs=document.getElementById('fs'),n=document.getElementById('ct'),R=[...rows.children];
  const draw=()=>{const w=q.value.toLowerCase().trim();let c=0;R.forEach(r=>{const ok=(!st||r.dataset.s===st)&&(!fs.value||r.dataset.f===fs.value)&&r.textContent.toLowerCase().includes(w);r.hidden=!ok;c+=ok});n.textContent=c===R.length?`All ${c} conjectures`:`${c} of ${R.length} conjectures`};
  all('[data-st]',b=>b.addEventListener('click',()=>{st=b.dataset.st;all('[data-st]',x=>x.setAttribute('aria-pressed',x===b));draw()}));
  q.addEventListener('input',draw);fs.addEventListener('change',draw);draw()}
}
