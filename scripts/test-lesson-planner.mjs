import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';

const read=file=>readFileSync(file,'utf8');
const window={};
runInNewContext(read('site-assets/lesson-planner.js'),{window});
const {html,rows,analyze,timing,planText}=window.PathlessLessonPlanner;
const bank=runInNewContext([
  read('site-assets/skill-bank.js'),
  'const PL_SKILL_ROWS=window.PathlessSkillCards;',
  read('worker/classroom-variants.js'),read('worker/classroom-bank.js'),
  'classroomBank()'
].join('\n'),{window:{}});
const payment={...bank[0],item:'fee'};
const energy={...payment,item:'power',meaning:'supply electricity',example:'I charge my phone.',phrase:'charge a battery'};
const maintain={...bank[1],item:'maintenance'};
const attention={...bank[2],item:'focus'};
const event=(row,stage,ok,at,extra={})=>({
  item:row.item,kind:row.questions[stage]?.kind||'context',stage,ok,at,help:false,
  void:false,flagged:false,given:'Do not export this student answer',...extra
});
const task=(list,history,overrides={})=>({
  id:'taskA',link:'studentA',created:0,title:'Review',due:1000,rows:list,history,...overrides
});
const render=tasks=>html(tasks,'Lina',2000);
const first=event(payment,'first',false,1);
const retry=event(payment,'retry',true,2);
const later=event(payment,'later',true,3);

assert.equal(render([]),'');
const pending=task([payment],[]);
assert.match(render([pending]),/收到有效首答后/);
assert.equal(analyze([pending]).pending,1);
assert(!render([pending]).includes('fromPlan'));
const mixed=task([payment,maintain,attention],[first,retry,event(maintain,'first',true,3),event(attention,'first',true,4,{help:true})]);
const a=analyze([mixed]);
assert.equal(a.counts.independent.count,2);
assert.equal(a.counts.independent.right,1);
assert.equal(a.counts.hinted.right,1);
assert.equal(a.counts.retry.right,1);
assert.equal(a.counts.later.count,0);
assert.equal(a.weak.length,2);
assert.equal(a.senses,3);
assert.equal(a.skills[0].kind,'context');
assert.equal(a.skills[0].state,'首轮答错');
assert.match(render([mixed]),/句子填空重测答对。延迟验证已到期/);
assert.match(render([mixed]),/gym will charge/);
assert(!render([mixed]).includes(first.given));
assert.match(render([mixed]),/data-do="fromPlan"/);
assert.match(render([mixed]),/data-value="taskA"/);
const candidates=rows([mixed]);
assert.equal(candidates[0].confirmed,false);
assert.equal(JSON.stringify(candidates[0].questions),'{}');
assert(!JSON.stringify(candidates).includes('studentA'));
assert(!JSON.stringify(candidates).includes(first.given));
assert.equal(candidates[1].word,'attention');
assert.equal(rows([task([payment],[first,retry,later])]).length,0);
console.log('PASS · pending work, assisted and independent counts, cross-skill retry, clean draft and delayed proof');

const flagged=task([payment,attention],[{...first,flagged:true},retry,event(attention,'first',true,1)]);
const voided=task([payment],[{...first,void:true},event(payment,'first',true,5)]);
assert.equal(analyze([flagged]).counts.retry.count,0);
assert.equal(analyze([flagged]).senses,1);
assert.match(render([flagged]),/核对争议/);
assert(!render([flagged]).includes('charge'));
assert.equal(rows([voided]).length,0);
assert.equal(analyze([voided]).counts.independent.count,1);
assert.equal(analyze([voided,voided]).counts.independent.count,1);
assert.equal(analyze([task([payment],[first,first])]).counts.independent.count,1);
assert.equal(rows([mixed,{...mixed,id:'other',link:'studentB'}]).length,0);
assert.equal(rows([{...mixed,rows:undefined}]).length,0);
assert.equal(render([{...mixed,link:'studentB'},mixed]).includes('charge'),false);
console.log('PASS · contested and voided evidence excluded, duplicate events, account and student-view isolation');

