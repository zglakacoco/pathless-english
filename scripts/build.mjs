import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const types={json:'application/json; charset=utf-8',html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg',mp4:'video/mp4',svg:'image/svg+xml'};
const assets={};
for(const file of readdirSync('site-assets')){
  const ext=file.split('.').pop();
  if(!types[ext])continue;
  const bytes=readFileSync('site-assets/'+file);
  const binary=ext==='jpg'||ext==='mp4';
  assets['/'+file]={type:types[ext],data:binary?bytes.toString('base64'):bytes.toString('utf8'),binary};
}
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\n'+readFileSync('worker/yize-lessons.js','utf8')+'\n'+readFileSync('worker/index.js','utf8'));
