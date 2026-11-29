import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs';
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',jpg:'image/jpeg'};
const assets={};
for(const file of readdirSync('site-assets')){
  const ext=file.split('.').pop();
  if(!types[ext])continue;
  const bytes=readFileSync('site-assets/'+file);
  assets['/'+file]={type:types[ext],data:ext==='jpg'?bytes.toString('base64'):bytes.toString('utf8'),binary:ext==='jpg'};
}
mkdirSync('dist/server',{recursive:true});
writeFileSync('dist/server/index.js','const ASSETS='+JSON.stringify(assets)+';\n'+readFileSync('worker/yize-lessons.js','utf8')+'\n'+readFileSync('worker/index.js','utf8'));
