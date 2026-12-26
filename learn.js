'use strict';
/* Режимы запоминания: заучивание, карточки, подбор пар, задачи по шагам. Общие данные и функции лежат в app.js. */
const gist=x=>{const m=x.h.match(/class="ru">([\s\S]*?)<\/div>/);return strip(m?m[1]:x.h).trim()};
// Тезисы на английском: их и пишут на экзамене. Русская суть идёт рядом как пояснение
const points=x=>x.en||[gist(x)];
const ruNote=x=>x.en?`<div class="ru"><b>По-русски:</b> ${esc(gist(x))}</div>`:'';
const keysOf=x=>[...new Set([...x.h.matchAll(/<b>(.*?)<\/b>/g)].map(m=>strip(m[1]).replace(/[:.]\s*$/,'').trim()))].filter(w=>w.length>2&&w.length<48).slice(0,8);
const hintHtml=x=>{const k=keysOf(x),w=k.length>2?k:points(x).slice(0,2);return`<div class="hint"><p class="mute">Начало опорных слов</p><ul>${w.map(s=>`<li>${esc(s.split(' ').slice(0,7).map(z=>z.length>5?z.slice(0,3)+'…':z.length>3?z[0]+'…':z).join(' '))}</li>`).join('')}</ul></div>`};
const today=()=>iso(new Date());
const GAP=[1,3,7,14];
const due=id=>{if(db.know[id]!==2||!db.at[id])return false;return(new Date(today()+'T12:00')-new Date(db.at[id]+'T12:00'))/864e5>=GAP[Math.max(0,Math.min(3,(db.box[id]||1)-1))]};
function setMark(id,v){
 if(!v){delete db.know[id];delete db.box[id];delete db.at[id]}
 else{if(v===2){if(db.at[id]!==today()||db.know[id]!==2)db.box[id]=Math.min(4,(db.box[id]||0)+1)}else db.box[id]=0;db.know[id]=v;db.at[id]=today()}
 save()}
const order=x=>db.know[x.id]===1?0:due(x.id)?1:db.know[x.id]===2?3:2;
const meter=(n,all)=>`<div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${n}" aria-label="Пройдено"><i style="width:${all?n/all*100:0}%"></i></div>`;
const MODES={
 learn:['Заучивание','Сначала узнаёшь верный ответ, потом вспоминаешь без вариантов'],
 train:['Карточки','Вопрос, ответ и отметка «Знаю» или «Повторить»'],
 match:['Подбор пар','Соедини термины со значениями на время'],
 solve:['Задачи по шагам','Введи ответ, подсказки открываются по одной'],
 test:['Тесты','Варианты ответа и разбор ошибок']};
const modesOf=k=>['learn','train',...(k==='inn'?[]:['match']),...(k==='fin'?['solve']:[]),...(k==='eth'||k==='fin'?['test']:[])];
const tiles=k=>`<div class="modes" style="--tone:var(--${k})">${modesOf(k).map(m=>`<a class="mode m-${m}" href="#${m}${m==='solve'?'':'-'+k}"><b>${MODES[m][0]}</b><span>${MODES[m][1]}</span></a>`).join('')}</div>`;
const chooser=(m,text,ks)=>{main.innerHTML=`<div class="top"><h1>${MODES[m][0]}</h1><p>${text}</p></div>${ks.map(s=>{const d=learn(s).filter(x=>due(x.id)).length;return`<div class="subj" style="--tone:var(--${s})"><h3><a href="#${m}-${s}">${esc(S[s].name)}</a></h3><div>${m==='match'?`<span class="mute">${db.best[s]?`Лучшее время: ${db.best[s]} с`:'Ещё не играли'}</span>`:counts(s)+(d?`<span class="mute">Пора освежить: ${d}</span>`:'')}</div><a class="btn main" href="#${m}-${s}">Начать</a></div>`}).join('')}`};

