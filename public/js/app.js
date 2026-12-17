{
const $=i=>document.getElementById(i);
const ed=$('ed'),pv=$('pv'),list=$('list'),m=$('m'),st=$('status');
const LS='mathpad.v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- macros & snippets ---------- */
const MAC={'\\R':'\\mathbb{R}','\\N':'\\mathbb{N}','\\Z':'\\mathbb{Z}','\\Q':'\\mathbb{Q}','\\C':'\\mathbb{C}','\\E':'\\mathbb{E}','\\P':'\\mathbb{P}',
'\\eps':'\\varepsilon','\\dd':'\\mathrm{d}','\\abs':'\\left|#1\\right|','\\norm':'\\left\\|#1\\right\\|','\\set':'\\left\\{#1\\right\\}','\\ip':'\\left\\langle #1,#2\\right\\rangle'};
const MEX=[['\\R','\\R'],['\\eps','\\eps'],['\\dd x','\\dd x'],['\\abs{x}','\\abs{x}'],['\\norm{v}','\\norm{v}'],['\\set{x}','\\set{x}'],['\\ip{u}{v}','\\ip{u}{v}'],['\\E,\\P','\\E,\\P']];
const C='¦';
const SN=[
['fr','\\frac{¦}{}','\\frac ab'],['sq','\\sqrt{¦}','\\sqrt x'],['sum','\\sum_{¦}^{}','\\sum_{i}^{n}'],['prod','\\prod_{¦}^{}','\\prod_i'],
['int','\\int_{¦}^{} \\,\\mathrm{d}','\\int_a^b'],['lim','\\lim_{¦ \\to }','\\lim_{n\\to\\infty}'],['pd','\\frac{\\partial ¦}{\\partial }','\\frac{\\partial f}{\\partial x}'],
['bb','\\mathbb{¦}','\\mathbb{K}'],['cal','\\mathcal{¦}','\\mathcal{F}'],['bf','\\mathbf{¦}','\\mathbf{v}'],['tt','\\text{¦}','\\text{text}'],
['hat','\\hat{¦}','\\hat x'],['bar','\\overline{¦}','\\overline z'],['vec','\\vec{¦}','\\vec u'],['td','^{¦}','x^{n}'],['sb','_{¦}','x_{i}'],
['pa','\\left( ¦ \\right)','\\left(\\tfrac ab\\right)'],['abs','\\left| ¦ \\right|','\\left|x\\right|'],['nrm','\\left\\| ¦ \\right\\|','\\|v\\|'],['set','\\{ ¦ \\}','\\{x\\}'],
['mat','\\begin{pmatrix} ¦ &  \\\\  &  \\end{pmatrix}','\\begin{smallmatrix}a&b\\\\c&d\\end{smallmatrix}'],
['cases','\\begin{cases} ¦ & \\text{if } \\\\  & \\text{otherwise} \\end{cases}','\\{\\,\\text{cases}'],
['ali','$$\n\\begin{aligned}\n¦ &= \\\\\n&= \n\\end{aligned}\n$$','a&=b\\\\&=c'],['dm','$$\n¦\n$$','\\text{display}'],['im','$¦$','\\text{inline}'],
['RR','\\mathbb{R}','\\mathbb R'],['NN','\\mathbb{N}','\\mathbb N'],['ZZ','\\mathbb{Z}','\\mathbb Z'],['QQ','\\mathbb{Q}','\\mathbb Q'],['CC','\\mathbb{C}','\\mathbb C'],
['inf','\\infty','\\infty'],['->','\\to ','\\to'],['<-','\\gets ','\\gets'],['=>','\\implies ','\\implies'],['<=>','\\iff ','\\iff'],['!=','\\neq ','\\neq'],['<=','\\leq ','\\leq'],['>=','\\geq ','\\geq'],
['~=','\\approx ','\\approx'],['xx','\\times ','\\times'],['..','\\dots ','\\dots'],['AA','\\forall ','\\forall'],['EE','\\exists ','\\exists'],['ss','\\subseteq ','\\subseteq'],
['lab','\\label{¦}','\\text{label}'],['eqr','\\eqref{¦}','(1)'],['rf','\\ref{¦}','1'],
['eq','\\begin{equation}\\label{eq:¦}\n\n\\end{equation}','x=y\\quad(1)'],
['thm','\\begin{theorem}\\label{thm:¦}\n\n\\end{theorem}','\\textbf{Theorem}'],['lem','\\begin{lemma}\\label{lem:¦}\n\n\\end{lemma}','\\textbf{Lemma}'],
['defn','\\begin{definition}\\label{def:¦}\n\n\\end{definition}','\\textbf{Definition}'],['prf','\\begin{proof}\n¦\n\\end{proof}','\\textit{Proof.}\\ \\square'],
['cup','\\cup ','\\cup'],['cap','\\cap ','\\cap'],['nab','\\nabla ','\\nabla'],['ell','\\ell','\\ell']];
const GR={a:'alpha',b:'beta',g:'gamma',d:'delta',e:'epsilon',z:'zeta',h:'eta',t:'theta',i:'iota',k:'kappa',l:'lambda',m:'mu',n:'nu',x:'xi',p:'pi',r:'rho',s:'sigma',u:'upsilon',f:'phi',c:'chi',y:'psi',w:'omega',
G:'Gamma',D:'Delta',T:'Theta',L:'Lambda',X:'Xi',P:'Pi',S:'Sigma',F:'Phi',Y:'Psi',W:'Omega'};
const SM=Object.fromEntries(SN.map(s=>[s[0],s[1]]));
for(const k in GR)SM['@'+k]='\\'+GR[k]+' ';

/* ---------- rendering ---------- */
const cache=new Map();
function tex(src,display,macros,useCache){
 const key=(display?'D':'I')+src;
 if(useCache&&cache.has(key))return cache.get(key);
 const h=katex.renderToString(src,{displayMode:display,throwOnError:false,macros,globalGroup:true,trust:false,strict:'ignore'});
 if(useCache){if(cache.size>3000)cache.clear();cache.set(key,h)}
 return h;
}
const MRE=/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|(\\begin\{(equation|align|gather|multline|alignat)\*?\}[\s\S]*?\\end\{\4\*?\})|\\\(([\s\S]+?)\\\)|\$(?=\S)((?:\\\$|[^$\n])*?[^\s\\])\$/g;
const THM={theorem:'Theorem',lemma:'Lemma',proposition:'Proposition',corollary:'Corollary',conjecture:'Conjecture',definition:'Definition',remark:'Remark',example:'Example',claim:'Claim',proof:'Proof'};
const UPRIGHT=/^(definition|remark|example)$/;
const ENVS=Object.keys(THM).join('|');
const LRE=/\\label\{([^}]*)\}/g;
let LABELS=[];
/* split a LaTeX body into rows on top-level \\ */
function rows(t){
 const out=[];let d=0,e=0,last=0;
 for(let i=0;i<t.length;i++){
  const c=t[i];
  if(c==='\\'){
   if(t[i+1]==='\\'&&d===0&&e===0){out.push(t.slice(last,i));i++;last=i+1;continue}
   if(t.startsWith('begin{',i+1))e++;else if(t.startsWith('end{',i+1))e--;
   i++;continue;
  }
  if(c==='{')d++;else if(c==='}')d--;
 }
 out.push(t.slice(last));return out;
}
/* number one display block; returns new tex and registers labels */
function numberEq(t,reg,next){
 const em=t.match(/^\\begin\{(equation|align|gather|multline|alignat)(\*?)\}(\{\d+\})?([\s\S]*)\\end\{\1\*?\}$/);
 const strip=r=>r.replace(LRE,'').replace(/\\(nonumber|notag)\b/g,'');
 const one=(body,auto)=>{
  const labs=[...body.matchAll(LRE)].map(x=>x[1]);const tg=body.match(/\\tag\*?\{([^}]*)\}/);
  if(tg){labs.forEach(k=>reg(k,tg[1]));return strip(body)}
  if(!labs.length&&(!auto||/\\(nonumber|notag)\b/.test(body)))return strip(body);
  const n=next();labs.forEach(k=>reg(k,n));return strip(body)+' \\tag{'+n+'}';
 };
 if(!em)return one(t,false);
 let [,env,star,arg='',body]=em;const auto=!star;
 if(env==='equation')return '\\begin{equation*}'+one(body,auto)+'\\end{equation*}';
 if(env==='multline')env='gather';
 const rs=rows(body).map((r,i,a)=>(!r.trim()&&i===a.length-1)?r:one(r,auto));
 return '\\begin{'+env+'*}'+arg+rs.join('\\\\')+'\\end{'+env+'*}';
}
function render(){
 const src=ed.value;
 if(typeof katex==='undefined'||typeof marked==='undefined'){pv.textContent=src;return}
 const useCache=!/\\(newcommand|renewcommand|def|gdef|let)\b/.test(src);
 const macros={...MAC};const math=[];const code=[];
 const lab={},dups=new Set();const reg=(k,n,kind='eq',id)=>{if(lab[k])dups.add(k);lab[k]={n:String(n),kind,id}};
 let s=src.replace(/```[\s\S]*?(?:```|$)|`[^`\n]+`/g,x=>'QCODE'+(code.push(x)-1)+'Z');
 s=s.replace(MRE,(x,a,b,env,_n,c,d)=>{
  const disp=a!=null||b!=null||env!=null;const t=a??b??env??c??d;
  math.push([t,disp]);return (disp?'QDMATH':'QIMATH')+(math.length-1)+'Z';
 });
 /* equations: number in document order */
 let eqn=0;
 math.forEach((m,i)=>{
  if(m[1])m[0]=numberEq(m[0],(k,n)=>reg(k,n,'eq','mp-eq-'+i),()=>++eqn);
  else m[0]=m[0].replace(LRE,'');
 });
 /* headings, theorem-like environments, text labels */
 const heads=[],thms=[],stack=[];let sec=[0,0,0],thn=0,anySec=false,ctx=null;
 const ER=new RegExp('\\\\begin\\{('+ENVS+')\\}(?:\\[([^\\]]*)\\])?|\\\\end\\{('+ENVS+')\\}|\\\\label\\{([^}]*)\\}|^(#{2,4})[ \\t]+(.*)$','gm');
 s=s.replace(ER,(x,b,opt,e,lk,hh,ht)=>{
  if(b){const n=b==='proof'?'':String(++thn);const id='mp-th-'+thms.length;thms.push({env:b,n,opt,id});stack.push(thms.length-1);ctx={kind:'thm',n,id,word:THM[b]};return '\n\nQTHB'+(thms.length-1)+'Z\n\n'}
  if(e){const i=stack.pop();ctx=null;return '\n\nQTHE'+(i??0)+'Z\n\n'}
  if(lk!=null){if(ctx)reg(lk,ctx.n,ctx.kind,ctx.id,ctx.word);lab[lk]&&(lab[lk].word=ctx?.word);return ''}
  const lv=hh.length-2;sec[lv]++;for(let j=lv+1;j<3;j++)sec[j]=0;
  const n=sec.slice(0,lv+1).join('.');const id='mp-sec-'+heads.length;
  const lm=[...ht.matchAll(LRE)];if(lm.length)anySec=true;
  lm.forEach(m2=>{reg(m2[1],n,'sec',id);lab[m2[1]].word='Section'});
  heads.push({n,id});ctx={kind:'sec',n,id,word:'Section'};
  return hh+' QSEC'+(heads.length-1)+'Z '+ht.replace(LRE,'').trim();
 });
 for(const k in lab)if(lab[k].kind==='eq')lab[k].word='Equation';
 /* references in text */
 const refs=[];
 s=s.replace(/\\(eq|auto|c|C)?ref\{([^}]*)\}/g,(x,t,k)=>'QREF'+(refs.push([t||'',k.trim()])-1)+'Z');
 s=s.replace(/QCODE(\d+)Z/g,(x,i)=>code[i]);
 /* references inside math */
 const mref=(t,k)=>{const L=lab[k.trim()];const n=L?L.n:'??';return t==='eq'?'\\text{('+n+')}':(t?'\\text{'+(L?L.word+' ':'')+(L&&L.kind==='eq'?'('+n+')':n)+'}':'\\text{'+n+'}')};
 let h=marked.parse(s,{gfm:true,breaks:true});
 const out=math.map(([t,d],i)=>{const r=tex(t.replace(/\\(eq|auto|c|C)?ref\{([^}]*)\}/g,(x,a,k)=>mref(a||'',k)),d,macros,useCache);return d?'<div class="eqw" id="mp-eq-'+i+'">'+r+'</div>':r});
 const head=th=>{const w=THM[th.env];return `<span class="th">${w}${th.n?' '+th.n:''}${th.opt?' ('+esc(th.opt)+')':''}.</span> `};
 h=h.replace(/<p>QTHB(\d+)Z<\/p>\s*<p>/g,(x,i)=>`<div class="thm ${UPRIGHT.test(thms[i].env)?'up':''} ${thms[i].env==='proof'?'prf':''}" id="${thms[i].id}"><p>${head(thms[i])}`)
  .replace(/<p>QTHB(\d+)Z<\/p>/g,(x,i)=>`<div class="thm ${UPRIGHT.test(thms[i].env)?'up':''} ${thms[i].env==='proof'?'prf':''}" id="${thms[i].id}"><p>${head(thms[i])}</p>`)
  .replace(/<p>QTHE(\d+)Z<\/p>/g,(x,i)=>(thms[i]?.env==='proof'?'<div class="qed">∎</div>':'')+'</div>')
  .replace(/QSEC(\d+)Z\s?/g,(x,i)=>`<span class="secn" id="${heads[i].id}">${anySec?heads[i].n+' ':''}</span>`)
  .replace(/QREF(\d+)Z/g,(x,i)=>{const [t,k]=refs[i];const L=lab[k];
   if(!L)return `<span class="ref bad" title="Undefined label: ${esc(k)}">??</span>`;
   const num=t==='eq'||(t&&L.kind==='eq')?'('+L.n+')':L.n;
   return `<a class="ref" href="#${L.id}" data-id="${L.id}">${t&&t!=='eq'?esc(L.word||'')+' ':''}${esc(num)}</a>`})
  .replace(/<br>\s*(QDMATH\d+Z)/g,'$1').replace(/(QDMATH\d+Z)\s*<br>/g,'$1')
  .replace(/<p>QDMATH(\d+)Z<\/p>/g,(x,i)=>out[i]).replace(/Q[DI]MATH(\d+)Z/g,(x,i)=>out[i]);
 pv.innerHTML=h;
 LABELS=Object.keys(lab).map(k=>({k,d:(lab[k].word||'')+' '+lab[k].n}));
 $('warn').textContent=dups.size?'Duplicate label: '+[...dups].join(', '):'';
}
let raf=0;const schedule=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;render()})};

/* ---------- store ---------- */
let notes={},dels=[],active=null,col=null,uid=null,db=null,synced=false;
function loadLocal(){try{const o=JSON.parse(localStorage.getItem(LS)||'{}');notes=o.notes||{};dels=o.dels||[];active=o.active||null}catch{notes={}}}
let lsT=0;function saveLocal(){clearTimeout(lsT);lsT=setTimeout(()=>{try{localStorage.setItem(LS,JSON.stringify({notes,dels,active}))}catch{}},200)}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const SAMPLE=`# Welcome to Mathpad

