import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

class Element {
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.textContent=''}
  append(child){this.children.push(child)}
  prepend(child){this.children.unshift(child)}
  replaceChildren(){this.children=[]}
  setAttribute(){}
  focus(){}
  showModal(){}
  find(match){
    if(match(this))return this;
    for(const child of this.children){const found=child.find(match);if(found)return found}
  }
  querySelector(tag){return this.find(node=>node.tag===tag)}
}
const host=new Element('section'), body=new Element('body'), listeners=[];
const context={
  window:{PathlessEntry:'student',PathlessStorage:{getItem:()=>null,setItem(){assert.fail('Unexpected storage write')}}},
  document:{head:new Element('head'),body,createElement:tag=>new Element(tag),querySelector:()=>host},
  addEventListener:(event,listener)=>listeners.push(listener),
  fetch:async()=>({ok:true,json:async()=>[]}),URLSearchParams,location:{search:''},setTimeout(){}
};
runInNewContext(readFileSync('site-assets/my-reading.js','utf8'),context);
for(const listener of listeners)listener();
host.find(node=>node.id==='myLaunch').onclick();
const byText=text=>body.find(node=>node.textContent===text);
body.querySelector('textarea').value='An unfinished draft';
byText('先练三题 · 读句找线索').onclick();
byText('返回精读').onclick();
assert.equal(body.querySelector('textarea').value,'An unfinished draft');
byText('先练三题 · 读句找线索').onclick();
for(const [i,[answer,clue]] of [['要求','at the gate'],['选择','Before we choose'],['保持','it stays the same']].entries()){
  assert.equal(byText(clue),undefined);
  const first=byText(answer);
  first.onclick();first.onclick();
  const second=byText(clue);
  second.onclick();second.onclick();
  const submit=byText('提交判断');
  assert.equal(submit.disabled,false);
  if(i===1)byText('考虑').onclick();
  submit.onclick();submit.onclick();
  byText(i===2?'查看小结':'下一题').onclick();
}
assert.ok(byText('首次词义判断 2 / 3 · 原文线索 2 / 3'));
assert.ok(byText('改判 1 题 · 提交时词义正确 3 / 3'));
byText('换句再练 · 2 题').onclick();
assert.ok(byText('哪处原文最能说明 require 的意思？'));
const firstTransfer=byText('must carry one');
firstTransfer.onclick();firstTransfer.onclick();
byText('下一道换句练习').onclick();
assert.ok(byText('consider 在新句中是什么意思？'));
byText('购买').onclick();
assert.ok(byText('换句练习答对 1 / 2，首轮得分单独保留。'));
byText('回到我的精读').onclick();
byText('先练三题 · 读句找线索').onclick();
for(const [answer,clue,next] of [['要求','everyone must show one','下一题'],['考虑','Before we choose','下一题'],['保持','it stays the same','查看小结']]){
  byText(answer).onclick();
  const submit=byText('提交判断');
  assert.equal(submit.disabled,true);
  submit.onclick();
  assert.equal(byText(next),undefined);
  byText(clue).onclick();submit.onclick();byText(next).onclick();
}
assert.ok(byText('首次词义判断 3 / 3 · 原文线索 3 / 3'));
assert.equal(body.find(node=>node.textContent.startsWith('换句再练')),undefined);
byText('回到我的精读').onclick();
assert.equal(body.querySelector('textarea').value,'An unfinished draft');
console.log('Reading warmup: two-step answers, scoring, duplicate clicks, draft return and zero writes passed.');
