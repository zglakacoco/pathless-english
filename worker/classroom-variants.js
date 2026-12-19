// Classroom extensions to the existing skill bank. Each entry contains
// a guided transfer question and a delayed, independent sense check.
// The teacher checks all three questions together before assignment.
function classroomVariants(word,phrase,fill,context){
  function gap(text,options,hint,why){
    const choices=options.split('|');
    return phrase(text,choices[0],choices,hint,why);
  }
  function check(text,options,why){
    const choices=options.split('|');
    return context(text,choices[0],choices,'找出能帮助判断词义的上下文。',why);
  }
  switch(word){
    case 'borrow':return [
      gap('May I borrow a helmet ___ you for the race? I will return it tonight.','from|to|of','谁拥有这顶头盔？','borrow something from someone 的主语是借入者，from 后接物主。'),
      check('I can {borrow} a camera for the weekend. The club needs it back on Monday.','Use it temporarily and return it|Buy it at a discount|Give it to the club|Take it apart','needs it back on Monday 说明相机要归还，使用权只有几天。')];
    case 'avoid':return [
      gap('We took an earlier train to avoid ___ in a long line.','waiting|to wait|waited','动作放在 avoid 后面要用什么形式？','avoid 后接动名词。提早出发是为了避免排长队。'),
      check('A cyclist swerved to {avoid} a fallen branch and rode safely past it.','Keep clear of it|Remove it|Look for it|Ride straight over it','swerved 表示急转方向，rode safely past 表明骑车人绕过了树枝。')];
    case 'require':return [
      gap('All visitors are required ___ a pass at the gate.','to show|showing|showed','留意被动结构后的动作。','be required to do something 表示按规定必须做某事。'),
      check('These labs {require} safety glasses. Students without them must stay outside.','Make something mandatory|Offer something for sale|Suggest an optional extra|Forbid something','没有眼镜就必须留在外面，说明佩戴眼镜是入内条件。')];
    case 'consider':return [
      gap('The coach will consider ___ the game indoors if it rains.','moving|to move|moved','想一想动词 consider 后的结构。','consider doing 表示考虑做某事。比赛地点还没有决定。'),
      check('Before signing the lease, we will {consider} whether the extra space is worth the rent.','Weigh the decision carefully|Reject the offer immediately|Agree without discussion|Ignore the cost','before signing 和 whether 说明还在比较空间与租金。')];
    case 'distinguish':return [
      gap('At night, the sound helps us distinguish one owl ___ another.','from|at|into','要对比两个对象。','distinguish A from B 表示区分两者。这里的依据是声音。'),
      check('Both keys look silver. A tiny red dot helps me {distinguish} the front-door key from the other one.','Tell which is which|Make an extra copy|Attach them together|Change their colour','两把钥匙外观相似，红点让人认得出哪一把开前门。')];
    case 'infer':return [
      gap('What can you infer ___ the footprints in the snow?','from|onto|across','空格后是推理的依据。','infer something from evidence 表示从证据中推断。'),
      check('No one saw the cat leave. From the open window and muddy paw prints, we can {infer} how it got out.','Reach a conclusion using evidence|Watch the event happen|Prove every detail|Give an instruction','没人目睹过程。窗户和脚印提供线索，结论仍是推断。')];
    case 'reluctant':return [
      gap('Ben was reluctant ___ his unfinished story to the class.','to read|reading|read','注意形容词后引出动作的结构。','be reluctant to do 表示不情愿做某事。'),
      check('I was {reluctant} to lend my tablet after the last one broke. I finally agreed when Mia promised to protect it.','Hesitant to agree|Excited to volunteer|Unable to remember|Required to agree','上次平板摔坏让说话者犹豫，finally agreed 表明后来才答应。')];
    case 'scarce':return [
      fill('In the dry season, fresh water becomes so ___ that each family may fill only one bucket.','scarce','想想供应不够时怎样形容水。','每家限领一桶，水供应不足。becomes 后接形容词 scarce。'),
      check('Seats on the last train were {scarce}. More than forty people waited for just two places.','Too few for the demand|Free of charge|Difficult to clean|Available to everyone','四十多人等两个座位，需求远大于供给。')];
    case 'preserve':return [
      gap('Volunteers record local songs to preserve them ___ future generations.','for|along|between','想想这些录音是为谁保留的。','preserve something for someone 表示为某人保存某物。'),
      check('The museum keeps the room dark to {preserve} the fabric. Bright light would slowly destroy its colours.','Protect it from damage|Display it more clearly|Replace it with a copy|Find out its price','强光会损坏颜色，保持昏暗是为了保护织物。')];
    case 'attribute':return [
      gap('The players attribute their victory ___ months of practice.','to|of|under','空格后是他们认为的原因。','attribute A to B 表示把结果 A 归因于 B。'),
      check('After checking the pipes, engineers {attribute} the water loss to a leak under the road.','Identify the leak as the cause|Deny that water was lost|Measure the depth of the road|Repair the damaged pipe','water loss 是结果，to 后的漏水点是工程师认定的原因。')];
    case 'verify':return [
      gap('We can verify the date ___ checking the original letter.','by|onto|until','想一想如何说明核实的方法。','by doing something 引出核实日期所用的方法。'),
      check('The cashier counted the coins twice to {verify} the total before closing the till.','Check that the amount is correct|Increase the amount|Pick an amount at random|Hide the money','重复清点的目的是核实总额，句子没有说要改变金额。')];
    case 'eligible':return [
      gap('Pupils aged twelve or older are eligible ___ the travel grant.','for|of|beside','空格后是可以申请的资助。','be eligible for 后接名词，说明符合申请资格。'),
      check('Everyone who finished the course is {eligible} to enter the draw. Only one person will win.','Allowed to take part|Guaranteed to win|Required to withdraw|Already chosen as the winner','完成课程就能参加抽奖，但只有一人获奖。资格和结果要分开。')];
    case 'allocate':return [
      gap('The council will allocate half of the budget ___ library repairs.','to|onto|past','空格后是预算的用途。','allocate resources to a purpose 表示把资源分配给某个用途。'),
      check('The farm has ten fields. We will {allocate} three to wheat and use the rest for vegetables.','Set aside for a particular use|Sell at a profit|Count again|Leave unused','十块地中划出三块种小麦，剩余土地另有用途。')];
    case 'plausible':return [
      fill('A delay at the border sounds like a ___ explanation for the late delivery, though we have no proof yet.','plausible','想想怎样形容一个说得通但没有证实的解释。','边境延误能够解释迟到，但 no proof yet 说明还未经证实。'),
      check('The missing cake might have been eaten by the dog. That sounds {plausible}, but nobody saw it happen.','Reasonable enough to believe|Proven beyond doubt|Impossible to imagine|Deliberately untrue','might 和 nobody saw 表明这只是一个说得通的猜想。')];
    case 'contradict':return [
      gap('One witness said the door was locked. Another said it was open at that same moment. Their statements contradict ___.','each other|one others|other one','两个说法之间是什么关系？','each other 表示彼此。相同时间上锁与敞开两种说法相互矛盾。'),
      check('The timetable says the last train leaves at eight. Tickets showing a nine o’clock departure on the same route and date {contradict} that claim.','Show a conflict with it|Repeat it word for word|Explain why it is true|Translate it','若同日同线路九点还有发车，八点就是末班车的说法便不成立。')];
    default: return [];
  }
}