*Sample draft: edit it or delete it.*

Inline math like $e^{i\\pi}+1=0$, display math between double dollars:

$$
\\int_{-\\infty}^{\\infty} e^{-x^2}\\,\\dd x = \\sqrt{\\pi}
$$

## Try the snippets
Type \`fr\` then Tab, \`@a\` then Tab, \`sum\` then Tab.

$$
\\begin{aligned}
\\norm{x+y}^2 &= \\norm{x}^2 + 2\\ip{x}{y} + \\norm{y}^2 \\\\
&\\leq \\left(\\norm{x}+\\norm{y}\\right)^2
\\end{aligned}
$$

- Let $f:\\R\\to\\R$ with $f(x)=\\begin{cases} x^2 & x\\ge 0 \\\\ -x & x<0\\end{cases}$
- Then $\\lim_{x\\to 0} f(x) = 0$.

## Labels and references \\label{sec:refs}

\\begin{theorem}[Cauchy–Schwarz]\\label{thm:cs}
For all $x,y$ in an inner product space, $\\abs{\\ip{x}{y}} \\le \\norm{x}\\,\\norm{y}$.
\\end{theorem}

\\begin{proof}
Expand $\\norm{x-ty}^2 \\ge 0$:
\\begin{align}
0 &\\le \\norm{x}^2 - 2t\\ip{x}{y} + t^2\\norm{y}^2 \\label{eq:quad} \\\\
&= \\norm{y}^2\\left(t-\\tfrac{\\ip{x}{y}}{\\norm{y}^2}\\right)^2 + \\norm{x}^2 - \\frac{\\ip{x}{y}^2}{\\norm{y}^2} \\nonumber
\\end{align}
and take the minimising $t$ in \\eqref{eq:quad}.
\\end{proof}

\\autoref{thm:cs} (see \\autoref{sec:refs}) is what gives the triangle inequality above. Hover or click a reference.
`;
function titleOf(t){const l=(t||'').split('\n').find(x=>x.trim())||'Untitled';return l.replace(/^#+\s*|\$+|\\\(|\\\)/g,'').trim().slice(0,80)||'Untitled'}
function when(ts){const d=new Date(ts),n=new Date();if(d.toDateString()===n.toDateString())return d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});return d.toLocaleDateString([],{day:'numeric',month:'short',year:d.getFullYear()===n.getFullYear()?undefined:'numeric'})}
function drawList(){
 const q=$('q').value.trim().toLowerCase();
 const ids=Object.keys(notes).filter(i=>!q||notes[i].text.toLowerCase().includes(q)).sort((a,b)=>notes[b].updated-notes[a].updated);
 list.innerHTML=ids.length?ids.map(i=>`<li data-id="${esc(i)}" class="${i===active?'on':''}"><div class="t">${esc(titleOf(notes[i].text))}</div><div class="d">${esc(when(notes[i].updated))}${notes[i].sample?' · sample':''}</div></li>`).join(''):`<li class="empty">${q?'No match':'No drafts yet'}</li>`;
}
function open(id){
 if(!notes[id])return;active=id;ed.value=notes[id].text;ed.scrollTop=0;pv.scrollTop=0;
 render();drawList();saveLocal();armDel(false);
 if(innerWidth<=760)m.classList.remove('drawer');
}
function newNote(text=''){const id=nid();notes[id]={text,updated:Date.now(),dirty:true};open(id);setView('ed');ed.focus();queue(id)}
function setStatus(t,ok){st.textContent=t;st.className=ok?'ok':'warn'}

