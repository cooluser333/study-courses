(function(){
'use strict';
const T=window.TOPICS,TM=Object.fromEntries(T.map(t=>[t.id,t])),CH=window.CHAPTERS,QS=window.QUESTIONS,QM=Object.fromEntries(QS.map(q=>[q.id,q])),FL=window.FLASH,M=window.MATH;
const KEY='passtide.v1',EXAM_SECS=3.5*3600,EXAM_N=100,PASS=75;
const app=document.getElementById('app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
// ---------- state
let S;try{S=JSON.parse(localStorage.getItem(KEY))||{};}catch(e){S={};}
S.qs=S.qs||{};S.fl=S.fl||{};S.exams=S.exams||[];S.ch=S.ch||{};S.math=S.math||{};S.act=S.act||{};S.streak=S.streak||{n:0,last:null};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};
function bump(){const d=today();S.act[d]=(S.act[d]||0)+1;if(S.streak.last!==d){const y=new Date();y.setDate(y.getDate()-1);const yd=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');S.streak.n=S.streak.last===yd?S.streak.n+1:1;S.streak.last=d;}}
function record(q,ok){bump();if(q.gen){const m=S.math[q.gen]||(S.math[q.gen]={a:0,c:0});m.a++;if(ok)m.c++;}else{const r=S.qs[q.id]||(S.qs[q.id]={a:0,c:0});r.a++;if(ok)r.c++;r.ok=ok;r.ts=Date.now();}save();}
function topicStats(id){let a=0,c=0,seen=0,okNow=0;for(const q of QS){if(q.t!==id)continue;const r=S.qs[q.id];if(r){a+=r.a;c+=r.c;seen++;if(r.ok)okNow++;}}
 if(id==='math')for(const k in S.math){a+=S.math[k].a;c+=S.math[k].c;}
 const total=QS.filter(q=>q.t===id).length;return{a,c,seen,total,okNow,acc:a?c/a:null};}
function readiness(){let num=0,den=0,ans=0;for(const t of T){const s=topicStats(t.id);ans+=s.a;const acc=(s.c+1)/(s.a+2);const cover=Math.min(1,s.seen/Math.max(4,Math.min(s.total,t.w*1.5)));num+=t.w*(acc*cover+0.25*(1-cover));den+=t.w;}
 return{score:Math.round(num/den*100),answered:ans};}
function totals(){let a=0,c=0;for(const k in S.qs){a+=S.qs[k].a;c+=S.qs[k].c;}for(const k in S.math){a+=S.math[k].a;c+=S.math[k].c;}return{a,c};}
// ---------- UI helpers
function ring(p,size=132,stroke=12,label,sub){const r=(size-stroke)/2,C=2*Math.PI*r,off=C*(1-(p||0)/100);
 return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}"><defs><linearGradient id="rg${size}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ee6d6"/><stop offset="1" stop-color="#ffd166"/></linearGradient></defs><circle cx="${size/2}" cy="${size/2}" r="${r}" class="ring-bg" stroke-width="${stroke}"/><circle cx="${size/2}" cy="${size/2}" r="${r}" class="ring-fg" stroke="url(#rg${size})" stroke-width="${stroke}" stroke-dasharray="${C}" stroke-dashoffset="${C}" data-off="${off}"/></svg><div class="ring-c"><b>${label}</b>${sub?`<span>${sub}</span>`:''}</div></div>`;}
function animateRings(){requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.ring-fg').forEach(c=>c.style.strokeDashoffset=c.dataset.off)));}
function bar(p,cls=''){return `<div class="bar ${cls}"><i style="--w:${Math.max(0,Math.min(100,p||0))}%"></i></div>`;}
const LOGO=`<svg class="logo" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d2142"/><stop offset="1" stop-color="#050d1a"/></linearGradient><linearGradient id="lg-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient><linearGradient id="lg-sea" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2ee6d6"/><stop offset="1" stop-color="#1b9cfc"/></linearGradient></defs><rect width="64" height="64" rx="15" fill="url(#lg-bg)"/><circle cx="32" cy="29" r="15" fill="url(#lg-sun)"/><path d="M24.5 28.5l5.2 5.2 9.8-10.6" fill="none" stroke="#0b1b33" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 41c4.7-3.6 9.3-3.6 14 0s9.3 3.6 14 0 9.3-3.6 14 0 9.3 3.6 14 0V60H4z" fill="url(#lg-sea)"/><path d="M4 49c4.7-3 9.3-3 14 0s9.3 3 14 0 9.3-3 14 0 9.3 3 14 0" fill="none" stroke="#bff8f3" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round"/></svg>`;
window.PT_LOGO=LOGO;
const NAV=[['home','Home','<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],['learn','Learn','<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7M8 11h7"/>'],['practice','Quiz','<path d="M9 11l3 3 8-8M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>'],['exam','Exam','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M10 2h4"/>'],['cards','Cards','<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'],['math','Math','<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/>'],['stats','Progress','<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>']];
function shell(route,inner){const tab=route.split('/')[0];
 return `<header class="top"><a href="#home" class="brand">${LOGO}<span>Pass<em>Tide</em></span></a><nav class="side">${NAV.map(n=>`<a href="#${n[0]}" class="${tab===n[0]?'on':''}"><svg viewBox="0 0 24 24">${n[2]}</svg><span>${n[1]}</span></a>`).join('')}</nav><a class="top-stat" href="#stats" title="Study streak">🔥 ${S.streak.n||0}</a></header>
 <main class="view" id="view">${inner}</main>
 <nav class="tabs">${NAV.filter(n=>n[0]!=='stats').map(n=>`<a href="#${n[0]}" class="${tab===n[0]?'on':''}"><svg viewBox="0 0 24 24">${n[2]}</svg><span>${n[1]}</span></a>`).join('')}</nav>`;}
const foot=`<footer class="disc"><p><b>Study aid only.</b> PassTide is an independent exam-prep tool. It is not a real estate school, not approved by FREC or DBPR, and not affiliated with any school, Pearson VUE, or the State of Florida. It does <b>not</b> satisfy Florida's 63-hour pre-licensing education requirement. Always confirm rules with Chapter 475, F.S., and Rule Chapter 61J2, F.A.C.</p><p><a href="#about">About &amp; install</a> · Progress stays on this device only.</p></footer>`;
// ---------- views
const V={};
V.home=()=>{const r=readiness(),tt=totals(),last=S.exams[S.exams.length-1],acc=tt.a?Math.round(tt.c/tt.a*100):0;
 const weak=T.map(t=>({t,s:topicStats(t.id)})).filter(x=>x.s.a>=3).sort((a,b)=>a.s.acc-b.s.acc).slice(0,3);
 const nextCh=T.find(t=>!S.ch[t.id]);
 return `<section class="hero"><div class="hero-bg"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div>
 <div class="hero-in"><div class="hero-txt"><p class="eyebrow">Florida Sales Associate Exam</p><h1>Ride the tide to <span class="grad">75+</span>.</h1><p class="lead">Plain-English study cards, ${QS.length}+ practice questions, a timed 100-question mock exam, flashcards, and endless math drills. Free, offline, no account.</p>
 <div class="cta"><a class="btn pri" href="#practice/quick">⚡ Quick 10</a><a class="btn" href="#exam">⏱️ Mock exam</a></div></div>
 <div class="hero-ring">${r.answered?ring(r.score,150,13,r.score+'%','readiness'):ring(0,150,13,'—','answer a few')}</div></div>
 <svg class="waves" viewBox="0 0 1200 120" preserveAspectRatio="none"><path class="w1" d="M0 60 C 150 100 350 0 600 50 S 1050 100 1200 40 V120 H0z"/><path class="w2" d="M0 80 C 200 40 400 120 650 70 S 1000 30 1200 80 V120 H0z"/></svg></section>
 <section class="grid stats4">
  <div class="stat"><b>${tt.a}</b><span>answered</span></div><div class="stat"><b>${tt.a?acc+'%':'—'}</b><span>accuracy</span></div>
  <div class="stat"><b>🔥 ${S.streak.n||0}</b><span>day streak</span></div><div class="stat"><b>${last?last.pct+'%':'—'}</b><span>last mock</span></div></section>
 <section class="grid acts">
  <a class="act a1" href="#learn${nextCh?'/'+nextCh.id:''}"><i>📘</i><b>${nextCh?'Continue studying':'Review chapters'}</b><span>${nextCh?esc(nextCh.name):'All 19 chapters done 🎉'}</span></a>
  <a class="act a2" href="#practice/weak"><i>🎯</i><b>Weak-spot review</b><span>${weak.length?esc(weak.map(w=>w.t.s).join(' · ')):'Misses come back here'}</span></a>
  <a class="act a3" href="#cards"><i>🃏</i><b>Flashcards</b><span>${FL.length} key terms</span></a>
  <a class="act a4" href="#math"><i>🧮</i><b>Math gym</b><span>${Object.keys(M.D).length} drills, new numbers every time</span></a></section>
 <section class="card"><div class="row-h"><h2>Mastery by exam area</h2><a href="#stats" class="link">Details →</a></div><div class="mastery">${T.slice().sort((a,b)=>b.w-a.w).map(t=>{const s=topicStats(t.id);const p=s.acc==null?0:Math.round(s.acc*100);return `<a href="#learn/${t.id}" class="m-row"><span class="m-i">${t.icon}</span><span class="m-n">${esc(t.name)}<small>${t.w}% of exam</small></span>${bar(p,s.acc==null?'empty':p>=75?'good':p>=60?'mid':'low')}<span class="m-p">${s.acc==null?'—':p+'%'}</span></a>`;}).join('')}</div></section>
 <section class="card tip"><h3>📍 Exam format</h3><p>100 multiple-choice questions · 3½ hours · 75 correct to pass · closed book · Pearson VUE. A silent, non-printing calculator is allowed. Source: DBPR Candidate Information Booklet (eff. Jan 2025).</p></section>${foot}`;};
V.learn=(id)=>{if(id&&CH[id])return chapter(id);const done=T.filter(t=>S.ch[t.id]).length;
 return `<section class="page-h"><h1>Learn</h1><p>19 chapters that follow the state exam's 19 content areas. ${done}/19 done.</p>${bar(done/19*100,'good')}</section>
 <section class="grid chs">${T.map(t=>{const s=topicStats(t.id);return `<a class="ch ${S.ch[t.id]?'done':''}" href="#learn/${t.id}" style="--d:${t.n*25}ms"><span class="ch-n">${String(t.n).padStart(2,'0')}</span><span class="ch-i">${t.icon}</span><b>${esc(t.name)}</b><small>${t.w}% of exam · ${s.total} Qs</small>${S.ch[t.id]?'<em>✓</em>':''}</a>`;}).join('')}</section>${foot}`;};
function chapter(id){const t=TM[id],c=CH[id],i=T.indexOf(t),prev=T[i-1],next=T[i+1],nf=FL.filter(f=>f.t===id).length;
 return `<section class="page-h"><a href="#learn" class="back">← All chapters</a><p class="eyebrow">Chapter ${t.n} · ${t.w}% of exam</p><h1>${t.icon} ${esc(t.name)}</h1><p class="lead">${esc(c.sum)}</p></section>
 <section class="card"><h2>Key points</h2><ul class="pts">${c.pts.map((p,k)=>`<li style="--d:${k*40}ms">${esc(p)}</li>`).join('')}</ul></section>
 <section class="card"><h2>Numbers to memorize</h2><div class="nums">${c.nums.map(n=>`<div class="num"><span>${esc(n[0])}</span><b>${esc(n[1])}</b></div>`).join('')}</div></section>
 <section class="card warn"><h2>⚠️ Exam traps</h2><ul class="pts">${c.traps.map(p=>`<li>${esc(p)}</li>`).join('')}</ul><p class="src">Source: ${esc(c.src)}</p></section>
 <section class="cta stack"><a class="btn pri" href="#practice/topic/${id}">Practice this chapter (${QS.filter(q=>q.t===id).length} Qs)</a>${nf?`<a class="btn" href="#cards/${id}">Flashcards (${nf})</a>`:''}${id==='math'?'<a class="btn" href="#math">Open the Math gym</a>':''}<button class="btn ghost" data-act="chdone" data-id="${id}">${S.ch[id]?'✓ Marked done':'Mark chapter done'}</button></section>
 <nav class="pn">${prev?`<a href="#learn/${prev.id}">← ${esc(prev.name)}</a>`:'<span></span>'}${next?`<a href="#learn/${next.id}">${esc(next.name)} →</a>`:''}</nav>${foot}`;}
// ---------- practice / quiz
let Z=null;// current quiz session
V.practice=(mode,arg)=>{
 if(mode==='quick')return startQuiz(pickQs(null,10),'Quick 10');
 if(mode==='topic'&&TM[arg])return startQuiz(pickQs([arg],Math.min(15,QS.filter(q=>q.t===arg).length)),TM[arg].name);
 if(mode==='weak'){const w=weakQs(20);if(!w.length)return `<section class="page-h"><h1>Weak-spot review</h1><p>Nothing to review yet. Answer some questions first, and anything you miss will show up here.</p><div class="cta"><a class="btn pri" href="#practice/quick">Start a Quick 10</a></div></section>${foot}`;return startQuiz(w,'Weak-spot review');}
 if(mode==='run'&&Z)return quizView();
 const sel=new Set(JSON.parse(sessionStorage.getItem('pt.sel')||'[]'));
 return `<section class="page-h"><h1>Practice quiz</h1><p>Instant feedback with an explanation after every question.</p></section>
 <section class="grid acts"><a class="act a1" href="#practice/quick"><i>⚡</i><b>Quick 10</b><span>Random mix</span></a><a class="act a2" href="#practice/weak"><i>🎯</i><b>Weak spots</b><span>${weakQs(99).length} to review</span></a><a class="act a3" href="#exam"><i>⏱️</i><b>Full mock exam</b><span>100 Qs · 3:30:00</span></a></section>
 <section class="card"><div class="row-h"><h2>Build a custom quiz</h2><button class="link" data-act="selall">${sel.size?'Clear':'Select all'}</button></div>
 <div class="chips">${T.map(t=>`<button class="chip ${sel.has(t.id)?'on':''}" data-act="chip" data-id="${t.id}">${t.icon} ${esc(t.name)}</button>`).join('')}</div>
 <div class="seg" role="group">${[10,20,30,50].map(n=>`<button class="${(+sessionStorage.getItem('pt.n')||20)===n?'on':''}" data-act="cnt" data-n="${n}">${n}</button>`).join('')}</div>
 <button class="btn pri wide" data-act="custom">Start quiz</button></section>${foot}`;};
function pickQs(topics,n){let pool=QS.filter(q=>!topics||topics.includes(q.t));
 pool=shuffle(pool).sort((a,b)=>{const ra=S.qs[a.id],rb=S.qs[b.id];const sa=ra?(ra.ok?2:0):1,sb=rb?(rb.ok?2:0):1;return sa-sb;});// unseen & missed first
 let out=shuffle(pool.slice(0,n));if((!topics||topics.includes('math'))&&n>=10){const k=Math.max(1,Math.round(n/10));out=out.slice(0,n-k).concat(Array.from({length:k},()=>M.mcq()));out=shuffle(out);}return out;}
function weakQs(n){const miss=QS.filter(q=>S.qs[q.id]&&!S.qs[q.id].ok);const low=QS.filter(q=>{const r=S.qs[q.id];return r&&r.ok&&r.a>=2&&r.c/r.a<0.67;});return shuffle(miss).concat(shuffle(low)).slice(0,n);}
function prepQ(q){return Object.assign({},q,{opts:shuffle([q.c,...q.w])});}
function startQuiz(list,title){Z={title,list:list.map(prepQ),i:0,ans:[],right:0};location.replace('#practice/run');return '';}
function quizView(){if(Z.i>=Z.list.length)return quizDone();const q=Z.list[Z.i],a=Z.ans[Z.i],t=TM[q.t];
 return `<section class="quiz"><div class="q-top"><a href="#practice" class="back">✕</a><div class="q-prog">${bar(Z.i/Z.list.length*100)}</div><span class="q-c">${Z.i+1}/${Z.list.length}</span></div>
 <div class="q-card in"><p class="q-tag">${t.icon} ${esc(t.name)}</p><h2 class="q-q">${esc(q.q)}</h2>
 <div class="opts">${q.opts.map((o,k)=>{let cls='';if(a!=null){if(o===q.c)cls='right';else if(k===a)cls='wrong';else cls='dim';}return `<button class="opt ${cls}" data-act="ans" data-k="${k}" ${a!=null?'disabled':''}><span class="ltr">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`;}).join('')}</div>
 ${a!=null?`<div class="expl ${q.opts[a]===q.c?'ok':'no'}"><b>${q.opts[a]===q.c?'✅ Correct!':'❌ Not quite. Answer: '+esc(q.c)}</b><p>${q.gen?q.e:esc(q.e)}</p></div><button class="btn pri wide" data-act="next">${Z.i+1<Z.list.length?'Next question →':'See results'}</button>`:''}</div></section>`;}
function quizDone(){const p=Math.round(Z.right/Z.list.length*100);if(p>=75)setTimeout(confetti,200);
 return `<section class="result"><div class="res-ring">${ring(p,170,14,p+'%',Z.right+' / '+Z.list.length)}</div><h1>${p>=90?'Elite. 🔥':p>=75?'Passing pace! 🌊':p>=60?'Getting there.':'Keep grinding.'}</h1><p class="lead">${esc(Z.title)}: ${p>=75?'that\'s at or above the 75% needed to pass.':'The state exam needs 75%. Review the misses below.'}</p>
 <div class="cta"><a class="btn pri" href="#practice/weak">Review weak spots</a><a class="btn" href="#practice/quick">Another Quick 10</a></div>
 <div class="card"><h2>Review</h2>${Z.list.map((q,i)=>{const ok=q.opts[Z.ans[i]]===q.c;return `<details class="rv ${ok?'ok':'no'}"><summary>${ok?'✅':'❌'} ${esc(q.q)}</summary><p><b>Answer:</b> ${esc(q.c)}${ok?'':` · <b>You chose:</b> ${esc(q.opts[Z.ans[i]])}`}</p><p class="muted">${q.gen?q.e:esc(q.e)}</p></details>`;}).join('')}</div></section>${foot}`;}
// ---------- mock exam
function buildExam(){const out=[];for(const t of T){let n=t.w;if(t.id==='math'){const st=shuffle(QS.filter(q=>q.t==='math')).slice(0,3);out.push(...st);for(let i=st.length;i<n;i++)out.push(M.mcq());continue;}
 const pool=shuffle(QS.filter(q=>q.t===t.id));out.push(...pool.slice(0,n));}
 while(out.length<EXAM_N){const q=shuffle(QS).find(x=>!out.includes(x));out.push(q);}
 return shuffle(out).map(prepQ);}
V.exam=(sub)=>{const E=S.examRun;
 if(sub==='go'&&E&&!E.done)return examView();
 if(sub==='result'&&S.lastResult)return examResult();
 return `<section class="page-h"><p class="eyebrow">Simulation</p><h1>⏱️ Full mock exam</h1><p class="lead">Built like the real Florida Sales Associate exam: 100 questions weighted by the 19 official content areas, a 3½-hour clock, and 75 to pass. No feedback until you submit.</p></section>
 <section class="grid stats4"><div class="stat"><b>100</b><span>questions</span></div><div class="stat"><b>3:30</b><span>hours</span></div><div class="stat"><b>75</b><span>to pass</span></div><div class="stat"><b>${S.exams.length}</b><span>taken</span></div></section>
 <section class="card"><h2>Tips</h2><ul class="pts"><li>Flag questions you're unsure of and come back. The real exam lets you mark and review too.</li><li>Never leave one blank. There's no penalty for guessing.</li><li>Your progress saves automatically, so you can close the app and resume later (the clock keeps running).</li></ul></section>
 <section class="cta stack">${E&&!E.done?`<a class="btn pri" href="#exam/go">Resume exam (${E.ans.filter(x=>x!=null).length}/100 answered)</a><button class="btn ghost" data-act="examnew">Start over</button>`:`<button class="btn pri" data-act="examnew">Start the mock exam</button>`}${S.lastResult?'<a class="btn" href="#exam/result">Last result</a>':''}</section>
 ${S.exams.length?`<section class="card"><h2>History</h2><div class="hist">${S.exams.slice(-8).reverse().map(x=>`<div class="h-row"><span>${new Date(x.ts).toLocaleDateString()}</span>${bar(x.pct,x.pct>=75?'good':'low')}<b class="${x.pct>=75?'pass':'fail'}">${x.pct}%</b></div>`).join('')}</div></section>`:''}${foot}`;};
let tick=null;
function examView(){const E=S.examRun,q=E.qs[E.i],t=TM[q.t],a=E.ans[E.i];
 return `<section class="quiz exam"><div class="q-top"><a href="#exam" class="back" title="Pause">⏸</a><div class="timer" id="timer">--:--:--</div><button class="link" data-act="grid">☰ ${E.ans.filter(x=>x!=null).length}/100</button></div>
 <div class="q-card in"><p class="q-tag">Question ${E.i+1} of 100 ${E.flag[E.i]?'<span class="flagged">⚑ flagged</span>':''}</p><h2 class="q-q">${esc(q.q)}</h2>
 <div class="opts">${q.opts.map((o,k)=>`<button class="opt ${a===k?'sel':''}" data-act="eans" data-k="${k}"><span class="ltr">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}</div>
 <div class="e-nav"><button class="btn ghost" data-act="eprev" ${E.i?'':'disabled'}>←</button><button class="btn ghost ${E.flag[E.i]?'on':''}" data-act="eflag">⚑ Flag</button>${E.i<99?'<button class="btn pri" data-act="enext">Next →</button>':'<button class="btn pri" data-act="esubmit">Submit</button>'}</div></div>
 <div class="egrid ${E.showGrid?'open':''}"><div class="egrid-h"><b>Navigator</b><button class="btn pri sm" data-act="esubmit">Submit exam</button></div><div class="cells">${E.qs.map((_,i)=>`<button class="cell ${E.ans[i]!=null?'done':''} ${E.flag[i]?'fl':''} ${i===E.i?'cur':''}" data-act="ego" data-i="${i}">${i+1}</button>`).join('')}</div></div></section>`;}
function startTimer(){clearInterval(tick);const f=()=>{const E=S.examRun,el=document.getElementById('timer');if(!E||E.done||!el){clearInterval(tick);return;}const left=Math.max(0,EXAM_SECS-Math.floor((Date.now()-E.start)/1000));const h=Math.floor(left/3600),m=Math.floor(left%3600/60),s=left%60;el.textContent=`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;el.classList.toggle('low',left<900);if(!left){finishExam();}};f();tick=setInterval(f,250);}
function finishExam(){const E=S.examRun;if(!E||E.done)return;clearInterval(tick);E.done=true;let right=0;const by={};
 E.qs.forEach((q,i)=>{const ok=E.ans[i]!=null&&q.opts[E.ans[i]]===q.c;if(ok)right++;const b=by[q.t]||(by[q.t]={a:0,c:0});b.a++;if(ok)b.c++;if(E.ans[i]!=null)record(q,ok);});
 const res={ts:Date.now(),pct:right,right,by,dur:Math.floor((Date.now()-E.start)/1000),qs:E.qs,ans:E.ans};S.exams.push({ts:res.ts,pct:right,by,dur:res.dur});S.lastResult=res;S.examRun=null;save();location.hash='#exam/result';}
function examResult(){const R=S.lastResult,pass=R.pct>=PASS;if(pass)setTimeout(confetti,250);const mm=Math.floor(R.dur/60);
 return `<section class="result"><div class="res-ring">${ring(R.pct,180,15,R.pct+'%',pass?'PASS':'below 75')}</div><h1>${pass?'You passed the mock! 🌴':'Not yet. You need 75.'}</h1><p class="lead">${R.right} of 100 correct in ${Math.floor(mm/60)}h ${mm%60}m.</p>
 <div class="card"><h2>By content area</h2><div class="mastery">${T.filter(t=>R.by[t.id]).map(t=>{const b=R.by[t.id],p=Math.round(b.c/b.a*100);return `<div class="m-row"><span class="m-i">${t.icon}</span><span class="m-n">${esc(t.name)}<small>${b.c}/${b.a}</small></span>${bar(p,p>=75?'good':p>=60?'mid':'low')}<span class="m-p">${p}%</span></div>`;}).join('')}</div></div>
 <div class="cta"><a class="btn pri" href="#practice/weak">Drill my misses</a><a class="btn" href="#exam">Back</a></div>
 <div class="card"><div class="row-h"><h2>Review answers</h2><button class="link" data-act="onlywrong">Show misses only</button></div><div id="rvlist">${R.qs.map((q,i)=>{const ok=R.ans[i]!=null&&q.opts[R.ans[i]]===q.c;return `<details class="rv ${ok?'ok':'no'}"><summary>${ok?'✅':'❌'} ${i+1}. ${esc(q.q)}</summary><p><b>Answer:</b> ${esc(q.c)}${ok?'':` · <b>You chose:</b> ${R.ans[i]==null?'(blank)':esc(q.opts[R.ans[i]])}`}</p><p class="muted">${q.gen?q.e:esc(q.e)}</p></details>`;}).join('')}</div></div></section>${foot}`;}
// ---------- flashcards
let F=null;
V.cards=(topic)=>{if(topic){if(!F||F.topic!==topic)startDeck(topic);return cardView();}
 const decks=[['all','🌊 All cards',FL.length],['due','🔁 Still learning',FL.filter(f=>(S.fl[f.id]||{}).box!==4).length],...T.map(t=>[t.id,t.icon+' '+t.name,FL.filter(f=>f.t===t.id).length]).filter(d=>d[2])];
 const mastered=FL.filter(f=>(S.fl[f.id]||{}).box>=3).length;
 return `<section class="page-h"><h1>Flashcards</h1><p>Tap to flip. Swipe right (or tap ✓) if you know it, left to see it again. Cards you know show up less often.</p>${bar(mastered/FL.length*100,'good')}<p class="muted">${mastered}/${FL.length} mastered</p></section>
 <section class="grid decks">${decks.map(d=>`<a class="deck" href="#cards/${d[0]}" data-act="deck" data-id="${d[0]}"><b>${esc(d[1])}</b><span>${d[2]} cards</span></a>`).join('')}</section>${foot}`;};
function startDeck(topic){let d=FL.filter(f=>topic==='all'||topic==='due'?true:f.t===topic);if(topic==='due')d=d.filter(f=>(S.fl[f.id]||{}).box!==4);
 d=shuffle(d).sort((a,b)=>((S.fl[a.id]||{}).box||0)-((S.fl[b.id]||{}).box||0));F={topic,deck:d,i:0,flip:false,known:0};}
function cardView(){if(!F.deck.length)return `<section class="page-h"><h1>All mastered 🎉</h1><a class="btn" href="#cards">Back to decks</a></section>`;
 if(F.i>=F.deck.length)return `<section class="result"><h1>Deck complete 🌴</h1><p class="lead">You knew ${F.known} of ${F.deck.length}.</p><div class="cta"><button class="btn pri" data-act="fagain">Go again</button><a class="btn" href="#cards">All decks</a></div></section>`;
 const c=F.deck[F.i],t=TM[c.t],box=(S.fl[c.id]||{}).box||0;
 return `<section class="fc-wrap"><div class="q-top"><a href="#cards" class="back">✕</a><div class="q-prog">${bar(F.i/F.deck.length*100)}</div><span class="q-c">${F.i+1}/${F.deck.length}</span></div>
 <div class="fc ${F.flip?'flip':''}" id="fc" data-act="flip"><div class="fc-in"><div class="fc-f"><small>${t.icon} ${esc(t.name)}</small><h2>${esc(c.f)}</h2><span class="hint">tap to flip</span></div><div class="fc-b"><small>${'●'.repeat(box)}${'○'.repeat(4-box)}</small><p>${esc(c.b)}</p></div></div></div>
 <div class="fc-btns"><button class="btn bad" data-act="fno">↺ Again</button><button class="btn good" data-act="fyes">✓ Got it</button></div></section>`;}
function rate(ok){const c=F.deck[F.i],r=S.fl[c.id]||(S.fl[c.id]={box:0});r.box=ok?Math.min(4,(r.box||0)+1):0;if(ok)F.known++;else if(F.deck.length-F.i>3)F.deck.splice(Math.min(F.deck.length,F.i+4),0,c);bump();save();F.i++;F.flip=false;render();}
// ---------- math gym
let MG=null;
V.math=(k)=>{if(k&&M.D[k]){if(!MG||MG.k!==k)MG={k,p:M.D[k].gen(),done:false};return mathView();}
 return `<section class="page-h"><h1>🧮 Math gym</h1><p>${Object.keys(M.D).length} drill types with random numbers every time and a step-by-step solution. Math is about 6% of the exam, but it shows up in other areas too.</p></section>
 <section class="grid drills">${Object.entries(M.D).map(([id,d])=>{const s=S.math[id];return `<a class="drill" href="#math/${id}"><i>${d.icon}</i><b>${esc(d.name)}</b><span>${esc(d.desc)}</span>${s?`<small>${s.c}/${s.a} correct</small>`:''}</a>`;}).join('')}</section>
 <section class="card tip"><h3>Florida rates to know</h3><div class="nums"><div class="num"><span>Deed doc stamps</span><b>$0.70 / $100</b></div><div class="num"><span>Note doc stamps</span><b>$0.35 / $100</b></div><div class="num"><span>Intangible tax</span><b>0.002 × loan</b></div><div class="num"><span>Acre</span><b>43,560 sq ft</b></div></div></section>${foot}`;};
function mathView(){const d=M.D[MG.k],p=MG.p;
 return `<section class="quiz"><div class="q-top"><a href="#math" class="back">✕</a><b class="q-title">${d.icon} ${esc(d.name)}</b><span></span></div>
 <div class="q-card in"><h2 class="q-q">${esc(p.q)}</h2>
 <form class="m-form" data-act="mcheck"><label class="m-in"><span>${p.unit.startsWith('$')?'$':''}</span><input id="mans" inputmode="decimal" autocomplete="off" placeholder="Your answer" ${MG.done?'disabled':''} value="${MG.val?esc(MG.val):''}"></label>${MG.done?'':'<button class="btn pri">Check</button>'}</form>
 ${MG.done?`<div class="expl ${MG.ok?'ok':'no'}"><b>${MG.ok?'✅ Nailed it!':(MG.val?'❌ Answer: ':'💡 Solution: ')+M.fmt(p.ans,p.unit)}</b><ol class="steps">${p.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>`:`<button class="link" data-act="mshow">Show solution</button>`}
 <div class="cta"><button class="btn ${MG.done?'pri':'ghost'}" data-act="mnew">🎲 New numbers</button></div></div></section>`;}
// ---------- stats
V.stats=()=>{const r=readiness(),tt=totals();const days=[];for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');days.push([k,S.act[k]||0]);}
 const mx=Math.max(1,...days.map(d=>d[1]));const seen=Object.keys(S.qs).length;
 return `<section class="page-h"><h1>Progress</h1><p>Everything is stored on this device only. There are no accounts.</p></section>
 <section class="card prog-top">${ring(r.answered?r.score:0,150,13,r.answered?r.score+'%':'—','readiness')}<div class="grid stats2"><div class="stat"><b>${seen}/${QS.length}</b><span>bank questions seen</span></div><div class="stat"><b>${tt.a?Math.round(tt.c/tt.a*100)+'%':'—'}</b><span>overall accuracy</span></div><div class="stat"><b>${S.exams.length}</b><span>mock exams</span></div><div class="stat"><b>${S.exams.length?Math.max(...S.exams.map(e=>e.pct))+'%':'—'}</b><span>best mock</span></div></div></section>
 <section class="card"><h2>Last 4 weeks</h2><div class="heat">${days.map(d=>`<i title="${d[0]}: ${d[1]}" style="--o:${d[1]?0.25+0.75*d[1]/mx:0.06}"></i>`).join('')}</div></section>
 <section class="card"><h2>By content area</h2><div class="mastery">${T.map(t=>{const s=topicStats(t.id),p=s.acc==null?0:Math.round(s.acc*100);return `<a class="m-row" href="#practice/topic/${t.id}"><span class="m-i">${t.icon}</span><span class="m-n">${esc(t.name)}<small>${s.seen}/${s.total} seen · ${s.a} answers</small></span>${bar(p,s.acc==null?'empty':p>=75?'good':p>=60?'mid':'low')}<span class="m-p">${s.acc==null?'—':p+'%'}</span></a>`;}).join('')}</div></section>
 <section class="card"><h2>Backup</h2><p class="muted">Move your progress to another device or browser.</p><div class="cta"><button class="btn" data-act="export">Export</button><button class="btn" data-act="import">Import</button><button class="btn bad" data-act="reset">Reset all</button></div></section>${foot}`;};
V.about=()=>`<section class="page-h"><a class="brand big" href="#home">${LOGO}<span>Pass<em>Tide</em></span></a><h1>About PassTide</h1><p class="lead">A free study companion for the Florida Real Estate Sales Associate state exam.</p></section>
 <section class="card"><h2>📲 Add to your home screen</h2><ol class="pts"><li><b>iPhone:</b> open this page in Safari → tap Share → <b>Add to Home Screen</b> → Add.</li><li><b>Android:</b> Chrome menu ⋮ → <b>Install app</b> / Add to Home screen.</li><li>It works offline after the first visit.</li></ol></section>
 <section class="card"><h2>What's inside</h2><ul class="pts"><li>19 study chapters that follow the DBPR exam content outline (eff. Jan 2025)</li><li>${QS.length} practice questions with explanations, plus unlimited generated math questions</li><li>A timed 100-question mock exam weighted like the real one</li><li>${FL.length} flashcards with spaced repetition</li><li>${Object.keys(M.D).length} math drill types with step-by-step solutions</li></ul></section>
 <section class="card warn"><h2>Disclaimer</h2><p>PassTide is an independent study aid. It is <b>not</b> a real estate school or a FREC-approved course, and it is not affiliated with or endorsed by FREC, DBPR, Pearson VUE, the State of Florida, or any real estate school. Using PassTide does <b>not</b> satisfy the 63-hour pre-licensing requirement or any post-licensing or CE requirement. Content is for exam practice. Laws and rules change, so verify against Chapter 475, F.S., Rule Chapter 61J2, F.A.C., and the DBPR Candidate Information Booklet. Nothing here is legal advice.</p></section>${foot}`;
// ---------- router
function route(){const h=(location.hash||'#home').slice(1).split('/');const name=h[0]||'home';const fn=V[name]||V.home;
 if(name!=='practice'||h[1]!=='run'){} 
 const inner=fn(h[1],h[2]);if(inner===''&&location.hash==='#practice/run')return route();
 app.innerHTML=shell(name,inner);window.scrollTo(0,0);animateRings();
 if(name==='exam'&&h[1]==='go')startTimer();
 if(name==='math'&&h[1]&&!MG.done){const i=document.getElementById('mans');i&&!matchMedia('(pointer:coarse)').matches&&i.focus();}
 if(name==='cards')swipe();}
function render(){const y=window.scrollY;route();if(/^#(practice\/run|exam\/go|cards)/.test(location.hash))window.scrollTo(0,0);else window.scrollTo(0,y);}
window.addEventListener('hashchange',route);
// ---------- events
app.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el)return;const a=el.dataset.act;
 if(a==='flip'){F.flip=!F.flip;document.getElementById('fc').classList.toggle('flip',F.flip);return;}
 if(el.tagName==='FORM')return;
 e.preventDefault();
 switch(a){
 case 'chdone':S.ch[el.dataset.id]=!S.ch[el.dataset.id];save();render();break;
 case 'chip':{const s=new Set(JSON.parse(sessionStorage.getItem('pt.sel')||'[]'));s.has(el.dataset.id)?s.delete(el.dataset.id):s.add(el.dataset.id);sessionStorage.setItem('pt.sel',JSON.stringify([...s]));render();break;}
 case 'selall':{const s=JSON.parse(sessionStorage.getItem('pt.sel')||'[]');sessionStorage.setItem('pt.sel',JSON.stringify(s.length?[]:T.map(t=>t.id)));render();break;}
 case 'cnt':sessionStorage.setItem('pt.n',el.dataset.n);render();break;
 case 'custom':{const s=JSON.parse(sessionStorage.getItem('pt.sel')||'[]');const n=+sessionStorage.getItem('pt.n')||20;startQuiz(pickQs(s.length?s:null,n),s.length===1?TM[s[0]].name:'Custom quiz');route();break;}
 case 'ans':{if(Z.ans[Z.i]!=null)return;const k=+el.dataset.k,q=Z.list[Z.i],ok=q.opts[k]===q.c;Z.ans[Z.i]=k;if(ok)Z.right++;record(q,ok);if(navigator.vibrate)navigator.vibrate(ok?15:[30,40,30]);render();break;}
 case 'next':Z.i++;render();break;
 case 'examnew':if(S.examRun&&!S.examRun.done&&!confirm('Start a new exam? Your current attempt will be discarded.'))return;S.examRun={qs:buildExam(),ans:Array(EXAM_N).fill(null),flag:Array(EXAM_N).fill(false),i:0,start:Date.now()};save();location.hash='#exam/go';break;
 case 'eans':S.examRun.ans[S.examRun.i]=+el.dataset.k;save();render();break;
 case 'enext':S.examRun.i=Math.min(99,S.examRun.i+1);save();render();break;
 case 'eprev':S.examRun.i=Math.max(0,S.examRun.i-1);save();render();break;
 case 'eflag':S.examRun.flag[S.examRun.i]=!S.examRun.flag[S.examRun.i];save();render();break;
 case 'grid':S.examRun.showGrid=!S.examRun.showGrid;render();break;
 case 'ego':S.examRun.i=+el.dataset.i;S.examRun.showGrid=false;save();render();break;
 case 'esubmit':{const E=S.examRun,un=E.ans.filter(x=>x==null).length,fl=E.flag.filter(Boolean).length;if(confirm(`Submit exam?${un?`\n${un} unanswered.`:''}${fl?`\n${fl} flagged.`:''}`))finishExam();break;}
 case 'onlywrong':document.getElementById('rvlist').classList.toggle('misses');el.textContent=el.textContent.includes('only')?'Show all':'Show misses only';break;
 case 'fyes':rate(true);break;case 'fno':rate(false);break;
 case 'deck':startDeck(el.dataset.id);if(location.hash==='#cards/'+el.dataset.id)render();else location.hash='#cards/'+el.dataset.id;break;
 case 'fagain':startDeck(F.topic);render();break;
 case 'mshow':MG.done=true;MG.ok=false;S.math[MG.k]=S.math[MG.k]||{a:0,c:0};S.math[MG.k].a++;bump();save();render();break;
 case 'mnew':MG={k:MG.k,p:M.D[MG.k].gen(),done:false};render();break;
 case 'export':{const b=new Blob([JSON.stringify(S)],{type:'application/json'});const u=URL.createObjectURL(b);const l=document.createElement('a');l.href=u;l.download='passtide-progress.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);break;}
 case 'import':{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d.qs)throw 0;S=d;save();alert('Progress imported.');render();}catch(x){alert('That file is not a PassTide backup.');}};r.readAsText(i.files[0]);};i.click();break;}
 case 'reset':if(confirm('Erase ALL progress on this device?')){localStorage.removeItem(KEY);location.reload();}break;
 }});
app.addEventListener('submit',e=>{const f=e.target;if(f.dataset.act!=='mcheck')return;e.preventDefault();const v=document.getElementById('mans').value;const n=parseFloat(v.replace(/[^0-9.\-]/g,''));if(!isFinite(n))return;
 const p=MG.p,tol=p.unit==='$0'?Math.max(2,Math.abs(p.ans)*0.0005):Math.max(0.02,Math.abs(p.ans)*0.0002);MG.val=v;MG.ok=Math.abs(n-p.ans)<=tol+0.0001;MG.done=true;
 const m=S.math[MG.k]||(S.math[MG.k]={a:0,c:0});m.a++;if(MG.ok){m.c++;}bump();save();if(navigator.vibrate)navigator.vibrate(MG.ok?15:[30,40,30]);render();});
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const h=location.hash;
 if(h.startsWith('#practice/run')&&Z){if(Z.ans[Z.i]==null&&/^[1-4a-d]$/i.test(e.key)){const k='1234'.includes(e.key)?+e.key-1:'abcd'.indexOf(e.key.toLowerCase());const b=document.querySelector(`[data-act=ans][data-k="${k}"]`);b&&b.click();}else if(Z.ans[Z.i]!=null&&(e.key==='Enter'||e.key==='ArrowRight')){Z.i++;render();}}
 if(h.startsWith('#exam/go')&&S.examRun){if(/^[1-4a-d]$/i.test(e.key)){const k='1234'.includes(e.key)?+e.key-1:'abcd'.indexOf(e.key.toLowerCase());S.examRun.ans[S.examRun.i]=k;save();render();}else if(e.key==='ArrowRight'){S.examRun.i=Math.min(99,S.examRun.i+1);render();}else if(e.key==='ArrowLeft'){S.examRun.i=Math.max(0,S.examRun.i-1);render();}}
 if(h.startsWith('#cards')&&F&&document.getElementById('fc')){if(e.key===' '){e.preventDefault();document.getElementById('fc').click();}else if(e.key==='ArrowRight')rate(true);else if(e.key==='ArrowLeft')rate(false);}});
