import fs from 'node:fs';import {Chess} from 'chess.js';
const ids=new Set();let bad=0;
for(const dir of ['openings','defences','gambits'])for(const f of fs.readdirSync('content/'+dir)){
  const file=`content/${dir}/${f}`;
  try{
    const l=JSON.parse(fs.readFileSync(file));
    for(const k of ['id','title','category','level','side','summary','ideas','line','mistakes'])if(!l[k]?.length)throw Error('missing '+k);
    if(ids.has(l.id))throw Error('duplicate id '+l.id);ids.add(l.id);
    for(const line of [l.line,...(l.variations||[]).map(v=>v.line)]){
      const g=new Chess(l.fen);
      line.forEach(([san,why],i)=>{if(!why)throw Error(`ply ${i+1} has no explanation`);let m;try{m=g.move(san)}catch{throw Error(`illegal move ${san} at ply ${i+1}`)}if(m.san!==san)throw Error(`write ${m.san}, not ${san}`)});
    }
  }catch(e){bad++;console.error(file+': '+e.message)}
}
console.log(`${ids.size} lessons checked, ${bad} errors`);process.exit(bad?1:0);