/* ---------- Заучивание ---------- */
let ln=null;
function learnMode(k,n){
 if(!k)return chooser('learn','По шесть вопросов за подход. Выученное вернётся через 1, 3, 7 и 14 дней, чтобы не забылось.',KEYS);
 // Порядок как в маршруте: сначала «Повторить» и то, что пора освежить, потом новое сверху вниз
 const pool=learn(k).filter(x=>x.k!=='problem'),st=WAY[k][n-1]?n:0,pos=wayPos(k),from=st?WAY[k][st-1].x.filter(x=>x.k!=='problem'):pool,fresh=from.filter(x=>order(x)<3),
  q=(fresh.length?fresh:from).slice().sort((a,b)=>order(a)-order(b)||pos(a)-pos(b)).slice(0,st?8:6);
 ln={k,st,pool,all:q.length,done:0,ok:0,bad:[],tries:{},q:q.map(x=>({x,t:db.know[x.id]?'recall':'pick'})),view:'ask'};drawLearn()}
function options(x){const near=ln.pool.filter(y=>y.id!==x.id&&y.k===x.k),same=mix(near.filter(y=>y.g===x.g)).slice(0,2);return mix([x,...same,...mix(near.filter(y=>!same.includes(y))).slice(0,3-same.length)])}
const short=x=>{const p=points(x);let s=p[0];for(const z of p.slice(1))if(s.length<28||(s+' '+z).length<105)s+=' '+z;else break;return s};
function drawLearn(){
 const c=ln.q[0],head=`<div class="top bar-top"><h1 class="vh">Заучивание</h1><p><a href="#ticket-${ln.k}">${esc(S[ln.k].name)}</a>, ${ln.st?`этап ${ln.st} «${WAY[ln.k][ln.st-1].t}»`:'заучивание'}. Выучено ${ln.done} из ${ln.all}</p>${meter(ln.done,ln.all)}</div>`;
 if(!c){const s=ln.st&&WAY[ln.k][ln.st-1],ok=s&&stageOk(s),more=ln.st<WAY[ln.k].length;
  main.innerHTML=`${head}<article class="sheet card end">${ok?`<div class="raise" style="--tone:var(--${ln.k})">${FLAG}</div><h1>Этап ${ln.st} пройден</h1>`:'<h1>Подход пройден</h1>'}<p>Знаешь: ${ln.ok}. Повторить: ${ln.bad.length}.</p>${ln.bad.length?`<ul>${ln.bad.map(x=>`<li><a href="${link(x)}">${esc(x.q)}</a></li>`).join('')}</ul>`:''}<div class="row">${!s?'<button class="main" data-l="again">Следующие шесть</button>':ok?more?`<a class="btn main" href="#learn-${ln.k}-${ln.st+1}">Следующий этап</a>`:'':s.x.some(x=>x.k!=='problem'&&!known(x))?'<button class="main" data-l="again">Продолжить этап</button>':stageBtns(ln.k,ln.st-1).replace(/<a class="btn main".*?<\/a>/,'')}<a class="btn" href="#ticket-${ln.k}">К маршруту</a></div></article>`;return}
 const x=c.x,ask=`<p class="mute">${esc(x.g)}</p><p class="ask">${x.k==='def'?'':x.n+'. '}${esc(x.q)}</p>`;
 if(c.t==='pick'){c.o=c.o||options(x);main.innerHTML=`${head}<article class="sheet card">${ask}<p class="lab">${x.k==='def'?'Что это значит?':'Какая мысль из ответа на этот вопрос?'}</p><div class="opts">${c.o.map((y,i)=>`<button data-l="opt" data-i="${i}">${esc(short(y))}</button>`).join('')}</div><div class="row"><button data-l="skip">Не знаю</button></div><div class="res" aria-live="polite"></div></article>`;return}
 const p=points(x);
 main.innerHTML=`${head}<article class="sheet card">${ask}${ln.view==='ask'?`<p>${S[ln.k].wr?'Экзамен письменный: напиши ответ на бумаге, потом сверь.':'Ответь вслух, потом сверь.'}</p><div id="hint"></div><div class="row"><button class="main" data-l="check">Сверить</button><button data-l="hint">Подсказка</button></div>`:
 p.length>1?`<p class="lab">Отметь, что получилось вспомнить</p><div class="ticks">${p.map(z=>`<label><input type="checkbox"><span>${esc(z)}</span></label>`).join('')}</div><details class="full"><summary>По-русски</summary><p>${esc(gist(x))}</p></details><details class="full"><summary>${x.say?'Устный ответ и разбор':'Полный ответ'}</summary><div class="a">${talk(x)}</div></details><div class="row"><button class="main" data-l="score">Готово</button></div><div class="res" aria-live="polite"></div>`:
 `<div class="a">${x.h}</div><div class="row"><button class="no" data-l="fail">Повторить</button><button class="yes" data-l="pass">Знаю</button></div>`}</article>`}