function swipe(){const el=document.getElementById('fc');if(!el)return;let x0=null,dx=0;
 el.addEventListener('pointerdown',e=>{x0=e.clientX;dx=0;el.style.transition='none';});
 el.addEventListener('pointermove',e=>{if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>6)el.style.transform=`translateX(${dx}px) rotate(${dx/20}deg)`;});
 const end=()=>{if(x0==null)return;el.style.transition='';el.style.transform='';const d=dx;x0=null;if(Math.abs(d)>90){rate(d>0);}else if(Math.abs(d)>6){/*cancel*/}};
 el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
 el.addEventListener('click',e=>{if(Math.abs(dx)>6){e.stopPropagation();e.preventDefault();}},true);}
// ---------- confetti
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);const x=c.getContext('2d');const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;const cols=['#2ee6d6','#ffd166','#ff6b6b','#1b9cfc','#ffffff'];
 const P=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*16*devicePixelRatio,vy:(-Math.random()*16-6)*devicePixelRatio,r:(4+Math.random()*6)*devicePixelRatio,c:cols[Math.floor(Math.random()*cols.length)],a:Math.random()*6,s:(Math.random()-.5)*.3}));let f=0;
 (function loop(){x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.45*devicePixelRatio;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore();});if(++f<170)requestAnimationFrame(loop);else c.remove();})();}
// ---------- boot
route();
if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
