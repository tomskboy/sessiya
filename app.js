'use strict';
const S={
 met:{name:'Методы решения проблем',who:'Шипкова (Семчишина)',at:'2027-01-12T18:00+03:00',room:'ВМ/257',cons:'11 января, 17:20, ВМ/148',wr:1,fmt:'Письменный экзамен: теория и кейс. Для подготовки есть 25 вопросов. Формат предварительный.'},
 str:{name:'Стратегический менеджмент',who:'Видуши (Локупитумпа)',at:'2027-01-15T10:00+03:00',room:'ВМ/353',cons:'14 января, 17:20, ВМ/148',fmt:'Скорее всего устный экзамен: в расписании на него 5,5 часа, как на устные инновации. Видуши это не подтверждала, уточни на консультации. Она прислала 35 вопросов и 14 типов кейсов.'},
 eth:{name:'Этика бизнеса',who:'Краснов',at:'2027-01-19T16:00+03:00',room:'ВМ/347',cons:'18 января, 17:20, ВМ/148',fmt:'30 билетов. В каждом теория (20 баллов), пять тестов (10) и практическое задание (30).'},
 inn:{name:'Инновации и цифровая трансформация',who:'Серышев',at:'2027-01-23T10:00+03:00',room:'ВМ/131',cons:'21 января, 17:20, ВМ/148',fmt:'Устный экзамен без теории и тестов: 12 практических заданий по своим работам. Работы нужно принести с собой. Несданное принимают до 20 января.'},
 fin:{name:'Финансовый менеджмент',who:'Бердникова',at:'2027-01-26T14:00+03:00',room:'ВМ/253',cons:'23 января, 15:40, онлайн',fmt:'Типовой билет из программы курса: теория (15 баллов), определение (5), пять тестов (10) и задача (30). Экзамен письменный, формат предварительный.',wr:1}};
