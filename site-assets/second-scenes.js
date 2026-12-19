// Additional unseen scenes for delayed transfer. Keep the sense IDs aligned
// with transfer-bank.js. Choice 0 is the key; trap explains choice 1.
window.PathlessSecondScenes = (() => {
  const scene = (text, choices, clue, hint, why, trap) => ({
    type:'transfer', text, options:choices.split('|'), hint, why, clue, trap
  });

  return {
    'charge-fee': scene(
      'Does the café {charge} customers for using the power sockets? My bill shows £1 for electricity as well as £2 for tea.',
      'make customers pay for using them|put electricity into customers’ phones|return money to customers|sell new sockets to customers',
      'My bill shows £1 for electricity',
      '注意动词后面接的是人还是设备，再看账单。',
      '账单把电费和茶钱分开列出。charge customers for 后面说明向顾客收费的项目。',
      'power sockets 容易让人想到充电，但 charge 的宾语是 customers。要表达给手机充电，宾语应是 phones。'),

    'maintain-level': scene(
      'Whenever water evaporates from the fish tank, a valve lets in just enough to {maintain} the water level at the blue line.',
      'keep the level at a fixed point|make the level rise above the line|mark a new level on the glass|measure the amount lost each day',
      'just enough',
      '每次补水后，水面应该停在哪里？',
      '蒸发使水位下降，阀门只补足失去的水量，让水位始终对准蓝线。',
      '水面在补水时会上升，但 at the blue line 给出了终点。超过蓝线就补多了。'),

    'attention-focus': scene(
      'The guide drew our {attention} to a tiny footprint in the rock. Until she pointed it out, we had all walked straight past it.',
      'our focus|our respect for the guide|our knowledge of rocks|our walking speed',
      'Until she pointed it out',
      '比较导游伸手指之前和之后，大家看到了什么。',
      '大家先前都没发现脚印。draw our attention to 表示把大家的注意力引向某个地方。',
      '导游帮大家看到了脚印。句子没有评价导游本人，也没有提到大家是否钦佩她。'),

    'charge-power': scene(
      'This radio has no plug. Turn the handle for a minute to {charge} the battery, and you can listen for ten minutes after you stop.',
      'give the battery power for later use|check how much power the battery has|remove the battery from the radio|pay for a minute of radio time',
      'after you stop',
      '手柄停止转动后，收音机靠什么继续工作？',
      '手摇一分钟后还能收听十分钟，说明转动手柄时，电能已经储存在电池里。',
      '查看剩余电量只能得到一个读数。这里转动手柄后，收音机能继续播放。'),

    'consider-choice': scene(
      'Both towns want to host the race. We should {consider} each offer before we decide which town gets it.',
      'look at the good and bad points of each offer|choose both towns to hold the race|ask both towns to pay us|tell each town the race is off',
      'before we decide',
      '最后由哪座城镇主办，已经决定了吗？',
      '主办地还没选定。consider each offer 是在决定前权衡两份提议。',
      'which town 表明最终只选一座城镇。认真考虑两份提议并不表示两份都接受。'),

    'require-condition': scene(
      'Some websites {require} a password of at least twelve characters. The “Next” button stays grey if you enter only eleven.',
      'make twelve characters the minimum allowed|set twelve characters as the exact length|offer to choose the password for you|accept any length you prefer',
      'at least twelve characters',
      '想一想输入十一位和十三位时，哪一种违反了长度规定。',
      'require 把密码长度规定为使用条件。至少十二位是最低要求，十一位就无法继续。',
      'at least 给出下限。十三位也满足这条长度规定，所以不能理解成必须恰好十二位。'),

    'scarce-supply': scene(
      'Last year the village had 40 empty homes. After a factory opened nearby, homes became {scarce}, even though builders had added 20 more.',
      'too few for all the people seeking one|fewer in total than the year before|too old to be repaired|less costly than before',
      'even though builders had added 20 more',
      '比较房屋总量的变化和找房人数可能发生的变化。',
      '房屋总量增加了，工厂开业后仍然不够住。scarce 要比较可用数量和需求。',
      '建筑商又增加了二十套房。住房紧缺可以源于需求上升，即使房屋总数没有下降。'),

    'allocate-resource': scene(
      'The rescue crew has fuel for five hours of flying. They must {allocate} one hour’s worth to the return trip before planning the search.',
      'set aside enough fuel to fly back|use up the return fuel before searching|buy more fuel for the search|measure the distance to the base',
      'one hour’s worth to the return trip',
      '五小时的燃料中，哪一份不能拿来搜索？',
      '机组先划出够返航一小时的燃料，搜索最多能用余下四小时的燃料。',
      'before planning 说的是分配燃料的时间。若在搜索前就烧掉这部分燃料，返程就没有保障了。'),

    'borrow-return': scene(
      'The museum will {borrow} a painting from a family for its summer show. In September it will hang in the family’s home again.',
      'take the painting on loan for the summer|lend the painting to the family for the summer|buy the painting for its collection|make a copy of the family’s painting',
      'in the family’s home again',
      '谁原本拥有这幅画？暑假里画会在哪里？',
      '画原来属于这个家庭，暑假在博物馆展出，九月回到家中。博物馆是借入方。',
      'lend 的主语是借出方。这里是博物馆从家庭借入，from 之后才是物主。'),

    'avoid-steer-clear': scene(
      'Many birds fly high above the city to {avoid} the tall glass buildings. Lower down, they might hit the windows.',
      'stay safely away from the buildings|fly closer for a better look|make the buildings easier to see|find a place to land on a roof',
      'they might hit the windows',
      '鸟为什么要改变飞行高度？',
      '低空飞行有撞窗的危险。飞到楼顶上方能让鸟远离这些障碍物。',
      '靠近观察会增加撞窗风险。high above 描写的是把距离拉开的路线。'),

    'infer-clues': scene(
      'The menu lists no prices. From the line “Please leave whatever you can afford,” I {infer} that each diner decides how much to pay.',
      'reach that conclusion from what the menu suggests|read a fixed price printed on the menu|tell the owner how much to charge|ask a diner to explain the rules',
      'Please leave whatever you can afford',
      '区分菜单上实际印出的文字和读者据此得出的结论。',
      '菜单让顾客按自身情况付钱。说话人据此推断，金额由每位顾客自己决定。',
      '开头已经说明菜单没标价。读者看到的是付款提示，无法直接读出一个固定金额。'),

    'distinguish-difference': scene(
      'The two engines sound alike at first. A mechanic can {distinguish} them by the short whistle that only the older one makes.',
      'identify which engine is which|decide which engine runs better|make both engines sound alike|silence both engines at once',
      'only the older one makes',
      '这声短哨音告诉技工的是发动机的身份，还是性能？',
      '只有旧发动机会发出短哨音，技工凭这个声音就能分辨两台机器。',
      '识别出新旧不能直接判断性能好坏。句中没有比较速度、油耗或故障率。'),

    'reluctant-hesitant': scene(
      'The team doctor said I could play again. I was still {reluctant} to run at full speed, though, because I feared another injury.',
      'not quite willing to sprint|forbidden by the doctor to sprint|certain that I would win|unable to remember the rules',
      'because I feared another injury',
      '把医生的意见和球员自己的感受分开看。',
      '医生允许复赛，球员自己仍担心再次受伤，所以不太愿意全速跑。',
      '开头的 could play again 表明已获准上场。犹豫来自球员自己的担心。'),

    'preserve-protect': scene(
      'To {preserve} the footprints left in the ancient clay, the builders raised a walkway so visitors could pass without stepping on them.',
      'protect the footprints from damage|make the footprints easier to follow|copy the footprints onto the walkway|work out how old the footprints are',
      'without stepping on them',
      '架高步道以后，游客的鞋底碰不到什么？',
      '游客可以从上方走过，不会踩坏古老的足迹。这里的目的在于保护足迹。',
      '句中强调游客不会踩到足迹。没有说要让游客沿着脚印追踪一条路线。'),

    'attribute-cause': scene(
      'The coach and the captain disagree about why the team is winning. “I {attribute} our success to better sleep,” says the coach. The captain credits a new formation.',
      'believe better sleep helps explain the wins|believe winning helps the players sleep better|doubt the players have been winning|say the new formation caused the wins',
      'why the team is winning',
      '找出教练要解释的结果，再看 to 后面是什么。',
      '教练把胜利归功于更好的睡眠。attribute 的宾语是要解释的结果，to 后面接他认定的原因。',
      '把胜利看成改善睡眠的原因，正好把教练所说的因果方向颠倒了。'),

    'verify-accuracy': scene(
      'A video claims to show last night’s storm. To {verify} the claim, a reporter looks for older copies of the footage online.',
      'find out whether the claim is true|assume the claim is true and share it|make the video play more clearly|predict when the next storm will hit',
      'looks for older copies',
      '如果上个月就有人发过这段视频，会怎样影响这条消息的可信度？',
      '记者寻找更早的版本来核对视频的拍摄时间。核实的结果也可能是发现说法有误。',
      '记者还在寻找证据，尚未接受或转发这条消息。核实不预设结论。'),

    'eligible-qualified': scene(
      'The race is open to runners aged sixteen or over on race day. I’m fifteen when I sign up but turn sixteen the day before the race, so I’m {eligible}.',
      'qualified to enter under the age rule|too young because of my age at registration|guaranteed to finish the race|required to enter every year',
      'on race day',
      '年龄要求是按报名当天算，还是按比赛当天算？',
      '参赛资格看比赛当天的年龄。说话人在比赛前一天满十六岁，已符合年龄要求。',
      '报名时确实只有十五岁，但规定把比赛当天定为判断年龄的时间。'),

    'plausible-believable': scene(
      'The story is set in 1910. A message arriving by telegram would be {plausible} in that scene, even if the author invented the whole conversation.',
      'believable for that period|known to have happened in real life|too modern for the setting|difficult for the reader to translate',
      'even if the author invented the whole conversation',
      '一个虚构的情节能不能符合当时的生活情形？',
      '电报符合故事的年代背景。情节即便出自虚构，读者也可以觉得合情合理。',
      '作者可能虚构了整段对话。符合时代背景和拥有真实发生的记录是两回事。'),

    'contradict-conflict': scene(
      'The shop says it never sells anything on Sundays. Do these receipts {contradict} that claim? Both show purchases made there on a Sunday.',
      'show that the claim cannot be true|show that the shop usually closes on Sundays|explain the shop’s opening hours|list items that the shop refused to sell',
      'purchases made there on a Sunday',
      '注意 never 的范围。一张星期天的购物收据能说明什么？',
      '店家声称周日从无销售。只要有一次周日成交，就和这个绝对说法相矛盾。',
      '两张收据记录了营业的例子，无法说明多数星期天店铺是否关门。'),

    'maintain-claim': scene(
      'The company says a software update caused the delay. Its engineers {maintain} that the problem began a week before the update was released.',
      'stand by a different account of when the problem started|keep the software running smoothly|accept the company’s explanation|promise to release the update sooner',
      'a week before the update was released',
      '留意 maintain 后面的 that 从句。工程师是在描述操作，还是表达立场？',
      '工程师坚持认为问题早在更新前就已出现，与公司给出的时间关系冲突。',
      '维护软件是 maintain 的另一种用法，通常直接接设备或系统。这里接的是工程师坚持的说法。'),

    'consider-judge': scene(
      'Visitors often call the wetland empty land. We {consider} it a nursery for young fish because so many species grow up there.',
      'regard it as a place where young fish develop|think about building a fish nursery there|doubt that fish can live there|plan to turn it into dry land',
      'so many species grow up there',
      '湿地现在就有这种作用，还是将来才打算建成这样？',
      '许多鱼类已在这里长大，所以说话人把湿地视为幼鱼成长的场所。it 后面的名词说明如何看待它。',
      '考虑兴建通常说 consider building。这里没有提出建设计划，而是在评价湿地已有的作用。'),

    'attribute-feature': scene(
      'When choosing a tent for a long hike, I look for one {attribute} above all others. It must weigh less than two kilos.',
      'a feature the tent should have|a reason why the tent is light|a label showing the price|a way of packing the tent',
      'It must weigh less than two kilos',
      '想一想两公斤这个标准描述的是帐篷的什么。',
      '说话人看重的是重量这一项特征。one 后面的 attribute 在这里是可数名词。',
      '说话人规定了理想重量，没有解释帐篷为什么轻。把某事归因于某事是动词 attribute 的用法。'),

    'match-contest': scene(
      'Rain stopped the tennis {match} just as Kim was about to serve. The two players continued from the same score the next morning.',
      'a game between opponents|a single turn serving the ball|a lesson about the rules|a search for a doubles partner',
      'continued from the same score',
      '比较比赛中断前和第二天早上的比分，想想选手继续的是哪项活动。',
      '两位选手第二天接着原来的比分继续，说明被雨打断的是一场还没结束的网球比赛。',
      'serve 是一次发球动作。比赛在发球前被暂停，次日继续的是整场比赛。'),

    'match-correspond': scene(
      'The last four digits on your card must {match} the ones on the receipt. Your card ends in 6182, but this receipt says 6128.',
      'be identical to the digits on the receipt|contain the same digits in any order|be printed in the same colour|add up to the price on the receipt',
      '6182, but this receipt says 6128',
      '试着从左到右逐位比较两组数字。',
      '核对卡号时，每一位都要对应。两组数字的末两位次序不同，因此没有满足 match 的要求。',
      '两组数字确实都含有 6、1、8 和 2，但卡号中的顺序也决定了它们是否相符。')
  };
})();
