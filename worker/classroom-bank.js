// Loaded only by teacher API. Never send this bank with the student's session.
function classroomBank() {
  const rows=[];
  function put(word,meaning,example,phrase,first,retry,later,source='自拟示例'){
    rows.push({word,meaning,example,phrase,source,questions:{first,retry,later}});
  }
  const question=(kind,text,key,options,hint,why)=>({kind,text,key,options,hint,why});
  const context=(text,key,options,hint,why)=>question('context',text,key,options,hint,why);
  const fill=(text,key,hint,why)=>question('fill',text,key,[],hint,why);
  const phrase=(text,key,options,hint,why)=>question('collocation',text,key,options,hint,why);
  put('charge','ask someone to pay','Some shops charge a fee for bags.','charge a fee',
    context('Books are free to borrow, but the library will {charge} you two dollars for each day a book is late.',
    'Ask for payment',['Fill a battery with electricity','Run towards someone','Ask for payment','Accuse someone of a crime'],
    '比较 free 和 two dollars 的关系。','but 引出转折。借书免费，逾期每天收两美元，金额是判断词义的线索。'),
    fill('Does the hotel ___ an extra fee for late checkout?','charge','以 c 开头，共 6 个字母。','an extra fee 指额外费用。Does 后用动词原形，charge a fee 表示收费。'),
    context('The repair shop will {charge} us only for the new screen. The work itself is free.',
    'Require someone to pay',['Require someone to pay','Supply electricity','Blame someone formally','Rush forward'],
    '比较屏幕与人工两项的待遇。','only for the new screen 与 free 对照，只收屏幕的钱。'));
  put('maintain','keep at the same level','Runners maintain a steady pace.','maintain a steady pace',
    fill('To finish the marathon, try to ___ a steady pace instead of starting too fast.','maintain','想想 keep at the same level。','steady 和 instead of starting too fast 都指向保持稳定的配速。to 后接动词原形。'),
    context('The greenhouse has a heater to {maintain} a temperature of 20°C, even on cold nights.',
    'Keep at a fixed level',['Raise sharply','Measure exactly','Lower slowly','Keep at a fixed level'],
    '留意即使寒夜也不变的温度。','20°C 是目标值。加热器在寒夜维持同一温度。'),
    fill('The drummer uses a metronome to ___ a constant beat throughout the song.','maintain','同义提示为 keep steady。','节拍器让节奏从头到尾保持恒定。'));
  put('attention','careful listening or watching','Please pay attention to the map.','pay attention to',
    phrase('The coach asked us to pay close attention ___ the position of our feet.','to',['at','for','to'],
    '想一想 pay attention 后如何引出对象。','pay close attention to 表示密切注意，to 是介词，后接名词或动名词。'),
    phrase('During the safety drill, please ___ attention to the exit signs.','pay',['make','pay','do'],
    '留意 attention 前的动词搭配。','pay attention to 表示留意。这里的 pay 不表示付款。'),
    phrase('While editing, Nina paid special attention ___ spelling the names correctly.','to',['to','on','at'],
    '介词后面可以跟动名词。','paid special attention to 后接 spelling。'));
  for(const [word,,pos,,meaning,example,alts,gap,forms,,,note] of PL_SKILL_ROWS){
    if(word==='maintain')continue;
    const opts=alts.split('|'),parts=forms.split('|');
    const first=context(example.replace('[','{').replace(']','}'),opts[0],
      [opts[1],opts[3],opts[0],opts[2]],'词性：'+pos+'。结合前后句推断。',note);
    const [retry,later]=classroomVariants(word,phrase,fill,context);
    put(word,meaning,example.replace(/[\[\]]/g,''),gap.replace('___',parts[0]),first,retry,later,'站内专项题库 + 自拟变式');
  }
  return rows;
}
