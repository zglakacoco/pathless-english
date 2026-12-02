// Original bilingual activities aligned to the opening units of the two coursebooks.
(() => {
  const lessons = {
    economics: [
      ['Ch 1 · p.2','从约束推出选择','scarcity 稀缺性 · limited resources 有限资源 · competing wants 相互竞争的需求','A school has one spare room. Both the chess club and the choir need it at noon.','Which fact creates scarcity here?',['Two groups need the same room at the same time.','The school charges no fee.','One activity involves more pupils.'],'Name the resource, identify the competing wants, then explain why a choice is necessary.','The room is limited. Both clubs want it at noon, so the school must choose how to allocate it.','若合唱团改在下午排练，午间的这项冲突还存在吗？','这两个社团可以错时使用同一间教室，这项具体冲突随之消失。'],
      ['Ch 2 · p.10','按生产中的作用分类','land 土地及自然资源 · labour 劳动 · capital 资本品 · enterprise 企业家才能','A baker rents a field to grow wheat, hires two assistants and buys an oven.','Which item is capital in this case?',['The oven used to bake bread','The field used to grow wheat','The assistants’ working hours'],'Classify each input by its role. Explain why paying for an input does not automatically make it capital.','The oven is a produced tool used to make bread, so it is capital. The field is land and the assistants provide labour.','如果烤箱是租来的，它的生产要素类别会改变吗？','不会。烤箱依然是生产中使用的人造设备。'],
      ['Ch 3 · p.23','给可行方案排序','opportunity cost 机会成本 · alternative 备选方案 · forgone 被放弃的','You have one free hour. Your first choice is football, your second is chess and your third is reading. Each takes an hour.','If you play football, what is your opportunity cost?',['Playing chess','Playing chess and reading together','Playing football'],'Identify the constraint, rank feasible alternatives, then name the best one given up.','I can choose only one activity. If I play football, I give up chess, my next best alternative.','棋社临时关闭，其他偏好不变。再选足球的机会成本是什么？','阅读。棋类活动已经不可行，不能再充当次优选择。'],
      ['Ch 4 · p.32','从产出组合读取取舍','production possibility curve 生产可能性曲线 · attainable 可达到的 · capacity 生产能力','Two efficient weekly outputs are A: 8 desks and 4 chairs, and B: 6 desks and 10 chairs. Resources and technology stay fixed.','What does moving from A to B cost per extra chair on average?',['One third of a desk','Three desks','Two desks per chair'],'Calculate both changes, divide output forgone by output gained, and label the units.','Output rises by 6 chairs and falls by 2 desks. The average cost is 2/6 of a desk per extra chair.','若反过来从 B 到 A，每多生产一张桌子的平均机会成本是多少？','放弃 6 把椅子换取 2 张桌子，平均为每张桌子 3 把椅子。']
    ],
    math: [
      ['Ch 1 · §1.2 · p.6','从分组条件选择公因数','factor 因数 · multiple 倍数 · highest common factor 最大公因数','Pack 18 red counters and 24 blue counters into identical bags. Use every counter. Each bag must have the same contents.','Which calculation gives the largest possible number of bags?',['Find the highest common factor of 18 and 24.','Find the lowest common multiple of 18 and 24.','Divide 24 by 18.'],'Identify what must divide both totals, find the largest such number, then check one bag.','Six divides both totals. Each of the six bags contains 3 red and 4 blue counters. No larger number divides both 18 and 24.','如果题目改成两盏灯每 18 秒和 24 秒闪一次，同时闪过后多久再相遇？','这次求共同周期，用最小公倍数，答案是 72 秒。'],
      ['Ch 2 · §2.1–2.2 · pp.40–43','把文字关系写成代数式','unknown 未知量 · expression 代数式 · substitute 代入','A taxi charges a fixed fee of 4 dollars plus 3 dollars per kilometre. Let k be the distance in kilometres.','Which expression represents the fare in dollars?',['4 + 3k','4k + 3','7k'],'Define the variable, separate fixed and changing quantities, and test a simple value.','The fixed fee is 4. Each kilometre adds 3, so the fare is 4 + 3k. At k = 2 the fare is 10 dollars.','若每公里涨到 5 美元，起步费不变，式中哪一部分改变？','系数从 3 变为 5，常数项仍为 4。新式子为 4 + 5k。'],
      ['Ch 3 · §3.1–3.2 · pp.72–86','用几何性质建立等式','interior angle 内角 · isosceles triangle 等腰三角形 · base angle 底角','An isosceles triangle has a vertex angle of 40°. Its two base angles are equal.','Which equation gives one base angle x?',['2x + 40 = 180','x + 40 = 180','2x = 180 + 40'],'State the angle property, form an equation, solve, then check the sum.','The base angles are equal and the three interior angles total 180°. Hence 2x + 40 = 180 and x = 70°.','如果 40° 指的是一个底角，顶角是多少？','另一个底角也是 40°，顶角为 180° − 80° = 100°。'],
      ['Ch 4 · §4.1–4.3 · pp.110–125','按变量类型选择图表','categorical data 分类数据 · frequency 频数 · bar chart 条形图','Pupils name one favourite sport. Football receives 12 votes, tennis 8 and swimming 5.','Which display best compares the counts across sports?',['A bar chart with one bar per sport','A time-series graph with dates on the horizontal axis','A scatter diagram of two numerical variables'],'Identify the variable, choose the display, and make a comparison supported by numbers.','Favourite sport is categorical. A bar chart compares frequencies. Football received four more votes than tennis.','“大多数同学选足球”成立吗？请用票数解释。','足球票数最多，但只有 12/25，少于一半。可以说 most popular，不能说 a majority。']
    ]
  };
  window.PathlessCoursebookLabs = function mount(host,subject,student) {
    const rows=lessons[subject];
    if(!rows)return;
    const root=document.createElement('details');
    root.className='notice';root.open=true;
    root.innerHTML='<summary><strong>教材同步 · 学科推理工作坊</strong></summary><label>选择章节 <select></select></label><div class="lab-task"></div>';
    host.prepend(root);
    const picker=root.querySelector('select'), task=root.querySelector('.lab-task');
    rows.forEach(([ref,title],i)=>picker.add(new Option(ref+' · '+title,i)));
    const storageKey='pathless-subjects-'+student;
    function state(){try{return JSON.parse(window.PathlessStorage.getItem(storageKey))||{topics:{},history:[]}}catch{return {topics:{},history:[]}}}
    const local={};
    function draw(){
      const [ref,title,terms,caseText,question,options,steps,model,transfer,solution]=currentCase();
      function currentCase(){
        const chapter=picker.selectedIndex,base=rows[chapter];
        if(subject!=='economics')return base;
        const turn=(student?state().caseTurns:local)?.[chapter]||0;
        const alternatives=window.PathlessEconCases[chapter], n=turn%(alternatives.length+1);
        return n===alternatives.length?base:[...base.slice(0,3),...alternatives[n]];
      }
      task.innerHTML='<h3>'+title+'</h3><p>'+terms+'</p><blockquote>'+caseText+'</blockquote><b>'+question+'</b><div class="subject-actions"></div><div class="lab-result" aria-live="polite"></div>';
      const result=task.querySelector('.lab-result');
      const ordered=[...options];
      for(let i=ordered.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ordered[i],ordered[j]]=[ordered[j],ordered[i]]}
      for(const choice of ordered) {
        const btn=document.createElement('button');btn.className='btn secondary';btn.textContent=choice;
        btn.onclick=()=>{
          task.querySelectorAll('button').forEach(b=>b.disabled=true);
          result.innerHTML='<p><b>'+(choice===options[0]?'判断正确。':'再看判断依据。')+'</b> '+options[0]+'</p><p>'+steps+'</p><label>用英文解释你的推理<textarea rows="2" style="display:block;width:100%"></textarea></label><details><summary>对照英文示范</summary><p>'+model+'</p></details><p><b>换个条件</b>　'+transfer+'</p><label>写下或向老师口述你的判断<textarea rows="2" style="display:block;width:100%"></textarea></label><details><summary>核对迁移思路</summary><p>'+solution+'</p></details>';
        if(subject==='economics'){
            const chapter=picker.selectedIndex, data=state(), turns=student?(data.caseTurns||={}):local;
            turns[chapter]=(turns[chapter]||0)+1;
            if(student)window.PathlessStorage.setItem(storageKey,JSON.stringify(data));
            const next=document.createElement('button');next.className='btn secondary';next.textContent='同章下一案例';next.onclick=draw;result.append(next);
          }
        };task.querySelector('.subject-actions').append(btn);
      }
    }
    picker.onchange=draw;draw();
  };
})();
