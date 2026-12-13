import fs from 'node:fs';
const dir='node_modules/stockfish/src', all=fs.readdirSync(dir);
fs.mkdirSync('public/engine',{recursive:true});
for(const ext of ['js','wasm']){
  const f=all.find(n=>n==='stockfish-nnue-16-single.'+ext);
  if(!f)throw Error('Stockfish '+ext+' not found in '+dir+': '+all);
  fs.copyFileSync(`${dir}/${f}`,'public/engine/sf.'+ext);
}
fs.copyFileSync('node_modules/stockfish/Copying.txt','public/engine/Copying.txt');
