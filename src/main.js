import {Chess} from 'chess.js';
import {App} from '@capacitor/app';
import {LEVELS,SECTIONS,DEFAULTS} from './config.js';
import {board} from './board.js';
import {bestMove} from './engine.js';
import './style.css';
const lessons=Object.entries(import.meta.glob('../content/*/*.json',{eager:true})).map(([p,m])=>({...m.default,section:p.split('/').at(-2)}));
let cfg={...DEFAULTS};try{Object.assign(cfg,JSON.parse(localStorage.cfg))}catch{}
const app=document.querySelector('#app');
let token=0;
const link=(h,t)=>`<a class="row" href="#/${h}">${t}</a>`;
const page=(title,body)=>app.innerHTML=`<header>${location.hash.length>2?'<button onclick="history.back()">Back</button>':''}<h1>${title}</h1></header>${body}`;
const $=s=>app.querySelector(s);
const bind=acts=>Object.entries(acts).forEach(([k,f])=>$('#'+k).onclick=f);
const buttons=names=>'<nav>'+names.map(n=>`<button id="${n}">${n[0].toUpperCase()+n.slice(1)}</button>`).join('')+'</nav>';

function home(){page('Chess Academy','<p>Learn the idea, practise the move, then play it.</p>'
  +Object.entries(SECTIONS).map(([k,v])=>link('list/'+k,v)).join('')+link('list/all','Practice')+link('match','Play vs Bot')+link('settings','Settings'))}
function list(k){page(SECTIONS[k]||'Practice',lessons.filter(l=>k==='all'||l.section===k).map(l=>link((k==='all'?'practice/':'lesson/')+l.id,`<b>${l.title}</b><small>${l.category}, ${l.level}</small>`)).join(''))}

function lesson(id,v=0){
  const l=lessons.find(l=>l.id===id), lines=[{name:'Main line',line:l.line},...(l.variations||[])], line=lines[v].line;
  const game=new Chess(l.fen);let i=0;
  const ul=a=>'<ul>'+a.map(x=>`<li>${x}</li>`).join('')+'</ul>';
  page(l.title,`<p>${l.summary}</p><select id="var">${lines.map((x,n)=>`<option value="${n}" ${n==v?'selected':''}>${x.name}</option>`).join('')}</select><div id="bd"></div><p id="note"></p>${buttons(['previous','next','restart'])}${link('practice/'+id+'/'+v,'Practice this line')}${link('match/'+id+'/'+v,'Practice vs Bot')}<h2>Main ideas</h2>${ul(l.ideas)}<h2>Common mistakes</h2>${ul(l.mistakes)}`);
  const draw=board($('#bd'),game,{...cfg,flip:l.side==='b'});
  const show=()=>{draw();$('#note').textContent=i?`${Math.ceil(i/2)}${i%2?'.':'...'} ${line[i-1][0]}: ${line[i-1][1]}`:'Press Next to begin.'};
  bind({next:()=>{if(i<line.length){game.move(line[i++][0]);show()}},previous:()=>{if(i){game.undo();i--;show()}},restart:()=>{while(i){game.undo();i--}show()}});
  $('#var').onchange=e=>lesson(id,+e.target.value);show();
}

function practice(id,v=0){
  const l=lessons.find(l=>l.id===id), line=v>0?l.variations[v-1].line:l.line, game=new Chess(l.fen);let i=0;
  page('Practice: '+l.title,`<div id="bd"></div><p id="note"></p>${buttons(['hint','reveal','restart'])}`);
  const say=t=>$('#note').textContent=t;
  const skip=()=>{while(i<line.length&&game.turn()!==l.side)game.move(line[i++][0])};
  const ask=(t='')=>{draw();say(t+(i<line.length?' Find the next move.':' Line complete.'))};
  const draw=board($('#bd'),game,{...cfg,flip:l.side==='b'},m=>{
    if(i>=line.length)return;
    const r=game.move(m);
    if(r.san===line[i][0]){const why=line[i++][1];skip();ask('Correct. '+why)}
    else{game.undo();draw();say(`${r.san} is legal, but not this lesson's move. Try again.`)}
  });
  bind({hint:()=>{if(i<line.length){const c=new Chess(game.fen());say('Move the piece on '+c.move(line[i][0]).from+'.')}},reveal:()=>{if(i<line.length)say(`${line[i][0]}: ${line[i][1]}`)},restart:()=>practice(id,v)});
  skip();ask();
}

