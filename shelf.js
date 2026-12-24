'use strict';
/* Полка на главной: книга на каждый предмет. Толщина зависит от числа вопросов, цвет поднимается снизу по мере отметок «Знаю». */
const ICON={
 met:'<path d="M32 8a17 17 0 0 0-10 31c2 2 3 4 3 7h14c0-3 1-5 3-7A17 17 0 0 0 32 8zM26 52h12M28 58h8M32 46V30m-6-5 6 5 6-5"/>',
 str:'<path d="M14 58V8m0 3c12-7 20 7 36 0v24c-16 7-24-7-36 0M8 58h16"/>',
 eth:'<path d="M32 8v48M20 56h24M10 18h44M10 18 2 38h16zM54 18l-8 20h16zM2 38c1 8 15 8 16 0M46 38c1 8 15 8 16 0"/>',
 inn:'<path d="M32 4v12M32 48v12M4 32h12M48 32h12M12 12l9 9M43 43l9 9M52 12l-9 9M21 43l-9 9"/><circle cx="32" cy="32" r="9"/>',
 fin:'<path d="M6 58h52M12 58V40h9v18M27 58V28h9v30M42 58V16h9v42M8 26 24 13l9 7L52 4m0 0H41m11 0v11"/>'};
let onShelf='';
const daysTo=k=>Math.round((new Date(day2(S[k].at)+'T12:00')-new Date(today()+'T12:00'))/864e5);
function shelf(){
 const now=new Date(),next=KEYS.find(k=>new Date(S[k].at)>now),i=KEYS.indexOf(onShelf=onShelf||next||KEYS[KEYS.length-1]);
 return`<section class="cloth shelf-box"><h1 class="shelf-h">${next?'Ближайший экзамен':'Сессия сдана'}</h1><div class="shelf" role="group" aria-label="Предметы">${KEYS.map((k,j)=>{
  const c=count(k),p=Math.round(c.yes/c.all*100),n=daysTo(k),past=new Date(S[k].at)<=now,on=j===i,d=j-i;
  return`<button class="book${on?' on':''}" data-book="${k}" aria-pressed="${on}" aria-label="${esc(S[k].name)}, ${past?'экзамен прошёл':n?`${n} ${plural(n,'день','дня','дней')} до экзамена`:'экзамен сегодня'}, выучено ${p}%" style="--tone:var(--${k});--w:${Math.round(46+Math.sqrt(c.all)*2.6)};--h:${[93,98,91,100,96][j]}%;--r:${on?0:Math.max(-34,Math.min(34,-d*13))}deg"><i class="lack" style="height:${100-p}%"></i>
  <span class="spine" aria-hidden="true"><b>${SHORT[k]}</b><em>${past?'✓':day(S[k].at,{day:'2-digit',month:'2-digit'})}</em></span>
  <span class="cover" aria-hidden="true"><b>${SHORT[k]}</b><span class="when">${past?'<strong>✓</strong>сдан':n?`<strong>${n}</strong>${plural(n,'день','дня','дней')}`:'<strong>0</strong>сегодня'}</span></span></button>`}).join('')}</div><div class="board"></div>
 <div class="shelf-info" aria-live="polite">${shelfInfo(onShelf)}</div></section>`}
function shelfInfo(k){const e=S[k];return`<h2>${esc(e.name)}</h2><p>${day(e.at,{weekday:'long',day:'numeric',month:'long'})}, ${time(e.at)}, ${e.room}</p><div class="row"><a class="btn main" href="#learn-${k}">Начать учить</a><a class="plain" href="#ticket-${k}">Маршрут и ${k==='eth'?'билеты':k==='inn'?'задания':'вопросы'}</a></div><details><summary>Формат экзамена и прогресс</summary>${counts(k)}<p>${e.fmt}</p><p>Консультация: ${e.cons}.</p></details>`}
function pickBook(k){
 if(k===onShelf){location.hash='ticket-'+k;return}
 onShelf=k;const i=KEYS.indexOf(k);
 main.querySelectorAll('.book').forEach((b,j)=>{const on=j===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.style.setProperty('--r',(on?0:Math.max(-34,Math.min(34,(i-j)*13)))+'deg')});
 $('.shelf-info',main).innerHTML=shelfInfo(k);$('.shelf-h',main).textContent=k===cur0()?'Ближайший экзамен':'Экзамен'}
const stepBook=d=>{const k=KEYS[KEYS.indexOf(onShelf)+d];if(k){pickBook(k);const b=$('.book.on',main);if(b)b.focus({preventScroll:true,focusVisible:false})}};

/* Меню: значки и левая панель с предметами на широком экране */
const NAVI={
 home:'<path d="M8 28 32 8l24 20v28H40V40H24v16H8z"/>',
 ticket:'<path d="M14 6h28l10 10v42H14zM24 24h18M24 35h18M24 46h11"/>',
 learn:'<path d="M32 12 4 25l28 13 28-13zM14 31v15c10 9 26 9 36 0V31M60 25v17"/>',
 train:'<rect x="8" y="18" width="32" height="40" rx="5"/><path d="M19 9l31 5a5 5 0 0 1 4 6l-5 31"/>',
 test:'<path d="M6 17l6 6 11-12M6 43l6 6 11-12M32 18h26M32 44h26"/>'};
const svg=(d,c='')=>`<svg class="ic ${c}" viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
document.querySelectorAll('nav [data-nav]').forEach(a=>a.insertAdjacentHTML('afterbegin',svg(NAVI[a.dataset.nav])));
function side(nav,k){const now=new Date();$('#side').innerHTML=[['home','#','Главная'],['learn','#learn','Учить'],['train','#train','Карточки'],['test','#test','Тесты']].map(([n,h,t])=>`<a href="${h}"${nav===n&&!k?' aria-current="page"':''}>${svg(NAVI[n])}<span>${t}</span></a>`).join('')+`<h2>Предметы</h2>`+KEYS.map(s=>{const n=daysTo(s),past=new Date(S[s].at)<=now;return`<a class="sub" style="--tone:var(--${s})" href="#ticket-${s}"${k===s?' aria-current="page"':''}>${svg(ICON[s])}<span>${SHORT[s]}</span><small>${past?'сдан':n?n+' дн.':'сегодня'}</small></a>`}).join('')}
// Линия у панели: нажатие прячет панель, меню переезжает наверх
function edge(off){document.documentElement.dataset.side=off?'off':'on';const b=$('#edge');b.setAttribute('aria-expanded',!off);b.setAttribute('aria-label',off?'Показать панель':'Скрыть панель');b.title=off?'Показать панель':'Скрыть панель'}