const poly=task([payment,energy],[first,event(energy,'first',false,9)]);
const demonstrated=task([payment],[event(payment,'first',true,10),event(payment,'later',true,11)],{id:'taskB'});
const lapse=task([payment],[event(payment,'first',true,12),event(payment,'later',false,13)],{id:'taskC'});
assert.equal(rows([poly]).length,2);
assert.equal(rows([poly,demonstrated]).length,1);
assert.equal(rows([demonstrated,poly])[0].meaning,'supply electricity');
assert.equal(analyze([lapse,poly,demonstrated]).skills[0].state,'延迟答错');
assert.equal(rows([lapse,poly,demonstrated])[0].meaning,payment.meaning);
assert.equal(rows([task([payment],[first,{...retry,ok:false}])]).length,1);
assert.equal(analyze([task([payment],[first,{...retry,ok:false},later])]).weak[0].kind,'fill');
assert.equal(analyze([task([payment],[first,{...retry,kind:'context'}])]).weak[0].state,'订正后待验证');
assert(!render([poly,demonstrated]).includes('gym will charge'));
console.log('PASS · multiple senses, chronology across assignments, independent skill scopes and later lapses');

const dirty={...payment,example:'<svg onload=alert(1)>',word:'<script>',meaning:'<img>'};
const hostile=task([dirty],[event(dirty,'first',false,2)],{title:'<p onclick="hi">',id:'"><img src=x>'});
const markup=html([hostile],'<b>Anonymous</b>',300);
assert(!/<img|<svg|<script|<p onclick|<b>Anonymous/.test(markup));
assert.match(markup,/&lt;img&gt;/);
const complete=bank.map((r,i)=>({...r,item:String(i)}));
for (const r of complete){
  const sample=render([task([r],[event(r,'first',false,1)])]);
  assert.match(sample,/口头例句/,r.word);
  assert(!sample.includes('undefined'));
}
const all=task(complete,complete.map((r,i)=>event(r,'first',false,i)));
assert.equal(rows([all]).length,8);
assert.equal((render([all]).match(/加练 · /g)||[]).length,3);
assert.equal(analyze([all]).weak.length,bank.length);
for(const minutes of [15,30,45,60]){
  const slots=timing(minutes);
  assert.equal(slots.length,4);
  assert.ok(slots[0].startsWith('0–'));
  assert.ok(slots[3].endsWith('–'+minutes+' 分'));
}
const copied=planText({
  textContent:'Do not export student or task profile',
  querySelector:()=>({textContent:'charge · ask someone to pay'}),
  querySelectorAll:()=>[{querySelectorAll:()=>[{textContent:'0–3 分',closest:()=>null},{textContent:'独立回忆',closest:()=>null},{textContent:'Hidden extra line',closest:()=>({})}]}]
});
assert.equal(copied,'charge · ask someone to pay\n\n0–3 分 独立回忆');
console.log('PASS · output escaping, '+bank.length+' real classroom senses mapped, 8-row cap, timetable and copy scope');

// Exercise delegated control handlers without a browser or an actual clipboard.
const listeners={},slots=Array.from({length:4},()=>({})),more=[30,45,60].map(lpExtra=>({dataset:{lpExtra},hidden:true}));
const clipboard=[],status={textContent:'',append(node){this.area=node}};
const block={
  isConnected:true,
  querySelectorAll(selector){
    if(selector==='[data-lp-min]')return slots;
    if(selector==='[data-lp-extra]')return more;
    if(selector==='.lp-agenda li')return slots.map(slot=>({querySelectorAll:()=>[{...slot,closest:()=>null}]}));
    throw Error(selector);
  },
  querySelector(selector){
    if(selector==='[data-lp-status]')return status;
    if(selector==='[data-lp-target]')return {textContent:'Only lesson data'};
    throw Error(selector);
  }
};
const mock={
  window:{},document:{
    addEventListener(k,fn){listeners[k]=fn},
    createElement(tag){assert.equal(tag,'textarea');return {setAttribute(){},select(){this.selected=true}}}
  },navigator:{clipboard:{async writeText(value){clipboard.push(value)}}}
};
runInNewContext(read('site-assets/lesson-planner.js'),mock);
listeners.change({target:{matches:()=>true,value:'45',closest:()=>block}});
assert.deepEqual(more.map(a=>a.hidden),[false,false,true]);
assert.equal(slots[3].textContent,'37–45 分');
const click={target:{closest:()=>({closest:()=>block})}};
await listeners.click(click);
assert.equal(clipboard.length,1);
assert.match(clipboard[0],/37–45 分/);
assert.match(status.textContent,/已复制/);
mock.navigator.clipboard=null;
await listeners.click(click);
assert.equal(status.area.value,clipboard[0]);
assert.ok(status.area.selected&&status.area.readOnly);
console.log('PASS · duration change, simulated clipboard success and blocked-copy fallback');