const back=(e,pos)=>ln.q.splice(Math.min(pos,ln.q.length),0,e);
function recallDone(ok){const{x}=ln.q.shift();const n=ln.tries[x.id]=(ln.tries[x.id]||0)+1;
 if(ok){setMark(x.id,n>1?1:2);n>1?ln.bad.push(x):ln.ok++;ln.done++}
 else{setMark(x.id,1);if(n<2)back({x,t:'recall'},3);else{ln.bad.push(x);ln.done++}}
 ln.view='ask';drawLearn();scrollTo(0,0)}
function pickDone(i){const c=ln.q[0],box=$('.card',main),j=c.o.indexOf(c.x),ok=i===j;
 box.querySelectorAll('[data-l=opt]').forEach((b,n)=>{b.disabled=true;if(n===j)b.classList.add('good');else if(n===i)b.classList.add('bad')});$('[data-l=skip]',box).remove();
 c.ok=ok;$('.res',box).innerHTML=`<p><b>${ok?'Верно.':'Верный ответ отмечен зелёным.'}</b> ${ok?'Скоро этот вопрос вернётся уже без вариантов.':'Прочитай его, вопрос скоро вернётся.'}</p>${points(c.x).length>1?`<p class="lab">Весь ответ коротко</p><ul class="points">${points(c.x).map(z=>`<li>${esc(z)}</li>`).join('')}</ul>`:''}${ruNote(c.x)}${c.x.k==='def'?'':`<details class="full"><summary>${c.x.say?'Устный ответ и разбор':'Полный ответ'}</summary><div class="a">${talk(c.x)}</div></details>`}<div class="row stick"><button class="main" data-l="next">Дальше</button></div>`;$('.res button',box).focus({preventScroll:true});$('.res',box).scrollIntoView({block:'nearest'})}

/* ---------- Карточки ---------- */
let tr=null;
const KIND={theory:'Теория',problem:'Задачи',def:'Определения',case:'Практика',kase:'Кейсы',game:'Бизнес-игра',model:'Модели'};
function train(k,kind,st){
 if(!k)return chooser('train','Прочитай вопрос, ответь вслух, переверни карточку. Сначала идут вопросы с отметкой «Повторить».',KEYS);
 const sv=ST.find(x=>x[0]===st),pool=learn(k).filter(x=>(!kind||x.k===kind)&&(!sv||(db.know[x.id]||0)===sv[1]));
 tr={k,kind,st:sv?st:'',q:mix(pool).sort((a,b)=>order(a)-order(b)),i:0,open:false,log:[]};drawTrain()}
