import {compileStudy} from './study-build.mjs';
import {compileSenses} from './senses-build.mjs';
import {compileAtlas} from './atlas-build.mjs';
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
const atlas=compileAtlas();
const senses=compileSenses(atlas);
const study=compileStudy(atlas,senses);
assets['/study-data.js']={type:types.js,binary:false,data:'window.PathlessStudyPack='+JSON.stringify(study)+';'};
console.log('Pathless 6 · '+study.daily.length+' daily features, '+study.focusCount+' words with selected readings');
assets['/sense-data.js']={type:types.js,binary:false,data:'window.PathlessSensePack='+JSON.stringify(senses)+';'};
console.log('Pathless 6 · '+senses.families.length+' families, '+senses.contexts+' original annotated contexts');
assets['/atlas-data.js']={type:types.js,binary:false,data:'window.PathlessAtlasPack='+JSON.stringify(atlas)+';'};
console.log('Pathless 4 · '+atlas.rows.length+' headwords, '+atlas.scenes+' alternate contexts, '+atlas.focus+' focused usage tasks');
mkdirSync('dist/server',{recursive:true});
import {runInNewContext} from 'node:vm';
const bank={};
runInNewContext(assets['/skill-bank.js'].data,{window:bank});
const source = path=>readFileSync(path,'utf8');
const code=[
  'const ASSETS='+JSON.stringify(assets)+';',
  'const PL_SKILL_ROWS='+JSON.stringify(bank.PathlessSkillCards)+';',
  'const PL_QUEUE=(()=>{const window={};'+assets['/review-queue.js'].data+'\nreturn window.PathlessReviewQueue;})();',
  assets['/classroom-core.js'].data,
  source('worker/classroom-variants.js'),source('worker/classroom-bank.js'),source('worker/classroom.js'),
  source('worker/yize-lessons.js'),source('worker/index.js')
];
writeFileSync('dist/server/index.js',code.join('\n'));
