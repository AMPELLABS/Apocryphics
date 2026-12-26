/* fills the chosen conjecture's number into the email and the GitHub post */
(()=>{const s=document.getElementById('sc'),m=document.getElementById('sm'),g=document.getElementById('sg'),to=m.href.split('?')[0],post=g.href.split('?')[0];
const set=()=>{const t=encodeURIComponent(s.value?'Conjecture '+s.value+', a proof or a refutation':'To Apocryphics');m.href=to+'?subject='+t;g.href=post+'?title='+t};
const from=()=>{const h=location.hash.match(/^#c(\d{3})$/);if(h){s.value=h[1];if(s.selectedIndex<0)s.value=''}set()};
s.addEventListener('change',set);addEventListener('hashchange',from);from()})();