function drawTrain(){
 const x=tr.q[tr.i],n=tr.q.length,ks=[...new Set(learn(tr.k).map(y=>y.k))];
 const chips=ks.length>1?`<div class="chips fit" role="group" aria-label="Что учить"><button data-kind="" aria-pressed="${!tr.kind}">Всё</button>${ks.map(y=>`<button data-kind="${y}" aria-pressed="${tr.kind===y}">${KIND[y]}</button>`).join('')}</div>`:'';
 if(!n){main.innerHTML=`<div class="top"><h1>Здесь пусто</h1><p>В этой группе нет карточек.</p>${chips}<div class="row"><a class="btn main" href="#train-${tr.k}">Все карточки предмета</a></div></div>`;return}
 const head=`<div class="top bar-top"><h1 class="vh">Карточки</h1><p><a href="#ticket-${tr.k}">${esc(S[tr.k].name)}</a>, ${tr.st?`«${ST.find(y=>y[0]===tr.st)[2]}», `:''}карточка ${Math.min(tr.i+1,n)} из ${n}</p>${meter(tr.i,n)}${chips}</div>`;
 if(!x){const no=tr.q.filter(y=>db.know[y.id]===1).length;main.innerHTML=`${head}<article class="sheet card end"><h1>Круг пройден</h1><p>Знаешь: ${n-no}. Повторить: ${no}.</p><div class="row"><button class="main" data-again>${no?'Начать с трудных':'Ещё круг'}</button><a class="btn" href="#ticket-${tr.k}">К списку</a></div></article>`;return}
 const front=`<p class="ask">${x.n&&x.k!=='def'?esc(x.n)+'. ':''}${x.k==='problem'?strip(x.f):esc(x.q)}${x.k==='kase'&&!tr.open?`<span class="kase">${strip(x.f)}</span>`:''}</p>`;
 main.innerHTML=`${head}<div class="pile${n-tr.i>2?' p2':n-tr.i>1?' p1':''}" style="--tone:var(--${tr.k})"><article class="sheet card flash${tr.open?' back':''}" data-flash><p class="mute">${esc(x.g)}</p>${tr.open?`${front}${x.k==='problem'||x.k==='def'?`<div class="a">${x.h}</div>`:`<ul class="points">${points(x).map(z=>`<li>${esc(z)}</li>`).join('')}</ul>${ruNote(x)}<details class="full"><summary>${x.say?'Устный ответ и разбор':'Полный ответ'}</summary><div class="a">${talk(x)}</div></details>`}`:`${front}<div id="hint"></div>`}</article></div>
 <div class="row deckbar">${tr.open?'<button class="no" data-ans="1">Повторить</button><button class="yes" data-ans="2">Знаю</button>':`<button class="main" data-open>Перевернуть</button>${x.k==='problem'?`<a class="btn" href="#solve-${x.n}">Решать по шагам</a>`:x.k==='def'?'':'<button data-hint>Подсказка</button>'}`}${tr.i?'<button data-undo>Вернуть прошлую</button>':''}</div>
 <p class="kbd">Пробел: перевернуть. Стрелка влево: повторить, вправо: знаю.</p>`}
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function flip(){const c=$('.flash',main),go=()=>{if(!c.isConnected)return;tr.open=true;drawTrain();const n=$('.flash',main);if(!still())n.animate([{transform:'perspective(1200px) rotateX(-88deg)'},{transform:'none'}],{duration:170,easing:'ease-out'});$('.deckbar .yes',main).focus({preventScroll:true})};
 if(still()||!c.animate)return go();c.animate([{transform:'none'},{transform:'perspective(1200px) rotateX(88deg)'}],{duration:120,easing:'ease-in',fill:'forwards'});setTimeout(go,120)}
const answer=v=>{const x=tr.q[tr.i];tr.log.push([x.id,db.know[x.id],db.box[x.id],db.at[x.id]]);setMark(x.id,v);tr.i++;tr.open=false;drawTrain();scrollTo(0,0)};
function undo(){const l=tr.log.pop();if(!l)return;const[id,a,b,c]=l;for(const[o,v]of[[db.know,a],[db.box,b],[db.at,c]])v===undefined?delete o[id]:o[id]=v;save();tr.i--;tr.open=false;drawTrain()}

/* ---------- Подбор пар ---------- */
let mt=null;
const pairsOf=k=>k==='fin'?DEFS.filter(d=>d[1].length<100).map(d=>[d[0].replace(/\s*\(.*\)$/,''),d[1]]):PAIRS[k];
function match(k){
 if(!k||!pairsOf(k))return chooser('match','Шесть терминов и шесть значений. Нажми на термин, потом на его пару.',KEYS.filter(s=>s==='fin'||PAIRS[s]));
 const p=mix(pairsOf(k)).slice(0,6);mt={k,p,t:mix(p.flatMap((x,i)=>[[i,0,x[0]],[i,1,x[1]]])),sel:-1,left:6,miss:0,from:0};
 main.innerHTML=`<div class="top bar-top"><h1 class="vh">Подбор пар</h1><p><a href="#ticket-${k}">${esc(S[k].name)}</a>, подбор пар. <span id="clock">0,0 с</span></p>${p[0][2]?'<button data-mru aria-pressed="false">Показать по-русски</button>':''}</div><div class="tiles">${mt.t.map((x,i)=>`<button data-tile="${i}" class="${x[1]?'':'term'}" aria-pressed="false">${esc(x[2])}</button>`).join('')}</div><div class="res" aria-live="polite"></div>`}