const wTimers={},writing={};
function queue(id){clearTimeout(wTimers[id]);wTimers[id]=setTimeout(()=>flush(id),700)}
async function flush(id){
 if(!col||!notes[id]||notes[id].sample)return;
 if(writing[id]){writing[id]=2;return}
 writing[id]=1;setStatus('Saving…',true);
 const n=notes[id],snap={text:n.text,updated:n.updated};
 try{await db.doc('data/users/'+uid+'/'+id).set(snap);if(notes[id]&&notes[id].updated===snap.updated){notes[id].dirty=false;saveLocal()}setStatus('Saved to your account',true)}
 catch(e){setStatus('Not saved to account: kept in this browser',false)}
 const again=writing[id]===2;writing[id]=0;if(again)flush(id);
}
async function pushDels(){
 if(!col)return;for(const id of [...dels]){try{await db.doc('data/users/'+uid+'/'+id).delete();dels=dels.filter(x=>x!==id);saveLocal()}catch{}}
}
function del(id){
 const wasSample=notes[id]?.sample;delete notes[id];if(!wasSample){dels.push(id);pushDels()}
 const rest=Object.keys(notes).sort((a,b)=>notes[b].updated-notes[a].updated);
 if(rest.length)open(rest[0]);else{active=null;ed.value='';render();drawList();saveLocal()}
}

