/* Targets are possible causes of an incorrect answer. Students confirm them before practice. */
(()=>{
const targets = [
 ['assumption','a belief accepted without proof','The plan depended on the assumption that the bus would arrive on time.'],
 ['illustrate','to explain something through an example','The teacher used two tires to illustrate how friction works.'],
 ['bond','a close connection between people','Working together strengthened the bond between the students.'],
 ['innovative','introducing a new idea or method','Her innovative lesson turned a parking lot into a physics lab.'],
 ['design','the way a study is planned','Giving each reader eight reviews was part of the study design.'],
 ['glowing','full of praise','Despite the long wait, she wrote a glowing review of the food.'],
 ['dispassionate','calm and free from strong emotion','He gave a dispassionate account of a disappointing stay.'],
 ['detect','to discover that something is present','Even a careful reader may fail to detect a fake review.'],
 ['duration','the length of time something lasts','The researchers measured the duration of carbon storage.'],
 ['initially','at the beginning','Initially the software tracked animals. Later it was used to study plants.'],
 ['desirable','worth having','Deep roots are a desirable feature in these plants.'],
 ['interdisciplinary','involving several fields of study','The interdisciplinary team brought biologists and programmers together.'],
 ['latter','the second of two things mentioned','Was he tired or bored? He said the latter was true.'],
 ['engaged','paying attention and taking part','Her eyes followed the words, but her mind was hardly engaged.'],
 ['relate','to connect one thing with another','Try to relate the new idea to something you already know.'],
 ['regression','a return to an earlier point','In this passage, regression means going back over lines already read.'],
 ['comprehension','understanding what something means','Summarizing each paragraph helped her check her comprehension.'],
 ['dream','a strong hope for the future','Running her own farm was a childhood dream.'],
 ['career','the work someone pursues over time','She hoped to start a career in tourism.'],
 ['difficult','hard to do or achieve','Finding a job proved more difficult than expected.'],
 ['hire','to give someone a paid job','She hoped a local business would hire her.'],
 ['idea','a thought or plan','The idea of opening a farm shop seemed promising.'],
 ['take root','to become established','The idea began to take root as she talked it over.'],
 ['propose','to suggest a plan for consideration','She decided to propose a weekend market to her family.'],
 ['refuse','to say no to a request','The owners may refuse to rent the land if the risk is too high.'],
 ['manage','to succeed in doing something difficult','Could she manage to get permission before spring?'],
 ['admittedly','used to acknowledge a point before adding another','Admittedly, I was nervous, but I went ahead with the plan.'],
 ['destination','a place people travel to','The farm became a popular destination for families.'],
 ['let alone','used to introduce something even less likely','He had never visited a farm, let alone worked on one.'],
 ['leave','to go away from a place','Visitors leave the city for a day in the fields.'],
 ['appreciation','recognition of the value of something','The visit gave them a new appreciation for farm work.'],
 ['reconnect','to form a connection again','She returned to reconnect with her farming roots.']
];
const answers='BDCAADBDABCCBECFGDACCBBA BDBDABCD'.replace(/ /g,'');
const evidenceKey=id=>'pathless-manual-'+id+'-paper-evidence';
const read=(key,fallback)=>JSON.parse(window.PathlessStorage.getItem(key)||JSON.stringify(fallback));
const id=()=>document.querySelector('#bankLearner')?.value;
function custom(word,definition,sentence) {
 const alternatives=targets.filter(row=>row[0]!==word);
 return ['词义识别','语境理解'].map((type,i)=>({
   id:'paper-'+word+'-'+i,word,type,band:2,
   stem:i?sentence:word,question:i?'句中目标词 '+word+' 表达什么意思？':'Which meaning fits “'+word+'”?',
   options:[definition,...alternatives.slice((word.length+i)%18,(word.length+i)%18+3).map(row=>row[1])],
   answer:definition,explanation:word+' 在此处表示 '+definition+'。 '+sentence
 }));
}
function priority(){
 const learner=id();if(!learner)return [];
 const evidence=read(evidenceKey(learner),{}), stats=read('pathless-assessment-'+learner,{}).words||{};
 return [...new Set([...Object.keys(evidence),...Object.keys(stats).filter(w=>stats[w].weak)])]
 .filter(w=>stats[w]?.weak||!stats[w]||(stats[w].types||[]).length<2);
}
window.PathlessPaper={
 recommend(choices,type,dates){
   const words=priority(), result=[];
   for(const word of words){
     const entry=read(evidenceKey(id()),{})[word];
     const pool=[...choices.filter(q=>q.word===word),...(entry?.definition?custom(word,entry.definition,entry.sentence):[])]
       .filter(q=>type==='all'||q.type===type).sort((a,b)=>(dates[a.id]||0)-(dates[b.id]||0));
     if(pool.length)result.push(pool[0])
   }
   return result.sort((a,b)=>(dates[a.id]||0)-(dates[b.id]||0)).slice(0,6)
 }
};
document.addEventListener('DOMContentLoaded',()=>{
 if(window.PathlessEntry!=='student')return;
 const card=document.createElement('section');card.className='card';card.style.cssText='margin:16px 0;padding:20px';
 card.innerHTML='<h3>我的词汇学习档案</h3><p data-summary></p><button class="btn" data-practice>按档案自测</button> <button class="btn secondary" data-import>导入错题</button><div data-body hidden><h4>从作业或试卷找重点词</h4><p>上传错题所在页，或粘贴做错题目的原句。选出影响答题的词；推理失误可跳过。</p><input aria-label="上传错题" type="file" accept=".txt,image/jpeg,image/png,image/webp"><p><textarea aria-label="错题原句" rows="4" style="width:100%" placeholder="粘贴错题原句，或修改识别结果"></textarea></p><button data-find class="btn secondary">从原句提取词汇</button><details><summary>本次校测 · 按错题号定位</summary><p>输入做错或不确定的题号（24–55），例如 29、33。</p><input data-nos aria-label="错题号"><button data-exam>匹配考点</button></details><p role="status"></p><div data-list></div><button class="btn" data-save hidden>将勾选词加入档案</button></div>';
 document.querySelector('#student').prepend(card);
 const at=s=>card.querySelector(s),note=at('[role=status]'),list=at('[data-list]'),area=at('textarea');
 const learner=()=>id(),summary=()=>{at('[data-summary]').textContent=priority().length?'待复习 · '+priority().map(w=>{const r=read(evidenceKey(learner()),{})[w];return w+'（'+(r?r.source+(r.number?' '+r.number:''):'自测')+'）'}).join('、'):'完成自测或导入错题后，这里会显示重点复习词。'};
 summary();document.querySelector('#testMode').value='adaptive';window.addEventListener('pathless-answer',summary);at('[data-import]').onclick=()=>at('[data-body]').hidden=!at('[data-body]').hidden;
 at('[data-practice]').onclick=()=>{document.querySelector('#testMode').value='adaptive';document.querySelector('#testType').value='all';document.querySelector('#testStart').click();document.querySelector('#testStage').scrollIntoView()};
 let candidates=[],source='作业错题';
 function display(rows){
   candidates=rows;list.replaceChildren();
   for(const row of rows){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';label.style.cssText='display:block;padding:6px';label.append(check,' '+row.word+' · '+row.definition+(row.number?'（第 '+row.number+' 题）':''));list.append(label)}
   at('[data-save]').hidden=!rows.length;note.textContent=rows.length?'勾选确实影响答题的词。':'没有匹配到可练习的词。可补充错题原句或使用校测题号。';
 }
 at('[data-exam]').onclick=()=>{source='校测错题';const ns=[...new Set((at('[data-nos]').value.match(/\d+/g)||[]).map(Number))].filter(n=>n>=24&&n<=55);display(ns.map(n=>{const [word,definition,sentence]=targets[n-24];return {word,definition,sentence,number:n}}))};
 const dict=new Map();async function extract(){
   const words=[...new Set((area.value.toLowerCase().match(/[a-z]+/g)||[]).filter(w=>w.length>2))];const rows=[];
   const chars=[...new Set(words.map(w=>w[0]))];await Promise.all(chars.map(async c=>{if(!dict.has(c)){const res=await fetch('/lexicon-'+c+'.json');if(res.ok)dict.set(c,await res.json())}}));
   for(const [word,definition,sentence] of targets.filter(([w])=>w.includes(' ')&&area.value.toLowerCase().includes(w)))rows.push({word,definition,sentence});
   for(const word of words){const forms=[word,word.replace(/ies$/,'y'),word.replace(/s$/,''),word.replace(/ed$/,''),word.replace(/d$/,''),word.replace(/ing$/,'')];let item;for(const w of forms){const t=targets.find(x=>x[0]===w)||[w,...(dict.get(w[0])?.[w]?.t?.[0]||[])];if(t.length===3)item={word:w,definition:t[1],sentence:t[2]};else if(t.length>=5)item={word:w,definition:t[1],sentence:t[4]};if(item)break}if(item&&!rows.some(x=>x.word===item.word))rows.push(item)}
   source='作业错题';display(rows)
 }
 at('[data-find]').onclick=()=>extract().catch(()=>note.textContent='词典暂时读取失败，请重试。');
 at('input[type=file]').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;display([]);area.value='';try{
   if(f.name.toLowerCase().endsWith('.txt'))area.value=await f.text();
   else{note.textContent='正在本机识别英文图片…';if(!window.Tesseract)await new Promise((ok,fail)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';s.onload=ok;s.onerror=fail;document.head.append(s)});const r=await window.Tesseract.recognize(f,'eng');area.value=r.data.text}
   note.textContent='请只保留做错或不确定的题目，再提取词汇。'
  }catch{note.textContent='识别失败，可粘贴错题文字或按校测题号导入。'}
 };
 at('[data-save]').onclick=()=>{const learnerId=learner();if(!learnerId)return;const data=read(evidenceKey(learnerId),{});let n=0;
 list.querySelectorAll('input').forEach((ck,i)=>{if(ck.checked){const r=candidates[i];data[r.word]={...r,source};n++}});
 if(!n){note.textContent='请先勾选词汇。';return}
 window.PathlessStorage.setItem(evidenceKey(learnerId),JSON.stringify(data));summary();at('[data-save]').hidden=true;note.textContent='已更新档案，可开始自测。'
 };
 // Previously submitted answers supply candidate words for the learner to confirm.
 const oldWrong=[];for(const [start,end] of [[24,27],[28,31],[32,35],[36,40],[41,55]]){
 const last=read('pathless-school-dec26-'+start,[]).at(-1)||{};
 for(let n=start;n<=end;n++)if(last[n]&&last[n]!==answers[n-24])oldWrong.push(n)
 }
 at('[data-nos]').value=oldWrong.join('、');
 if(new URLSearchParams(location.search).has('reading'))at('[data-body]').hidden=false;
})
})();
