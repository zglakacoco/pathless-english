import {readFileSync,readdirSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const check=(ok,at)=>{if(!ok)throw Error('Study materials: '+at)};
export function compileStudy(atlas,senses,dir='content/studio'){
  const input=prefix=>readdirSync(dir).sort().filter(f=>f.startsWith(prefix+'-')&&f.endsWith('.txt'))
    .flatMap(f=>read(dir+'/'+f).trim().split(/\r?\n/)).filter(s=>s.trim()&&!s.startsWith('#'));
  const groups=new Map(senses.families);
  const levels=JSON.parse(read('site-assets/word-levels.json'));
  const junior=new Set(JSON.parse(read('site-assets/zhongkao-words.json')).words.map(r=>r.word.toLowerCase()));
  const lex={},daily=[],focus={},ipa={},singleUS={};
  const words=new Set([...atlas.rows.map(r=>r[0]),...Object.keys(levels),...junior]);
  for(const w of words){
    const [rank=0,senior=0]=Object.hasOwn(levels,w)?levels[w]:[];
    if(rank||junior.has(w)||senior)lex[w]=[rank,Number(junior.has(w)),senior];
  }
  const seen=new Set(),examples=new Map();
  const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
  const taken=new Set(senses.families.flatMap(([,rows])=>rows.flatMap(row=>row.slice(4).map(norm))));
  for(const [word,,,one,,,two] of atlas.rows){
    for(const s of [one,two])taken.add(norm(s.replace('~',word)));
  }
  for(const line of input('showcase')){
    const [w,s,...extra]=line.split('|');
    check(groups.has(w)&&!examples.has(w)&&!extra.length&&s&&!/[<>{}~]/.test(s),'reading example '+w);
    check(s.match(new RegExp('\\b'+w+'\\b','gi'))?.length===1&&!taken.has(norm(s)),w+' repeats or misses the headword');
    taken.add(norm(s));examples.set(w,s);
  }
  for(const line of input('daily')){
    const [word,ordinal,lead,detail,...extra]=line.split('|'),slot=Number(ordinal)-1;
    check(!extra.length&&groups.get(word)?.[slot]&&!seen.has(word),word+' missing reading or duplicate day');
    check(lead.length>=34&&lead.length<190&&detail?.length>=88&&detail.length<395&&!/[<>{}~]/.test(line),word+' daily length');
    check(new RegExp('\\b'+word+'\\b','i').test(lead+' '+detail),word+' is missing');
    check(examples.has(word),word+' missing daily example');
    daily.push([word,slot,lead,detail,examples.get(word)]);seen.add(word);
  }
  check(daily.length>=90&&examples.size===daily.length,'daily entries');
  for(const token of input('focus').join(' ').trim().split(/\s+/)){
    check(/^[a-z]+:[1-4]{1,4}$/.test(token),'invalid focus '+token);
    const [w,indices]=token.split(':');
    const selected=[...indices].map(c=>Number(c)-1);
    check(groups.has(w)&&!focus[w]&&new Set(selected).size===selected.length&&selected.every(i=>groups.get(w)[i]),'unmatched focus '+token);
    focus[w]=selected;
  }
  for(const line of input('sounds')){
    const [id,uk,us=uk,...extra]=line.trim().split(/\s+/);
    const [w,tag]=id.split(':');
    check(groups.has(w)&&!extra.length&&!Object.hasOwn(ipa,id)&&/^[a-z]+(?::[1-4nvarp])?$/.test(id)&&uk&&us&&!/[<>{}/]/.test(line),'IPA '+line);
    if(tag&&/[1-4]/.test(tag))check(groups.get(w)?.[Number(tag)-1],'reading '+line);
    ipa[id]=[uk,us];
  }
  for(const word of groups.keys())check(Object.hasOwn(ipa,word),'missing IPA '+word);
  check(Object.keys(focus).length>=600,'insufficient selected readings');
  // An existing single US pronunciation can supplement words outside
  // the contrastive pronunciation set. Never label it as a UK transcription.
  for(const file of readdirSync('site-assets').filter(f=>/^lexicon-[a-z]\.json$/.test(f))){
    const data=JSON.parse(read('site-assets/'+file));
    for(const [word,r] of Object.entries(data)){
      if(/^\/[^/,]{1,35}\/$/.test(r.i)&&!ipa[word])singleUS[word]=r.i.slice(1,-1);
    }
  }
  return {version:1,daily,lex,focus,focusCount:Object.keys(focus).length,ipa,singleUS};
}