const secs=()=>((Date.now()-mt.from)/1000);
function tile(i){
 if(!mt.from){mt.from=Date.now();timer=setInterval(()=>{const c=$('#clock');if(c)c.textContent=secs().toFixed(1).replace('.',',')+' с'},100)}
 const el=n=>$(`[data-tile="${n}"]`,main),s=mt.sel;
 if(s===i){mt.sel=-1;el(i).setAttribute('aria-pressed','false');return}
 if(s<0||mt.t[s][1]===mt.t[i][1]){if(s>=0)el(s).setAttribute('aria-pressed','false');mt.sel=i;el(i).setAttribute('aria-pressed','true');return}
 mt.sel=-1;el(s).setAttribute('aria-pressed','false');
 if(mt.t[s][0]===mt.t[i][0]){for(const n of[s,i]){el(n).disabled=true;el(n).classList.add('gone')}
  if(!--mt.left){clearInterval(timer);const t=+secs().toFixed(1),old=db.best[mt.k],rec=!old||t<old;if(rec){db.best[mt.k]=t;save()}
   $('.tiles',main).outerHTML=`<article class="sheet card end"><h1>${String(t).replace('.',',')} с</h1><p>${rec&&old?`Новый рекорд, было ${String(old).replace('.',',')} с. `:old?`Лучшее время: ${String(old).replace('.',',')} с. `:''}Ошибок: ${mt.miss}.</p><table>${mt.p.map(x=>`<tr><td><b>${esc(x[0])}</b></td><td>${esc(x[1])}${x[2]?`<br><span class="mute">${esc(x[2])}</span>`:''}</td></tr>`).join('')}</table><div class="row"><button class="main" data-go="match-${mt.k}">Ещё раз</button><a class="btn" href="#ticket-${mt.k}">К списку</a></div></article>`}}
 else{mt.miss++;for(const n of[s,i]){const b=el(n);b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),500)}$('.res',main).textContent='Не пара, попробуй ещё.'}}

/* ---------- Задачи по шагам ---------- */
let sv=null;
const PROB=()=>ITEMS.filter(x=>x.k==='problem');
function solve(n){
 const all=PROB(),x=all.find(y=>y.n===String(n))||all.find(y=>db.know[y.id]!==2)||all[0],d=document.createElement('div');d.innerHTML=x.h;
 const steps=[...d.querySelectorAll('.f')].flatMap(p=>p.textContent.split('\n')).map(s=>s.trim()).filter(Boolean);d.querySelectorAll('.f').forEach(p=>p.remove());
 sv={x,steps,note:d.innerHTML,open:0,tries:0,ans:ANS[x.id],done:false,i:all.indexOf(x),all};
 main.innerHTML=`<div class="top bar-top"><h1 class="vh">Задача ${x.n}</h1><p><a href="#ticket-fin-problem">Финансы, задачи</a>: ${esc(x.g.replace(/^Задачи(:| из)\s*/,m=>m.includes('из')?'из ':'').replace(/\s*\(\d+\)$/,''))}</p>${meter(all.filter(y=>db.know[y.id]===2).length,all.length)}</div>
 <article class="sheet card"><h2>Задача ${x.n} ${status(x.id)}</h2><div class="stmt">${x.f}</div>
 ${sv.ans?`<form class="ans" novalidate>${sv.ans.map((a,i)=>`<label>${esc(a[0])}${a[2]?', '+esc(a[2]):''}<input name="a${i}" inputmode="text" autocomplete="off"></label>`).join('')}<button class="main">Проверить</button></form>`:'<p class="mute">В условии не хватает данных, поэтому одного числа здесь нет. Разбери ход решения.</p>'}
 <div class="res" aria-live="polite"></div><ol class="steps"></ol><div class="row"><button data-s="step">Подсказать шаг</button><button data-s="all">Показать решение</button><a class="btn" href="#q-fin-f">Формулы</a></div></article>
 <div class="row deckbar">${sv.i?`<a class="btn" href="#solve-${all[sv.i-1].n}">Предыдущая</a>`:''}${sv.i<all.length-1?`<a class="btn" href="#solve-${all[sv.i+1].n}">Следующая</a>`:''}</div>`}
const readNum=s=>{s=s.replace(/[−–]/g,'-').replace(/[^\d.,-]/g,'');if(!/\d/.test(s))return[];const v=new Set([s.replace(/,/g,'')]);if((s.match(/,/g)||[]).length===1&&!s.includes('.'))v.add(s.replace(',','.'));return[...v].map(Number).filter(n=>!isNaN(n))};
function finish(ok){sv.done=true;$('.steps',main).innerHTML=sv.steps.map(s=>`<li>${esc(s)}</li>`).join('');const v=ok&&!sv.open&&!sv.tries?2:1;if(sv.ans||ok)setMark(sv.x.id,v);
 const st=$('.card .st',main);if(st)st.outerHTML=status(sv.x.id);main.querySelectorAll('[data-s]').forEach(b=>b.remove());
 $('.steps',main).insertAdjacentHTML('afterend',sv.note?`<div class="a">${sv.note}</div>`:'');
 $('.res',main).innerHTML=ok?`<p class="ok"><b>Верно.</b> ${v===2?'Решено без подсказок, отметка «Знаю».':'Решено с подсказкой или со второй попытки, поэтому отметка «Повторить».'}</p>`:'<p>Разбери решение и вернись к задаче позже. Отметка «Повторить».</p>'}
