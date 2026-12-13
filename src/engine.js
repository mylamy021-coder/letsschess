import {LEVELS} from './config.js';
let w, ready, queue=Promise.resolve();
const wait=(test,ms=15000)=>new Promise((res,rej)=>{
  const t=setTimeout(()=>fail('Engine timed out'),ms);
  const fail=m=>{clearTimeout(t);w?.terminate();w=ready=null;rej(Error(m))};
  w.onmessage=e=>{if(test(String(e.data))){clearTimeout(t);res(String(e.data))}};
  w.onerror=()=>fail('Engine failed to load');
});
function init(){
  return ready??=(async()=>{w=new Worker('engine/sf.js');let p=wait(l=>l==='uciok');w.postMessage('uci');await p;p=wait(l=>l==='readyok');w.postMessage('setoption name Use NNUE value false');w.postMessage('isready');await p})();
}
// Searches run one at a time; callers discard stale results.
export function bestMove(fen,level){
  const run=async()=>{await init();const c=LEVELS[level];
    w.postMessage('setoption name Skill Level value '+c.skill);
    w.postMessage('position fen '+fen);
    const p=wait(l=>l.startsWith('bestmove'));
    w.postMessage(`go depth ${c.depth} movetime ${c.time}`);
    return (await p).split(' ')[1]};
  return queue=queue.catch(()=>{}).then(run);
}