function match(id,v=0){
  const l=lessons.find(l=>l.id===id), line=l?(v>0?l.variations[v-1].line:l.line):[];
  const game=new Chess(l?.fen);let side=l?l.side:cfg.side, flip=cfg.flip;
  page(l?'vs Bot: '+l.title:'Free Match',`<select id="lv">${Object.keys(LEVELS).map(k=>`<option ${k===cfg.level?'selected':''}>${k}</option>`).join('')}</select><p id="note"></p><div id="bd"></div>${buttons(l?['undo','restart','flip','hint']:['undo','restart','flip','switch'])}<p id="hist"></p>`);
  const opt={...cfg,flip:(side==='b')!==flip};
  const following=()=>game.history().every((s,n)=>line[n]?.[0]===s);
  const next=()=>following()?line[game.history().length]:null;
  const status=()=>game.isCheckmate()?`Checkmate. ${game.turn()==='w'?'Black':'White'} wins.`:game.isStalemate()?'Draw by stalemate.':game.isInsufficientMaterial()?'Draw: insufficient material.':game.isThreefoldRepetition()?'Draw by repetition.':game.isDraw()?'Draw by fifty-move rule.':(game.inCheck()?'Check. ':'')+(game.turn()===side?'Your move.':'Bot is thinking…')+(line.length?(next()?' Following the lesson.':' Out of the lesson line.'):'');
  const update=()=>{draw();$('#note').textContent=status();$('#hist').textContent=game.pgn()};
  async function bot(){
    const t=++token;update();
    if(game.isGameOver()||game.turn()===side)return;
    try{
      const book=next();
      if(book){await new Promise(r=>setTimeout(r,300));if(t!==token)return;game.move(book[0])}
      else{const u=await bestMove(game.fen(),$('#lv').value);if(t!==token)return;game.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]})}
      update();
    }catch(e){if(t===token)$('#note').innerHTML=`${e.message}. <button id="retry">Retry</button>`,$('#retry').onclick=bot}
  }
  const draw=board($('#bd'),game,opt,m=>{if(game.turn()!==side||game.isGameOver())return;game.move(m);bot()});
  bind({undo:()=>{token++;game.undo();while(game.turn()!==side&&game.undo());bot()},restart:()=>match(id,v),flip:()=>{opt.flip=!opt.flip;draw()},
    ...(l?{hint:()=>{const n=next();$('#note').textContent=n?`Lesson move: ${n[0]}. ${n[1]}`:'No lesson hint here.'}}:{switch:()=>{cfg.side=side==='w'?'b':'w';match()}})});
  bot();
}

function settings(){
  const sel=(k,o)=>`<label>${k}<select data-k="${k}">${Object.entries(o).map(([v,t])=>`<option value="${v}" ${cfg[k]===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
  page('Settings',sel('level',Object.fromEntries(Object.keys(LEVELS).map(k=>[k,k])))+sel('side',{w:'White',b:'Black'})+['flip','legal','last','coords'].map(k=>`<label>${{flip:'Flip board in matches',legal:'Show legal moves',last:'Highlight last move',coords:'Show coordinates'}[k]}<input type="checkbox" data-k="${k}" ${cfg[k]?'checked':''}></label>`).join(''));
  app.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>{cfg[e.dataset.k]=e.type==='checkbox'?e.checked:e.value;try{localStorage.cfg=JSON.stringify(cfg)}catch{}});
}

const routes={list,lesson,practice,match,settings};
const route=()=>{token++;const[r,a,b]=location.hash.slice(2).split('/');(routes[r]||home)(a,b&&+b);scrollTo(0,0)};
addEventListener('hashchange',route);route();
App.addListener('backButton',()=>location.hash.length>2?history.back():App.exitApp());