function step(){sv.open++;if(sv.open>=sv.steps.length)return finish(false);$('.steps',main).innerHTML=sv.steps.slice(0,sv.open).map(s=>`<li>${esc(s)}</li>`).join('');if(sv.open===sv.steps.length-1)$('[data-s=step]',main).textContent='Показать последний шаг'}
function checkAns(form){if(sv.done)return;let all=true,sign=false,empty=false;
 sv.ans.forEach((a,i)=>{const f=form.elements['a'+i],c=readNum(f.value),near=(v,t)=>Math.abs(v-t)<=Math.max(Math.abs(t)*a[3],.0051),ok=c.some(v=>[a[1],...(a[4]||[])].some(t=>near(v,t)));if(!f.value.trim())empty=true;if(!ok&&c.some(v=>near(-v,a[1])))sign=true;f.classList.toggle('good',ok);f.classList.toggle('bad',!ok&&!!f.value.trim());f.setAttribute('aria-invalid',!ok);all=all&&ok});
 if(all)return finish(true);if(empty){$('.res',main).innerHTML='<p>Заполни все поля.</p>';return}sv.tries++;$('.res',main).innerHTML=`<p>${sign?'Число верное, но знак другой.':'Пока не сходится. Проверь формулу или открой один шаг.'}</p>`}

/* ---------- Нажатия ---------- */
function learnClick(b,d){
 if(d.l){const c=ln&&ln.q[0];
  if(d.l==='opt')pickDone(+d.i);else if(d.l==='skip')pickDone(-1);
  else if(d.l==='next'){const e=ln.q.shift();if(e.ok)back({x:e.x,t:'recall'},3);else{setMark(e.x.id,1);back({x:e.x,t:'pick'},2)}ln.view='ask';drawLearn();scrollTo(0,0)}
  else if(d.l==='hint'){$('#hint').innerHTML=hintHtml(c.x);b.remove()}
  else if(d.l==='check'){ln.view='check';drawLearn()}
  else if(d.l==='score'){const a=[...main.querySelectorAll('.ticks input')],n=a.filter(x=>x.checked).length,ok=n/a.length>=.6;b.parentNode.remove();a.forEach(x=>x.disabled=true);$('.res',main).innerHTML=`<p><b>${n} из ${a.length}.</b> ${ok?'Засчитано.':'Меньше 60%, вопрос вернётся.'}</p><button class="main" data-l="${ok?'pass':'fail'}">Дальше</button>`;$('.res button',main).focus()}
  else if(d.l==='pass')recallDone(true);else if(d.l==='fail')recallDone(false);
  else if(d.l==='again')learnMode(ln.k,ln.st);
  return true}
 if('open'in d){flip();return true}
 if('hint'in d){$('#hint').innerHTML=hintHtml(tr.q[tr.i]);b.remove();return true}
 if('undo'in d){undo();return true}
 if('mru'in d){const ru=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',ru);b.textContent=ru?'Показать по-английски':'Показать по-русски';mt.t.forEach((x,i)=>{if(x[1])$(`[data-tile="${i}"]`,main).textContent=mt.p[x[0]][ru?2:1]});return true}
 if(d.tile){tile(+d.tile);return true}
 if(d.s){d.s==='step'?step():finish(false);return true}
 return false}
function learnKeys(e){
 if(!location.hash.startsWith('#train-')||!tr||!tr.q[tr.i])return;const onBtn=/BUTTON|A|SUMMARY/.test(e.target.tagName);
 if(e.key===' '&&!tr.open&&!onBtn){e.preventDefault();flip()}
 else if(tr.open&&(e.key==='1'||e.key==='ArrowLeft')){e.preventDefault();answer(1)}
 else if(tr.open&&(e.key==='2'||e.key==='ArrowRight')){e.preventDefault();answer(2)}}