ed.addEventListener('input',()=>{
 if(!active){const id=nid();notes[id]={text:'',updated:Date.now()};active=id}
 const n=notes[active];n.text=ed.value;n.updated=Date.now();n.dirty=true;delete n.sample;
 schedule();saveLocal();queue(active);drawListSoon();
});
let dlT=0;const drawListSoon=()=>{clearTimeout(dlT);dlT=setTimeout(drawList,400)};

/* ---------- editor keys ---------- */
const ins=(t,a,b)=>{ed.setSelectionRange(a,b);if(!document.execCommand('insertText',false,t)){ed.setRangeText(t,a,b,'end');ed.dispatchEvent(new Event('input'))}};
function expand(){
 const p=ed.selectionStart;if(p!==ed.selectionEnd)return false;
 const before=ed.value.slice(Math.max(0,p-12),p);const mt=before.match(/(@[A-Za-z]|[A-Za-z]+|[-=<>!~.]+)$/);
 if(!mt)return false;const k=mt[1];const exp=SM[k];if(!exp)return false;
 const start=p-k.length;if(ed.value[start-1]==='\\')return false;
 const ci=exp.indexOf(C);const txt=exp.replace(C,'');
 ins(txt,start,p);const cur=start+(ci<0?txt.length:ci);ed.setSelectionRange(cur,cur);return true;
}
function jump(){
 const v=ed.value,p=ed.selectionEnd;const end=v.indexOf('\n\n',p);const zone=v.slice(p,end<0?v.length:end);
 const e=zone.indexOf('{}');if(e>=0){const q=p+e+1;ed.setSelectionRange(q,q);return true}
 const lineEnd=v.indexOf('\n',p);const line=v.slice(p,lineEnd<0?v.length:lineEnd);
 const j=line.search(/[})\]$]/);if(j>=0){let q=p+j+1;if(v[q]==='{')q++;ed.setSelectionRange(q,q);return true}
 return false;
}
ed.addEventListener('keydown',e=>{
 if(e.key==='Tab'&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();if(!expand()&&!jump())ins('  ',ed.selectionStart,ed.selectionEnd);return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='m'){
  e.preventDefault();const a=ed.selectionStart,b=ed.selectionEnd,sel=ed.value.slice(a,b);
  if(e.shiftKey){ins('$$\n'+sel+'\n$$',a,b);const q=a+3+sel.length;ed.setSelectionRange(q,q)}
  else{ins('$'+sel+'$',a,b);const q=a+1+sel.length;ed.setSelectionRange(q,q)}return}
 if(e.key==='$'&&ed.selectionStart!==ed.selectionEnd){e.preventDefault();const a=ed.selectionStart,b=ed.selectionEnd;ins('$'+ed.value.slice(a,b)+'$',a,b);return}
 if(e.key==='Enter'&&!e.shiftKey&&!e.ctrlKey){
  const p=ed.selectionStart,ls=ed.value.lastIndexOf('\n',p-1)+1,line=ed.value.slice(ls,p);
  const mm=line.match(/^(\s*)([-*+] |(\d+)\. )/);
  if(mm){e.preventDefault();if(line.trim()===mm[2].trim()){ins('',ls,p);return}
   const bullet=mm[3]?(+mm[3]+1)+'. ':mm[2];ins('\n'+mm[1]+bullet,p,ed.selectionEnd)}
 }
});
/* ---------- references: jump, hover preview ---------- */
const pop=$('pop');
pv.addEventListener('click',e=>{const a=e.target.closest('a.ref');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.id);if(!t)return;
 t.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash');pop.hidden=true});
pv.addEventListener('mouseover',e=>{const a=e.target.closest('a.ref');if(!a)return;let t=document.getElementById(a.dataset.id);if(!t)return;
 if(t.classList.contains('secn'))t=t.parentElement;
 pop.replaceChildren(t.cloneNode(true));pop.firstChild.removeAttribute('id');pop.hidden=false;
 const r=a.getBoundingClientRect(),ph=pop.offsetHeight,pw=pop.offsetWidth;
 pop.style.left=Math.max(8,Math.min(r.left,innerWidth-pw-8))+'px';pop.style.top=(r.bottom+8+ph>innerHeight?r.top-ph-8:r.bottom+8)+'px'});
pv.addEventListener('mouseout',e=>{if(e.target.closest('a.ref'))pop.hidden=true});
pv.addEventListener('scroll',()=>{pop.hidden=true});

/* ---------- \ref{ autocomplete ---------- */
const ac=$('ac');let acItems=[],acI=0,acFrom=0;
function acUpdate(){
 const p=ed.selectionStart;if(p!==ed.selectionEnd){acHide();return}
 const mt=ed.value.slice(Math.max(0,p-80),p).match(/\\(?:eq|auto|c|C)?ref\{([^}\s]*)$/);
 if(!mt){acHide();return}
 render();const q=mt[1].toLowerCase();acFrom=p-mt[1].length;
 acItems=LABELS.filter(l=>l.k.toLowerCase().includes(q)).slice(0,30);
 if(!acItems.length){acHide();return}
 acI=Math.min(acI,acItems.length-1);
 ac.innerHTML=acItems.map((l,i)=>`<li role="option" data-i="${i}" class="${i===acI?'on':''}">${esc(l.k)}<span>${esc(l.d)}</span></li>`).join('');ac.hidden=false;
}
function acHide(){ac.hidden=true;acItems=[];acI=0}
function acPick(i){const l=acItems[i];if(!l)return;const p=ed.selectionStart;const close=ed.value[p]==='}'?'':'}';ins(l.k+close,acFrom,p);const q=acFrom+l.k.length+1;ed.setSelectionRange(q,q);acHide()}
ac.addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();acPick(+li.dataset.i)}});
$('edp').addEventListener('keydown',e=>{
 if(ac.hidden||e.target!==ed)return;
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopImmediatePropagation();acI=(acI+(e.key==='ArrowDown'?1:-1)+acItems.length)%acItems.length;acUpdate()}
 else if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();e.stopImmediatePropagation();acPick(acI)}
 else if(e.key==='Escape'){e.stopImmediatePropagation();acHide()}
},true);
ed.addEventListener('input',acUpdate);
ed.addEventListener('click',acUpdate);
ed.addEventListener('blur',()=>setTimeout(acHide,150));

