const G={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
export function board(el,game,opt,onMove){
  let sel=null,promo=null;
  const draw=()=>{
    const moves=sel?game.moves({square:sel,verbose:true}):[], last=game.history({verbose:true}).at(-1);
    const files=[...'abcdefgh'], ranks=[8,7,6,5,4,3,2,1];
    if(opt.flip){files.reverse();ranks.reverse()}
    el.innerHTML='<div class="board">'+ranks.map((r,y)=>files.map((f,x)=>{
      const s=f+r,p=game.get(s),c=['sq',('abcdefgh'.indexOf(f)+r)%2?'dark':'light'];
      if(s===sel)c.push('sel');
      if(opt.last&&last&&(s===last.from||s===last.to))c.push('last');
      if(opt.legal&&moves.some(m=>m.to===s))c.push('dot');
      if(game.inCheck()&&p?.type==='k'&&p.color===game.turn())c.push('check');
      return `<button class="${c.join(' ')}" data-s="${s}" aria-label="${s}">${p?`<span class="${p.color}">${G[p.type]}\uFE0E</span>`:''}${opt.coords&&(x===0||y===7)?`<small>${x===0?r:''}${y===7?f:''}</small>`:''}</button>`}).join('')).join('')+'</div>'
      +(promo?'<p>Promote to '+['q','r','b','n'].map(p=>`<button data-p="${p}">${G[p]}</button>`).join('')+'</p>':'');
  };
  el.onclick=e=>{
    const b=e.target.closest('button');if(!b||!onMove)return;
    if(b.dataset.p){const m={...promo,promotion:b.dataset.p};promo=sel=null;onMove(m);return}
    const s=b.dataset.s, m=sel&&game.moves({square:sel,verbose:true}).find(m=>m.to===s);
    if(m){if(m.promotion){promo={from:sel,to:s};draw()}else{sel=null;onMove({from:m.from,to:m.to})}return}
    sel=game.get(s)?.color===game.turn()?s:null;promo=null;draw();
  };
  draw();return draw;
}