const KEYS=Object.keys(S),$=(s,r=document)=>r.querySelector(s),main=$('#main'),byId=new Map(ITEMS.map(x=>[x.id,x]));
DEFS.forEach(([t,d,g],i)=>byId.set('def-'+i,{id:'def-'+i,s:'fin',k:'def',n:'',g:g||'Определения',q:t,h:`<p class="ask">${d}</p>`}));
buildWay();
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db={side:'on',hi:0,know:{},box:{},at:{},best:{},wrong:[],look:''};
try{const o=JSON.parse(localStorage.getItem('session-v1')||'{}');for(const k in db)if(o&&o[k]!=null&&typeof o[k]===typeof db[k]&&Array.isArray(o[k])===Array.isArray(db[k]))db[k]=o[k];db.wrong=db.wrong.filter(i=>TESTS[i])}catch(e){}
const save=()=>{try{localStorage.setItem('session-v1',JSON.stringify(db))}catch(e){}};
const looks=['study','night','desk','marker'];
function look(v){document.documentElement.dataset.look=v;document.querySelectorAll('[data-look-set]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lookSet===v));$('meta[name=theme-color]').content={study:'#ffffff',desk:'#0f4132',marker:'#ffffff',night:'#12151c'}[v]}
const urlLook=new URLSearchParams(location.search).get('look');
look(looks.includes(urlLook)?urlLook:db.look||(matchMedia('(prefers-color-scheme:dark)').matches?'night':'study'));
edge(db.side==='off');
$('#edge').addEventListener('click',()=>{db.side=db.side==='off'?'on':'off';save();edge(db.side==='off');fitNav()});
$('footer').addEventListener('click',e=>{const v=e.target.dataset.lookSet;if(v){db.look=v;save();look(v);fitNav()}});
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const plural=(n,a,b,c)=>{const m=n%100,d=n%10;return m>10&&m<20?c:d===1?a:d>1&&d<5?b:c};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=(s,o)=>new Date(s.length>10?s:s+'T12:00').toLocaleDateString('ru-RU',Object.assign({timeZone:s.length>10?'Europe/Moscow':undefined},o));
const learn=s=>ITEMS.filter(x=>x.s===s&&!['sheet','frame'].includes(x.k)).concat(s==='fin'?DEFS.map((_,i)=>byId.get('def-'+i)):[]);
const count=s=>{const a=learn(s);return{all:a.length,yes:a.filter(x=>db.know[x.id]===2).length,no:a.filter(x=>db.know[x.id]===1).length,get new(){return this.all-this.yes-this.no}}};
// Состояния вопроса: имя в адресе, отметка, подпись
const ST=[['new',0,'Не начато'],['no',1,'Повторить'],['yes',2,'Знаю']];
const counts=k=>{const c=count(k);return`${bar(c)}<div class="counts">${ST.map(([s,v,n])=>c[s]?`<a class="c${v}" href="#train-${k}-${s}">${n} <b>${c[s]}</b></a>`:`<span class="c${v}">${n} <b>0</b></span>`).join('')}</div>`};
const status=id=>`<span class="st k${db.know[id]||0}" data-st="${id}">${['','Повторить','Знаю'][db.know[id]||0]}</span>`;
const link=x=>x.k==='def'||['sheet','frame','case'].includes(x.k)?'#q-'+x.id:'#ticket-'+x.id;
const marks=id=>`<div class="row"><button class="no" data-mark="1" data-id="${id}" aria-pressed="${db.know[id]===1}">Повторить</button><button class="yes" data-mark="2" data-id="${id}" aria-pressed="${db.know[id]===2}">Знаю</button></div>`;
const block=(x,open)=>`<details class="q" id="${x.id}"${open?' open':''}><summary><span class="num">${esc(x.n)}</span><span>${esc(x.q)}</span>${status(x.id)}</summary><div class="a">${x.k==='kase'?`<p class="mute">Задание</p>${x.f}<p class="mute">Ответ</p>`:''}${talk(x)}${['sheet','frame'].includes(x.k)?'':marks(x.id)}</div></details>`;
// Устный ответ: короткий рассказ, вопросы вдогонку и подробный разбор под раскрывашкой
const gap=s=>esc(s).replace(/\[[^\]]*\]/g,'<span class="gap">$&</span>');
const talk=x=>x.say?`<div class="say"><p class="mute">Устный ответ, около минуты</p>${'speechSynthesis'in window&&!x.say.some(p=>p.includes('…'))?`<div class="row"><button data-say="${x.id}">Слушать</button></div>`:''}<div lang="en">${x.say.map(p=>`<p>${gap(p)}</p>`).join('')}</div>${x.say.some(p=>/\[/.test(p))?'<p class="mute">Слова в скобках замени своими данными.</p>':''}<p class="lab">Могут спросить</p>${x.more.map(([q,a])=>`<div class="more" lang="en"><p><b>${esc(q)}</b></p><p>${gap(a)}</p></div>`).join('')}</div><details class="full"><summary>Подробный разбор</summary>${x.h}</details>`:x.h;
let said=null;
function hush(){if(!said)return;const b=said;said=null;speechSynthesis.cancel();b.textContent='Слушать'}
function speak(b,x){
 if(said===b)return hush();hush();speechSynthesis.cancel();said=b;b.textContent='Остановить';
 const v=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)),voice=v.find(v=>/^en.GB/i.test(v.lang)&&v.localService)||v.find(v=>v.localService)||v[0],a=x.say.join(' ').replace(/[\[\]]/g,'').match(/[^.!?]+[.!?]+["”]?|[^.!?]+$/g);
 a.forEach((s,i)=>{const u=new SpeechSynthesisUtterance(s.trim());u.lang=voice?voice.lang:'en-GB';if(voice)u.voice=voice;u.rate=.9;if(i===a.length-1)u.onend=()=>{if(said===b)hush()};speechSynthesis.speak(u)})}
new MutationObserver(()=>{if(said&&!said.isConnected)hush()}).observe(main,{childList:true,subtree:true});
const bar=c=>`<div class="bar" role="img" aria-label="Знаю ${c.yes} из ${c.all}, повторить ${c.no}"><i style="width:${c.yes/c.all*100}%"></i><i style="width:${c.no/c.all*100}%"></i></div>`;

/* ---------- Экзамены ---------- */
function home(){
 const now=new Date();
 const again=KEYS.filter(k=>new Date(S[k].at)>now).flatMap(k=>learn(k).filter(x=>db.know[x.id]===1));
 main.innerHTML=`${shelf()}${db.hi?'':HELP}<p class="mute note">Расписание с ruz.fa.ru на 26 декабря, возможны изменения.</p>
 ${again.length?`<h2>Повторить: ${again.length}</h2><p class="mute">Вопросы с твоей отметкой «Повторить». Сначала ближайший экзамен.</p>${again.slice(0,5).map(x=>`<a class="hit" href="${link(x)}"><b>${SHORT[x.s]}${x.n?', '+esc(x.n):''}</b><br>${esc(x.q)}</a>`).join('')}${again.length>5?`<p class="mute note">И ещё ${again.length-5}. Все они открываются по надписи «Повторить» под полкой.</p>`:''}`:''}`;
}
const SHORT={met:'Методы',str:'Стратегия',eth:'Этика',inn:'Инновации',fin:'Финансы'};
const HELP=`<section class="sheet help"><h2>Как пользоваться</h2><p>Выбери предмет на полке и нажми «Начать учить»: сайт спросит шесть вопросов и потом вернёт то, что не запомнилось. Порядок тем смотри в маршруте предмета. Ответы на английском, рядом пояснение по-русски. Цвет на корешке растёт, когда ты отмечаешь «Знаю».</p><div class="row"><button data-hi>Понятно</button></div></section>`;
const LIST={met:'Вопросы',str:'Вопросы',eth:'Билеты',inn:'Задания',fin:'Билет и вопросы'};
const day2=s=>s.slice(0,10),time=s=>s.slice(11,16);

/* ---------- Предмет ---------- */
let filt={g:'',st:0},subj='';
function subject(k,openId){
 subj=k;
 const e=S[k],all=ITEMS.filter(x=>x.s===k),gs=[...new Set(all.map(x=>x.g))];
 if(openId)filt={g:'',st:0};if(!gs.includes(filt.g))filt.g='';
 const list=all.filter(x=>(!filt.g||x.g===filt.g)&&(!filt.st||db.know[x.id]!==2));let g='';
 main.innerHTML=`<div class="top"><h1>${esc(e.name)}</h1><p>${esc(e.who)}. ${day(e.at,{weekday:'long',day:'numeric',month:'long'})}, ${time(e.at)}, ${e.room}. Консультация: ${e.cons}.</p><p>${e.fmt}</p><div class="row"><a class="btn main" href="#ticket-${k}">Смотреть по номерам</a><a class="btn" href="#train-${k}">Учить карточки</a>${k==='eth'||k==='fin'?`<a class="btn" href="#test-${k}">Тесты</a>`:''}</div></div>
 <div class="chips" role="group" aria-label="Фильтр"><button data-f="st" aria-pressed="${!!filt.st}">Только невыученные</button><button data-f="" aria-pressed="${!filt.g}">Все темы</button>${gs.map(x=>`<button data-f="g" data-g="${esc(x)}" aria-pressed="${filt.g===x}">${esc(x)}</button>`).join('')}</div>
 ${list.length?list.map(x=>(x.g!==g?(g=x.g,`<h2>${esc(g)}</h2>`):'')+block(x,x.id===openId)).join(''):'<p class="top">Здесь всё выучено. Выбери другую тему.</p>'}${k==='fin'&&!filt.g?`<h2>Дополнительные термины</h2><p>Они есть в программе курса, но не в списке Бердниковой.</p><div class="wrap"><table>${DEFS.filter(d=>d[2]).map(d=>`<tr><td><b>${esc(d[0])}</b></td><td>${esc(d[1])}</td></tr>`).join('')}</table></div>`:''}`;
 if(openId){const el=document.getElementById(openId);if(el)el.scrollIntoView()}
}

/* ---------- Билеты списком ---------- */
const bare=f=>f.replace(/^<p>|<\/p>$/g,''),lab=s=>`<p class="lab">${s}</p>`;
const key=(i,n)=>{const t=TESTS[i],ok=right(t);return`<div class="key-t"><p>${n?`<b>${n}.</b> `:''}${t.tf?'True or false? ':''}${esc(t.q)}</p>${t.a===null?'<p class="ok">People, profit, planet</p>':`<ul>${t.o.map((o,j)=>`<li${ok.includes(j)?' class="ok"':''}>${t.tf?'':'ABCDE'[j]+'. '}${esc(o)}</li>`).join('')}</ul>`}${t.w?`<p class="mute">${esc(t.w[0].toUpperCase()+t.w.slice(1))}.</p>`:''}</div>`};
const TK=[['theory','Теория'],['kase','Кейсы']];
const PARTS={met:TK,str:TK,fin:[['model','Билеты'],['theory','Теория'],['defs','Определения'],['tests','Тесты'],['problem','Задачи'],['kase','Тексты']]};
// Строка списка: номер, задание, внутри ответ
const line=(id,n,q,body,st,sub)=>`<details class="q" id="${id}"><summary><span class="num">${n}</span><span>${q}${sub?`<small>${sub}</small>`:''}</span>${status(st)}</summary><div class="a">${body}</div></details>`;
function rows(k,part){
 if(k==='eth')return CARDS.map((c,i)=>{const t=byId.get('eth-'+(i+1)),p=byId.get(c.p);return{id:'eth-'+(i+1),n:i+1,st:t.id,html:line('n-eth-'+(i+1),i+1,esc(c.t),lab('Теоретический вопрос, 20 баллов')+t.h+marks(t.id)+lab('Тесты, 10 баллов')+c.x.map((x,j)=>key(x,j+1)).join('')+lab('Практическое задание, 30 баллов')+`<p class="ask">${esc(c.pq)}</p>`+p.h+marks(p.id),t.id,'Практика: '+esc(p.q))}});
 let a=ITEMS.filter(x=>x.s===k&&(PARTS[k]?x.k===part:!['sheet','frame'].includes(x.k))).sort((a,b)=>/^Типы/.test(b.g)-/^Типы/.test(a.g)||parseInt(a.n.replace(/\D/g,''))-parseInt(b.n.replace(/\D/g,'')));
 if(k==='fin'&&part==='theory'){const i=a.findIndex(x=>x.n==='Т18');a.splice(i+1,0,Object.assign({},byId.get('fin-t3'),{n:'Т19',f:T19,twin:1}))}
 return a.map(x=>{const n=x.n.replace(/\D/g,''),short=x.k==='theory',id=x.twin?'fin-t19':x.id;return{id,n,g:x.k==='kase'&&k!=='fin'?x.g:'',st:x.id,html:line('n-'+id,n,short?bare(x.f):esc(x.q),(x.k==='problem'?`<div class="row"><a class="btn main" href="#solve-${n}">Решать по шагам</a></div>`:'')+(short?'':lab('Задание')+`<div class="given">${x.f}</div>`+lab('Ответ'))+talk(x)+marks(x.id),x.id)}});
}
// Набор по финансам: вопрос, определение, тесты, текст и две задачи с одним номером из списков преподавателя
const finT=i=>byId.get('fin-t'+(i===18?3:i+1));
const finTicket=i=>{const t=finT(i),d=byId.get('def-'+i),[k,a,b]=FT[i],x=byId.get(k),pr=n=>{const y=byId.get('fin-'+n);return`<div class="given">${y.f}</div>${y.h}<div class="row"><a class="btn" href="#solve-${n}">Решать по шагам</a></div>${marks(y.id)}`};
 return line('n-fin-b'+(i+1),i+1,esc(t.q.replace(/\s*\(вопросы.*\)$/,'')),lab('Вопрос 1, теория, 15 баллов')+t.h+marks(t.id)+lab('Вопрос 2, определение, 5 баллов')+`<p class="ask">${esc(d.q)}</p>${d.h}${marks(d.id)}`+lab('Вопрос 3, пять тестов, 10 баллов')+'<p><a href="#test-fin">Тесты по финансам</a></p>'+lab('Вопрос 4, практика, 30 баллов')+`<div class="given">${x.f}</div>${x.h}${marks(x.id)}`+pr(a)+pr(b),t.id,`${esc(d.q)}. ${esc(x.q)}. Задачи ${a} и ${b}`)};
let lf='',cur=[];
const tabsOf=k=>[['','По шагам'],...(PARTS[k]||[['all',LIST[k]]])];
const head=(k,on)=>`<div class="top"><h1>${esc(S[k].name)}</h1><div class="chips fit" role="group" aria-label="Предмет">${KEYS.map(s=>`<button data-go="ticket-${s}" aria-pressed="${s===k}">${SHORT[s]}</button>`).join('')}</div><p>${S[k].fmt}</p><div class="chips fit" role="group" aria-label="Что показать">${tabsOf(k).map(p=>`<button data-go="ticket-${k}${p[0]?'-'+p[0]:''}" aria-pressed="${p[0]===on}">${p[1]}</button>`).join('')}</div>`;
function list(k,rest,keep){
 if(!keep)lf='';
 if(!rest){main.innerHTML=`${head(k,'')}</div>${way(k)}<h2>Другие режимы</h2>${tiles(k)}`;return}
 const ps=PARTS[k],part=ps?(ps.find(p=>p[0]===rest)||[/^t\d/.test(rest)?'theory':/^k\d/.test(rest)?'kase':/^b\d/.test(rest)?'model':/^\d/.test(rest)&&k==='fin'?'problem':ps[0][0]])[0]:'';
 let body='',rs=[];
 if(part==='model'){const m=MODEL,d=byId.get('def-'+m.d);body=`<article class="sheet paper"><h2>Типовой экзаменационный билет</h2>${lab('Вопрос 1, 15 баллов')}<p class="ask">${esc(m.t)}</p><div class="a">${m.h}</div>${lab('Вопрос 2, 5 баллов')}<p class="ask">Минимальная приемлемая доходность при выборе инвестиционных проектов организации.</p><div class="a">${d.h}</div>${lab('Вопрос 3, пять тестов, 10 баллов')}<p class="mute">Первый тест в программе дан без вариантов ответа.</p>${m.x.map((x,j)=>key(x,'3.'+(j+1))).join('')}${lab('Вопрос 4, задача, 30 баллов')}<p class="ask">${esc(m.pq)}</p><div class="a">${m.ph}</div></article>`;body=`<p>Файлы Бердниковой складываются в 27 наборов: вопрос, определение и тройка «текст и две задачи». Очень похоже на 27 билетов. Порядок в настоящих билетах может быть другим, поэтому учи все части.</p>${FT.map((_,i)=>finTicket(i)).join('')}<h2>Образец из программы курса</h2>${body}`}
 else if(part==='defs')body=[0,1].map(z=>`<h3>${z?'Ещё из программы курса':'Из списка Бердниковой'}</h3><ol class="defs"${z?` start="${DEFS.filter(d=>!d[2]).length+1}"`:''}>${DEFS.filter(d=>!d[2]===!z).map(d=>`<li><b>${esc(d[0])}</b><br>${esc(d[1])}</li>`).join('')}</ol>`).join('');
 else if(part==='tests')body='<p class="mute">Вопросы из программы курса. Официального ключа нет, ответы составлены самостоятельно и перепроверены.</p>'+TESTS.map((t,i)=>t.s==='fin'?i:-1).filter(i=>i>=0).map((i,n)=>key(i,n+1)).join('');
 else{rs=rows(k,part);cur=[k,part]}
 const total=rs.length,num=v=>rs.filter(r=>(db.know[r.st]||0)===v).length,flt=total&&(lf||num(0)<total)?`<div class="chips fit" role="group" aria-label="Показать"><button data-lf="" aria-pressed="${!lf}">Все <b>${total}</b></button>${ST.map(([s,v,n])=>`<button data-lf="${s}" aria-pressed="${lf===s}">${n} <b data-n="${v}">${num(v)}</b></button>`).join('')}</div>`:'';
 if(lf)rs=rs.filter(r=>(db.know[r.st]||0)===ST.find(x=>x[0]===lf)[1]);
 const extra=part==='kase'?'<a class="btn main" href="#train-'+k+'-kase">Учить кейсы карточками</a>':part==='problem'?'<a class="btn" href="#q-fin-f">Все формулы</a>':k==='inn'?'<a class="btn" href="#q-inn-facts">Сначала заполни факты</a>':'';
 main.innerHTML=`${head(k,part||'all')}</div>
 ${flt}${rs.length?`<div class="nums" role="group" aria-label="Перейти к номеру">${rs.map(r=>`<button data-jump="${r.id}" data-num="${r.st}" class="d${db.know[r.st]||0}">${r.n}</button>`).join('')}</div>`:''}
 <div class="row tools">${rs.length?'<button data-all>Открыть все ответы</button>':''}${extra}<a class="btn" href="#draw-${k}">Тянуть билет</a></div>
 <div class="list">${rs.length?rs.map((r,i)=>(r.g&&r.g!==(rs[i-1]||{}).g?`<h3 class="grp">${esc(r.g)}</h3>`:'')+r.html).join(''):total?'<p>В этой группе пока пусто.</p>':body}</div><h2>Другие режимы</h2>${tiles(k)}`;
 if(keep)return;
 const id='n-'+k+'-'+rest;if(rest&&document.getElementById(id))jump(id)}
function jump(id){const d=document.getElementById(id);d.open=true;d.scrollIntoView();if(performance.now()<4000&&document.fonts)requestAnimationFrame(()=>requestAnimationFrame(()=>document.fonts.ready.then(()=>d.isConnected&&d.scrollIntoView())));if(matchMedia('(hover:hover)').matches)$('summary',d).focus({preventScroll:true,focusVisible:false})}

/* ---------- Билет наугад ---------- */
let tk=null,timer=0;
function ticket(k='eth'){
 tk={k};main.innerHTML=`<section class="cloth" style="--tone:var(--${k})"><p><a href="#ticket-${k}">Назад к списку</a></p><h1>Тяни билет</h1><p>${{eth:'Настоящие 30 билетов Краснова: теория, пять тестов и практическое задание.',fin:'Теория, определение, пять тестов, текст для разбора и две задачи.',inn:'Одно задание по бизнес-игре и одно по моделям.'}[k]||'Теоретический вопрос и практическое задание. Точный формат билета преподаватель не писал.'}</p><div class="chips" role="group" aria-label="Предмет">${KEYS.map(s=>`<button data-go="draw-${s}" aria-pressed="${s===k}">${esc(S[s].name)}</button>`).join('')}</div><div class="deck">${'12345'.split('').map(i=>`<button data-draw aria-label="Билет рубашкой вверх, ${i} из 5"></button>`).join('')}</div></section>`}
function draw(){
 const k=tk.k,of=kind=>rnd(ITEMS.filter(x=>x.s===k&&(!kind||x.k===kind)));let no='',p=[];
 if(k==='eth'){let i;do i=Math.floor(Math.random()*CARDS.length);while(i===draw.last&&CARDS.length>1);draw.last=i;const c=CARDS[i];no=' № '+(i+1);p=[['Теоретический вопрос, 20 баллов',c.t,'eth-'+(i+1)],['Тесты, 10 баллов',null,c.x],['Практическое задание, 30 баллов',c.pq,c.p]]}
 else if(k==='fin'){const t=finT(Math.floor(Math.random()*27)),d=byId.get('def-'+Math.floor(Math.random()*27)),[c,a,b]=rnd(FT),x=byId.get(c),pr=n=>[strip(byId.get('fin-'+n).f),'fin-'+n];p=[['Теоретический вопрос, 15 баллов',t.q,t.id],['Определение, 5 баллов',d.q,d.id],['Тесты, 10 баллов',null,mix(TESTS.map((t,n)=>t.s==='fin'?n:-1).filter(n=>n>=0)).slice(0,5)],['Практика, 30 баллов: текст',strip(x.f),x.id],['Первая задача',...pr(a)],['Вторая задача',...pr(b)]]}
 else if(k==='inn'){const a=of('game'),b=of('model');p=[['Бизнес-игра',a.q,a.id],['Модель',b.q,b.id]]}
 else{const a=of('theory'),c=ITEMS.filter(x=>x.s===k&&x.k==='kase'&&!/-k0$/.test(x.id)),e=c.filter(x=>/^Типы/.test(x.g)),b=rnd(e.length?e:c);p=[['Теоретический вопрос',a.q,a.id],['Практическое задание',strip(b.f),b.id]]}
 main.innerHTML=`<section class="cloth"><article class="sheet paper drawn"><h1>Экзаменационный билет${no}</h1><p class="mute" style="text-align:center">${esc(S[k].name)}</p>${p.map(([h,q,id])=>`<div class="part"><p class="pts">${h}</p>${Array.isArray(id)?id.map((t,n)=>`<div data-test="${t}">${testHtml(t,n+1)}</div>`).join(''):`<p class="ask">${esc(q)}</p><button data-show="${id}">Показать ответ</button>`}</div>`).join('')}<div class="part row"><button class="main" data-go="draw-${k}">Тянуть другой</button><button data-timer>Засечь время</button></div></article></section>`;scrollTo(0,0)}

/* ---------- Тесты ---------- */
let ts=null;
const multi=t=>Array.isArray(t.a)&&t.a.length>1,right=t=>[].concat(t.a);
const testHtml=(i,n)=>{const t=TESTS[i];return`<p class="ask">${n?n+') ':''}${t.tf?'True or false? ':''}${esc(t.q)}</p>${multi(t)?'<p class="mute">Верных ответов несколько. Отметь все и проверь.</p>':''}<div class="opts">${t.a===null?`<button data-openans>Показать ответ</button>`:t.o.map((o,j)=>`<button data-opt="${j}">${t.tf?'':'ABCDE'[j]+'. '}${esc(o)}</button>`).join('')}${multi(t)?'<button class="main" data-multi>Проверить</button>':''}</div><div class="res" aria-live="polite"></div>`};
function test(only,s=''){ts={s,q:mix(only&&only.length?only:TESTS.map((_,i)=>i).filter(i=>!s||TESTS[i].s===s)),i:0,ok:0,bad:[]};drawTest()}
function drawTest(){
 if(ts.i>=ts.q.length){main.innerHTML=`<div class="top"><h1>${ts.ok} из ${ts.q.length}</h1><p>${ts.bad.length?`Ошибок: ${ts.bad.length}. Пройди их ещё раз, пока помнишь.`:'Все ответы верные.'}</p><div class="row">${ts.bad.length?'<button class="main" data-tests="bad">Повторить ошибки</button>':''}<button data-tests="all">Пройти все заново</button></div></div>`;return}
 const i=ts.q[ts.i];main.innerHTML=`<div class="top"><h1>Тесты</h1><div class="chips" role="group" aria-label="Предмет">${[['','Все'],['eth','Этика'],['fin','Финансы']].map(([k,n])=>`<button data-ts="${k}" aria-pressed="${ts.s===k}">${n}</button>`).join('')}</div><p>${TESTS[i].s==='eth'?'Этика. Ответы сверены с ключом учебника.':'Финансы. Вопросы из программы курса. Официального ключа нет, ответы составлены самостоятельно и перепроверены.'}</p><p>Вопрос ${ts.i+1} из ${ts.q.length}, верно: ${ts.ok}. ${db.wrong.length&&!ts.i?`<button data-tests="wrong">Только прошлые ошибки: ${db.wrong.length}</button>`:''}</p></div><article class="sheet card" data-test="${i}">${testHtml(i)}</article>`}
function check(box,picked,btn){
 const i=+box.dataset.test,t=TESTS[i],own=!!ts&&location.hash.startsWith('#test'),key=right(t);let ok=true;
 if(t.a===null)btn.disabled=true;
 else{ok=picked.length===key.length&&picked.every(x=>key.includes(x));box.querySelectorAll('[data-opt]').forEach((b,n)=>{b.disabled=true;b.removeAttribute('aria-pressed');if(key.includes(n))b.classList.add('good');else if(picked.includes(n))b.classList.add('bad')});const m=$('[data-multi]',box);if(m)m.remove()}
 db.wrong=db.wrong.filter(x=>x!==i);if(!ok)db.wrong.push(i);save();
 $('.res',box).innerHTML=`<p>${t.a===null?'<b>People, profit, planet.</b>':ok?'<b>Верно.</b>':`<b>Неверно.</b> ${key.length>1?'Правильные ответы отмечены':'Правильный ответ отмечен'} зелёным.`} ${t.w?esc(t.w[0].toUpperCase()+t.w.slice(1))+'.':''}</p>${own?'<button class="main" data-next>Дальше</button>':''}`;
 if(own){ok?ts.ok++:ts.bad.push(i);$('[data-next]',box).focus({preventScroll:true})}}

/* ---------- Поиск ---------- */
const ALIAS={фримен:'freeman',минцберг:'mintzberg',портер:'porter',ансофф:'ansoff',анзофф:'ansoff',гордон:'gordon',баумол:'baumol',менделоу:'mendelow',кларксон:'clarkson',гарднер:'gardner',савидж:'savage',сэвидж:'savage',митчел:'mitchell',альтшуллер:'altshuller',гилфорд:'guilford',дружинин:'druzhinin',осборн:'osborn',юданов:'yudanov',маккинзи:'mckinsey',свот:'swot',врио:'vrio',пест:'pest',дилемм:'dilemma',стейкхолдер:'stakeholder',рычаг:'leverage',дивиденд:'dividend',миллер:'miller',пирамид:'pyramid',бкг:'bcg',спейс:'space',космос:'space',сбалансирован:'balanced',кубик:'cube',табак:'tobacco',ганта:'gantt',фьючерс:'future',рецесси:'recession',канвас:'canvas',цифров:'digital',модильяни:'modigliani',уилсон:'wilson',вильсон:'wilson',шарп:'sharpe',кейнс:'keynes',канбан:'kanban',купон:'coupon',ликвид:'liquid',инфляц:'inflation',ставк:'rate',налогов:'tax',лизинг:'leasing',овердрафт:'overdraft',венчур:'venture',ангел:'angel',видение:'vision',аудит:'audit',кейс:'case',мозгов:'brainstorm',штурм:'brainstorm',синектик:'synectics',фокальн:'focal',морфолог:'morpholog',противореч:'contradiction',креатив:'creativ',цвикки:'zwicky',штернберг:'sternberg',стернберг:'sternberg',пономар:'ponomarev',богоявлен:'bogoyavlenskaya',томпсон:'thompson',каплан:'kaplan',парментер:'parmenter',цепочк:'chain',сегмент:'segment',цел:'goal',облигац:'bond',акци:'share',запас:'inventor',ликвидност:'liquidity',факторинг:'factoring',окупаемост:'payback',бенчмаркинг:'benchmarking',портфел:'portfolio',альянс:'alliance',мисси:'mission',видени:'vision',конкурент:'compet',риск:'risk',триз:'triz',ариз:'ariz',вепол:'su-field',мотивац:'motivat',коммуникац:'communicat',тест:'test',кофе:'coffee',бюджет:'budget',инновац:'innovat',этик:'ethic',лояльност:'loyalty',команд:'team',страхов:'insur',налог:'tax',облигации:'bond',аренд:'leas'};
const norm=s=>s.toLowerCase().replace(/ё/g,'е'),strip=h=>{const d=document.createElement('div');d.innerHTML=h.replace(/<\/(p|li|td|th|div|h\d)>/g,'$& ');return d.textContent.replace(/\s+/g,' ')};
const INDEX=[...byId.values()].filter(x=>x.id!=='fin-o').map(x=>{const b=strip(x.h);return{x,q:norm(x.n+' '+x.q),b,t:norm(b+' '+strip(x.f||'')+' '+(x.say||[]).concat((x.more||[]).flat()).join(' '))}}).concat(TESTS.map((t,i)=>{const b=(t.a===null?'people, profit, planet':right(t).map(k=>t.o[k]).join(', '))+'. '+t.w;return{test:i,x:{s:t.s,q:(t.tf?'True or false? ':'')+t.q},q:norm(t.q),b,t:norm(b)}}));
const forms=w=>{const f=[w.length>5&&/[а-я]/.test(w)?w.slice(0,-2):w];for(const k in ALIAS)if(w.startsWith(k)||(w.length>3&&k.startsWith(w)))f.push(ALIAS[k]);return f};
function light(text,ws){const n=norm(text);let r=[];ws.flat().forEach(w=>{let p=-1;while((p=n.indexOf(w,p+1))>=0)r.push([p,p+w.length])});r.sort((a,b)=>a[0]-b[0]);let o='',c=0;for(const[a,b]of r){if(b<=c)continue;const s=Math.max(a,c);o+=esc(text.slice(c,s))+'<mark>'+esc(text.slice(s,b))+'</mark>';c=b}return o+esc(text.slice(c))}
function search(v){
 const ws=norm(v).split(/[\s,.;:!?()]+/).filter(Boolean).map(forms);
 if(!ws.length){main.innerHTML='<div class="top"><h1>Поиск</h1><p>Введи слово, фамилию автора или номер вопроса. Искать можно по-русски и по-английски.</p></div>';return}
 const has=(s,f)=>f.some(w=>s.includes(w)),run=all=>INDEX.map(d=>{let k=0;for(const f of ws){const a=has(d.q,f),b=has(d.t,f);if(!a&&!b){if(all)return null;continue}k+=a?5:1}return k?[k,d]:null}).filter(Boolean).sort((a,b)=>b[0]-a[0]);let r=run(true),near=false;if(!r.length&&ws.length>1){r=run(false);near=r.length>0}
 main.innerHTML=`<div class="top"><h1>${near?'Точного совпадения нет':r.length?`Найдено: ${r.length}`:'Ничего не нашлось'}</h1>${near?'<p>Вот ответы, где есть хотя бы одно слово.</p>':''}${r.length?'':'<p>Попробуй одно слово вместо фразы или английский термин: например, stakeholder.</p>'}</div>`+r.slice(0,60).map(([,d])=>{const f=ws.flat().map(w=>d.t.indexOf(w)).filter(p=>p>=0),p=Math.max(0,(f.length?Math.min(...f):0)-60);return`<a class="hit" href="${d.test!==undefined?'#t-'+d.test:link(d.x)}"><b>${esc(S[d.x.s].name)}${d.test!==undefined?', тест':d.x.n?', '+esc(d.x.n):''}</b><br>${light(d.x.q,ws)}<small>${p?'…':''}${light(d.b.slice(p,p+190),ws)}…</small></a>`}).join('')}

/* ---------- Переходы ---------- */
const cur0=()=>KEYS.find(k=>new Date(S[k].at)>new Date())||'met';
function route(){
 clearInterval(timer);const h=decodeURIComponent(location.hash.slice(1)),[a,b]=h.split(/-(.*)/),sub=S[b]?b:null;
 if(a!=='search')$('#q').value='';
 let nav='home';ts=a==='test'?ts:null;
 if(a==='s'&&sub){subject(sub);nav=''}
 else if(a==='q'&&byId.has(b)){const x=byId.get(b);nav='';if(x.k==='def'){main.innerHTML=`<div class="top"><p><a href="#s-fin">${S.fin.name}</a>, определение</p><h1>${esc(x.q)}</h1>${x.h}${marks(x.id)}</div>`}else subject(x.s,b)}
 else if(a==='t'&&TESTS[+b]){nav='test';main.innerHTML=`<div class="top"><h1>Тест</h1></div><article class="sheet card" data-test="${+b}">${testHtml(+b)}</article>`}
 else if(a==='train'){const[k,st]=(b||'').split('-');KIND[st]?train(k,st):train(S[k]?k:null,'',st);nav='train'}
 else if(a==='learn'){const[k,n]=(b||'').split('-');learnMode(S[k]?k:null,+n||0);nav='learn'}
 else if(a==='match'){match(sub);nav='learn'}
 else if(a==='solve'){solve(b);nav='learn'}
 else if(a==='ticket'){const[k,...x]=(b||'').split('-');list(S[k]?k:KEYS.find(k=>new Date(S[k].at)>new Date())||'met',x.join('-'));nav='ticket'}
 else if(a==='draw'){ticket(sub||'eth');nav='ticket'}
 else if(a==='test'){test(null,sub||'');nav='test'}
 else if(a==='search'){search($('#q').value);nav=''}
 else if(h==='main')return;
 else if(h==='help'){main.innerHTML=`<div class="top"></div>${HELP.replace(/<div class="row">.*<\/div>/,'<div class="row"><a class="btn main" href="#">К экзаменам</a></div>')}`;nav=''}
 else home();
 document.querySelectorAll('[data-nav]').forEach(x=>x.dataset.nav===nav?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 side(nav,a==='solve'?'fin':['ticket','learn','train','match','test','draw','s'].includes(a)&&S[(b||'').split('-')[0]]?b.split('-')[0]:a==='ticket'?cur0():a==='q'&&byId.has(b)?byId.get(b).s:'');
 const h1=$('h1',main);document.title=(h1&&a?h1.textContent.trim()+' · ':'')+'Сессия БиП24-1';
 const cur=$('nav [aria-current]'),bar=$('nav');if(cur)bar.scrollLeft=cur.offsetLeft-(bar.clientWidth-cur.offsetWidth)/2;
 document.querySelectorAll('.chips').forEach(c=>{const b=$('[aria-pressed=true]',c);if(b)c.scrollLeft=b.offsetLeft-c.offsetLeft-16});
 if(a!=='q'&&!$('details[open]',main))scrollTo(0,0);
}
// Крупный системный шрифт: подписи меню уменьшаются ровно настолько, чтобы все пять были видны
function fitNav(){const n=$('nav'),a=[...n.querySelectorAll('a')];a.forEach(x=>x.style.fontSize='');for(let i=0;i<6&&n.scrollWidth>n.clientWidth+1;i++){const f=parseFloat(getComputedStyle(a[0]).fontSize);if(f<=11)break;a.forEach(x=>x.style.fontSize=Math.max(11,f*Math.min(.96,n.clientWidth/n.scrollWidth))+'px')}document.documentElement.style.setProperty('--nav',n.offsetHeight+'px')}
addEventListener('resize',fitNav);if(document.fonts)document.fonts.ready.then(fitNav);
addEventListener('hashchange',route);addEventListener('pagehide',hush);
main.addEventListener('submit',e=>{if(e.target.matches('.ans')){e.preventDefault();checkAns(e.target)}});
let touch=null,swipe=0;
main.addEventListener('touchstart',e=>{swipe=e.target.closest('.shelf')?e.touches[0].clientX:0},{passive:true});
main.addEventListener('touchend',e=>{if(!swipe)return;const x=e.changedTouches[0].clientX-swipe;swipe=0;if(Math.abs(x)>45)stepBook(x<0?1:-1)});
main.addEventListener('touchstart',e=>{const c=e.target.closest('.flash.back');touch=c&&!e.target.closest('.wrap,.f')?[e.touches[0].clientX,e.touches[0].clientY]:null},{passive:true});
main.addEventListener('touchend',e=>{if(!touch)return;const x=e.changedTouches[0].clientX-touch[0],y=e.changedTouches[0].clientY-touch[1];touch=null;if(Math.abs(x)>90&&Math.abs(y)<45&&tr&&tr.open)answer(x>0?2:1)});
$('#q').addEventListener('input',e=>{if(!e.target.value.trim()){if(location.hash==='#search')search('');return}if(location.hash!=='#search')history.pushState(null,'','#search');document.querySelectorAll('[data-nav]').forEach(x=>x.removeAttribute('aria-current'));search(e.target.value);scrollTo(0,0)});
$('#find').addEventListener('submit',e=>{e.preventDefault();$('#q').blur()});
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b){if(e.target.closest('.flash')&&!tr.open&&!getSelection().toString())flip();return}const d=b.dataset;
 if(d.book){pickBook(d.book);return}
 if(learnClick(b,d))return;
 if(d.mark){const v=+d.mark;setMark(d.id,db.know[d.id]===v?0:v);main.querySelectorAll(`[data-st="${d.id}"]`).forEach(x=>x.outerHTML=status(d.id));main.querySelectorAll(`[data-num="${d.id}"]`).forEach(x=>x.className='d'+(db.know[d.id]||0));main.querySelectorAll('[data-n]').forEach(x=>{const w=rows(...cur);x.textContent=w.filter(r=>(db.know[r.st]||0)===+x.dataset.n).length});main.querySelectorAll(`[data-mark][data-id="${d.id}"]`).forEach(x=>x.setAttribute('aria-pressed',db.know[d.id]===+x.dataset.mark))}
 else if('f'in d){if(d.f==='st')filt.st=filt.st?0:1;else filt.g=d.f==='g'?d.g:'';const y=scrollY;subject(subj);scrollTo(0,y)}
 else if(d.say)speak(b,byId.get(d.say));
 else if(d.ans)answer(+d.ans);
 else if('kind'in d)train(tr.k,d.kind,tr.st);
 else if('again'in d)train(tr.k,tr.kind);
 else if('draw'in d)draw();
 else if('hi'in d){db.hi=1;save();const h=$('.help');if(h)h.remove()}
 else if('lf'in d){lf=d.lf;const y=scrollY;list(cur[0],cur[1]||'all',1);scrollTo(0,y);const f=$(`[data-lf="${lf}"]`);if(f)f.focus({preventScroll:true})}
 else if(d.jump){jump('n-'+d.jump);try{history.replaceState(null,'','#ticket-'+d.jump)}catch(e){}}
 else if('all'in d){const a=[...main.querySelectorAll('.list details.q')],o=a.some(x=>!x.open);a.forEach(x=>x.open=o);b.textContent=o?'Закрыть все ответы':'Открыть все ответы'}
 else if(d.go){location.hash==='#'+d.go?route():location.hash=d.go}
 else if(d.show){const x=byId.get(d.show);b.outerHTML=`<div class="a">${talk(x)}</div>${marks(x.id)}`}
 else if('timer'in d){const t=Date.now();b.disabled=true;const f=()=>{const s=Math.floor((Date.now()-t)/1000);b.textContent=`Прошло ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};f();timer=setInterval(f,1000)}
 else if('opt'in d){const box=b.closest('[data-test]');if(multi(TESTS[+box.dataset.test]))b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');else check(box,[+d.opt],b)}
 else if('multi'in d){const box=b.closest('[data-test]'),p=[...box.querySelectorAll('[data-opt][aria-pressed=true]')].map(x=>+x.dataset.opt);if(p.length)check(box,p,b);else $('.res',box).innerHTML='<p>Отметь хотя бы один ответ.</p>'}
 else if('openans'in d)check(b.closest('[data-test]'),[],b);
 else if('ts'in d)test(null,d.ts);
 else if('next'in d){ts.i++;drawTest();scrollTo(0,0)}
 else if(d.tests)test(d.tests==='bad'?ts.bad:d.tests==='wrong'?db.wrong:null,d.tests==='all'?ts.s:'');
});
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;const typing=/INPUT|TEXTAREA/.test(e.target.tagName);
 if(e.key==='/'&&!typing){e.preventDefault();$('#q').focus();return}
 if(!typing&&e.target.closest&&e.target.closest('.book')&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();stepBook(e.key==='ArrowRight'?1:-1);return}
 if(!typing)learnKeys(e)});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
route();