ed.addEventListener('scroll',()=>{const r=ed.scrollTop/Math.max(1,ed.scrollHeight-ed.clientHeight);pv.scrollTop=r*(pv.scrollHeight-pv.clientHeight)});

/* ---------- UI ---------- */
list.addEventListener('click',e=>{const li=e.target.closest('li[data-id]');if(li)open(li.dataset.id)});
$('q').addEventListener('input',drawList);
$('nw').onclick=()=>newNote();
$('side').onclick=()=>{if(innerWidth<=760)m.classList.toggle('drawer');else m.classList.toggle('noside')};
let armT=0;function armDel(on){const b=$('dl');b.classList.toggle('arm',on);b.textContent=on?'Delete?':'Delete';clearTimeout(armT);if(on)armT=setTimeout(()=>armDel(false),3000)}
$('dl').onclick=()=>{if(!active)return;if($('dl').classList.contains('arm')){armDel(false);del(active)}else armDel(true)};
async function copy(btn,t){try{await navigator.clipboard.writeText(t);const o=btn.textContent;btn.textContent='Copied';setTimeout(()=>btn.textContent=o,1200)}catch{btn.textContent='Copy blocked'}}
$('cp').onclick=()=>copy($('cp'),ed.value);
$('cph').onclick=()=>copy($('cph'),pv.innerHTML);
function setView(v){m.dataset.view=v;$('tEd').classList.toggle('pri',v==='ed');$('tPv').classList.toggle('pri',v==='pv');if(v==='pv')render()}
$('tEd').onclick=()=>setView('ed');$('tPv').onclick=()=>setView('pv');
const help=$('help');$('hb').onclick=()=>{help.hidden=!help.hidden};$('hx').onclick=()=>{help.hidden=true};
addEventListener('keydown',e=>{
 if(e.altKey&&e.key.toLowerCase()==='n'){e.preventDefault();newNote()}
 if(e.altKey&&e.key.toLowerCase()==='b'){e.preventDefault();$('side').click()}
 if(e.key==='Escape'){help.hidden=true;m.classList.remove('drawer')}
});
function drawHelp(){
 if(typeof katex==='undefined')return;
 const k=t=>{try{return katex.renderToString(t,{throwOnError:false,macros:{...MAC}})}catch{return ''}};
 $('sg').innerHTML=SN.map(s=>`<div><span class="kbd">${esc(s[0])}</span>${k(s[2])}</div>`).join('');
 $('gg').innerHTML=Object.keys(GR).map(c=>`<div><span class="kbd">@${c}</span>${k('\\'+GR[c])}</div>`).join('');
 $('mg').innerHTML=MEX.map(x=>`<div><span class="kbd">${esc(x[0])}</span>${k(x[1])}</div>`).join('');
}

/* ---------- export / import ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
$('ex').onclick=()=>{
 const data=JSON.stringify({app:'mathpad',version:1,exported:Date.now(),notes:Object.fromEntries(Object.entries(notes).filter(([,n])=>!n.sample).map(([id,n])=>[id,{text:n.text,updated:n.updated}]))},null,1);
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='mathpad-drafts-'+today()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 catch{copy($('ex'),data)}
};
$('im').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  const o=JSON.parse(await f.text());const inc=o&&o.notes;if(!inc||typeof inc!=='object')throw 0;
  let n=0;
  for(const [id,r] of Object.entries(inc)){
   if(typeof r?.text!=='string')continue;const l=notes[id];
   if(!l||l.sample||(r.updated||0)>(l.updated||0)){notes[id]={text:r.text,updated:r.updated||Date.now(),dirty:true};dels=dels.filter(x=>x!==id);queue(id);n++}
  }
  for(const id of Object.keys(notes))if(notes[id].sample&&n)delete notes[id];
  saveLocal();drawList();if(!notes[active])open(Object.keys(notes)[0]);else open(active);
  setStatus('Imported '+n+' draft'+(n===1?'':'s'),true);
 }catch{setStatus('Import failed: not a Mathpad export',false)}
};

/* ---------- boot ---------- */
function boot(hot){
 loadLocal();
 if(hot&&hot.active&&notes[hot.active]&&typeof hot.text==='string'&&hot.text!==notes[hot.active].text){notes[hot.active].text=hot.text;notes[hot.active].updated=Date.now();notes[hot.active].dirty=true;active=hot.active}
 if(!Object.keys(notes).length){const id=nid();notes[id]={text:SAMPLE,updated:Date.now(),sample:true};active=id}
 if(!notes[active])active=Object.keys(notes).sort((a,b)=>notes[b].updated-notes[a].updated)[0];
 open(active);setView('ed');drawHelp();setStatus('Saved in this browser',false);
 window.claude?.hot?.snapshot?.(()=>({active,text:ed.value}));
 connect();
}
async function connect(){
 if(!window.claude?.use){let ok=false;try{localStorage.setItem(LS+'.t','1');localStorage.removeItem(LS+'.t');ok=true}catch{}
  setStatus(ok?'Saved in this browser':'Not saved: browser storage is off',ok);return}
 const to=setTimeout(()=>{if(!synced)setStatus('Account sync unavailable: saved in this browser',false)},10000);
 try{
  db=await claude.use('db');const user=await claude.use('user');
  if(!db||!user){clearTimeout(to);setStatus('Saved in this browser only',false);return}
  uid=await user.id();if(!uid){clearTimeout(to);setStatus('Saved in this browser only',false);return}
  col=db.collection('data/users/'+uid);
  col.onSnapshot(snap=>{
   clearTimeout(to);const seen=new Set();
   for(const d of snap.docs){
    const id=d.id;seen.add(id);if(dels.includes(id))continue;
    const r=d.data()||{};if(typeof r.text!=='string')continue;
    const l=notes[id];
    if(!l||(!l.dirty&&(r.updated||0)>=(l.updated||0))){
     notes[id]={text:r.text,updated:r.updated||Date.now()};
     if(id===active&&ed.value!==r.text&&document.activeElement!==ed){ed.value=r.text;render()}
    }
   }
   if(!snap.metadata?.fromCache){
    for(const id of Object.keys(notes)){
     if(seen.has(id))continue;const l=notes[id];
     if(l.sample){if(seen.size)delete notes[id];continue}
     if(l.dirty)flush(id);else delete notes[id];
    }
    if(!synced){synced=true;pushDels();for(const id of Object.keys(notes))if(notes[id].dirty)flush(id)}
    if(!notes[active]){const r=Object.keys(notes).sort((a,b)=>notes[b].updated-notes[a].updated);if(r.length)open(r[0])}
    setStatus('Saved to your account',true);
   }
   drawList();saveLocal();
  },err=>{clearTimeout(to);setStatus('Account sync failed: saved in this browser',false)});
 }catch(e){clearTimeout(to);setStatus('Saved in this browser only',false)}
}
const h=window.claude?.hot;
if(h?.ready)h.ready(d=>boot(d||{}));else boot(window.claude?.hot?.data??{});
}
